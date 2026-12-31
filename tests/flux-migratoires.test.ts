import assert from "node:assert/strict";
import test from "node:test";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { partHint, sectionAGuide } from "../lib/pedagogical-reference/section-a/index.ts";
import { guidanceCard } from "../lib/student-dashboard/guidance-bank.ts";
import { causalConnectionsRubric, sectionARubric } from "../lib/student-learning-session/section-a-rubrics.ts";

test("Flux migratoires — le peuplement de l’Ouest mobilise trois documents distincts et deux liens", () => {
  const id = "question:flux-migratoires:causalite-peuplement-ouest";
  const { questions, documents } = createCatalogLearningSessionQuestions([id]);
  const q = createPedagogicalQuestionDefinition(questions[0], "flux-migratoires", "Flux migratoires", documents);
  assert.equal(q.primaryOperationId, "causal_connections");
  assert.equal(sectionARubric(id), causalConnectionsRubric);
  assert.equal(sectionAGuide(id)?.length, 3);
  assert.deepEqual(q.documentIds, ["FM-PRAIRIES-1916", "FM-STRATHCONA", "FM-LAST-BEST-WEST"]);
  assert.match(partHint(id, q.documentIds, 0, 2)!.text, /^Document 2 — .*lettre/);
  assert.match(partHint(id, q.documentIds, 1, 2)!.text, /^Documents 3, 2 — .*affiche/);
  assert.match(partHint(id, q.documentIds, 2, 2)!.text, /^Documents 1, 3 — .*habitants/);
  const { approvedDocuments, evaluationGuide } = q.evaluationContext!;
  assert.match(approvedDocuments[0].content, /Alberta: 1906 = 185 412, 1911 = 374 663, 1916 = 496 525/);
  assert.match(approvedDocuments[1].content, /Manitoba.*160 acres/);
  assert.equal(approvedDocuments[2].reading?.kind, "historical_image");
  assert.match(approvedDocuments[2].content, /Londres/);
  assert.match(evaluationGuide!.expectedAnswer, /campagnes.*s’installent.*population totale/);
  assert.equal(guidanceCard(q.primaryOperationId, id)!.lines.length, 3);
});

test("Flux migratoires — un objectif suffit pour la question sur la campagne de recrutement", () => {
  const id = "question:flux-migratoires:encourager-immigration";
  const { questions, documents } = createCatalogLearningSessionQuestions([id]);
  const q = createPedagogicalQuestionDefinition(questions[0], "flux-migratoires", "Flux migratoires", documents);
  assert.equal(q.primaryOperationId, "causes_and_consequences");
  assert.equal(sectionAGuide(id)?.length, 1);
  assert.deepEqual(q.documentIds, ["FM-160-ACRES", "FM-SIFTON-1902"]);
  const { approvedDocuments, evaluationGuide } = q.evaluationContext!;
  assert.match(approvedDocuments[0].content, /160 acres/);
  assert.match(approvedDocuments[1].content, /Winnipeg[\s\S]*sur une terre/);
  assert.match(evaluationGuide!.expectedAnswer, /Prairies.*agriculture.*main-d’œuvre.*Une seule raison/);
  assert.match(guidanceCard(q.primaryOperationId, id)!.lines.join(" "), /\[pour\]/);
});

test("Flux migratoires — le tuteur distingue les parts des arrivées et la photo des ouvriers italiens à Toronto", () => {
  const { questions, documents } = createCatalogLearningSessionQuestions(["question:flux-migratoires:origines-1901-1921"]);
  const q = createPedagogicalQuestionDefinition(questions[0], "flux-migratoires", "Flux migratoires", documents);
  assert.equal(questions[0].primaryOperationId, "changes_and_continuities");
  assert.deepEqual(q.documentIds, ["FM-ORIGINES", "FM-ITALIENS-TORONTO"]);
  const { referenceMonograph, approvedDocuments } = q.evaluationContext!;
  assert.deepEqual(referenceMonograph.linkedSectionIds, ["mono:flux-migratoires:origines"]);
  assert.match(questions[0].prompt, /origines des immigrants.*tournant du XX/);
  assert.match(approvedDocuments[0].content, /Italiens: 1905 = 2,37 %, 1911 = 2,69 %, 1914 = 6,42 %/);
  assert.match(approvedDocuments[0].content, /Polonais: 1905 = 0,51 %, 1911 = 0,70 %, 1914 = 2,54 %/);
  assert.match(approvedDocuments[0].content, /Britanniques: 1905 = 44,69 %, 1911 = 39,54 %, 1914 = 37,06 %/);
  assert.doesNotMatch(approvedDocuments[0].content, /1921|Non recensé|Autres pays/);
  assert.match(approvedDocuments[1].content, /immigrants italiens.*rue King.*Toronto.*1903/i);
  assert.doesNotMatch(approvedDocuments[1].content, /Galicie|ukrainien|Topley/i);
  assert.equal(approvedDocuments[1].reading?.kind, "historical_image");
});
