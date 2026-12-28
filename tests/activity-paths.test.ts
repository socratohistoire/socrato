import assert from "node:assert/strict";
import test from "node:test";
import { groupSelection, individualQuestions } from "../lib/teacher-activity-creator/individual.ts";
import { LocalActivityCreatorProvider } from "../lib/teacher-activity-creator/local-provider.ts";
import { drawQuestions, filterIndividualQuestions, groupByNotion, moveQuestion } from "../lib/teacher-activity-creator/question-search.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";

const catalog = await new LocalActivityCreatorProvider("test").getCatalog();
const bank = individualQuestions(catalog);
const period = bank.filter(q => q.periodId === "1896-1945");
const topics = groupByNotion(period);
const war = topics.find(group => group[0].notionId === "premiere-guerre-mondiale")!;

test("la même banque par section ou par notion, avec les trois sections de la Grande Guerre", () => {
  assert.deepEqual(topics.flat(), period);
  assert.equal(topics.length, new Set(period.map(q => q.notionId)).size);
  assert.deepEqual(new Set(war.map(q => q.section)), new Set(["A", "B", "C"]));
  for (const group of topics) {
    assert.deepEqual(group, period.filter(q => q.notionId === group[0].notionId));
  }
});

test("les opérations incluent aussi les formats interactifs et les choix multiples", () => {
  const operations = new Map(catalog.operations.map(op => [op.id, op.label]));
  for (const q of bank) {
    if (q.section !== "A") {
      assert.equal(q.operation, undefined);
      continue;
    }
    assert.ok(q.operation);
    assert.equal(q.operation, operations.get(catalog.questions.find(item => item.id === q.id)!.operationId));
  }
  const matches = filterIndividualQuestions(war.filter(q => q.operation === "Établir des faits"), "premiere guerre");
  assert.ok(matches.length);
  assert.deepEqual(new Set(drawQuestions(matches, matches.length)), new Set(matches));
});

test("le nouvel ordre des questions se retrouve dans la sélection de groupe et la séance élève", () => {
  const initial = ["A", "B", "C"].map(section => war.find(q => q.section === section)!);
  const moved = moveQuestion(moveQuestion(initial, 2, -1), 0, 1);
  assert.deepEqual(moved.map(q => q.section), ["C", "A", "B"]);
  assert.deepEqual(initial.map(q => q.section), ["A", "B", "C"]);
  assert.equal(moveQuestion(initial, 0, -1), initial);
  assert.equal(moveQuestion(initial, 2, 1), initial);
  const ids = moved.map(q => q.id);
  const plan = groupSelection(bank, ids, ["group-test"], "")!;
  assert.deepEqual(createCatalogLearningSessionQuestions(plan.questionIds, true).questions.map(q => q.id), ids);
});
