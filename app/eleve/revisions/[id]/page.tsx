import { getSocratoDatabase } from "@/lib/server/database";
import { restoreStep, type RevisionSave } from "@/lib/history-revisions/progress";
import { revisionExercises } from "@/lib/history-revisions/bank";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { RevisionExercise } from "@/app/components/history-revision/exercise";
import { getStudentAccessRuntime, STUDENT_SESSION_COOKIE, isLocalStudentDemoEnabled } from "@/lib/student-access/local-runtime";
import { authorizedStudentId } from "@/lib/student-dashboard/access";
import { getHistoryReportUrl } from "@/lib/student-dashboard/selection";
import { DatabaseStudentDashboardProvider } from "@/lib/student-dashboard/database-provider";
import { revisionsForActivity } from "@/lib/server/history-revisions";

export default async function Review({ params }: {params:Promise<{id:string}>}) {
  const token = (await cookies()).get(STUDENT_SESSION_COOKIE)?.value;
  const student = await authorizedStudentId(token,getStudentAccessRuntime().sessions).catch(()=>null);
  if (!student) redirect("/eleve");
  if (!process.env.DATABASE_URL || isLocalStudentDemoEnabled()) notFound();
  const {id} = await params;
  const history = await new DatabaseStudentDashboardProvider().getForAnonymousStudent(student,id);
  const activity = history.activities.find(item=>item.id===id);
  const revisions = await revisionsForActivity(student,activity);
  const returnTo = getHistoryReportUrl(id);
  if (!revisions.length || !activity?.revisionKey) redirect(returnTo);
  const key = activity.revisionKey;
  const revisionIds = revisions.map(r=>r.id);
  const finishedAt = activity.completedAt;
  async function saveProgress(value: RevisionSave) {
    "use server";
    const session = (await cookies()).get(STUDENT_SESSION_COOKIE)?.value;
    const current = await authorizedStudentId(session,getStudentAccessRuntime().sessions).catch(()=>null);
    if (!current || current!==student || !finishedAt || value?.key!==key ||
        !Number.isSafeInteger(value.updated) || value.updated <= 0 || value.updated > Date.now()+300000) return false;
    const items = revisionIds.map(code=>revisionExercises.find(r=>r.id===code)!);
    const restored = restoreStep(items,value.step);
    if (!restored) return false;
    const save = {key, updated:value.updated, finished:restored.finished, step:restored.step};
    const sql = getSocratoDatabase();
    const rows = await sql`
      update socrato.student_outcomes o
      set summary = jsonb_set(o.summary, '{targetedRevision}', ${sql.json(save)}::jsonb)
      from socrato.learning_sessions ls
      join socrato.group_memberships gm on gm.group_id=ls.group_id and gm.student_id=ls.student_id and gm.active
      join socrato.activity_group_assignments aga on aga.group_id=ls.group_id and aga.activity_id=ls.activity_id
      join socrato.activities a on a.id=ls.activity_id and a.publication_status='published'
      where o.session_id=ls.id and ls.student_id=${current} and o.student_id=${current} and o.activity_id=${id}
        and (aga.id not like 'personal-%' or aga.id = 'personal-' || o.activity_id || '-' || o.student_id)
        and date_trunc('milliseconds',o.completed_at)=${finishedAt}::timestamptz
        and (o.summary->'targetedRevision'->>'key' is distinct from ${key}
          or (o.summary->'targetedRevision'->>'finished'='false'
            and (o.summary->'targetedRevision'->>'updated')::bigint <= ${value.updated}))
      returning o.session_id`;
    return rows.length>0;
  }
  return <RevisionExercise key={key} revisions={revisions} returnTo={returnTo}
    storageKey={key} saved={activity.revisionSave} saveAction={saveProgress}/>;
}
