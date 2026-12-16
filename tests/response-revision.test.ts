import assert from "node:assert/strict";
import test from "node:test";
import { createResponseRevision } from "../lib/student-learning-session/response-revision.ts";

const source = "La défense commune favorise l’union.\n\nLes tarifs de 1879 causent la fédération de 1867.";
const analysis = {
  responseDisposition: "substantive" as const,
  pedagogicalOutcome: "partially_satisfactory" as const,
  correctionPassages: [{ quote: "Les tarifs de 1879 causent la fédération de 1867.", explanation: "Vérifie l’ordre des deux dates." }],
};

test("conserve tout le texte original et cible exactement le passage erroné", () => {
  const revision = createResponseRevision(source, analysis)!;
  assert.equal(revision.sourceText, source);
  assert.equal(source.slice(revision.start, revision.end), analysis.correctionPassages[0].quote);
  assert.equal(source.slice(0, revision.start), "La défense commune favorise l’union.\n\n");
  assert.equal(revision.passage.explanation, "Vérifie l’ordre des deux dates.");
});

test("refuse une citation inventée, reformulée ou ambiguë", () => {
  for (const [text, quote] of [[source, "Les tarifs de 1879 favorisent l’union."], ["Canada et Canada", "Canada"], [source, ""]]) {
    assert.equal(createResponseRevision(text, { ...analysis, correctionPassages: [{ quote, explanation: "À revoir." }] }), undefined);
  }
});

test("n’invente aucun passage pour un élément manquant ou une analyse ancienne", () => {
  assert.equal(createResponseRevision(source, { ...analysis, correctionPassages: [] }), undefined);
  assert.equal(createResponseRevision(source, { ...analysis, correctionPassages: undefined }), undefined);
  assert.equal(createResponseRevision(source, undefined), undefined);
});

test("ne souligne pas une demande d’aide et ne reporte pas l’erreur sur la nouvelle réponse", () => {
  assert.equal(createResponseRevision(source, { ...analysis, responseDisposition: "help_request", pedagogicalOutcome: "non_exploitable" }), undefined);
  assert.equal(createResponseRevision("La perte des avantages commerciaux encourage les échanges entre colonies.", analysis), undefined);
});

test("ne souligne aucun acquis pour une réponse juste mais à compléter", () => {
  assert.equal(createResponseRevision(source, { ...analysis, historicalAccuracy: "demonstrated", primaryOperationPerformance: "demonstrated" }), undefined);
  assert.equal(createResponseRevision(source, { ...analysis, pedagogicalOutcome: "satisfactory" }), undefined);
});

test("une erreur de lien reste soulignable même si les faits isolés sont exacts", () => {
  assert.ok(createResponseRevision(source, { ...analysis, historicalAccuracy: "demonstrated", primaryOperationPerformance: "partial" }));
});
