import assert from "node:assert/strict";
import test from "node:test";
import { PEDAGOGICAL_QUESTION_CATALOG } from "../lib/pedagogical-reference/question-catalog.ts";
import { CAUSES_CONSEQUENCES_LEARNING_QUESTION } from "../lib/teacher-activity-creator/intellectual-operation-learning.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { sectionARubric } from "../lib/student-learning-session/section-a-rubrics.ts";

test("chaque question de section A, y compris en guidage, possède sa grille et garde les documents nécessaires", () => {
  const bank = [...PEDAGOGICAL_QUESTION_CATALOG, CAUSES_CONSEQUENCES_LEARNING_QUESTION];
  for (const q of bank) {
    const grid = sectionARubric(q.id);
    if (q.format === "development-150") {
      assert.equal(grid, undefined, q.id);
      continue;
    }
    assert.ok(grid, q.id);
    assert.equal(grid.at(-1)?.points, 0, q.id);
    assert.ok(grid.every((cell, i) => cell.criterion && (!i || cell.points < grid[i-1].points)), q.id);
    assert.ok(!q.distractors.some(id => q.historicalDocumentIds.includes(id)), q.id);
    const { questions: [live], documents } = createCatalogLearningSessionQuestions([q.id]);
    assert.deepEqual(live.documentRelations.map(d => d.documentId), q.historicalDocumentIds, q.id);
    for (const id of live.requiredDocumentIds ?? []) assert.ok(documents.some(doc => doc.id === id), q.id + " — " + id);
  }
});

test("le barème dépend du comportement attendu", () => {
  const points = (id: string) => sectionARubric("question:" + id)?.map(c => c.points);
  assert.deepEqual(points("acte-union:timeline-001"), [2, 0]);
  assert.deepEqual(points("premiere-guerre-mondiale:identifier-conscription-1917"), [1, 0]);
  assert.deepEqual(points("premiere-guerre-mondiale:consequence-conscription-emeutes-quebec"), [2, 1, 0]);
  assert.match(sectionARubric("question:acte-de-l-amerique-du-nord-britannique:document-interpretation-002")![0].criterion, /trois points de vue.*indice par texte/);
  for (const q of PEDAGOGICAL_QUESTION_CATALOG.filter(q => q.operationId === "causal_connections" && q.instruction.includes("deux liens") && q.format !== "development-150")) {
    assert.deepEqual(sectionARubric(q.id)?.map(c => c.points), [3, 2, 1, 0], q.id);
  }
});
