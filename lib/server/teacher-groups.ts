import { operationPortrait, type PortraitActivity } from "../teacher-group-detail/student-portrait";
import { getSocratoDatabase } from "./database";
import { studentProgressPercentage } from "../teacher-group-detail/presentation";
import type { TeacherActor } from "../authentication/teacher-session";
import type { TeacherGroupDetailRecord } from "../teacher-group-detail/types";
import { INTELLECTUAL_OPERATIONS } from "../pedagogical-reference/intellectual-operations";
import { canonicalHistoricalKnowledgeId, HISTORICAL_KNOWLEDGE_CATALOG } from "../student-dashboard/historical-knowledge-catalog";
import { createCatalogLearningSessionQuestions } from "../student-learning-session/demo-provider";
import type { StudentQuestionRuntimeProgress } from "../student-progress/types";
import { assessStudentPriority } from "./student-priority";
import { compareStudentsByFamilyName } from "../student-display-order";
import { decryptStudentAccessCode } from "../student-access/code-encryption";
import { getSharedStrengths, getSharedSummaryDetails } from "../student-dashboard/shared-summary-details";
import { activityTitleWithoutStudentIdentity } from "../activity-title";
import { getConsolidationStrategyKey } from "../student-dashboard/selection";

export type StoredStudentResultStatus = "mastered" | "consolidate" | "needs_work" | "covered";
export type StoredStudentResult = { id: string; label: string; status: StoredStudentResultStatus };

export type StoredTeacherGroupSummary = { id: string; name: string; studentCount: number };
export type StoredTeacherStudentDetail = {
  id: string;
  displayLabel: string;
  groupId: string;
  groupName: string;
  assignedActivityTitle: string | null;
  activityState: "completed" | "in_progress" | "not_started";
  progressPercentage: number;
  strengths: string[];
  consolidationTargets: string[];
  operations: StoredStudentResult[];
  historicalKnowledge: StoredStudentResult[];
  operationExamples: ReturnType<typeof operationPortrait>["operationExamples"];
  teacher: TeacherActor;
  groups: StoredTeacherGroupSummary[];
};

function parseSummary(value: unknown): Record<string, unknown> | null {
  if (typeof value === "string") {
    try { value = JSON.parse(value) as unknown; } catch { return null; }
  }
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

function summaryStrings(value: unknown, key: string) {
  const summary = parseSummary(value);
  return summary && Array.isArray(summary[key]) ? summary[key].filter((item): item is string => typeof item === "string") : [];
}

function summaryText(value: unknown, key: string) {
  const summary = parseSummary(value);
  return summary && typeof summary[key] === "string" ? summary[key] : undefined;
}

function consolidatedStrategyKey(value: unknown) {
  const summary = parseSummary(value);
  const progress = summary?.consolidationProgress;
  if (!progress || typeof progress !== "object" || Array.isArray(progress)) return undefined;
  const item = progress as Record<string, unknown>;
  return item.state === "consolidated" && typeof item.strategyKey === "string" ? item.strategyKey : undefined;
}

function resultStatus(value: unknown): StoredStudentResultStatus | null {
  if (value === "mastered") return "mastered";
  if (value === "to_consolidate" || value === "consolidate") return "consolidate";
  if (value === "to_work_on" || value === "needs_work") return "needs_work";
  if (value === "covered") return "covered";
  return null;
}

function storedResults(value: unknown, labels: Map<string, string>): StoredStudentResult[] {
  if (typeof value === "string") {
    try { value = JSON.parse(value) as unknown; } catch { return []; }
  }
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const result = item as Record<string, unknown>;
    const status = resultStatus(result.status);
    if (typeof result.id !== "string" || !status) return [];
    const label = typeof result.label === "string" ? result.label : labels.get(result.id);
    return label ? [{ id: result.id, label, status }] : [];
  });
}

function mergeStoredResult(target: Map<string, StoredStudentResult>, item: StoredStudentResult) {
  const rank: Record<StoredStudentResultStatus, number> = { needs_work: 0, consolidate: 1, mastered: 2, covered: 3 };
  const previous = target.get(item.id);
  if (!previous || rank[item.status] < rank[previous.status]) target.set(item.id, item);
}

export async function listStoredTeacherGroups(teacherId: string): Promise<StoredTeacherGroupSummary[]> {
  try {
    const sql = getSocratoDatabase();
    const rows = await sql<{ id: string; name: string; student_count: number }[]>`
      select g.id, g.display_name as name, count(gm.student_id)::int as student_count
      from socrato.groups g
      left join socrato.group_memberships gm on gm.group_id = g.id and gm.active = true
      where g.teacher_id = ${teacherId} and g.archived_at is null
      group by g.id, g.display_name, g.created_at
      order by g.created_at asc
    `;
    return rows.map((row) => ({ id: row.id, name: row.name, studentCount: row.student_count }));
  } catch { return []; }
}

export async function getStoredTeacherGroupIdentity(teacherId: string, groupId: string) {
  const sql = getSocratoDatabase();
  const rows = await sql<{ id: string; name: string }[]>`
    select g.id, g.display_name as name
    from socrato.groups g
    where g.id = ${groupId} and g.teacher_id = ${teacherId} and g.archived_at is null
    limit 1
  `;
  return rows[0] ?? null;
}

export async function listStoredGroupStudentAliases(teacherId: string, groupId: string) {
  try {
    const sql = getSocratoDatabase();
    const rows = await sql<{ alias: string; encrypted_code: string | null }[]>`
      select s.display_alias as alias, credentials.encrypted_code from socrato.students s
      join socrato.group_memberships gm on gm.student_id = s.id and gm.active = true
      join socrato.groups g on g.id = gm.group_id and g.archived_at is null
      left join lateral (select encrypted_code from socrato.student_access_credentials where student_id = s.id and status = 'active' order by created_at desc limit 1) credentials on true
      where g.id = ${groupId} and g.teacher_id = ${teacherId} and s.archived_at is null
    `;
    return rows.map(({ alias, encrypted_code }) => ({ alias, code: decryptStudentAccessCode(encrypted_code) })).sort((a, b) => (a.alias.split(/\s+/).at(-1) ?? "").localeCompare(b.alias.split(/\s+/).at(-1) ?? "", "fr-CA", { sensitivity: "base" }));
  } catch { return []; }
}

type OngoingActivityRow = {
  id: string;
  title: string;
  personal: boolean;
  published_date: string;
  current_question_index: number;
  total_questions: number;
};

export async function getStoredTeacherGroupDetail(teacher: TeacherActor, groupId: string, activityId?: string): Promise<TeacherGroupDetailRecord | null> {
  try {
    const sql = getSocratoDatabase();
    const groups = await listStoredTeacherGroups(teacher.id);
    const group = groups.find((item) => item.id === groupId);
    if (!group) return null;
    const activities = await sql<{ id: string; title: string; publishedDate: string }[]>`
      select a.id, a.title, to_char(a.published_at at time zone 'America/Toronto', 'DD/MM/YYYY') as "publishedDate"
      from socrato.activity_group_assignments aga
      join socrato.activities a on a.id = aga.activity_id
      where aga.group_id = ${groupId} and a.teacher_id = ${teacher.id} and a.publication_status = 'published'
        and aga.id not like 'personal-%'
      order by a.published_at desc, a.id
    `;
    const activity = activities.find(item => item.id === activityId);
    if (activityId && !activity) return null;
    // Sans sélection, le suivi repose sur le dernier bilan disponible pour cet élève.
    const progressScope = activity
      ? sql`sp.activity_id = ${activity.id}`
      : sql`(outcomes.summary is not null or sp.state = 'completed')
          and exists (
            select 1 from socrato.activity_group_assignments assigned
            join socrato.activities published on published.id = assigned.activity_id
            where assigned.group_id = g.id and assigned.activity_id = sp.activity_id
              and published.teacher_id = g.teacher_id and published.publication_status = 'published'
              and (assigned.id not like 'personal-%' or assigned.id = 'personal-' || published.id || '-' || s.id)
          )`;
    const students = await sql<{ id: string; display_alias: string; ongoing: OngoingActivityRow[]; last_activity_id: string | null; activity_state: "completed" | "in_progress" | "not_started" | null; current_question_index: number | null; total_questions: number | null; outcome_summary: unknown; operation_results: unknown; historical_knowledge_results: unknown; question_runtime: StudentQuestionRuntimeProgress[] | null }[]>`
      select s.id, s.display_alias, progress.activity_id as last_activity_id, coalesce(ongoing.items, '[]'::jsonb) as ongoing,
        case when progress.outcome_summary is not null then 'completed' else progress.state end as activity_state,
        progress.current_question_index, progress.total_questions, progress.outcome_summary,
        progress.operation_results, progress.historical_knowledge_results, progress.question_runtime
      from socrato.students s
      join socrato.group_memberships gm on gm.student_id = s.id and gm.active = true
      join socrato.groups g on g.id = gm.group_id
      left join lateral (
        select sp.activity_id, sp.state, sp.current_question_index, sp.total_questions, sp.operation_results,
          sp.historical_knowledge_results, sp.question_runtime, outcomes.summary as outcome_summary
        from socrato.student_progress sp
        left join socrato.student_outcomes outcomes on outcomes.session_id = sp.session_id
        where sp.student_id = s.id and sp.group_id = g.id
          and ${progressScope}
        order by ${activity ? sql`sp.updated_at` : sql`coalesce(sp.completed_at, sp.updated_at)`} desc, sp.session_id desc
        limit 1
      ) progress on true
      left join lateral (
        -- Pick the latest session before filtering, so finished work never resurfaces.
        select jsonb_agg(jsonb_build_object(
          'id', a.id, 'title', a.title, 'personal', aga.id like 'personal-%',
          'published_date', to_char(a.published_at at time zone 'America/Toronto', 'DD/MM/YYYY'),
          'current_question_index', latest.current_question_index, 'total_questions', latest.total_questions
        ) order by latest.updated_at desc, a.id) as items
        from (
          select distinct on (sp.activity_id) sp.activity_id, sp.session_id, sp.state,
            sp.current_question_index, sp.total_questions, sp.updated_at
          from socrato.student_progress sp
          where sp.student_id = s.id and sp.group_id = g.id
          order by sp.activity_id, sp.updated_at desc, sp.session_id desc
        ) latest
        join socrato.activities a on a.id = latest.activity_id and a.teacher_id = g.teacher_id
        join socrato.activity_group_assignments aga on aga.activity_id = a.id and aga.group_id = g.id
        where a.publication_status = 'published' and latest.state = 'in_progress'
          and (aga.id not like 'personal-%' or aga.id = 'personal-' || a.id || '-' || s.id)
          and not exists (select 1 from socrato.student_outcomes o where o.session_id = latest.session_id and o.summary is not null)
      ) ongoing on true
      where g.id = ${groupId} and g.teacher_id = ${teacher.id} and g.archived_at is null and s.archived_at is null
      order by s.display_alias asc
    `;
    const completedStudentCount = students.filter(({ activity_state }) => activity_state === "completed").length;
    const startedStudentCount = students.filter(({ activity_state }) => activity_state === "in_progress").length;
    const waiting = students.length - startedStudentCount - completedStudentCount;
    const initials = teacher.displayName.split(/\s+/).filter(Boolean).map((part) => part[0]).slice(0, 2).join("").toUpperCase();
    return {
      source: "server", groupActivities: activities, activityId: activity?.id ?? "no-activity", activityTitle: activity?.title ?? "Vue d’ensemble du groupe", groupId, groupName: group.name,
      completedStudentCount, targetedStudentCount: students.length,
      socratoSummary: {
        mastery: startedStudentCount ? `${startedStudentCount} élève${startedStudentCount > 1 ? "s travaillent" : " travaille"} sur cette activité.` : "",
        mainChallenge: waiting === 0
          ? (startedStudentCount ? "Tout le groupe a commencé." : "Tous les élèves ont terminé.")
          : waiting === students.length ? "Aucun élève n’a encore commencé cette activité."
          : `${waiting} élève${waiting > 1 ? "s ne l’ont pas encore commencée" : " ne l’a pas encore commencée"}.`,
      },
      teacher: { displayLabel: teacher.displayName, roleLabel: teacher.email ?? "Compte enseignant", initials }, groups,
      students: students.map((student) => {
        const consolidatedKey = consolidatedStrategyKey(student.outcome_summary);
        const primaryTarget = summaryStrings(student.outcome_summary, "consolidationTargets")
          .find((target) => getConsolidationStrategyKey(target) !== consolidatedKey);
        const savedReadingAdvice = summaryText(student.outcome_summary, "readingAdvice");
        const omissionWasObserved = student.question_runtime?.some((runtime) =>
          [...(runtime.omittedInstructionElements ?? []), ...(runtime.observedDifficulties ?? [])]
            .some((detail) => /\b(deuxième|second(?:e)?|élément manquant|oubli(?:é)?|n['’]a pas été|pas (?:été )?(?:expliqué|nommé|indiqué|traité)|ne répond pas à|partie de la consigne)\b/iu.test(detail))) ?? false;
        const readingAdvice = savedReadingAdvice && getConsolidationStrategyKey(savedReadingAdvice) !== consolidatedKey
          && (!/^Décomposer la consigne\n/iu.test(savedReadingAdvice) || omissionWasObserved) ? savedReadingAdvice : undefined;
        const assessment = primaryTarget || readingAdvice
          ? assessStudentPriority(student.operation_results, student.historical_knowledge_results)
          : { level: "normal" as const, reason: "Aucune intervention prioritaire n’est requise pour le moment." };
        const priorityLabel = (primaryTarget ?? readingAdvice)?.split("\n", 1)[0]?.trim().replace(/[.!?]+$/u, "");
        const completedDifficulty = priorityLabel ? `À retravailler : ${priorityLabel}.` : assessment.reason;
        return ({
        id: student.id,
        displayLabel: student.display_alias,
        ongoingActivities: student.ongoing.map(item => ({
          id: item.id,
          title: activityTitleWithoutStudentIdentity(item.title),
          personal: item.personal,
          publishedDate: item.published_date,
          progressPercentage: studentProgressPercentage(false, item.current_question_index, item.total_questions),
        })),
        activityState: student.activity_state ?? "not_started",
        priority: assessment.level,
        mainDifficulty: student.activity_state === "completed" ? completedDifficulty : student.activity_state === "in_progress" ? "Bilan en préparation" : "Aucun résultat disponible",
        progressPercentage: studentProgressPercentage(student.activity_state === "completed", student.current_question_index, student.total_questions),
        studentDetailHref: `/teacher/groups/${encodeURIComponent(groupId)}/students/${encodeURIComponent(student.id)}`
          + (activity ? `?activity=${encodeURIComponent(activity.id)}&from=group`
            : !student.ongoing.length && student.last_activity_id ? `?activity=${encodeURIComponent(student.last_activity_id)}` : ""),
      }); }).sort(compareStudentsByFamilyName),
    };
  } catch { return null; }
}

// Les cartes ne requièrent ni le texte des réponses ni les analyses des autres activités.
export async function listStudentPortraitActivities(teacher: TeacherActor, groupId: string, studentId: string): Promise<PortraitActivity[]> {
  const sql = getSocratoDatabase();
  const rows = await sql<{
    id: string; title: string; personal: boolean; publication: PortraitActivity["publication"];
    state: PortraitActivity["state"]; date: string; current_question_index: number | null; total_questions: number | null;
  }[]>`
    select a.id, a.title, a.publication_status as publication, aga.id like 'personal-%' as personal,
      case when o.summary is not null then 'completed' else coalesce(sp.state, 'not_started') end as state,
      sp.current_question_index, sp.total_questions,
      to_char((case when o.summary is not null or sp.state = 'completed'
        then coalesce(sp.completed_at, sp.updated_at) else a.published_at end)
        at time zone 'America/Toronto', 'DD/MM/YYYY') as date
    from socrato.groups g
    join socrato.group_memberships gm on gm.group_id = g.id and gm.active = true
    join socrato.students s on s.id = gm.student_id and s.archived_at is null
    join socrato.activity_group_assignments aga on aga.group_id = g.id
    join socrato.activities a on a.id = aga.activity_id and a.teacher_id = g.teacher_id
    left join lateral (
      select p.session_id, p.state, p.current_question_index, p.total_questions, p.completed_at, p.updated_at
      from socrato.student_progress p
      where p.activity_id = a.id and p.student_id = s.id and p.group_id = g.id
      order by p.updated_at desc, p.session_id desc limit 1
    ) sp on true
    left join socrato.student_outcomes o on o.session_id = sp.session_id
    where g.id = ${groupId} and g.teacher_id = ${teacher.id} and g.archived_at is null and s.id = ${studentId}
      and a.publication_status in ('published', 'suspended', 'archived')
      and (aga.id not like 'personal-%' or aga.id = 'personal-' || a.id || '-' || s.id)
    order by coalesce(sp.completed_at, sp.updated_at, a.published_at) desc nulls last, a.id
  `;
  return rows.map(row => ({
    id: row.id, title: activityTitleWithoutStudentIdentity(row.title), personal: row.personal,
    publication: row.publication, state: row.state, date: row.date,
    percent: studentProgressPercentage(row.state === "completed", row.current_question_index, row.total_questions),
  }));
}

export async function getStoredTeacherStudentDetail(teacher: TeacherActor, groupId: string, studentId: string, activityId?: string): Promise<StoredTeacherStudentDetail | null> {
  try {
    const sql = getSocratoDatabase();
    const rows = await sql<{ student_id: string; display_alias: string; group_id: string; group_name: string; activity_id: string | null; activity_title: string | null; activity_notion_ids: string[] | null; question_ids: string[] | null; activity_state: "completed" | "in_progress" | "not_started" | null; current_question_index: number | null; total_questions: number | null; operation_results: unknown; historical_knowledge_results: unknown; question_runtime: StudentQuestionRuntimeProgress[] | null; outcome_summary: unknown }[]>`
      select s.id as student_id, s.display_alias, g.id as group_id, g.display_name as group_name,
        activity.id as activity_id, activity.title as activity_title, activity.notion_ids as activity_notion_ids, activity.question_ids, activity.activity_state,
        activity.current_question_index, activity.total_questions, activity.operation_results,
        activity.historical_knowledge_results, activity.question_runtime, activity.outcome_summary
      from socrato.students s
      join socrato.group_memberships gm on gm.student_id = s.id and gm.active = true
      join socrato.groups g on g.id = gm.group_id and g.archived_at is null
      left join lateral (
        select a.id, a.title, a.notion_ids, a.question_ids, case when outcomes.summary is not null then 'completed' else sp.state end as activity_state, sp.current_question_index, sp.total_questions,
          sp.operation_results, sp.historical_knowledge_results, sp.question_runtime, outcomes.summary as outcome_summary
        from socrato.activity_group_assignments aga
        join socrato.activities a on a.id = aga.activity_id
        left join lateral (
          select p.* from socrato.student_progress p
          where p.activity_id = a.id and p.student_id = s.id and p.group_id = g.id
          order by p.updated_at desc, p.session_id desc limit 1
        ) sp on true
        left join socrato.student_outcomes outcomes on outcomes.session_id = sp.session_id
        where aga.group_id = g.id and a.teacher_id = ${teacher.id}
          and (a.publication_status = 'published' or (${activityId ?? null}::text is not null and a.publication_status in ('suspended', 'archived')))
          and (aga.id not like 'personal-%' or aga.id = 'personal-' || a.id || '-' || s.id)
          and (${activityId ?? null}::text is null or a.id = ${activityId ?? null})
        order by (outcomes.summary is not null) desc, sp.completed_at desc nulls last, sp.updated_at desc nulls last, a.published_at desc
        limit 1
      ) activity on true
      where s.id = ${studentId} and g.id = ${groupId} and g.teacher_id = ${teacher.id} and s.archived_at is null
      limit 1
    `;
    const student = rows[0];
    if (!student || (activityId && student.activity_id !== activityId)) return null;
    const operationLabels = new Map<string, string>(INTELLECTUAL_OPERATIONS.map(({ id, officialLabel }) => [id, officialLabel]));
    operationLabels.set("characterize_period", "Caractériser une période");
    const knowledgeLabels = new Map((student.activity_notion_ids ?? []).flatMap((notionId) => HISTORICAL_KNOWLEDGE_CATALOG[notionId] ?? []).map(({ id, label }) => [id, label]));
    const knowledge = new Map<string, StoredStudentResult>();
    for (const item of student.question_runtime?.length ? [] : storedResults(student.historical_knowledge_results, knowledgeLabels)) {
      const id = canonicalHistoricalKnowledgeId(item.id);
      mergeStoredResult(knowledge, { ...item, id, label: knowledgeLabels.get(id) ?? item.label });
    }
    const questions = new Map(createCatalogLearningSessionQuestions(student.question_ids ?? []).questions.map((question) => [question.id, question]));

    for (const runtime of student.question_runtime ?? []) {
      if (runtime.status !== "completed") continue;
      const question = questions.get(runtime.questionId);
      if (!question) continue;
      for (const rawId of question.historicalKnowledgeIds) {
        const id = canonicalHistoricalKnowledgeId(rawId);
        const demonstrated = runtime.lastAnalysis?.demonstratedKnowledgeIds?.some((candidate) => canonicalHistoricalKnowledgeId(candidate) === id) ?? false;
        const status: StoredStudentResultStatus = !demonstrated ? "covered"
          : runtime.lastAnalysis?.historicalAccuracy === "demonstrated" ? runtime.attemptNumber <= 1 && runtime.hintLevel === 0 ? "mastered" : "consolidate"
          : runtime.lastAnalysis?.historicalAccuracy === "partial" ? "consolidate" : "needs_work";
        mergeStoredResult(knowledge, { id, label: knowledgeLabels.get(id) ?? id, status });
      }
    }
    const saved = storedResults(student.operation_results, operationLabels);
    const { operations, operationExamples } = operationPortrait(
      saved.length ? saved : storedResults(parseSummary(student.outcome_summary)?.operationResults, operationLabels),
      student.question_runtime ?? [], questions, operationLabels,
    );
    const summaryDetails = getSharedSummaryDetails({
      consolidationTargets: summaryStrings(student.outcome_summary, "consolidationTargets"),
      readingAdvice: summaryText(student.outcome_summary, "readingAdvice") ?? undefined,
      questionRuntime: student.question_runtime,
      genericResultLabels: [...operations, ...knowledge.values()].map(({ label }) => label),
    });
    const consolidatedKey = consolidatedStrategyKey(student.outcome_summary);
    return {
      id: student.student_id,
      displayLabel: student.display_alias,
      groupId: student.group_id,
      groupName: student.group_name,
      assignedActivityTitle: student.activity_title ? activityTitleWithoutStudentIdentity(student.activity_title) : null,
      activityState: student.activity_state ?? "not_started",
      progressPercentage: studentProgressPercentage(student.activity_state === "completed", student.current_question_index, student.total_questions),
      strengths: getSharedStrengths({
        savedStrengths: summaryStrings(student.outcome_summary, "strengths"),
        questionRuntime: student.question_runtime,
        questionIds: student.question_ids ?? [],
        operationLabels: Object.fromEntries(operationLabels),
      }),
      consolidationTargets: [...new Set([
        ...summaryDetails.consolidationTargets,
        ...(summaryDetails.readingAdvice ? [summaryDetails.readingAdvice] : []),
      ])].filter((target) => getConsolidationStrategyKey(target) !== consolidatedKey),
      operations,
      historicalKnowledge: [...knowledge.values()],
      operationExamples,
      teacher,
      groups: await listStoredTeacherGroups(teacher.id),
    };
  } catch { return null; }
}
