import { cookies } from "next/headers";
import {
  getStudentAccessRuntime,
  isLocalStudentDemoEnabled,
  STUDENT_SESSION_COOKIE,
} from "@/lib/student-access/local-runtime";
import { getSocratoDatabase } from "@/lib/server/database";
import { validContent } from "@/lib/history-draft";

const reply = (data: unknown, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const deny = (status = 403) => reply(null, status);
type Row = {
  device_key: string;
  version: number;
  saved_at: Date;
  content: string;
  previous: { content: string; at: number }[];
};

export async function POST(req: Request) {
  if (
    req.headers.get("x-socrato-draft") !== "1" ||
    !["same-origin", null].includes(req.headers.get("sec-fetch-site")) ||
    isLocalStudentDemoEnabled() ||
    !process.env.DATABASE_URL
  )
    return deny();
  if (Number(req.headers.get("content-length")) > 400000) return deny(413);
  const body = await req.json().catch(() => null);
  if (!body || !["open", "save", "versions"].includes(body.action))
    return deny(400);
  const { action, activity, question, pupil, version, content } = body;
  if (
    typeof activity !== "string" ||
    activity.length > 100 ||
    typeof question !== "string" ||
    question.length > 180
  )
    return deny(400);
  if (
    action === "save" &&
    (!Number.isSafeInteger(version) ||
      version < 0 ||
      !validContent(question, content))
  )
    return deny(400);
  try {
    const token = (await cookies()).get(STUDENT_SESSION_COOKIE)?.value;
    const session =
      token &&
      (await getStudentAccessRuntime().sessions.findActiveByToken(token));
    if (!session || session.anonymousStudentId !== pupil) return deny();
    const sql = getSocratoDatabase();
    return await sql.begin(async (tx) => {
      const where = tx`student_id=${pupil} and activity_id=${activity} and question_id=${question}`;
      const [assigned] = await tx`
 select g.id from socrato.activities a
 join socrato.activity_group_assignments aga on aga.activity_id=a.id
 join socrato.groups g on g.id=aga.group_id and g.teacher_id=a.teacher_id and g.archived_at is null
 join socrato.group_memberships gm on gm.group_id=g.id and gm.active and gm.student_id=${pupil}
 where a.id=${activity} and a.publication_status='published' and ${question}=any(a.question_ids)
 and (aga.id not like 'personal-%' or aga.id='personal-'||a.id||'-'||gm.student_id)
 limit 1`;
      if (!assigned) return deny();
      if (action === "open")
        await tx`insert into socrato.history_drafts(student_id,activity_id,question_id)
 values(${pupil},${activity},${question}) on conflict do nothing`;
      const [row] = await tx<
        Row[]
      >`select * from socrato.history_drafts where ${where} for update`;
      const [progress] =
        await tx`select completed_question_ids from socrato.student_progress where student_id=${pupil} and activity_id=${activity} and group_id=${assigned.id} order by updated_at desc limit 1`;
      if (progress?.completed_question_ids.includes(question)) {
        if (row) await tx`delete from socrato.history_drafts where ${where}`;
        return deny(410);
      }
      if (!row) return deny(409);
      if (action === "save") {
        if (row.version !== version) return deny(409);
        if (row.content === content) return reply(row.version);
        const previous = row.previous.filter((x) => x.content !== content);
        if (row.content)
          previous.unshift({
            content: row.content,
            at: row.saved_at.getTime(),
          });
        await tx`update socrato.history_drafts set content=${content},version=version+1,saved_at=now(),previous=${tx.json(previous.slice(0, 5))} where ${where}`;
        return reply(version + 1);
      }
      return reply({
        version: row.version,
        savedAt: row.saved_at.getTime(),
        content: row.content,
        ...(action === "open"
          ? { deviceKey: row.device_key }
          : { previous: row.previous }),
      });
    });
  } catch {
    return deny(503);
  }
}
