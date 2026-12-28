import assert from "node:assert/strict";
import test from "node:test";
import { PEDAGOGICAL_QUESTION_CATALOG, ACTE_UNION_1840_1841_SHORT_ANSWER_QUESTION } from "../lib/pedagogical-reference/question-catalog.ts";
import { CAUSES_CONSEQUENCES_LEARNING_QUESTION } from "../lib/teacher-activity-creator/intellectual-operation-learning.ts";
import { SECTION_B_ACTIVITIES } from "../lib/section-b-activities.ts";
import { guidanceCard } from "../lib/student-dashboard/guidance-bank.ts";
import { dashboardGuidance } from "../lib/student-dashboard/section-a-report.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import type { StudentQuestionRuntimeProgress as State } from "../lib/student-progress/types.ts";

function completed(questionId: string, resultStatus: State["resultStatus"] = "mastered"): State {
  return { questionId, status: "completed", resultStatus, attemptNumber: 1, hintLevel: 0, hintRequestCount: 0, nonExploitableCount: 0 };
}

test("chaque question, ancien bilan et schéma possède une carte annotée de sa propre opération", () => {
  const all = [
    ...PEDAGOGICAL_QUESTION_CATALOG, CAUSES_CONSEQUENCES_LEARNING_QUESTION, ACTE_UNION_1840_1841_SHORT_ANSWER_QUESTION,
    ...SECTION_B_ACTIVITIES.map(q => ({id: "section-b:" + q.id, operationId: "characterize_period"})),
  ];
  for (const {id, operationId} of all) {
    const card = guidanceCard(operationId, id);
    assert.ok(card, "Carte à préparer avant publication pour " + id);
    assert.equal(card.questionId, id);
    assert.equal(card.labels.length, card.lines.length, id);
    assert.equal(new Set(card.labels).size, card.lines.length, id);
    assert.ok(card.lines.every(line => line.trim().length), id);
    const text = card.lines.join(" ");
    const marker = /\[([^\[\]]+)\]/g;
    assert.match(text, marker, id);
    assert.doesNotMatch(text.replace(marker, ""), /\[|\]|ne pas exiger|accepter aussi|l’élève doit|réponse flexible/i, id);
    const {questions} = createCatalogLearningSessionQuestions([id], operationId === "characterize_period");
    const report = dashboardGuidance(questions, [completed(id)]);
    const advice = report.operationAdvice ?? report.sectionA?.operations;
    assert.deepEqual(advice?.[0].sample?.card, card, id);
  }
});

test("le bilan privilégie une réponse à reprendre, puis une réponse aidée, et ignore une question passée", () => {
  const ids = PEDAGOGICAL_QUESTION_CATALOG.filter(q => q.operationId === "establish_facts").slice(0,4).map(q=>q.id);
  const {questions} = createCatalogLearningSessionQuestions(ids);
  const states = [completed(ids[0]), completed(ids[1], "to_consolidate"),
    {...completed(ids[2], "to_work_on"), skippedWithoutEvaluation:true}];
  const advice = () => dashboardGuidance(questions, states).sectionA!.operations;
  assert.equal(advice().length,1);
  assert.equal(advice()[0].sample?.card?.questionId, ids[1]);
  states.push(completed(ids[3], "to_work_on"));
  assert.equal(advice()[0].sample?.card?.questionId, ids[3]);
  assert.equal(advice()[0].sample?.number, 4);
  assert.equal(guidanceCard("causal_connections", ids[3]), undefined);
  assert.equal(guidanceCard("establish_facts", "inconnue"), undefined);
});

test("la carte sur la conscription distingue l’acteur, la mesure et son sens", () => {
  const card = guidanceCard("establish_facts","question:premiere-guerre-mondiale:identifier-conscription-1917")!;
  assert.match(card.lines[0], /1917/);
  assert.match(card.lines[1], /conscription/);
  assert.match(card.lines[2], /\[c’est-à-dire\] le service militaire obligatoire/);
});

test("les deux causes d’émigration sont parallèles et chaque région a son industrie", () => {
  const causes = guidanceCard("causes_and_consequences", "question:migrations:short-answer-002")!;
  assert.deepEqual(causes.separators, ["+", "→"]);
  assert.match(causes.lines[0], /récoltes/);
  assert.match(causes.lines[1], /dettes/);
  assert.match(causes.lines[2], /Québec.*États-Unis/);
  const regions = guidanceCard("time_and_space", "question:deuxieme-phase-d-industrialisation:carte-regions-industrielles")!;
  assert.equal(regions.lines.length, 4);
  assert.match(regions.lines[3], /Thetford Mines.*amiante/);
  const map = guidanceCard("time_and_space", "question:acte-union:multiple-choice-005")!;
  assert.match(map.lines[0], /1842/);
});

test("chaque liaison sépare deux éléments et les extraits de développement suivent l’ARP", () => {
  for (const q of PEDAGOGICAL_QUESTION_CATALOG) {
    const card = guidanceCard(q.operationId, q.id)!;
    if (card.separators) assert.equal(card.separators.length, card.labels.length - 1, q.id);
    if (q.format === "development-150") {
      assert.equal(card.excerpt, true, q.id);
      assert.deepEqual(card.labels, ["Affirmation", "Raison", "Preuve"], q.id);
    }
  }
});
