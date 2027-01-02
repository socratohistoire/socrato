import { revisionEvidence } from "../history-revisions/evidence.ts";
import { suggestedExercises, exerciseTitle } from "../history-revisions/suggestions.ts";
import { dashboardGuidance } from "./section-a-report.ts";
import type { PedagogicalSummary } from "../pedagogical-session-engine/types.ts";
import type { StudentLearningSessionData } from "../student-learning-session/types.ts";
import { dashboardStatus } from "../student-activity-outcomes/browser-store.ts";
import { getSecondaryFourKnowledgeHeading } from "../pedagogical-reference/secondary-four.ts";
import { HISTORICAL_KNOWLEDGE_CATALOG } from "./historical-knowledge-catalog.ts";
import type { StudentDashboardData } from "./types.ts";

// Le même identifiant de démonstration peut servir à plusieurs aperçus.
// Construire le tableau à partir de cette seule séance, sans lire les résultats enregistrés.
export function createPreviewDashboard(data: Pick<StudentLearningSessionData,
  "activityTitle" | "historicalPeriod" | "notionId" | "notionTitle" | "questions">,
  outcome: PedagogicalSummary,
  questionStates?: import("../pedagogical-session-engine/types.ts").PedagogicalSessionState["questionStates"],
): StudentDashboardData {
  const { activityTitle, historicalPeriod, notionId, notionTitle, questions } = data;
  const labels = new Map(questions.flatMap(question => question.intellectualOperations.map(op => [op.id, op.label] as const)));
  const knowledge = new Map((HISTORICAL_KNOWLEDGE_CATALOG[notionId] ?? []).map(item => [item.id, item.label]));
  const id = "preview";
  const evidence = revisionEvidence(questions.map(q => q.id), questionStates);
  return {
    source: "local_demo", defaultActivityId: id, selectedActivityId: id,
    notions: [{ id: notionId, title: notionTitle, description: "", historicalPeriod }],
    activities: [{
      revisionEvidence: evidence,
      revisionTitles: suggestedExercises([], evidence).map(exerciseTitle),
      id, activityTitle, historicalPeriod, notionIds: [notionId],
      activityType: questions.some(q => q.format === "development-150") ? "development" : "revision",
      origin: "teacher_assigned", publicationDate: "", durationMinutes: 0,
      activityStatus: "completed", progressPercentage: 100, isRecent: false, actionHref: "#bilan",
      operations: outcome.operationResults.map(({ id, status }) => ({
        id, label: labels.get(id) ?? "Opération travaillée", status: dashboardStatus(status),
      })),
      historicalKnowledgeIds: outcome.historicalKnowledgeResults.map(item => item.id),
      historicalKnowledge: outcome.historicalKnowledgeResults.map(({ id, status }) => ({
        id, label: knowledge.get(id) ?? getSecondaryFourKnowledgeHeading(id)?.officialLabel ?? notionTitle, status: dashboardStatus(status),
      })),
      summary: {
        ...dashboardGuidance(questions, questionStates),
        state: "local_demo_structured", strengths: outcome.strengths,
        consolidationTargets: outcome.consolidationTargets, readingAdvice: outcome.readingAdvice,
        recommendation: outcome.recommendation?.label ?? null, consolidationActivity: null,
        recommendedOperationIds: outcome.recommendation?.targetOperationIds,
        recommendedHistoricalKnowledgeIds: outcome.recommendation?.targetHistoricalKnowledgeIds,
        consolidationProgress: null,
      },
    }],
  };
}
