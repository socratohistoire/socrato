import assert from "node:assert/strict";
import test from "node:test";

import { SOCRATO_INITIAL_RESPONSE_PROMPT } from "../lib/student-learning-session/initial-message.ts";
import { createCatalogLearningSessionQuestions, createDemoStudentLearningSession } from "../lib/student-learning-session/demo-provider.ts";

test("utilise le même message d’accueil pour les questions du catalogue", () => {
  const questionIds = [
    "question:industrie-forestiere:bois-equarri-bois-de-sciage",
    "question:politique-nationale:developpement-manufactures-peuplement",
  ];
  const published = createCatalogLearningSessionQuestions(questionIds);
  assert.deepEqual(published.questions.map(({id}) => id), questionIds);
  assert.equal(SOCRATO_INITIAL_RESPONSE_PROMPT, "Je suis prêt à t’aider.");
  for (const question of published.questions) {
    assert.deepEqual(question.initialMessages.map(({ content }) => content), [SOCRATO_INITIAL_RESPONSE_PROMPT]);
  }
});

test("uniformise aussi les activités interactives de démonstration", () => {
  for (const activityId of ["demo-activity-timeline", "demo-activity-association", "demo-activity-causal-chain"]) {
    const session = createDemoStudentLearningSession(activityId, "acte-union");
    assert.ok(session);
    assert.deepEqual(session.questions[0]?.initialMessages.map(({ content }) => content), [SOCRATO_INITIAL_RESPONSE_PROMPT]);
  }
});
