import { cookies } from "next/headers";
import { getSocratoDatabase } from "../server/database";
import {
  getStudentAccessRuntime,
  STUDENT_SESSION_COOKIE,
  isLocalStudentDemoEnabled,
} from "../student-access/local-runtime";
import type { Assignment, Group, Notice, Paper } from "./model";

export async function studentId() {
  const token = (await cookies()).get(STUDENT_SESSION_COOKIE)?.value;
  if (!token || isLocalStudentDemoEnabled() || !process.env.DATABASE_URL)
    return null;
  return (
    (await getStudentAccessRuntime().sessions.findActiveByToken(token))
      ?.anonymousStudentId ?? null
  );
}
export async function teacherData(owner: string) {
  const sql = getSocratoDatabase();
  const groups = await sql<Group[]>`
 select g.id,g.display_name as name,coalesce(json_agg(json_build_object('id',s.id,'name',s.display_alias) order by s.display_alias) filter(where s.id is not null),'[]') as pupils
 from socrato.groups g left join socrato.group_memberships m on m.group_id=g.id and m.active
 left join socrato.students s on s.id=m.student_id and s.archived_at is null
 where g.teacher_id=${owner} and g.archived_at is null group by g.id order by g.display_name`;
  const tasks = await sql<Assignment[]>`
 select t.id,t.title,t.instructions,t.genre,t.kind,t.dossier is not null as pdf,g.id as "group",
 json_agg(json_build_object('student',c.student_id,'submitted',c.submitted_at is not null,
 'approved',c.approved_at is not null,'reviewed',c.review is not null,'version',c.version) order by s.display_alias) as copies
 from socrato.writing_tasks t join socrato.writing_copies c on c.task_id=t.id
 join socrato.writing_recipients r on r.task_id=c.task_id and r.student_id=c.student_id
 join socrato.groups g on g.id=r.group_id and g.archived_at is null
 join socrato.group_memberships m on m.student_id=c.student_id and m.group_id=g.id and m.active
 join socrato.students s on s.id=m.student_id and s.archived_at is null
 where g.teacher_id=${owner} and t.teacher_id=${owner} group by t.id,g.id order by t.created_at desc`;
  return { groups, tasks };
}
export async function notices() {
  const student = await studentId();
  if (!student) return [];
  const sql = getSocratoDatabase();
  try {
    return await sql<Notice[]>`
 select t.id,t.title,t.kind,t.genre,c.version,c.submitted_at is not null as submitted,c.approved_at is not null as approved,
 (t.kind='formative' and c.review is not null) as reviewed,
 (extract(epoch from coalesce(c.approved_at,c.submitted_at,c.verified_at,t.created_at))*1000)::float8 as "eventAt"
 from socrato.writing_copies c join socrato.writing_tasks t on t.id=c.task_id
 join socrato.writing_recipients r on r.task_id=c.task_id and r.student_id=c.student_id
 join socrato.groups g on g.id=r.group_id and g.archived_at is null and g.teacher_id=t.teacher_id
 join socrato.group_memberships m on m.group_id=g.id and m.student_id=c.student_id and m.active
 join socrato.students s on s.id=c.student_id and s.archived_at is null
 where c.student_id=${student} group by t.id,c.task_id,c.student_id order by t.created_at desc`;
  } catch (e) {
    // Le tableau de bord histoire reste accessible avant la migration.
    if ((e as { code?: string }).code === "42P01") return [];
    throw e;
  }
}
export async function loadPaper(
  id: string,
  student: string,
  owner?: string,
  withPdf = false,
  device = false,
) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const sql = getSocratoDatabase();
  const [row] = await sql<(Paper & { file?: Buffer })[]>`
 select t.id,t.title,t.instructions,t.genre,t.kind,t.dossier is not null as pdf,
 ${withPdf ? sql`t.dossier` : sql`null`} as file,c.student_id as student,c.version,
 (extract(epoch from c.saved_at)*1000)::float8 as "savedAt",
 ${device && !owner ? sql`case when c.submitted_at is null then c.device_key end` : sql`null`} as "deviceKey",
 c.submitted_at is not null as submitted,c.approved_at is not null as approved,c.draft,
 case when t.kind='formative' or c.approved_at is not null or ${!!owner} then c.review end as review,
 (c.review is not null and (t.kind='formative' or c.approved_at is not null or ${!!owner})) as reviewed
 from socrato.writing_tasks t join socrato.writing_copies c on c.task_id=t.id
 join socrato.writing_recipients r on r.task_id=c.task_id and r.student_id=c.student_id
 join socrato.groups g on g.id=r.group_id and g.archived_at is null and g.teacher_id=t.teacher_id
 join socrato.group_memberships m on m.group_id=g.id and m.active and m.student_id=c.student_id
 join socrato.students s on s.id=c.student_id and s.archived_at is null
 where t.id=${id} and c.student_id=${student}
 ${owner ? sql`and t.teacher_id=${owner} and c.submitted_at is not null and t.kind='sommative'` : sql``} limit 1`;
  return row ?? null;
}
