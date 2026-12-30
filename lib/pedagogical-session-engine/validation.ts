import { validSectionCScore } from "./section-c-score.ts";
import { validReview } from "./section-a-state.ts";
import type { PedagogicalQuestionDefinition, StructuredResponseAnalysis } from "./types.ts";

const DISPOSITIONS = new Set(["substantive", "too_short", "help_request", "answer_request", "playful_diversion", "off_topic", "incomprehensible", "nonsense_or_spam", "inappropriate"]);
const OUTCOMES = new Set(["satisfactory", "partially_satisfactory", "insufficient", "non_exploitable"]);
const LEVELS = new Set(["demonstrated", "partial", "not_demonstrated", "not_assessed"]);
const ACTIONS = new Set(["complete_question", "request_revision", "offer_hint", "handle_non_exploitable"]);
const CONFIDENCE = new Set(["low", "medium", "high"]);
const ALLOWED_KEYS = new Set([
  "responseDisposition", "pedagogicalOutcome", "historicalAccuracy", "documentUse",
  "justificationQuality", "primaryOperationPerformance", "demonstratedKnowledgeIds",
  "observedOperationIds", "usedDocumentIds", "observedStrengths", "missingElements",
  "nextAction", "confidence", "correctionPassages", "arpAnalysis", "sectionA", "sectionCScore",
]);

export class InvalidAnalysisError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidAnalysisError";
  }
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function ensureKnownIds(values: string[], allowed: readonly string[], label: string) {
  const allowedIds = new Set(allowed);
  if (values.some((value) => !allowedIds.has(value))) {
    throw new InvalidAnalysisError(`L’analyse contient un identifiant ${label} non autorisé.`);
  }
}

export function discardUnknownPedagogicalIds(candidate: unknown, question: PedagogicalQuestionDefinition) {
  if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) return candidate;
  const record = candidate as Record<string, unknown>;
  const keepKnown = (value: unknown, allowed: readonly string[]) => Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string" && allowed.includes(item))
    : value;
  return {
    ...record,
    demonstratedKnowledgeIds: keepKnown(record.demonstratedKnowledgeIds, question.historicalKnowledgeIds),
    observedOperationIds: keepKnown(record.observedOperationIds, question.operationIds),
    usedDocumentIds: keepKnown(record.usedDocumentIds, question.documentIds),
  };
}

export function validateStructuredAnalysis(
  candidate: unknown,
  question: PedagogicalQuestionDefinition,
  sourceText?: string,
): StructuredResponseAnalysis {
  if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) {
    throw new InvalidAnalysisError("L’analyse doit être un objet structuré.");
  }
  const record = candidate as Record<string, unknown>;
  if (Object.keys(record).some((key) => !ALLOWED_KEYS.has(key))) {
    throw new InvalidAnalysisError("L’analyse contient un champ non autorisé.");
  }
  if (!DISPOSITIONS.has(String(record.responseDisposition))
    || !OUTCOMES.has(String(record.pedagogicalOutcome))
    || !LEVELS.has(String(record.historicalAccuracy))
    || !LEVELS.has(String(record.documentUse))
    || !LEVELS.has(String(record.justificationQuality))
    || !LEVELS.has(String(record.primaryOperationPerformance))
    || !ACTIONS.has(String(record.nextAction))
    || !CONFIDENCE.has(String(record.confidence))) {
    throw new InvalidAnalysisError("L’analyse contient une valeur de contrat invalide.");
  }
  for (const key of ["demonstratedKnowledgeIds", "observedOperationIds", "usedDocumentIds", "observedStrengths", "missingElements"] as const) {
    if (!isStringArray(record[key])) throw new InvalidAnalysisError(`Le champ ${key} doit être une liste de textes.`);
  }
  if (record.correctionPassages !== undefined && (!Array.isArray(record.correctionPassages)
    || record.correctionPassages.length > 1
    || record.correctionPassages.some((passage) => !passage || typeof passage !== "object"
      || Object.keys(passage).some((key) => !["quote", "explanation"].includes(key))
      || typeof passage.quote !== "string" || !passage.quote.trim() || passage.quote.length > 2000
      || typeof passage.explanation !== "string" || !passage.explanation.trim() || passage.explanation.length > 1000))) {
    throw new InvalidAnalysisError("Le passage à corriger doit contenir une citation et une précision courtes.");
  }
  if (record.sectionA !== undefined) {
    if (question.writingMethod || !validReview(record.sectionA, question.id)) throw new InvalidAnalysisError("Grille de section A invalide.");
    const review = record.sectionA;
    const complete = review.items.every(item => item.status === "accepted");
    if ((record.pedagogicalOutcome === "satisfactory") !== (complete && !review.clarify)
      || (review.target === -1) !== complete
      || (review.target >= 0 && review.items[review.target].status === "accepted")) {
      throw new InvalidAnalysisError("Verdict incompatible avec les éléments de réponse.");
    }
  }
  if (record.arpAnalysis !== undefined) {
    if (!Array.isArray(record.arpAnalysis) || record.arpAnalysis.length > 6) throw new InvalidAnalysisError("Repérage ARP invalide.");
    for (const element of record.arpAnalysis) {
      if (!element || typeof element !== "object" || typeof element.label !== "string" || !element.label.trim()
        || Object.keys(element).some((key) => !["label", "affirmation", "reason", "evidence", "coherence"].includes(key))) throw new InvalidAnalysisError("Élément ARP invalide.");
      for (const key of ["affirmation", "reason", "evidence"]) {
        const part = element[key];
        if (!part || typeof part !== "object" || Object.keys(part).some((field) => !["quote", "status", "comment"].includes(field))
          || typeof part.quote !== "string" || part.quote.length > 2000 || typeof part.comment !== "string" || part.comment.length > 600
          || !["present", "missing", "incorrect", "partial", "unrelated"].includes(part.status)
          || (part.status === "unrelated" && (key === "affirmation" || !part.quote.trim()))
          || (part.status === "missing" && part.quote !== "")
          || (sourceText !== undefined && part.quote && !sourceText.includes(part.quote))) throw new InvalidAnalysisError("Le repérage ARP doit citer le texte réel de l’élève.");
      }
      if (!element.coherence || typeof element.coherence !== "object"
        || Object.keys(element.coherence).some((key) => !["status", "comment"].includes(key))
        || !["sound", "to_review", "incomplete"].includes(element.coherence.status)
        || typeof element.coherence.comment !== "string" || element.coherence.comment.length > 600) throw new InvalidAnalysisError("Liens ARP invalides.");
      if (record.pedagogicalOutcome === "satisfactory" && (element.coherence.status !== "sound"
        || [element.affirmation, element.reason, element.evidence].some((part) => part.status !== "present"))) throw new InvalidAnalysisError("Une réponse ARP incomplète ou erronée ne peut pas être validée.");
    }
  }
  if (record.sectionCScore !== undefined && (question.writingMethod !== "ARP"
    || record.responseDisposition !== "substantive" || !Array.isArray(record.arpAnalysis)
    || !validSectionCScore(record.sectionCScore, record.arpAnalysis))) throw new InvalidAnalysisError("Note de section C incohérente.");
  if (question.writingMethod === "ARP" && record.responseDisposition === "substantive"
    && (!Array.isArray(record.arpAnalysis) || record.arpAnalysis.length === 0)) throw new InvalidAnalysisError("Le repérage ARP est obligatoire pour un texte à développement.");
  ensureKnownIds(record.demonstratedKnowledgeIds as string[], question.historicalKnowledgeIds, "de connaissance");
  ensureKnownIds(record.observedOperationIds as string[], question.operationIds, "d’opération");
  ensureKnownIds(record.usedDocumentIds as string[], question.documentIds, "de document");

  const disposition = record.responseDisposition as StructuredResponseAnalysis["responseDisposition"];
  const outcome = record.pedagogicalOutcome as StructuredResponseAnalysis["pedagogicalOutcome"];
  const nextAction = record.nextAction as StructuredResponseAnalysis["nextAction"];
  if (disposition !== "substantive" && (outcome !== "non_exploitable" || nextAction !== "handle_non_exploitable")) {
    throw new InvalidAnalysisError("Une réponse non exploitable ne peut pas demander une transition pédagogique ordinaire.");
  }
  const expectedAction = {
    satisfactory: "complete_question",
    partially_satisfactory: "request_revision",
    insufficient: "offer_hint",
    non_exploitable: "handle_non_exploitable",
  }[outcome];
  if (nextAction !== expectedAction) {
    if (["partially_satisfactory", "insufficient"].includes(outcome)
      && ["request_revision", "offer_hint"].includes(nextAction)) {
      return { ...record, nextAction: expectedAction } as StructuredResponseAnalysis;
    }
    throw new InvalidAnalysisError(`La transition ${nextAction} ne correspond pas au résultat ${outcome}; ${expectedAction} est attendu.`);
  }

  return record as StructuredResponseAnalysis;
}

export function neutralAnalysis(): StructuredResponseAnalysis {
  return {
    responseDisposition: "incomprehensible",
    pedagogicalOutcome: "non_exploitable",
    historicalAccuracy: "not_assessed",
    documentUse: "not_assessed",
    justificationQuality: "not_assessed",
    primaryOperationPerformance: "not_assessed",
    demonstratedKnowledgeIds: [],
    observedOperationIds: [],
    usedDocumentIds: [],
    observedStrengths: [],
    missingElements: ["Reformule ta réponse avec un fait historique précis."],
    nextAction: "handle_non_exploitable",
    confidence: "low",
  };
}
