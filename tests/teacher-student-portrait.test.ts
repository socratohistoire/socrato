import { strict as assert } from "node:assert";
import test from "node:test";
import type { StudentQuestionRuntimeProgress } from "../lib/student-progress/types.ts";
import { operationPortrait, studentActivityLists, studentObservations, type PortraitActivity } from "../lib/teacher-group-detail/student-portrait.ts";

const active: PortraitActivity = {
  id: "g", title: "Groupe", personal: false, state: "in_progress", percent: 21, date: "11/11/2026", publication: "published",
};
const personal = { ...active, personal: true, id: "p", title: "Individuelle", percent: 22 };
const past: PortraitActivity = { ...active, id: "h", state: "completed", publication: "archived", percent: 100 };
const waiting: PortraitActivity = { ...active, id: "w", state: "not_started", percent: 0 };

test("sépare les deux activités en cours, la file d’attente et l’historique", () => {
  const rows = [past, waiting, personal, active];
  const result = studentActivityLists(rows);
  assert.deepEqual(result.individual, [personal]);
  assert.deepEqual(result.group, [active]);
  assert.deepEqual(result.waiting, [waiting]);
  assert.deepEqual(result.history, [past]);
  assert.equal(result.selected, personal);
  assert.equal(studentActivityLists(rows, "g").selected, active);
  assert.equal(studentActivityLists(rows, "h").selected, past);
  assert.equal(studentActivityLists(rows, "autre").selected, undefined);
});

test("conserve plusieurs activités du même type sans compter les activités suspendues", () => {
  const second = { ...active, id: "second" };
  const rows = studentActivityLists([active, second, { ...personal, publication: "suspended" }]);
  assert.deepEqual(rows.group, [active, second]);
  assert.deepEqual(rows.individual, []);
  assert.equal(studentActivityLists([]).selected, undefined);
  assert.equal(studentActivityLists([past]).selected, past);
  assert.equal(studentActivityLists([waiting]).selected, waiting);
});

test("le bilan provisoire distingue maîtrise autonome, aide et difficulté prioritaire", () => {
  const report = studentObservations([
    { id: "time_and_space", label: "Repères", status: "mastered" },
    { id: "establish_facts", label: "Faits", status: "consolidate" },
    { id: "causal_connections", label: "Liens", status: "needs_work" },
    { id: "other", label: "Autre", status: "covered" },
  ], "in_progress");
  assert.equal(report.mastered.length, 1);
  assert.equal(report.focus?.id, "causal_connections");
  assert.match(report.suggestion ?? "", /cause/);
  assert.equal(report.summary, "Une opération réussie · 1 à consolider · 1 à vérifier");
  assert.equal(studentObservations([], "not_started").suggestion, undefined);
  assert.match(studentObservations([], "not_started").summary, /pas encore commencé/);
  assert.match(studentObservations([], "completed").summary, /terminée/);
});

const labels = new Map([["establish_facts", "Faits"], ["time_and_space", "Repères"]]);
const questions = new Map(["a", "b", "c", "d"].map((id, i) => [
  id, { prompt: id, primaryOperationId: i < 2 ? "establish_facts" : "time_and_space" },
]));
function answer(questionId: string, primaryOperationPerformance: NonNullable<StudentQuestionRuntimeProgress["lastAnalysis"]>["primaryOperationPerformance"], attemptNumber = 1): StudentQuestionRuntimeProgress {
  return {
    questionId, attemptNumber, hintLevel: 0, hintRequestCount: 0, status: "completed", nonExploitableCount: 0,
    lastAnalysis: { primaryOperationPerformance, historicalAccuracy: "not_demonstrated" } as StudentQuestionRuntimeProgress["lastAnalysis"],
  };
}

test("le portrait distingue l’opération du résultat en connaissances et situe les difficultés par question", () => {
  const { operations, operationExamples } = operationPortrait([], [
    answer("a", "demonstrated"), answer("b", "demonstrated", 2),
    answer("c", "partial"), answer("d", "demonstrated"),
  ], questions, labels);
  assert.deepEqual(operations.map(o => [o.id, o.status]), [["time_and_space", "needs_work"], ["establish_facts", "consolidate"]]);
  assert.deepEqual(operationExamples.time_and_space.map(e => [e.number, e.evidence]), [[3, "partial"], [4, "first"]]);
  assert.deepEqual(operationExamples.establish_facts.map(e => e.evidence), ["first", "retry"]);
});

test("une question non évaluée, passée ou encore en cours ne signale pas une difficulté", () => {
  const { operations, operationExamples } = operationPortrait([{id:"establish_facts", label:"Faits", status:"needs_work"}], [
    answer("a", "not_assessed"), { ...answer("b", "not_demonstrated"), skippedWithoutEvaluation:true },
    { ...answer("c", "partial"), status:"awaiting_response" },
  ], questions, labels);
  assert.deepEqual(operations.map(o => o.status), ["covered"]);
  assert.equal(operationExamples.establish_facts.length, 1);
  assert.equal(operationExamples.time_and_space, undefined);
});

test("un indice n’efface pas la réussite et un ancien bilan conserve ses opérations", () => {
  const { operations, operationExamples } = operationPortrait([{id:"time_and_space", label:"Repères", status:"needs_work"}], [
    { ...answer("a", "demonstrated"), hintRequestCount: 1 },
    { ...answer("c", "partial"), lastAnalysis: undefined },
  ], questions, labels);
  assert.deepEqual(operations.map(o => o.status), ["needs_work", "consolidate"]);
  assert.equal(operationExamples.establish_facts[0].evidence, "assisted");
  assert.equal(operationExamples.time_and_space[0].evidence, "legacy");
});
