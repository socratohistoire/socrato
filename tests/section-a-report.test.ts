import test from "node:test";
import assert from "node:assert/strict";
import { PEDAGOGICAL_QUESTION_CATALOG } from "../lib/pedagogical-reference/question-catalog.ts";
import { sectionAGuide } from "../lib/pedagogical-reference/section-a/index.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createSectionAReport } from "../lib/student-dashboard/section-a-report.ts";
import { sectionAExamples } from "../lib/student-dashboard/section-a-examples.ts";
import type { StudentQuestionRuntimeProgress as State } from "../lib/student-progress/types.ts";

const id = "question:economie-coloniale:document-interpretation-006";
const { questions } = createCatalogLearningSessionQuestions([id]);
const base: State = { questionId: id, status: "completed", attemptNumber: 1, hintLevel: 0, hintRequestCount: 0, nonExploitableCount: 0, resultStatus: "mastered" };

test("section A — un résultat par question, même pour une opération répétée", () => {
  const states: State[] = [base, { ...base, hintRequestCount: 1 }, { ...base, resultStatus: "to_work_on" },
    { ...base, skippedWithoutEvaluation: true }, { ...base, resultStatus: undefined }];
  const items = states.map((_, i) => ({ ...questions[0], id: id + i }));
  const report = createSectionAReport(items, states.map((s,i) => ({...s, questionId:items[i].id})))!;
  assert.equal(report.unavailable, 1);
  assert.deepEqual(report.operations[0].counts, {mastered:1, to_consolidate:1, to_work_on:1});
  assert.deepEqual(report.priorities.map(p => p.number), [3]);
});

test("section A — une réponse encore partielle reste à retravailler", () => {
  const state: State = { ...base, resultStatus: "to_consolidate", lastAnalysis: {
    pedagogicalOutcome: "partially_satisfactory", observedStrengths: ["Tu as bien relevé une réduction des tarifs."],
  } as State["lastAnalysis"] };
  const report = createSectionAReport(questions,[state])!;
  assert.equal(report.operations[0].counts.to_work_on,1);
  assert.equal(report.strengths.length,1);
  assert.match(report.priorities[0].focus,/disparaissent complètement/);
  assert.match(report.priorities[0].example!,/sans droits de douane/);
  assert.match(report.tip!, /Avant →/);
  assert.equal(createSectionAReport([{...questions[0],format:"development-150"}],[state]),undefined);
});

test("section A — chaque question du catalogue a un exemple destiné à l’élève et une stratégie", () => {
  const ids = PEDAGOGICAL_QUESTION_CATALOG.filter(q=>q.format !== "development-150").map(q=>q.id);
  const { questions: catalog } = createCatalogLearningSessionQuestions(ids);
  assert.equal(catalog.length, ids.length);
  for (const q of catalog) {
    const report = createSectionAReport([q],[{...base,questionId:q.id,resultStatus:"to_work_on"}])!;
    const example = report.priorities[0].example;
    assert.ok(example, q.id);
    assert.doesNotMatch(example, /ne pas exiger|accepter (?:aussi|si)|réponse (?:flexible|courte acceptable)|l’élève doit/i);
    assert.ok(report.tip, q.id);
    const guide = sectionAGuide(q.id);
    const focus = sectionAExamples[q.id]?.focus;
    if (guide) assert.ok(focus && (focus.length === 1 || focus.length === guide.length),q.id);
  }
  const report = createSectionAReport(catalog,catalog.map(q=>({...base,questionId:q.id,resultStatus:"to_work_on"})))!;
  assert.equal(report.priorities.length,2);
  assert.equal(report.operations.reduce((n,op)=>n+op.counts.to_work_on,0),ids.length);
});
