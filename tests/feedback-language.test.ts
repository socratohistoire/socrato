import test from "node:test";
import assert from "node:assert/strict";
import { hasUnexpectedFeedbackScript, sanitizeGeneratedFeedbackLanguage } from "../lib/pedagogical-session-engine/feedback-language.ts";
import type { StructuredResponseAnalysis } from "../lib/pedagogical-session-engine/types.ts";

function sample(): StructuredResponseAnalysis {
  return {
    responseDisposition: "substantive", pedagogicalOutcome: "partially_satisfactory", historicalAccuracy: "partial",
    documentUse: "partial", justificationQuality: "partial", primaryOperationPerformance: "partial",
    demonstratedKnowledgeIds: ["juste"], observedOperationIds: [], usedDocumentIds: ["doc-1"],
    observedStrengths: ["Ta cause est pertinente."], missingElements: ["Vérifie le fait."],
    nextAction: "request_revision", confidence: "high",
    correctionPassages: [{ quote: "Un seul gouvernement.", explanation: "Vérifie les changements." }],
    arpAnalysis: [{
      label: "Cause politique",
      affirmation: { quote: "L’instabilité favorise l’union.", status: "present", comment: "" },
      reason: { quote: "Les gouvernements changent souvent.", status: "present", comment: "" },
      evidence: { quote: "Un seul gouvernement.", status: "incorrect", comment: "Quels changements du document 1 montrent cette instabilité քաղաքական?" },
      coherence: { status: "to_review", comment: "Ce fait doit être revu." },
    }],
  };
}

test("détecte le mot parasite mais conserve les accents, la ponctuation et les symboles", () => {
  assert.equal(hasUnexpectedFeedbackScript("instabilité քաղաքական"), true);
  assert.equal(hasUnexpectedFeedbackScript("politiքue"), true);
  assert.equal(hasUnexpectedFeedbackScript("Québec, cœur, d’abord : A → R → P, ✓ et !"), false);
  assert.equal(hasUnexpectedFeedbackScript("Que\u0301bec"), false);
});

test("ne transforme ni les citations de l’élève ni les noms présents dans les sources", () => {
  const analysis = sample();
  analysis.arpAnalysis![0].evidence.quote = "Un nom : 日本";
  analysis.arpAnalysis![0].evidence.comment = "Vérifie 日本 dans le document 1.";
  const result = sanitizeGeneratedFeedbackLanguage(analysis, ["La source porte le nom 日本."], 6);
  assert.deepEqual(result, analysis);
  assert.equal(hasUnexpectedFeedbackScript("Vérifie 日本.", []), true);
});

test("remplace localement le commentaire sans changer la notation, les acquis ou les extraits", () => {
  const analysis = sample();
  const before = structuredClone(analysis);
  const result = sanitizeGeneratedFeedbackLanguage(analysis, [], 6);
  assert.doesNotMatch(result.arpAnalysis![0].evidence.comment, /քաղաքական/);
  assert.match(result.arpAnalysis![0].evidence.comment, /document 1/);
  const restored = structuredClone(result);
  restored.arpAnalysis![0].evidence.comment = analysis.arpAnalysis![0].evidence.comment;
  assert.deepEqual(restored, before);
  assert.deepEqual(analysis, before);
});

test("couvre tous les textes générés et ne fabrique pas de référence documentaire", () => {
  const analysis = sample();
  analysis.observedStrengths = ["քաղաքական"];
  analysis.missingElements = ["քաղաքական"];
  analysis.correctionPassages![0].explanation = "քաղաքական";
  const element = analysis.arpAnalysis![0];
  element.label = "քաղաքական";
  element.reason.comment = "քաղաքական";
  element.coherence.comment = "քաղաքական";
  element.evidence.comment = "Document 99 : քաղաքական";
  const result = sanitizeGeneratedFeedbackLanguage(analysis, [], 6);
  assert.doesNotMatch(JSON.stringify(result), /քաղաքական|document 99/i);
  assert.match(result.arpAnalysis![0].evidence.comment, /dossier documentaire/);
  assert.equal(result.arpAnalysis![0].reason.comment, "");
  assert.equal(result.correctionPassages![0].quote, analysis.correctionPassages![0].quote);
});
