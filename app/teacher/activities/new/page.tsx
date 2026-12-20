import { ActivityPicker } from "./individual-creator";
import { individualQuestions } from "@/lib/teacher-activity-creator/individual";
import { notFound } from "next/navigation";
import { requireTeacherActor } from "@/lib/authentication/teacher-session";
import { getStoredTeacherStudentDetail, listStoredTeacherGroups } from "@/lib/server/teacher-groups";
import { getStoredTeacherActivityForEditing } from "@/lib/server/teacher-activities";
import { isLocalActivityCreatorEnabled, LocalActivityCreatorProvider } from "@/lib/teacher-activity-creator";
import { TeacherActivityCreatorView } from "./teacher-activity-creator-view";
import { CAUSES_CONSEQUENCES_LEARNING_QUESTION_ID } from "@/lib/teacher-activity-creator/intellectual-operation-learning";
import "./teacher-activity-creator.css";
import "./student-preview-frame.css";

export const dynamic = "force-dynamic";

export default async function TeacherActivityCreatorPage({ searchParams }: { searchParams: Promise<{ questionId?: string; edit?: string | string[]; consolidationStudent?: string; consolidationGroup?: string; operation?: string; knowledge?: string; mode?: string; understand?: string; groups?: string | string[] }> }) {
  if (!isLocalActivityCreatorEnabled()) notFound();
  const teacher = await requireTeacherActor();
  const requested = await searchParams;
  if (requested.mode === "classroom") {
    const catalog = await new LocalActivityCreatorProvider().getCatalog();
    return <ActivityPicker key="classroom" classroomMode questions={individualQuestions(catalog)} />;
  }
  const requestedEdit = requested.edit;
  const editId = typeof requestedEdit === "string" ? requestedEdit : requestedEdit?.[0];
  if (editId?.startsWith("activity-personal-")) notFound();
  const [storedGroups, editingActivity] = await Promise.all([
    listStoredTeacherGroups(teacher.id),
    editId && /^activity-[a-z0-9-]+$/.test(editId) ? getStoredTeacherActivityForEditing(teacher.id, editId) : Promise.resolve(null),
  ]);
  const catalog = await new LocalActivityCreatorProvider().getCatalog(editingActivity?.question_ids);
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
    return <ActivityPicker key={groupId + "/" + id} target={{ studentId: id, groupId, displayLabel }}
      groupName={storedGroups.find(g => g.id === groupId)?.name ?? ""}
      questions={individualQuestions(personalCatalog)} initialId={requested.questionId} />;
  }
  const initialQuestionId = catalog.questions.find((question) => question.id === requested.questionId && question.format === "development-150" && (question.status === "approved" || question.status === "ready-for-review"))?.id ?? null;
  const initialUnderstandingOperationId = !consolidationTarget && requested.understand === "causes_and_consequences" ? requested.understand : null;
  const requestedGroupIds = (Array.isArray(requested.groups) ? requested.groups : requested.groups ? [requested.groups] : []).filter((id) => storedGroups.some((group) => group.id === id));
  const groupEdit = editId?.startsWith("activity-group-");
  if (editId && !editingActivity) notFound();
  if (groupEdit || (!editId && !initialUnderstandingOperationId && requested.mode !== "advanced")) {
    if (requested.groups !== undefined && !requestedGroupIds.length) notFound();
    const initialGroups = editingActivity?.targeted_group_ids ?? requestedGroupIds;
    return <ActivityPicker key={editId ?? "groups:" + initialGroups.join(",") + ":" + (initialQuestionId ?? "")}
      groups={storedGroups} initialGroups={initialGroups} initialId={initialQuestionId ?? undefined}
      editing={editingActivity ? { id: editingActivity.id, title: editingActivity.title, ids: editingActivity.question_ids } : undefined}
      questions={individualQuestions(catalog)} />;
  }
  return <TeacherActivityCreatorView initialQuestionId={initialQuestionId} initialTargetGroupIds={initialUnderstandingOperationId ? requestedGroupIds : null} initialUnderstandingOperationId={initialUnderstandingOperationId} editingActivity={editingActivity ? { id: editingActivity.id, title: editingActivity.title, workType: editingActivity.work_type, notionIds: editingActivity.notion_ids, operationId: editingActivity.operation_id, questionIds: editingActivity.question_ids, targetedGroupIds: editingActivity.targeted_group_ids, publishedAt: editingActivity.published_at.toISOString() } : null} catalog={{
    ...catalog,
    groups: storedGroups.map(({ id, name }) => ({ id, name })),
  }} />;
}
