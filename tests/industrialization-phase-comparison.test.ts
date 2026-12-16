import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { validateApprovedQuestion } from "../lib/pedagogical-reference/approved-question.ts";
import { INDUSTRIALIZATION_PHASE_COMPARISON as question } from "../lib/pedagogical-reference/industrialization-phase-comparison.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { LocalActivityCreatorProvider } from "../lib/teacher-activity-creator/local-provider.ts";
import { getEligibleActivityQuestions, createLocalActivityPreview } from "../lib/teacher-activity-creator/preview.ts";

test("quatre documents distincts, deux par phase et aucune date dans les extraits", () => {
  assert.deepEqual(validateApprovedQuestion(question), {});
  const { questions, documents } = createCatalogLearningSessionQuestions([question.id]);
  assert.equal(questions[0].type, "interactive_association");
  assert.equal(documents.length, 4);
  assert.equal(question.sourceIds.length, 4);
  const { items, categories } = question.associationInteraction;
  assert.deepEqual(items.map(item => item.documentId), questions[0].documentRelations.map(r => r.documentId));
  assert.deepEqual(categories.map(group => group.correctItemIds.length), [2, 2]);
  assert.deepEqual(categories.flatMap(group => [...group.correctItemIds]).sort(), documents.map(doc => doc.id).sort());
  for (const [index, group] of categories.entries()) {
    const pair = documents.filter(doc => group.correctItemIds.some(id => id === doc.id));
    assert.deepEqual(pair.map(doc => doc.content.kind).sort(), ["historical_excerpt", "historical_image"]);
    for (const doc of pair) {
      const year = Number(doc.dateLabel?.match(/\d{4}/)?.[0]);
      assert.ok(index === 0 ? year >= 1840 && year < 1896 : year >= 1896 && year <= 1945);
      if (doc.content.kind === "historical_image") assert.ok(existsSync("public" + doc.content.localSrc));
      if (doc.content.kind === "historical_excerpt") assert.doesNotMatch(doc.content.excerpt, /\d{4}/);
    }
  }
});

test("la révision des deux notions donne accès au même classement et aux quatre documents", async () => {
  const catalog = await new LocalActivityCreatorProvider("development").getCatalog();
  for (const id of question.relatedKnowledgeHeadingIds) {
    const config = { title: "Comparaison", workType: "revision" as const, notionIds: [id], durationMinutes: 10,
      questionCount: 1, selectedGroupIds: [], operationId: question.operationId, questionValidated: false };
    const index = getEligibleActivityQuestions(config, catalog).findIndex(q => q.id === question.id);
    assert.ok(index >= 0);
    const preview = createLocalActivityPreview(config, catalog, index);
    assert.deepEqual(preview.documents.map(doc => doc.id), question.historicalDocumentIds);
    assert.deepEqual(preview.associationInteraction, question.associationInteraction);
  }
});
