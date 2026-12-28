import "server-only";
import { createHash } from "node:crypto";
import { restoreStep } from "../history-revisions/progress";
import { getSocratoDatabase } from "./database";
import { revisionBank } from "../history-revisions/bank";
import { suggestedRevisions, type Observation } from "../history-revisions/suggestions";
import type { StudentActivity } from "../student-dashboard/types";

export async function revisionsForActivity(student:string, activity?:StudentActivity) {
  return activity ? (await dashboardRevisions(student,[activity])).get(activity.id) ?? [] : [];
}

// Une seule lecture des validations pour l’ensemble des bilans de cet élève.
export async function dashboardRevisions(student: string, activities: StudentActivity[]) {
  const completed = activities.filter(a=>a.activityStatus==="completed" && a.summary.state!=="pending");
  const result = new Map<string, typeof revisionBank>();
  if (!completed.length || !process.env.DATABASE_URL) return result;
  type Row = Observation & {activityId:string};
  let rows: Row[] = [];
  try {
    const sql = getSocratoDatabase();
    // Seul le dernier essai compte, même si un ancien essai a été validé.
    rows = await sql<Row[]>`
      select activity_id as "activityId", question_id as "questionId", array(
        select part->>'topic' from jsonb_array_elements(diagnostic->'parts') as part
      ) as topics, array(
        select part->>'quote' from jsonb_array_elements(diagnostic->'parts') as part
      ) as quotes, (diagnostic->>'attempt')::int as attempt, verdict
      from (
        select distinct on (o.activity_id,o.question_id) o.activity_id, o.question_id, o.diagnostic, o.verdict, o.observed_at
        from socrato.diagnostic_observations o
        join socrato.activities a on a.id=o.activity_id
        join socrato.diagnostic_pilots p on p.teacher_id=a.teacher_id
        where o.question_id = any(a.question_ids) and o.student_id=${student} and o.activity_id in ${sql(completed.map(a=>a.id))}
        order by o.activity_id,o.question_id, o.observed_at desc, o.id desc
      ) latest where verdict is not null order by observed_at desc, question_id`;
  } catch {
    // La migration du pilote est facultative. Ne jamais bloquer le bilan.
    console.warn("Validation manuelle indisponible. Utilisation des corrections de l’activité.");
  }
  for (const activity of completed) {
    const codes = suggestedRevisions(rows.filter(row=>row.activityId===activity.id),activity.revisionEvidence);
    const revisions = revisionBank.filter(r=>codes.some(code=>code===r.code))
      .sort((a,b)=>a.page-b.page || a.code.localeCompare(b.code,"fr",{numeric:true}));
    result.set(activity.id,revisions);
    const key = "socrato:revision:" + createHash("sha256").update(JSON.stringify([
      student, activity.id, activity.completedAt, revisions.map(r=>r.id),
    ])).digest("hex");
    activity.revisionKey = revisions.length ? key : undefined;
    const saved = activity.revisionSave;
    if (saved && (saved.key !== key || !restoreStep(revisions,saved.step))) activity.revisionSave = undefined;
  }
  return result;
}
