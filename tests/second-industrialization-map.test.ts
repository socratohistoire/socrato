import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { validateApprovedQuestion } from "../lib/pedagogical-reference/approved-question.ts";
import { INDUSTRIAL_REGIONS_MAP as question } from "../lib/pedagogical-reference/second-industrialization-map.ts";
import { industrializationMonographSections } from "../lib/pedagogical-reference/industrialization-evaluation.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { LocalActivityCreatorProvider } from "../lib/teacher-activity-creator/local-provider.ts";
import { createLocalActivityPreview, getEligibleActivityQuestions } from "../lib/teacher-activity-creator/preview.ts";

test("la carte des régions industrielles offre quatre associations uniques sur le fond de carte local", () => {
  assert.deepEqual(validateApprovedQuestion(question), {});
  const { items, targets, map } = question.associationInteraction;
  assert.ok(existsSync("public" + map.imageUrl));
  assert.equal(items.length, 4);
  assert.equal(targets.length, 4);
  assert.deepEqual(Object.fromEntries(targets.map(t => [t.label, items.find(i => i.id === t.correctItemId)?.label])), {
    "Abitibi": "Extraction du cuivre et de l’or",
    "Saguenay–Lac-Saint-Jean": "Production d’aluminium",
    "Mauricie": "Industrie des pâtes et papiers",
    "Région de Thetford Mines": "Extraction de l’amiante",
  });
  for (const { zone: z } of targets) {
    assert.ok(z.x >= 0 && z.y >= 0 && z.x + z.width <= 100 && z.y + z.height <= 100);
    for (const { zone: other } of targets) {
      if (z === other) continue;
      assert.ok(z.x + z.width <= other.x || other.x + other.width <= z.x ||
        z.y + z.height <= other.y || other.y + other.height <= z.y);
    }
  }
});

test("l’aperçu de section A et la séance élève utilisent la même carte et la même notion", async () => {
  const catalog = await new LocalActivityCreatorProvider("development").getCatalog();
  const config = { title: "Régions industrielles", workType: "revision" as const, notionIds: [question.knowledgeHeadingId],
    durationMinutes: 10, questionCount: 1, selectedGroupIds: [], operationId: question.operationId, questionValidated: false };
  const index = getEligibleActivityQuestions(config, catalog).findIndex(q => q.id === question.id);
  assert.ok(index >= 0);
  const preview = createLocalActivityPreview(config, catalog, index);
  const [student] = createCatalogLearningSessionQuestions([question.id]).questions;
  assert.equal(student.type, "interactive_association");
  assert.equal(preview.questionId, student.id);
  assert.deepEqual(preview.associationInteraction, question.associationInteraction);
  assert.deepEqual(student.associationInteraction, preview.associationInteraction);
  assert.deepEqual(industrializationMonographSections(student.id), ["mono:deuxieme-phase-d-industrialisation:ressources"]);
});
