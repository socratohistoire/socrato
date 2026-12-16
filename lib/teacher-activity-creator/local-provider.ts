import { ACTE_UNION_CAUSAL_PILOT_DOCUMENTS, ACTE_UNION_DOCUMENTS } from "../student-learning-session/document-catalog.ts";
import { PEDAGOGICAL_QUESTION_CATALOG } from "../pedagogical-reference/question-catalog.ts";
import { INTELLECTUAL_OPERATIONS } from "../pedagogical-reference/intellectual-operations.ts";
import { createLocalTeacherDashboardData } from "../teacher-dashboard/local-provider.ts";
import { SECONDARY_FOUR_NOTIONS } from "./secondary-four-notions.ts";
import type { ActivityCreatorCatalog } from "./types.ts";
import { isTeacherAuthenticationEnabled } from "../supabase/config.ts";
import { CAUSES_CONSEQUENCES_LEARNING_QUESTION, INTELLECTUAL_OPERATION_LEARNING_DOCUMENTS } from "./intellectual-operation-learning.ts";

export function isLocalActivityCreatorEnabled(environment = process.env.NODE_ENV) {
  return environment !== "production" || isTeacherAuthenticationEnabled();
}

// Conserver ces identifiants pour la lecture et la modification des activités déjà assignées.
const retiredQuestions = new Set([
  "question:acte-union:document-interpretation-005",
  "question:acte-union:multiple-choice-001",
  "question:acte-union:short-answer-001",
  "question:acte-union:multiple-choice-005",
  "question:acte-union:document-interpretation-007",
  "question:acte-union:multiple-choice-008",
]);

export class LocalActivityCreatorProvider {
  constructor(private readonly environment = process.env.NODE_ENV) {}

  async getCatalog(existingQuestionIds: readonly string[] = []): Promise<ActivityCreatorCatalog> {
    if (!isLocalActivityCreatorEnabled(this.environment)) {
      throw new Error("The local activity-creator provider is disabled in production.");
    }
    const dashboard = createLocalTeacherDashboardData();
    return {
      source: "local_demo",
      groups: dashboard.groups.map(({ id, name }) => ({ id, name })),
      notions: SECONDARY_FOUR_NOTIONS,
      operations: INTELLECTUAL_OPERATIONS.map(({ id, officialLabel }) => ({ id, label: officialLabel })),
      documents: [...ACTE_UNION_CAUSAL_PILOT_DOCUMENTS, ...ACTE_UNION_DOCUMENTS, ...INTELLECTUAL_OPERATION_LEARNING_DOCUMENTS],
      questions: [...PEDAGOGICAL_QUESTION_CATALOG.filter(({ id }) => !retiredQuestions.has(id) || existingQuestionIds.includes(id)), CAUSES_CONSEQUENCES_LEARNING_QUESTION],
    };
  }
}
