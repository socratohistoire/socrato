import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { LocalActivityCreatorProvider } from "../lib/teacher-activity-creator/local-provider.ts";
import { createLocalActivityPreview, getEligibleActivityQuestions, getActivityQuestionSelection } from "../lib/teacher-activity-creator/preview.ts";
import type { ActivityConfiguration } from "../lib/teacher-activity-creator/types.ts";

const catalog = await new LocalActivityCreatorProvider("test").getCatalog();
const config: ActivityConfiguration = {
  title: "Section A", durationMinutes: null, questionCount: null,
  selectedGroupIds: [], workType: "revision", notionIds: catalog.notions.map(n => n.id),
  operationId: null, questionValidated: true,
};
const ready = catalog.questions.filter(q => q.status === "approved" || q.status === "ready-for-review");

test("toutes les questions ordinaires de la banque appartiennent à la section A", () => {
  const expected = ready.filter(q => q.format !== "development-150");
  const eligible = getEligibleActivityQuestions(config, catalog);
  assert.deepEqual(new Set(eligible.map(q => q.id)), new Set(expected.map(q => q.id)));
  assert.ok(eligible.every(q => !q.id.startsWith("section-b:")));
  for (const format of ["multiple-choice", "short-answer", "document-interpretation", "interactive-timeline", "interactive-association"]) {
    assert.ok(eligible.some(q => q.format === format), format);
  }
});

test("chaque notion rend accessibles ses questions de section A et leurs documents", () => {
  for (const notion of catalog.notions) {
    const expected = ready.filter(q => q.format !== "development-150" && q.relatedKnowledgeHeadingIds.includes(notion.id));
    const eligible = getEligibleActivityQuestions({ ...config, notionIds: [notion.id] }, catalog);
    assert.deepEqual(new Set(eligible.map(q => q.id)), new Set(expected.map(q => q.id)), notion.title);
    for (const q of eligible) {
      for (const id of q.historicalDocumentIds) assert.ok(catalog.documents.some(d => d.id === id), `${q.id}: ${id}`);
    }
  }
});

test("le choix aléatoire de section A ne réintroduit jamais les développements", () => {
  for (const seed of [1, 42, 315]) {
    const questions = getActivityQuestionSelection({ ...config, questionCount: 24 }, catalog, [], seed);
    assert.equal(questions.length, 24);
    assert.equal(new Set(questions.map(q => q.id)).size, 24);
    assert.ok(questions.every(q => q.format !== "development-150"));
  }
});

test("les onze développements demeurent disponibles en section C", () => {
  const expected = ready.filter(q => q.format === "development-150");
  assert.ok(expected.length > 0);
  const eligible = getEligibleActivityQuestions({ ...config, workType: "development" }, catalog);
  assert.deepEqual(new Set(eligible.map(q => q.id)), new Set(expected.map(q => q.id)));
});

for (const workType of ["revision", "development"] as const) {
  test("mode élève — même question, même opération et mêmes documents dans l’ordre de l’activité assignée (" + workType + ")", () => {
    const settings = { ...config, workType };
    const bank = getEligibleActivityQuestions(settings, catalog);
    assert.ok(bank.length);
    for (const [variant, entry] of bank.entries()) {
      const preview = createLocalActivityPreview(settings, catalog, variant);
      const { questions, documents } = createCatalogLearningSessionQuestions([entry.id]);
      assert.equal(questions.length, 1, entry.id);
      const question = questions[0];
      assert.equal(question.id, preview.questionId, entry.id);
      assert.equal(question.prompt, preview.question, entry.id);
      assert.equal(question.primaryOperationId, preview.operationId, entry.id);
      assert.deepEqual(question.documentRelations.map(d => d.documentId), preview.documents.map(d => d.id), entry.id);
      for (const doc of preview.documents) {
        assert.deepEqual(documents.find(d => d.id === doc.id)?.content, doc.content, entry.id + " / " + doc.id);
      }
    }
  });
}
