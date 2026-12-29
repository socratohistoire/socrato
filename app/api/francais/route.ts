import { randomUUID } from "node:crypto";
import { requireTeacherActor } from "@/lib/authentication/teacher-session";
import { getSocratoDatabase } from "@/lib/server/database";
import {
  allowed,
  ALL_GROUPS,
  inactive,
  validDraft,
  validReview,
  type Input,
  type Review,
  type Draft,
} from "@/lib/francais/model";
import { studentId, loadPaper, teacherData } from "@/lib/francais/store";
import { evaluate, provider } from "@/lib/francais/correction";
import { genres } from "@/lib/francais/model";
import { forStudent } from "@/lib/francais/assessment";
import { validGuidance } from "@/lib/francais/targets";
import { classroom } from "@/lib/francais/classroom";
import { readFrenchStep } from "@/lib/server/francais-openai";
import { isThird } from "@/lib/francais/third";

const fail = (error = "Accès refusé.", status = 403) =>
  Response.json({ error }, { status });
const conflict = () =>
  fail("La copie a changé. Recharge la page avant de poursuivre.", 409);
const ok = (data: unknown) =>
  Response.json(data, { headers: { "Cache-Control": "private, no-store" } });
async function ownerId() {
  try {
    return (await requireTeacherActor()).id;
  } catch {
    return null;
  }
}
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("pdf");
  const student = await studentId();
  if (!student || !id) return fail();
  const row = await loadPaper(id, student, undefined, true);
  if (!row?.file) return fail();
  return new Response(new Uint8Array(row.file), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": "attachment; filename=dossier-de-textes.pdf",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
async function assign(form: FormData, owner: string) {
  const { genre, kind, title, instructions, group, student } =
    Object.fromEntries(form) as unknown as Input;
  const file = form.get("file");
  if (
    !["libre", "recit", "opinion"].includes(genre) ||
    ![title, instructions, group, student].every(
      (x) => typeof x === "string",
    ) ||
    !title.trim() ||
    !instructions.trim() ||
    title.length > 180 ||
    instructions.length > 6000 ||
    !["formative", "sommative"].includes(kind)
  )
    return fail("Vérifiez le titre et les consignes.", 400);
  if (
    file &&
    (!(file instanceof File) ||
      file.size > 4000000 ||
      (await file.slice(0, 5).text()) !== "%PDF-")
  )
    return fail("Choisissez un PDF valide de 4 Mo ou moins.", 400);
  const bytes =
    file instanceof File ? Buffer.from(await file.arrayBuffer()) : null;
  const id = randomUUID();
  if (group === ALL_GROUPS && student)
    return fail("Sélection incompatible.", 400);
  const roster = await getSocratoDatabase().begin(async (tx) => {
    const rows = await tx<
      { id: string; gid: string }[]
    >`select s.id,g.id as gid from socrato.groups g
      join socrato.group_memberships m on m.group_id=g.id and m.active
      join socrato.students s on s.id=m.student_id and s.archived_at is null
      where g.teacher_id=${owner} and g.archived_at is null
      ${group === ALL_GROUPS ? tx`` : tx`and g.id=${group}`}
      ${student ? tx`and s.id=${student}` : tx``} order by g.display_name,s.display_alias for share`;
    if (!rows.length) return [];
    const ids = Array.from(new Set(rows.map((s) => s.id)));
    await tx`insert into socrato.writing_tasks(genre,id,teacher_id,title,instructions,kind,dossier)
      values(${genre},${id},${owner},${title.trim()},${instructions.trim()},${kind},${bytes})`;
    await tx`insert into socrato.writing_copies ${tx(ids.map((student_id) => ({ student_id, task_id: id })))}`;
    await tx`insert into socrato.writing_recipients ${tx(rows.map((s) => ({ student_id: s.id, group_id: s.gid, task_id: id })))}`;
    return rows.map(({ id, gid }) => ({ id, gid }));
  });
  if (!roster.length) return fail("Aucun destinataire autorisé.");
  return ok(
    [...new Set(roster.map((s) => s.gid))].map((gid) => ({
      genre,
      id,
      title,
      instructions,
      kind,
      group: gid,
      pdf: !!bytes,
      copies: roster
        .filter((s) => s.gid === gid)
        .map((s) => ({
          student: s.id,
          submitted: false,
          approved: false,
          reviewed: false,
          version: 0,
        })),
    })),
  );
}
type Data = {
  action: string;
  id: string;
  student?: string;
  pupil?: string;
  version: number;
  draft: Draft;
  review: Review;
};
export async function POST(req: Request) {
  if (
    req.headers.get("x-socrato-writing") !== "1" ||
    req.headers.get("sec-fetch-site") === "cross-site"
  )
    return fail();
  try {
    if (req.headers.get("content-type")?.startsWith("multipart/form-data")) {
      const owner = await ownerId();
      if (!owner) return fail();
      if (Number(req.headers.get("content-length")) > 4200000)
        return fail("PDF trop volumineux.", 413);
      return await assign(await req.formData(), owner);
    }
    const data = await req.json();
    if (data?.action === "classroom") {
      const actor = await requireTeacherActor().catch(() => null);
      if (!actor) return fail();
      const { genre, guidance, instructions, title, text, step, finalReading }: Record<string,unknown> = data;
      if (typeof genre !== "string" || !Object.hasOwn(genres, genre) ||
          !validGuidance(guidance) || !guidance.codes ||
          (step !== "structure" && step !== "language") || !guidance[step] ||
          typeof finalReading !== "boolean" || typeof title !== "string" || title.length > 180 || typeof instructions !== "string" ||
          instructions.length > 6000 || typeof text !== "string" || !text.trim() || text.length > 30000)
        return fail("Vérifiez le texte, la consigne et les aspects sélectionnés.", 400);
      if (actor.role !== "admin" && !actor.subjects?.includes("francais") && !(isThird(genre) && actor.subjects?.includes("francais3")))
        return fail();
      const task = classroom(genre as keyof typeof genres, guidance, instructions, title);
      try {
        return ok(forStudent(await readFrenchStep(task, text, step, finalReading, process.env)));
      } catch {
        return fail("Socrato n’a pas pu analyser le texte. Gardez la page ouverte et réessayez.", 503);
      }
    }
    const {
      action,
      id,
      student: target,
      pupil,
      version,
      draft,
      review,
    }: Data = data;
    if (action === "refresh") {
      const actor = await ownerId();
      return actor ? ok(await teacherData(actor)) : fail();
    }
    const owner = target ? await ownerId() : null;
    if (target && !owner) return fail();
    const student = target || (await studentId());
    if (!student || typeof student !== "string") return fail();
    // Never apply a delayed write to another pupil after a session switch.
    if (!owner && pupil !== student)
      return fail(
        "Ta session a changé. Reconnecte-toi avec ton code pour synchroniser ce brouillon.",
        403,
      );
    const paper = await loadPaper(id, student, owner ?? undefined);
    if (!paper) return fail();
    if (action === "read" && owner) return ok(paper);
    const sql = getSocratoDatabase();
    if (action === "backups" && !owner) {
      const history = paper.submitted
        ? []
        : await sql`
        select draft,(extract(epoch from saved_at)*1000)::float8 as at
        from socrato.writing_versions where task_id=${id} and student_id=${student}
        order by version desc limit 5`;
      return ok({
        draft: paper.draft,
        version: paper.version,
        submitted: paper.submitted,
        savedAt: paper.savedAt,
        history,
      });
    }
    if (paper.version !== version) return conflict();
    if (action === "submit" || action === "save") {
      const submit = action === "submit";
      if (!validDraft(draft))
        return fail(
          "Texte ou mise en forme trop volumineux pour le serveur.",
          413,
        );
      if (
        owner ||
        paper.submitted ||
        (submit && (paper.kind !== "sommative" || !draft.text.trim()))
      )
        return fail();
      const [result] =
        await sql`update socrato.writing_copies set draft=${sql.json(draft)},version=version+1,review=null,verified_at=null,
 submitted_at=case when ${submit} then now() end where task_id=${id} and student_id=${student} and version=${version} and submitted_at is null returning version`;
      return result ? ok(result.version) : conflict();
    }
    if (
      !allowed(paper.kind, paper.submitted, paper.approved, !!owner) ||
      !paper.draft?.text.trim()
    )
      return fail();
    if (
      action === "approve" &&
      owner &&
      validReview(review, paper.draft.text)
    ) {
      const result =
        await sql`update socrato.writing_copies set review=${sql.json(review)},approved_at=now(), version=version+1 where task_id=${id} and student_id=${student} and version=${version} and approved_at is null and submitted_at is not null`;
      return result.count ? ok(true) : conflict();
    }
    if (action === "correct") {
      if (!provider) return fail(inactive, 503);
      const proposal = await evaluate(paper, paper.draft.text, provider);
      const result =
        await sql`update socrato.writing_copies set review=${sql.json(proposal)},verified_at=case when ${!owner} then now() end
 where task_id=${id} and student_id=${student} and version=${version} and approved_at is null`;
      return result.count ? ok(proposal) : conflict();
    }
    return fail();
  } catch {
    return fail(
      "Opération interrompue. Vérifiez votre connexion et réessayez.",
      500,
    );
  }
}
