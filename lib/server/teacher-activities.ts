import type { TeacherActivitySummary, PupilProgress, PupilResult, TeacherGroupBriefing, TeacherSupportCandidate } from "../teacher-dashboard/types.ts";
import { getSocratoDatabase } from "./database.ts";
import { assessStudentPriority } from "./student-priority.ts";
import { INTELLECTUAL_OPERATIONS } from "../pedagogical-reference/intellectual-operations.ts";
import { HISTORICAL_KNOWLEDGE_CATALOG } from "../student-dashboard/historical-knowledge-catalog.ts";
import { LocalActivityCreatorProvider } from "../teacher-activity-creator/local-provider.ts";
import { individualQuestions } from "../teacher-activity-creator/individual.ts";
import { studentLink } from "../teacher-dashboard/overview.ts";

type ActivityRow = {
  id: string; title: string; work_type: TeacherActivitySummary["activityType"];
  published_at: Date; updated_at: Date; publication_status: TeacherActivitySummary["lifecycleStatus"];
  question_ids: string[]; notion_ids: string[]; individual: boolean;
  group_id: string; group_name: string;
};
type ProgressRow = {
  activity_id: string; group_id: string; group_name: string; student_id: string; display_alias: string;
  state: PupilProgress["state"] | null; operation_results: unknown; historical_knowledge_results: unknown;
  target: string | null; hints: number | null; independent: number; assisted: number;
};
const operations = new Map<string,string>(INTELLECTUAL_OPERATIONS.map(op => [op.id, op.officialLabel]));
operations.set("characterize_period", "Caractériser une période");
const knowledge = new Map(Object.values(HISTORICAL_KNOWLEDGE_CATALOG).flat().map(k => [k.id,k.label]));

function results(value: unknown, kind: PupilResult["kind"]): PupilResult[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item): PupilResult[] => {
    if (typeof item?.id !== "string") return [];
    const label = (kind === "Opération" ? operations : knowledge).get(item.id) ?? item.label;
    const status = item.status === "needs_work" ? "to_work_on" : item.status === "consolidate" ? "to_consolidate" : item.status;
    if (typeof label !== "string" || !["mastered", "to_consolidate", "to_work_on"].includes(status)) return [];
    return [{ id: item.id, kind, label, status }];
  });
}

function totals(pupils: PupilProgress[]) {
  return {
    targetedStudentCount: new Set(pupils.map(p => p.id)).size,
    startedStudentCount: new Set(pupils.filter(p => p.state !== "not_started").map(p => p.id)).size,
    completedStudentCount: new Set(pupils.filter(p => p.state === "completed").map(p => p.id)).size,
  };
}

export async function listStoredTeacherActivities(teacherId: string, activityId?: string): Promise<TeacherActivitySummary[]> {
  const sql = getSocratoDatabase();
  const [groups, rows] = await Promise.all([
    sql<ActivityRow[]>`
      select a.id, a.title, a.work_type, a.question_ids, a.notion_ids, a.published_at, a.updated_at,
        a.publication_status, aga.id like 'personal-%' as individual, g.id as group_id, g.display_name as group_name
      from socrato.activities a
      join socrato.activity_group_assignments aga on aga.activity_id = a.id
      join socrato.groups g on g.id = aga.group_id and g.teacher_id = ${teacherId} and g.archived_at is null
      where a.teacher_id = ${teacherId}
        and (${activityId ?? null}::text is null or a.id = ${activityId ?? null})
      order by a.published_at desc, g.display_name
    `,
    sql<ProgressRow[]>`
      select a.id as activity_id, s.id as student_id, s.display_alias, g.id as group_id, g.display_name as group_name,
        case when outcomes.summary is not null then 'completed' else progress.state end as state,
        progress.operation_results, progress.historical_knowledge_results,
        outcomes.summary -> 'consolidationTargets' ->> 0 as target, q.hints, q.independent, q.assisted
      from socrato.activities a
      join socrato.activity_group_assignments aga on aga.activity_id = a.id
      join socrato.groups g on g.id = aga.group_id and g.teacher_id = ${teacherId} and g.archived_at is null
      join socrato.group_memberships gm on gm.group_id = g.id and gm.active = true
        and (aga.id not like 'personal-%' or aga.id = 'personal-' || a.id || '-' || gm.student_id)
      join socrato.students s on s.id = gm.student_id and s.archived_at is null
      left join lateral (
        select sp.session_id, sp.state, sp.operation_results, sp.historical_knowledge_results, sp.question_runtime
        from socrato.student_progress sp
        where sp.activity_id = a.id and sp.group_id = g.id and sp.student_id = s.id
        order by sp.updated_at desc, sp.session_id desc limit 1
      ) progress on true
      left join socrato.student_outcomes outcomes on outcomes.session_id = progress.session_id
      left join lateral (
        select sum((item->>'hintRequestCount')::int)::int as hints,
          count(*) filter (where item->>'hintLevel' = '0' and item->>'attemptNumber' = '1'
            and item->'lastAnalysis'->>'pedagogicalOutcome' = 'satisfactory')::int as independent,
          count(*) filter (where item->>'hintLevel' in ('1','2')
            and item->'lastAnalysis'->>'pedagogicalOutcome' = 'satisfactory')::int as assisted
        from jsonb_array_elements(progress.question_runtime) item
        where item->>'status' = 'completed' and item->>'skippedWithoutEvaluation' is distinct from 'true'
      ) q on true
      where a.teacher_id = ${teacherId}
        and (${activityId ?? null}::text is null or a.id = ${activityId ?? null})
    `,
  ]);
  if (!groups.length) return [];
  const catalog = await new LocalActivityCreatorProvider().getCatalog(groups.flatMap(g => g.question_ids));
  const questions = new Map(individualQuestions(catalog).map(q => [q.id,q]));
  const periods = new Map(catalog.notions.map(n => [n.id, n.periodLabel.split(" · ")[0].replace("-", "–")]));
  const pupilsByActivity = new Map<string,PupilProgress[]>();
  const priorityByActivity = new Map<string,TeacherSupportCandidate[]>();
  for (const row of rows) {
    const assessment = assessStudentPriority(row.operation_results, row.historical_knowledge_results);
    const pupil: PupilProgress = {
      id: row.student_id, name: row.display_alias, groupId: row.group_id, group: row.group_name,
      state: row.state ?? "not_started", hints: row.hints, independent: row.independent, assisted: row.assisted,
      results: [...results(row.operation_results, "Opération"), ...results(row.historical_knowledge_results, "Connaissance")],
      priority: row.state === "completed" && assessment.level === "high",
    };
    if (!pupilsByActivity.has(row.activity_id)) pupilsByActivity.set(row.activity_id, []);
    pupilsByActivity.get(row.activity_id)!.push(pupil);
    if (!pupil.priority) continue;
    const priority = priorityByActivity.get(row.activity_id) ?? [];
    if (!priority.some(p => p.id === pupil.id)) priority.push({
      id: pupil.id, displayLabel: pupil.name, groupId: pupil.groupId, groupLabel: pupil.group,
      priority: "high", highPriorityReason: "failed_assessment", reasonLabel: row.target || assessment.reason,
      studentPortraitHref: studentLink(pupil) + "?activity=" + encodeURIComponent(row.activity_id),
    });
    priorityByActivity.set(row.activity_id, priority);
  }
  const activities = new Map<string,TeacherActivitySummary>();
  for (const row of groups) {
    const pupils = pupilsByActivity.get(row.id) ?? [];
    const members = pupils.filter(p => p.groupId === row.group_id);
    const group: TeacherGroupBriefing = {
      id: "portrait-" + row.id + "-" + row.group_id, groupId: row.group_id, activityId: row.id,
      name: row.group_name, ...totals(members), observation: "", suggestion: "",
      groupDetailHref: "/teacher/groups/" + encodeURIComponent(row.group_id),
    };
    const existing = activities.get(row.id);
    if (existing) {
      existing.groupPortraits = [...existing.groupPortraits, group];
      existing.targetedGroupIds = [...existing.targetedGroupIds, row.group_id];
      continue;
    }
    const counts = totals(pupils);
    const sections = row.question_ids.map(id => questions.get(id)?.section ?? (id.startsWith("section-b:") ? "B" : row.work_type === "development" ? "C" : "A"));
    const priority = priorityByActivity.get(row.id) ?? [];
    activities.set(row.id, {
      id: row.id, pupils, individual: row.individual, sections: [...new Set(sections)].sort(),
      periods: [...new Set(row.notion_ids.flatMap(id => periods.get(id) ?? []))],
      canReuse: row.question_ids.length > 0 && row.question_ids.every(id => questions.has(id)),
      summaryVersion: `server-${row.updated_at.toISOString()}-${counts.startedStudentCount}-${counts.completedStudentCount}`,
      activityType: row.work_type, customTitle: row.title, publishedAt: row.published_at.toISOString(),
      targetedGroupIds: [row.group_id], ...counts, lifecycleStatus: row.publication_status,
      resultAvailability: !counts.completedStudentCount ? "awaiting_results" : counts.completedStudentCount === counts.targetedStudentCount ? "available" : "partial",
      groupPortraits: [group], highPriorityStudents: priority,
    });
  }
  return [...activities.values()];
}

export async function getStoredTeacherActivityForEditing(teacherId: string, activityId: string) {
  try {
    const sql = getSocratoDatabase();
    const rows = await sql<{ id: string; title: string; work_type: "revision" | "enrichment" | "development"; notion_ids: string[]; operation_id: string | null; question_ids: string[]; section_c_method: "arp" | "schema" | null; published_at: Date; targeted_group_ids: string[] }[]>`
      select a.id, a.title, a.work_type, a.notion_ids, a.operation_id, a.question_ids, a.published_at,
        a.section_c_method,
        array_agg(aga.group_id order by aga.group_id) as targeted_group_ids
      from socrato.activities a join socrato.activity_group_assignments aga on aga.activity_id = a.id
      where a.id = ${activityId} and a.teacher_id = ${teacherId}
      group by a.id, a.title, a.work_type, a.notion_ids, a.operation_id, a.question_ids, a.published_at
      limit 1
    `;
    return rows[0] ?? null;
  } catch { return null; }
}
