import { getSectionBActivity, isMixedActivity } from "../section-b-activities.ts";
import { getStudentAccessRuntime } from "../student-access/local-runtime.ts";
import { getSocratoDatabase } from "./database.ts";

export async function loadAssignedSectionBActivity(token: string | undefined, activityId: string, templateId?: string) {
  const mixed = isMixedActivity(activityId);
  if (!token || (!mixed && !activityId.startsWith("activity-section-b-"))) return null;
  const session = await getStudentAccessRuntime().sessions.findActiveByToken(token);
  if (!session) return null;
  const sql = getSocratoDatabase();
  const rows = await sql<{ question_ids: string[] }[]>`
    select a.question_ids from socrato.activities a
    join socrato.activity_group_assignments aga on aga.activity_id = a.id
    join socrato.groups g on g.id = aga.group_id and g.teacher_id = a.teacher_id and g.archived_at is null
    join socrato.group_memberships gm on gm.group_id = g.id and gm.active = true
    join socrato.students s on s.id = gm.student_id and s.archived_at is null
    where a.id = ${activityId} and a.publication_status = 'published'
      and gm.student_id = ${session.anonymousStudentId}
      and (aga.id not like 'personal-%' or aga.id = ${`personal-${activityId}-${session.anonymousStudentId}`})
    limit 1
  `;
  const row = rows[0];
  const template = mixed
    ? row?.question_ids.includes("section-b:" + templateId) ? getSectionBActivity("section-b:" + templateId) : null
    : row?.question_ids.length === 1 ? getSectionBActivity(row.question_ids[0]) : null;
  return template ? { template, storageScope: `${activityId}-${session.anonymousStudentId}` } : null;
}
