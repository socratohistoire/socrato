"use server";

import { requireTeacherActor } from "@/lib/authentication/teacher-session";
import { PEDAGOGICAL_QUESTION_CATALOG, getQuestionsForKnowledgeHeading } from "@/lib/pedagogical-reference";
import { sectionAGuide } from "@/lib/pedagogical-reference/section-a";
import { CAUSES_CONSEQUENCES_LEARNING_QUESTION } from "@/lib/teacher-activity-creator/intellectual-operation-learning";
import { createPedagogicalFeedback } from "@/lib/pedagogical-session-engine/feedback";
import { analyzeWithFallback } from "@/lib/pedagogical-session-engine/analyze-with-fallback";
import { LocalDeterministicResponseAnalyzer } from "@/lib/pedagogical-session-engine/local-analyzer";
import { createConfiguredOpenAIPedagogicalAnalyzer } from "@/lib/pedagogical-session-engine/openai-analyzer";
import { createPedagogicalQuestionDefinition } from "@/lib/pedagogical-session-engine/question-context";
import type { StudentResponse } from "@/lib/pedagogical-session-engine/types";
import { discardUnknownPedagogicalIds, validateStructuredAnalysis } from "@/lib/pedagogical-session-engine/validation";
import { createCatalogLearningSessionQuestions } from "@/lib/student-learning-session/demo-provider";

type TestRequest = { notionId: string; questionId: string; content: string; attemptNumber: number; priorTurn?: StudentResponse["priorTurn"] };

const TEST_NOTIONS = {
  "flux-migratoires": "Flux migratoires",
  "mouvement-syndical": "Mouvement syndical",
  "milieux-urbains": "Milieux urbains",
  "politique-interieure-canadienne": "Politique intérieure canadienne",
  "deuxieme-phase-d-industrialisation": "Deuxième phase d’industrialisation",
  "seconde-guerre-mondiale": "Seconde Guerre mondiale",
  "premiere-guerre-mondiale": "Première Guerre mondiale",
  "statut-du-canada-dans-l-empire-britannique": "Statut du Canada dans l’Empire britannique",
  "premiere-phase-d-industrialisation": "Première phase d’industrialisation",
  "exploitations-agricoles": "Exploitations agricoles",
  "industrie-forestiere": "Industrie forestière",
  "acte-union": "Acte d’Union",
  "economie-coloniale": "Économie coloniale",
  "gouvernement-responsable": "Gouvernement responsable",
  "affaires-indiennes": "Affaires indiennes",
  "acte-de-l-amerique-du-nord-britannique": "Acte de l’Amérique du Nord britannique",
  "relations-federales-provinciales": "Relations fédérales-provinciales",
  "politique-nationale": "Politique nationale",
  "migrations": "Migrations",
  "role-des-femmes": "Rôle des femmes",
  "presence-de-l-eglise-catholique": "Présence de l’Église catholique",
  "manifestations-socioculturelles": "Manifestations socioculturelles",
} as const;

export async function analyzeTeacherTestResponse(request: TestRequest) {
  try {
    await requireTeacherActor();
    if (process.env.SOCRATO_PEDAGOGICAL_ANALYZER !== "openai") {
      return { ok: false as const, error: "Socrato n’est pas activé dans la configuration actuelle." };
    }
    const written = sectionAGuide(request?.questionId);
    const canonical = written ? PEDAGOGICAL_QUESTION_CATALOG.find(q => q.id === request?.questionId)
      ?? (request?.questionId === CAUSES_CONSEQUENCES_LEARNING_QUESTION.id ? CAUSES_CONSEQUENCES_LEARNING_QUESTION : undefined) : undefined;
    const selectedNotion = canonical?.knowledgeHeadingId ?? request?.notionId;
    if (!Object.prototype.hasOwnProperty.call(TEST_NOTIONS, selectedNotion)) {
      return { ok: false as const, error: "Cette notion n’est pas encore prise en charge par le mode test enseignant." };
    }
    if (typeof request?.questionId !== "string" || typeof request?.content !== "string"
      || request.content.trim().length === 0 || request.content.length > 10_000
      || !Number.isInteger(request.attemptNumber) || request.attemptNumber < 1 || request.attemptNumber > 3) {
      return { ok: false as const, error: "Choisissez une question et écrivez une réponse à tester." };
    }
    const notionId = selectedNotion as keyof typeof TEST_NOTIONS;
    const notionTitle = TEST_NOTIONS[notionId];
    const ids = canonical ? [canonical.id] : getQuestionsForKnowledgeHeading(notionId).map(({ id }) => id);
    const catalog = createCatalogLearningSessionQuestions(ids);
    const question = catalog.questions.find(({ id }) => id === request.questionId);
    if (!question) return { ok: false as const, error: `Cette question n’appartient pas au catalogue « ${notionTitle} ».` };
    const definition = createPedagogicalQuestionDefinition(question, notionId, notionTitle, catalog.documents);
    const response: StudentResponse = {
      sessionId: "teacher-api-test", activityId: "teacher-api-test", questionId: definition.id,
      notionId: definition.notionId, primaryOperationId: definition.primaryOperationId,
      operationIds: [...definition.operationIds], historicalKnowledgeIds: [...definition.historicalKnowledgeIds],
      documentIds: [...definition.documentIds], attemptNumber: request.attemptNumber, hintLevel: 0, content: request.content,
      priorTurn: request.priorTurn,
    };
    const analyzer = createConfiguredOpenAIPedagogicalAnalyzer();
    const candidate = process.env.NODE_ENV === "production" || definition.writingMethod === "ARP" || written
      ? { analysis: await analyzer.analyze(response, definition), usedFallback: false }
      : await analyzeWithFallback(response, definition, analyzer, new LocalDeterministicResponseAnalyzer());
    const analysis = validateStructuredAnalysis(discardUnknownPedagogicalIds(candidate.analysis, definition), definition);
    const feedback = createPedagogicalFeedback(analysis, definition, analysis.pedagogicalOutcome === "non_exploitable" ? request.attemptNumber : 0);
    return { ok: true as const, analysis, feedback, usedFallback: candidate.usedFallback };
  } catch (error) {
    console.error("[pedagogical-analysis]", error instanceof Error ? `${error.name}: ${error.message}` : "Erreur inconnue", error instanceof Error ? error.cause : undefined);
    const reason = error instanceof Error ? error.message : "";
    const errorMessage = /délai/i.test(reason)
      ? "L’analyse a pris trop de temps. Ta réponse est conservée : tu peux réessayer."
      : /429/.test(reason)
        ? "Le service d’analyse est temporairement indisponible. Ta réponse est conservée : réessaie dans un instant."
        : "Socrato n’a pas reçu un résultat d’analyse utilisable. Ta réponse est conservée : tu peux réessayer.";
    return { ok: false as const, error: errorMessage };
  }
}
