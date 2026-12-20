import { introductoryHints } from "../pedagogical-reference/section-a/index.ts";
import { firstWorldWarHintSequence } from "../pedagogical-reference/first-world-war-evaluation.ts";
import { britishEmpireHintSequence } from "../pedagogical-reference/british-empire-evaluation.ts";
import { domesticPolicyGuide } from "../pedagogical-reference/domestic-policy-evaluation.ts";
import type { LearningSessionQuestion, StudentLearningSessionData } from "../student-learning-session/types.ts";
import type { ExplicitHintLevel, PedagogicalQuestionDefinition, PedagogicalSessionDefinition } from "./types.ts";

export function createHintSequence(question: LearningSessionQuestion): Record<ExplicitHintLevel, string> {
  const policy = domesticPolicyGuide(question.id);
  if (policy) return { ...policy.hints };
  const hints = britishEmpireHintSequence(question.id) ?? firstWorldWarHintSequence(question.id)
    ?? introductoryHints(question.id, question.documentRelations.map(d => d.documentId));
  if (hints) return hints;
  return {
    1: question.localHint,
    2: question.primaryOperationId === "causal_connections"
      ? "Quel lien permet de passer de la cause à son effet dans la situation étudiée?"
      : question.documentRelations.length === 0
        ? "Découpe la question en éléments simples : réponds d’abord à la première partie, puis ajoute chacun des éléments demandés. Appuie-toi sur tes connaissances sans chercher de document."
        : question.documentRelations.length === 1
          ? `${question.localHint} Ensuite, explique en une phrase comment l’élément observé répond à la question, sans recopier le document.`
          : `${question.localHint} Ensuite, compare ou relie les éléments relevés pour répondre précisément à la question, sans recopier les documents.`,
  };
}

function questionDefinition(question: LearningSessionQuestion, notionId: string): PedagogicalQuestionDefinition {
  return {
    id: question.id,
    notionId,
    questionPrompt: question.prompt,
    instruction: question.instruction,
    primaryOperationId: question.primaryOperationId,
    operationIds: question.intellectualOperations.map(({ id }) => id),
    historicalKnowledgeIds: [...question.historicalKnowledgeIds],
    documentIds: question.documentRelations.map(({ documentId }) => documentId),
    requiredDocumentIds: question.requiredDocumentIds ?? question.documentRelations.map(({ documentId }) => documentId),
    maxAttempts: question.maxAttempts,
    writingMethod: question.format === "development-150" ? "ARP" : undefined,
    hintSequence: createHintSequence(question),
  };
}

export function createDemoPedagogicalDefinition(data: StudentLearningSessionData): PedagogicalSessionDefinition {
  return {
    sessionId: data.id,
    activityId: data.activityId,
    notionId: data.notionId,
    dashboardHref: data.dashboardHref,
    questions: data.questions.map((question) => questionDefinition(question, question.individualContext?.notionId ?? data.notionId)),
  };
}
