import { GuidanceLesson } from "@/app/components/history-guidance/lesson";
import { guidancePlan } from "@/lib/teacher-activity-creator/guidance";
import { requireTeacherActor } from "@/lib/authentication/teacher-session";
import { individualQuestions, individualSelection } from "@/lib/teacher-activity-creator/individual";
import { domesticPolicyGuide } from "@/lib/pedagogical-reference/domestic-policy-evaluation";
import { acteUnionAccompaniment, acteUnionRequiredDocuments } from "@/lib/pedagogical-reference/acte-union-evaluation";
import { SECONDARY_FOUR_PERIODS } from "@/lib/pedagogical-reference/secondary-four";
import { isArchivedActivityQuestion } from "@/lib/pedagogical-reference/question-catalog";
import { notFound, redirect } from "next/navigation";
import { StudentLearningSessionView } from "@/app/eleve/activite/[activityId]/session-view";
import { URBAN_DEVELOPMENT_QUESTION } from "@/lib/pedagogical-reference/milieux-urbains-development";
import { sectionAGuide } from "@/lib/pedagogical-reference/section-a";
import { createCatalogLearningSessionQuestions, createDemoStudentLearningSession } from "@/lib/student-learning-session/demo-provider";
import { createLocalActivityPreview, getEligibleActivityQuestions, LocalActivityCreatorProvider, type ActivityConfiguration, type WorkType } from "@/lib/teacher-activity-creator";
import "../../../../eleve/activite/[activityId]/session.css";
import "./student-preview.css";

export default async function StudentActivityPreviewPage({ searchParams }: { searchParams: Promise<{ sectionCMethod?: string; guidance?: string; fromReport?: string; individual?: string; notion?: string; notions?: string; title?: string; variant?: string; workType?: string; operation?: string; questionIds?: string; questionNumber?: string; published?: string; embedded?: string; activityId?: string; publishedActivityId?: string; classroom?: string; apiUnavailable?: string }> }) {
  const { sectionCMethod, guidance, fromReport, individual, notion = "acte-union", notions, title, variant, workType, operation, questionIds, questionNumber, published, embedded, activityId, publishedActivityId, classroom, apiUnavailable } = await searchParams;
  const data = createDemoStudentLearningSession("demo-activity-acte-union", notion, "teacher-assigned");
  if (!data) notFound();
  if (sectionCMethod === "schema") data.sectionCMethod = "schema";
  const requestedIds = questionIds?.split(",").filter(id => id && !isArchivedActivityQuestion(id)) ?? [];
  if (questionIds && !requestedIds.length) redirect(individual === "classroom" ? "/teacher/activities/new?mode=classroom" : "/teacher/activities/new");
  const isClassroom = individual === "classroom";
  if (isClassroom || individual === "1" || individual === "group") {
    await requireTeacherActor();
    const bank = individualQuestions(await new LocalActivityCreatorProvider().getCatalog());
    const selection = individualSelection(bank, requestedIds, individual === "group" ? "Révision" : undefined);
    if (!selection) notFound();
    const session = createCatalogLearningSessionQuestions(requestedIds, true);
    const id = "preview-individual-" + crypto.randomUUID();
    const question = session.questions[0];
    const plan = guidance==="1" && requestedIds.length===1 && question ? guidancePlan(question.primaryOperationId,question.id) : undefined;
    if (guidance==="1" && !plan) notFound();
    const back = "/teacher/activities/intellectual-operations?question=" + encodeURIComponent(requestedIds[0]);
    const resumeExample = fromReport === "reprise" && individual === "group" && session.questions.length === 2;
    const transfer = <StudentLearningSessionView key={id} teacherPreviewExitHref={plan ? back : undefined} previewNavigation={!isClassroom && requestedIds.length > 1} teacherApiTest classroomMode={isClassroom} teacherPreview={!isClassroom} persistProgress={false} data={{
      ...data, id, activityId: id,
      dashboardHref: plan ? back : isClassroom ? "/teacher/activities/new?mode=classroom"
        : resumeExample ? "/admin/revisions/apercu-bilan?activity=en-cours#activite"
        : fromReport === "1" ? "/admin/revisions/apercu-bilan?etape=nouvelle" : data.dashboardHref,
      progress: resumeExample ? {
        schemaVersion: 2, studentId: "preview", groupId: "preview", sessionId: id, activityId: id,
        notionId: selection.notionIds[0], state: "in_progress", currentQuestionIndex: 1, totalQuestions: 2,
        completedQuestionIds: [question.id], operationResults: [], historicalKnowledgeResults: [],
        questionRuntime: [{ questionId: question.id, status: "completed", resultStatus: "mastered",
          attemptNumber: 1, hintLevel: 0, hintRequestCount: 0, nonExploitableCount: 0 }],
        startedAt: "2026-12-15T15:00:00Z", updatedAt: "2026-12-15T15:05:00Z", completedAt: null,
      } : undefined,
      activityTitle: plan ? "Je réinvestis · " + plan.label : isClassroom ? "Mode classe" : ((individual === "group" || fromReport === "1") && title?.trim()) || selection.title, sectionBScope: id,
      notionId: selection.notionIds[0], notionTitle: session.questions[0].individualContext!.title,
      questions: session.questions, documentCatalog: session.documents,
    }} />;
    return plan ? <GuidanceLesson plan={plan} back={back}>{transfer}</GuidanceLesson> : transfer;
  }
  const catalog = await new LocalActivityCreatorProvider().getCatalog(requestedIds);
  const selectedWorkType: WorkType = workType === "enrichment" || workType === "development" ? workType : "revision";
  const config: ActivityConfiguration = {
    title: title?.trim() || data.activityTitle,
    durationMinutes: 10,
    questionCount: 1,
    selectedGroupIds: [],
    workType: selectedWorkType,
    notionIds: notions?.split(",").filter(Boolean) ?? [notion],
    operationId: operation?.trim() || null,
    questionValidated: false,
  };
  const eligibleQuestions = getEligibleActivityQuestions(config, catalog);
  const variants = requestedIds.length > 0
    ? requestedIds.map((id) => eligibleQuestions.findIndex((question) => question.id === id)).filter((index) => index >= 0)
    : [Number.parseInt(variant ?? "0", 10) || 0];
  const previews = variants.map((previewVariant) => createLocalActivityPreview(config, catalog, previewVariant));
  // Les questions à deux indices utilisent directement les mêmes paramètres que l’activité assignée.
  const guidedIds = previews.flatMap(({ questionId }) => questionId && (sectionAGuide(questionId) || questionId === URBAN_DEVELOPMENT_QUESTION.id) ? [questionId] : []);
  const guidedQuestions = new Map(createCatalogLearningSessionQuestions(guidedIds).questions.map(question => [question.id, question]));
  const questions = previews.map((preview, index) => ({
    id: preview.questionId ?? `teacher-preview-${variants[index] ?? index}`,
    format: preview.format,
    type: preview.causalChainInteraction ? "interactive_causal_chain" as const
      : preview.format === "interactive-timeline" ? "interactive_timeline" as const
      : preview.format === "interactive-association" ? "interactive_association" as const
      : preview.format === "multiple-choice" ? "multiple_choice" as const
      : preview.documents.length > 0 ? "question_with_documents" as const
      : "question_without_documents" as const,
    number: requestedIds.length === 1 ? Math.max(1, Number.parseInt(questionNumber ?? "1", 10) || 1) : index + 1,
    prompt: preview.question,
    instruction: preview.instruction,
    vocabularyNote: eligibleQuestions[variants[index]]?.vocabularyNote,
    developmentContext: eligibleQuestions[variants[index]]?.developmentContext,
    primaryOperationId: preview.operationId,
    featuredDocumentId: preview.documents[0]?.id,
    intellectualOperations: [{ id: preview.operationId, label: preview.operationLabel }],
    historicalKnowledgeIds: [...new Set([...preview.historicalKnowledgeIds, ...preview.documents.flatMap((document) => document.historicalKnowledgeIds)])],
    documentRelations: preview.documents.map(({ id }, index) => ({ documentId: id, displayOrder: index + 1 })),
    requiredDocumentIds: guidedQuestions.get(preview.questionId ?? "")?.requiredDocumentIds ?? domesticPolicyGuide(preview.questionId ?? "")?.requiredDocumentIds ?? acteUnionRequiredDocuments(preview.questionId ?? "") ?? preview.documents.map(({ id }) => id),
    localHint: guidedQuestions.get(preview.questionId ?? "")?.localHint ?? domesticPolicyGuide(preview.questionId ?? "")?.hints[1] ?? acteUnionAccompaniment(preview.questionId ?? "")?.hint ?? preview.instruction,
    initialMessages: [{ id: `teacher-preview-welcome-${index}`, author: "socrato" as const, content: preview.guidance[0] }],
    answerOptions: preview.answerOptions,
    answerExplanation: preview.answerExplanation,
    evaluationGuide: guidedQuestions.get(preview.questionId ?? "")?.evaluationGuide ?? (preview.answerExplanation ? { expectedAnswer: preview.answerExplanation, commonErrors: [] } : undefined),
    timelineInteraction: preview.timelineInteraction,
    associationInteraction: preview.associationInteraction,
    causalChainInteraction: preview.causalChainInteraction,
  }));
  const documentCatalog = Array.from(new Map(previews.flatMap(({ documents }) => documents).map((document) => [document.id, document])).values());
  const preview = previews[0];
  if (!preview) notFound();
  const previewPeriod = SECONDARY_FOUR_PERIODS.find(({ id }) => id === catalog.notions.find(({ id }) => id === notion)?.periodId);
  const resolvedActivityId = published === "1" && (activityId || publishedActivityId) ? (activityId || publishedActivityId)! : data.activityId;
  const showStudentHeader = classroom === "1" && questions.some(question => ["question:acte-de-l-amerique-du-nord-britannique:union-federation-change", "question:transversal:chronology-1867", "question:acte-de-l-amerique-du-nord-britannique:map-choice-1867"].includes(question.id));
  const hasDevelopmentContext = questions.some(({ developmentContext }) => Boolean(developmentContext));
  return <div className={`student-preview-surface${hasDevelopmentContext ? " student-preview-surface--section-c" : ""}${questions.some(question => question.id === "question:acte-de-l-amerique-du-nord-britannique:union-federation-change") ? " student-preview-surface--constitution" : ""}${showStudentHeader ? " student-preview-surface--activity" : ""}${classroom === "1" ? " student-preview-surface--classroom" : ""}${embedded === "1" ? " student-preview-surface--embedded" : ""}`}><StudentLearningSessionView classroomMode={classroom === "1"} teacherApiTest forceReferenceCorrection={apiUnavailable === "1"} teacherPreview={classroom !== "1" && embedded !== "1" && published !== "1"} persistProgress={published === "1"} data={{ ...data, historicalPeriod: previewPeriod ? { startYear: previewPeriod.startYear, endYear: previewPeriod.endYear ?? undefined } : data.historicalPeriod, id: resolvedActivityId, activityId: resolvedActivityId, activityTitle: config.title, notionId: notion, notionTitle: preview.notionTitle, questions, documentCatalog, dashboardHref: `/eleve/tableau-de-bord?activity=${encodeURIComponent(resolvedActivityId)}#activite` }} /></div>;
}
