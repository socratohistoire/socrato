import { isArchivedActivityQuestion } from "@/lib/pedagogical-reference/question-catalog";
import { isGuidance } from "@/lib/teacher-activity-creator/guidance";
import { teacherSectionCChoice } from "@/lib/server/section-c-method";
import { HistoryWorkspace } from "@/app/teacher/history-workspace";
import { ActivityPicker } from "./individual-creator";
import { individualQuestions } from "@/lib/teacher-activity-creator/individual";
import { notFound, redirect } from "next/navigation";
import { requireTeacherActor } from "@/lib/authentication/teacher-session";
import { getStoredTeacherStudentDetail, listStoredTeacherGroups } from "@/lib/server/teacher-groups";
import { getStoredTeacherActivityForEditing } from "@/lib/server/teacher-activities";
import { isLocalActivityCreatorEnabled, LocalActivityCreatorProvider } from "@/lib/teacher-activity-creator";
import { TeacherActivityCreatorView } from "./teacher-activity-creator-view";
import { CAUSES_CONSEQUENCES_LEARNING_QUESTION_ID } from "@/lib/teacher-activity-creator/intellectual-operation-learning";
import "./teacher-activity-creator.css";
import "./student-preview-frame.css";

export const dynamic = "force-dynamic";

export default async function TeacherActivityCreatorPage({ searchParams }: { searchParams: Promise<{ copy?: string; reuse?: string; questionId?: string; edit?: string | string[]; consolidationStudent?: string; consolidationGroup?: string; operation?: string; knowledge?: string; mode?: string; understand?: string; groups?: string | string[] }> }) {
  if (!isLocalActivityCreatorEnabled()) notFound();
  const teacher = await requireTeacherActor();
  const requested = await searchParams;
  const planChoice = await teacherSectionCChoice(teacher.id);
  if (requested.mode === "classroom") {
    const catalog = await new LocalActivityCreatorProvider().getCatalog();
    return <ActivityPicker key="classroom" classroomMode questions={individualQuestions(catalog)} planChoice={planChoice} />;
  }
  const requestedEdit = requested.edit;
  const editId = typeof requestedEdit === "string" ? requestedEdit : requestedEdit?.[0];
  if (editId?.startsWith("activity-personal-")) notFound();
  const sourceId = requested.copy ?? requested.reuse;
  if (sourceId !== undefined && (typeof sourceId !== "string" || !/^activity-[a-z0-9-]+$/.test(sourceId) || editId)) notFound();
  const guidanceId = editId || sourceId;
  if (guidanceId && isGuidance(guidanceId)) {
    redirect("/teacher/activities/intellectual-operations?" + (editId ? "edit" : "copy") + "=" + encodeURIComponent(guidanceId));
  }
  if (requested.understand && !editId) redirect("/teacher/activities/intellectual-operations");
  const [storedGroups, editingActivity] = await Promise.all([
    listStoredTeacherGroups(teacher.id),
    editId && /^activity-[a-z0-9-]+$/.test(editId) ? getStoredTeacherActivityForEditing(teacher.id, editId) : sourceId ? getStoredTeacherActivityForEditing(teacher.id, sourceId) : Promise.resolve(null),
  ]);
  const wrap = (content: React.ReactNode) => <HistoryWorkspace section="create" teacher={teacher} groups={storedGroups}>{content}</HistoryWorkspace>;
  const retainedIds = editingActivity?.question_ids.filter(id => !isArchivedActivityQuestion(id)) ?? [];
  const catalog = await new LocalActivityCreatorProvider().getCatalog(retainedIds);
  if (sourceId) {
    if (!editingActivity) notFound();
    const questions = individualQuestions(catalog);
    const available = new Set(questions.map(q => q.id));
    if (!retainedIds.every(id => available.has(id))) notFound();
    return wrap(<ActivityPicker planChoice={planChoice} key={(requested.reuse ? "reuse:" : "copy:") + sourceId}
      groups={storedGroups} initialGroups={[]} questions={questions}
      seed={{ sourceId, title: requested.reuse ? editingActivity.title : ("Copie de " + editingActivity.title).slice(0,150),
        ids: retainedIds, assign: !!requested.reuse && retainedIds.length === editingActivity.question_ids.length }}/>);
  }
  const safeTargetIds = requested.consolidationStudent && requested.consolidationGroup
    && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(requested.consolidationStudent)
    && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(requested.consolidationGroup);
  const consolidationTarget = safeTargetIds
    ? await getStoredTeacherStudentDetail(teacher, requested.consolidationGroup!, requested.consolidationStudent!)
    : null;
  if (requested.consolidationStudent !== undefined || requested.consolidationGroup !== undefined) {
    if (!consolidationTarget || editId) notFound();
    const { id, groupId, displayLabel } = consolidationTarget;
    const personalCatalog = { ...catalog, questions: catalog.questions.filter(({ id }) => id !== CAUSES_CONSEQUENCES_LEARNING_QUESTION_ID) };
    return wrap(<ActivityPicker planChoice={planChoice} key={groupId + "/" + id} target={{ studentId: id, groupId, displayLabel }}
      groupName={storedGroups.find(g => g.id === groupId)?.name ?? ""}
      questions={individualQuestions(personalCatalog)} initialId={requested.questionId} />);
  }
  const initialQuestionId = catalog.questions.find((question) => question.id === requested.questionId && question.format === "development-150" && (question.status === "approved" || question.status === "ready-for-review"))?.id ?? null;
  const requestedGroupIds = (Array.isArray(requested.groups) ? requested.groups : requested.groups ? [requested.groups] : []).filter((id) => storedGroups.some((group) => group.id === id));
  const groupEdit = editId?.startsWith("activity-group-");
  if (editId && !editingActivity) notFound();
  if (groupEdit || (!editId && requested.mode !== "advanced")) {
    if (requested.groups !== undefined && !requestedGroupIds.length) notFound();
    const initialGroups = editingActivity?.targeted_group_ids ?? requestedGroupIds;
    return wrap(<ActivityPicker planChoice={planChoice} key={editId ?? "groups:" + initialGroups.join(",") + ":" + (initialQuestionId ?? "")}
      groups={storedGroups} initialGroups={initialGroups} initialId={initialQuestionId ?? undefined}
      editing={editingActivity ? { id: editingActivity.id, title: editingActivity.title, ids: retainedIds, method: editingActivity.section_c_method ?? "arp" } : undefined}
      questions={individualQuestions(catalog)} />);
  }
  return wrap(<TeacherActivityCreatorView initialQuestionId={initialQuestionId} editingActivity={editingActivity ? { id: editingActivity.id, title: editingActivity.title, workType: editingActivity.work_type, notionIds: editingActivity.notion_ids, operationId: editingActivity.operation_id, questionIds: retainedIds, targetedGroupIds: editingActivity.targeted_group_ids, publishedAt: editingActivity.published_at.toISOString() } : null} catalog={{
    ...catalog,
    groups: storedGroups.map(({ id, name }) => ({ id, name })),
  }} />);
}
