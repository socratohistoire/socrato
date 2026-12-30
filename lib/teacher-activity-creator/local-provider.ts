import { questionTarget } from "../history-revisions/content/targets.ts";
import { ACTE_UNION_CAUSAL_PILOT_DOCUMENTS, ACTE_UNION_DOCUMENTS } from "../student-learning-session/document-catalog.ts";
import { ACTE_UNION_1840_1841_SHORT_ANSWER_QUESTION, PEDAGOGICAL_QUESTION_CATALOG, BRITISH_NORTH_AMERICA_ACT_BROWN_COALITION_QUESTION } from "../pedagogical-reference/question-catalog.ts";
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
  "question:acte-union:multiple-choice-004",
  "question:acte-union:document-interpretation-006",
  "question:acte-union:multiple-choice-006",
  "question:acte-union:multiple-choice-007",
  "question:acte-union:document-interpretation-005",
  "question:acte-union:multiple-choice-001",
  "question:acte-union:short-answer-001",
  "question:acte-union:multiple-choice-005",
  "question:acte-union:document-interpretation-007",
  "question:acte-union:multiple-choice-008",
  "question:gouvernement-responsable:short-answer-003",
  "question:gouvernement-responsable:document-interpretation-003",
  "question:gouvernement-responsable:document-interpretation-004",
  "question:gouvernement-responsable:short-answer-004",
  "question:gouvernement-responsable:short-answer-006",
]);

export class LocalActivityCreatorProvider {
  constructor(private readonly environment = process.env.NODE_ENV) {}

  async getCatalog(existingQuestionIds: readonly string[] = []): Promise<ActivityCreatorCatalog> {
    if (!isLocalActivityCreatorEnabled(this.environment)) {
      throw new Error("The local activity-creator provider is disabled in production.");
    }
    const dashboard = createLocalTeacherDashboardData();
    // Les anciennes activités peuvent encore demander le discours de Brown sous son ancienne notion.
    const questions = PEDAGOGICAL_QUESTION_CATALOG
      .filter(({ id }) => questionTarget(id) && (!retiredQuestions.has(id) || existingQuestionIds.includes(id)))
      .map(question => question.id === BRITISH_NORTH_AMERICA_ACT_BROWN_COALITION_QUESTION.id && existingQuestionIds.includes(question.id)
        ? { ...question, relatedKnowledgeHeadingIds: [...question.relatedKnowledgeHeadingIds, "gouvernement-responsable"] }
        : question);
    if (existingQuestionIds.includes(ACTE_UNION_1840_1841_SHORT_ANSWER_QUESTION.id)) {
      questions.push(ACTE_UNION_1840_1841_SHORT_ANSWER_QUESTION);
    }
    return {
      source: "local_demo",
      groups: dashboard.groups.map(({ id, name }) => ({ id, name })),
      notions: SECONDARY_FOUR_NOTIONS,
      operations: INTELLECTUAL_OPERATIONS.map(({ id, officialLabel }) => ({ id, label: officialLabel })),
      documents: [...ACTE_UNION_CAUSAL_PILOT_DOCUMENTS, ...ACTE_UNION_DOCUMENTS, ...INTELLECTUAL_OPERATION_LEARNING_DOCUMENTS],
      questions: [...questions, CAUSES_CONSEQUENCES_LEARNING_QUESTION],
    };
  }
}
