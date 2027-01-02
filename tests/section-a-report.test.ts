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

test("les conseils reprennent les questions de la séance sans emprunter un exemple à une autre opération", () => {
  const ids = ["question:statut-du-canada-dans-l-empire-britannique:westminster-autonomie-1931",
    "question:premiere-guerre-mondiale:identifier-conscription-1917"];
  const { questions } = createCatalogLearningSessionQuestions(ids, true);
  const report = createSectionAReport(questions, ids.map(questionId => ({ ...base, questionId, resultStatus:"to_work_on" })))!;
  assert.deepEqual(report.operations.map(op => ({ number:op.sample?.number, text:op.sample?.text })), ids.map((id,i) => ({ number:i+1, text:sectionAExamples[id].example })));
  assert.ok(report.priorities.every(p => p.focus.length < 90));
  const sameOperation = [questions[0], { ...questions[1], primaryOperationId: questions[0].primaryOperationId }];
  const next = createSectionAReport(sameOperation, [{ ...base, questionId:ids[0] },{ ...base, questionId:ids[1], resultStatus:"to_work_on" }])!;
  assert.equal(next.operations.length, 1);
  assert.equal(next.operations[0].sample?.number, 2);
});

test("chaque question sur les changements distingue les trois moments dans son propre exemple", () => {
  const ids = PEDAGOGICAL_QUESTION_CATALOG.filter(q=>q.format !== "development-150" && q.operationId === "changes_and_continuities").map(q=>q.id);
  const { questions } = createCatalogLearningSessionQuestions(ids);
  for (const q of questions) {
    const report = createSectionAReport([q], [{ ...base, questionId:q.id }])!;
    const change = report.operations[0].sample?.change;
    assert.ok(change && change.steps.length === 3 && change.steps.every(step=>step.trim().length > 0), q.id);
    if (q.id.endsWith("westminster-autonomie-1931")) {
      assert.match(change.steps[1], /1931/);
      assert.match(change.steps[2], /encore.*Constitution/);
    }
  }
});

test("Westminster distingue l’acquis et le critère factuel à retravailler", () => {
  const questionId = "question:statut-du-canada-dans-l-empire-britannique:westminster-autonomie-1931";
  const {questions} = createCatalogLearningSessionQuestions([questionId],true);
  const strength = "Tu as reconnu l’autonomie législative du Canada.";
  const state: State = {...base,questionId,resultStatus:"to_work_on",lastAnalysis:{
    responseDisposition:"substantive", confidence:"high", historicalAccuracy:"partial", pedagogicalOutcome:"partially_satisfactory",
    observedStrengths:[strength,strength,"Tu as bien situé le changement en 1931."],
    sectionA:{questionId,difficulty:"fact",target:1,clarify:false,items:[
      {status:"accepted",level:0,error:"",evidence:"autonomie"},
      {status:"incorrect",level:1,error:"rapatriement en 1931",evidence:""},
    ]},
  } as State["lastAnalysis"]};
  const report = createSectionAReport(questions,[state])!;
  assert.deepEqual(report.strengths,[strength,"Tu as bien situé le changement en 1931."]);
  assert.match(report.revisionFocus!["Le Statut de Westminster"],/Constitution/);
  state.lastAnalysis!.confidence = "low";
  assert.deepEqual(createSectionAReport(questions,[state])!.revisionFocus,{});
});

test("le bilan nomme le fait reconnu dans un QCM réussi sans l’attribuer à une réponse erronée", () => {
  const questionId = "question:acte-union:multiple-choice-003";
  const {questions} = createCatalogLearningSessionQuestions([questionId],true);
  assert.match(createSectionAReport(questions,[{...base,questionId}])!.strengths[0],/autant de députés/);
  assert.deepEqual(createSectionAReport(questions,[{...base,questionId,resultStatus:"to_work_on"}])!.strengths,[]);
});

test("chaque réussite du catalogue A rappelle un acquis historique précis, sans numéro ni texte du corrigé enseignant", () => {
  const ids = PEDAGOGICAL_QUESTION_CATALOG.filter(q => q.format !== "development-150").map(q => q.id);
  const {questions} = createCatalogLearningSessionQuestions(ids);
  for (const q of questions) {
    const report = createSectionAReport([q], [{...base, questionId:q.id}])!;
    const strength = report.strengths[0];
    assert.ok(strength && strength.length <= 215, q.id + " " + strength);
    assert.doesNotMatch(strength, /Tu as réussi (?:la question|\d)|ne pas exiger|accepter aussi|tu peux garder|l’élève doit/iu);
  }
});

test("la loi de 1944 est comprise après une relance et reste proposée en révision", () => {
  const questionId = "question:mouvement-syndical:relations-ouvrieres-1944";
  const {questions} = createCatalogLearningSessionQuestions([questionId], true);
  const state: State = {...base, questionId, attemptNumber:2, resultStatus:"to_consolidate",lastAnalysis:{
    responseDisposition:"substantive", confidence:"high", historicalAccuracy:"demonstrated", pedagogicalOutcome:"satisfactory",
    observedStrengths:["Tu peux garder « négocier »."],
    sectionA:{questionId, target:-1,clarify:false,items:[
      {status:"accepted",level:1,error:"",evidence:"Les patrons auraient été obligés de négocier avec le syndicat."},
    ]},
  } as State["lastAnalysis"]};
  const report = createSectionAReport(questions,[state])!;
  assert.match(report.strengths[0], /1944.*négocier.*syndicat/);
  assert.match(report.revisionFocus!["Législation ouvrière"], /réussi après une relance/);
  assert.equal(report.operations[0].counts.to_consolidate,1);
  assert.equal(report.priorities.length,0);
});
