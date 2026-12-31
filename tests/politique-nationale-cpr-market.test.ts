import assert from "node:assert/strict";
import test from "node:test";

import { validateApprovedQuestion } from "../lib/pedagogical-reference/approved-question.ts";
import {
  POLITIQUE_NATIONALE_CPR_MARKET_DOCUMENTS,
  POLITIQUE_NATIONALE_CPR_MARKET_QUESTION,
} from "../lib/pedagogical-reference/politique-nationale-cpr-market.ts";
import { PEDAGOGICAL_QUESTION_CATALOG } from "../lib/pedagogical-reference/question-catalog.ts";
import { ACTE_UNION_DOCUMENTS } from "../lib/student-learning-session/document-catalog.ts";
import { createDemoStudentLearningSession } from "../lib/student-learning-session/demo-provider.ts";

test("la question relie la colonisation de l’Ouest au développement du marché intérieur", () => {
  assert.deepEqual(validateApprovedQuestion(POLITIQUE_NATIONALE_CPR_MARKET_QUESTION), {});
  assert.equal(POLITIQUE_NATIONALE_CPR_MARKET_QUESTION.prompt, "Explique comment le Canadien Pacifique contribue au développement du marché intérieur canadien à la fin du XIXᵉ siècle.");
  assert.equal(POLITIQUE_NATIONALE_CPR_MARKET_QUESTION.operationId, "causal_connections");
  assert.deepEqual(POLITIQUE_NATIONALE_CPR_MARKET_QUESTION.historicalDocumentIds, ["PN-T-006"]);
  assert.deepEqual(POLITIQUE_NATIONALE_CPR_MARKET_QUESTION.distractors, []);
  assert.match(POLITIQUE_NATIONALE_CPR_MARKET_QUESTION.expectedAnswer, /production agricole.*Ouest.*produits manufacturés de l’Est/iu);
  assert.match(POLITIQUE_NATIONALE_CPR_MARKET_QUESTION.expectedAnswer, /échanges à l’intérieur du Canada/iu);
  assert.ok(PEDAGOGICAL_QUESTION_CATALOG.some(({ id }) => id === POLITIQUE_NATIONALE_CPR_MARKET_QUESTION.id));
});

test("la banque conserve la lettre militaire séparément du discours", () => {
  assert.equal(POLITIQUE_NATIONALE_CPR_MARKET_DOCUMENTS.length, 2);
  for (const document of POLITIQUE_NATIONALE_CPR_MARKET_DOCUMENTS) {
    assert.ok(ACTE_UNION_DOCUMENTS.some(({ id }) => id === document.id));
  }
  assert.match(POLITIQUE_NATIONALE_CPR_MARKET_DOCUMENTS[0].transcription, /Prairies|grain|marché/i);
  assert.match(POLITIQUE_NATIONALE_CPR_MARKET_DOCUMENTS[0].transcription, /industries de l’Est/i);
  assert.match(POLITIQUE_NATIONALE_CPR_MARKET_DOCUMENTS[1].transcription, /cavaliers montés/i);
});

test("l’aperçu élève présente le discours sur le marché intérieur sans lettre militaire", () => {
  const session = createDemoStudentLearningSession("demo-activity-politique-nationale-marche-interieur", "politique-nationale");
  assert.ok(session);
  assert.equal(session.questions[0]?.id, POLITIQUE_NATIONALE_CPR_MARKET_QUESTION.id);
  assert.deepEqual(session.questions[0]?.documentRelations.map(({ documentId }) => documentId), ["PN-T-006"]);
  assert.equal(session.questions[0]?.initialMessages[0]?.content, "Je suis prêt à t’aider…");
});
