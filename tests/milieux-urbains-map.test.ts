import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { validateApprovedQuestion } from "../lib/pedagogical-reference/approved-question.ts";
import { URBAN_CITIES_QUESTION as question, URBAN_CITIES_TABLE } from "../lib/pedagogical-reference/milieux-urbains-questions.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";

test("la carte des villes permet de placer les quatre villes des recensements sans dévoiler leur position", () => {
  assert.deepEqual(validateApprovedQuestion(question), {});
  const { questions: [student], documents } = createCatalogLearningSessionQuestions([question.id]);
  assert.equal(student.type, "interactive_association");
  assert.deepEqual(student.associationInteraction, question.associationInteraction);
  const { items, targets, map } = question.associationInteraction;
  assert.ok(existsSync("public" + map.imageUrl));
  assert.deepEqual(Object.fromEntries(targets.map(t => [t.label, items.find(i => i.id === t.correctItemId)?.label])), {
    A: "Hull", B: "Montréal", C: "Québec", D: "Sherbrooke",
  });
  const doc = documents.find(d => d.id === URBAN_CITIES_TABLE.id);
  assert.ok(doc?.content.kind === "comparison_table");
  assert.deepEqual(doc.content.headers, ["Ville", "1901", "1931"]);
  assert.deepEqual(doc.content.rows.map(row => row.label).sort(), items.map(item => item.label).sort());
  assert.deepEqual(doc.content.rows.map(row => [row.label, row.value, "secondValue" in row && row.secondValue]), [
    ["Montréal", "328 172", "818 577"], ["Québec", "68 840", "130 594"],
    ["Hull", "13 993", "29 433"], ["Sherbrooke", "11 765", "28 933"],
  ]);
});
