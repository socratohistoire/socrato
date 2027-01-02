import assert from "node:assert/strict";
import test from "node:test";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { PEDAGOGICAL_QUESTION_CATALOG } from "../lib/pedagogical-reference/question-catalog.ts";
import { sectionAGuide } from "../lib/pedagogical-reference/section-a/index.ts";
import { revisionEvidence } from "../lib/history-revisions/evidence.ts";
import { suggestedExercises, exerciseTitle } from "../lib/history-revisions/suggestions.ts";
import { exercisesFor, revisionExercises } from "../lib/history-revisions/bank.ts";
import { createSectionAReport } from "../lib/student-dashboard/section-a-report.ts";
import type { StudentQuestionRuntimeProgress as State } from "../lib/student-progress/types.ts";
import { readingNotes } from "../lib/history-revisions/vocabulary.ts";
import { revisionTopics } from "../lib/history-revisions/content/topics.ts";
import { buildQuiz, checkText, gradeQuiz } from "../lib/history-revisions/exercise.ts";
import { questionTarget } from "../lib/history-revisions/content/targets.ts";

const ids = PEDAGOGICAL_QUESTION_CATALOG.filter(q=>q.format !== "development-150" &&
  /^question:(milieux-urbains|mouvement-syndical|flux-migratoires):/.test(q.id)).map(q=>q.id);
const {questions} = createCatalogLearningSessionQuestions(ids,true);
const select = (...states: State[]) => suggestedExercises([], revisionEvidence(ids, states));
function attempt(questionId:string, kind:"first"|"guided"|"error", index=0):State {
  const parts=sectionAGuide(questionId);
  const error=kind==="error";
  const base:State = {questionId,status:"completed",hintLevel:0,hintRequestCount:0,nonExploitableCount:0,
    resultStatus:error?"to_work_on":kind==="guided"?"to_consolidate":"mastered",attemptNumber:kind==="first"?1:2};
  if (!parts) return {...base, missedFields:error?["case"]:undefined};
  return {...base,lastAnalysis:{
    responseDisposition:"substantive",confidence:"high",pedagogicalOutcome:error?"partially_satisfactory":"satisfactory",
    historicalAccuracy:error?"partial":"demonstrated",observedStrengths:[],
    documentUse:"demonstrated",justificationQuality:"demonstrated",primaryOperationPerformance:"demonstrated",
    demonstratedKnowledgeIds:[],observedOperationIds:[],usedDocumentIds:[],missingElements:[],
    nextAction:error?"request_revision":"complete_question",
    sectionA:{questionId,clarify:false,target:error?index:-1,difficulty:error?"fact":undefined,
      items:parts.map((_,i)=>error && index===i?{status:"incorrect",error:"fait inexact",evidence:"",level:1}:
        {status:"accepted",error:"",evidence:"fait vérifié",level:kind==="guided"&&index===i?1:0})},
  }};
}

test("43 questions de section A et une seule correspondance par sujet",()=>{
  assert.equal(questions.length,43);
  const keys=revisionTopics.flatMap(t=>t.questionIds);
  assert.equal(new Set(keys).size,keys.length);
  for (const id of keys) assert.ok(ids.includes(id),id);
  assert.equal(new Set(revisionExercises.map(r=>r.id)).size,revisionExercises.length);
});
for(const q of questions) test("Bilan, difficulté et reprise — "+q.id,()=>{
  const first = attempt(q.id,"first");
  assert.deepEqual(select(first),[]);
  const report = createSectionAReport([q],[first])!;
  assert.ok(report.strengths.length);
  for(let i=0;i<(sectionAGuide(q.id)?.length??1);i++){
    const guided = attempt(q.id,"guided",i);
    const error = attempt(q.id,"error",i);
    assert.deepEqual(select({...guided,skippedWithoutEvaluation:true}),[]);
    assert.deepEqual(select(error),select(guided));
    const keys=select(guided);
    assert.equal(keys.length,1);
    const [r]=exercisesFor(keys);
    assert.ok(r.questionIds.includes(q.id));
    assert.equal(r.code,questionTarget(q.id)!.primary);
    assert.equal(r.title,exerciseTitle(keys[0]));
    const result=createSectionAReport([q],[guided])!;
    assert.deepEqual(result.strengths,report.strengths);
    assert.ok(result.revisionFocus?.[r.title]);
    assert.equal(result.operations[0].counts.to_consolidate,1);
    const confirmed = createSectionAReport([q],[error])!.strengths;
    assert.equal(confirmed.length,(sectionAGuide(q.id)?.length??1)-1);
    assert.ok(!confirmed.includes(report.strengths[0]));
    for (const text of confirmed) assert.doesNotMatch(text, /À la question|des [23] éléments/);
    assert.equal(new Set(r.words).size,8,r.id);
    assert.ok(readingNotes(r).notes.length >= 2,r.id);
    assert.deepEqual(checkText(r,r.answers),Array(5).fill(true));
    assert.equal(r.fragments.map((s,i)=>s+(r.answers[i]??"")).join(""),r.takeaway);
    for (const retry of [false,true]) {
      const quiz=buildQuiz([r],retry);
      assert.equal(quiz.length,3);
      assert.deepEqual(gradeQuiz({questions:quiz},quiz.map(item=>item.answer)),[true,true,true]);
      for (const item of quiz) {
        assert.ok(item.choices[item.answer]);
        assert.equal(new Set(item.choices).size,4);
      }
    }
  }
});
test("Un même code permet de cibler deux sujets différents sans répéter une même fiche",()=>{
  const q=(suffix:string)=>ids.find(id=>id.endsWith(":"+suffix))!;
  const a=attempt(q("salaires-1919-1937"),"guided");
  const b=attempt(q("accidents-travail-1909"),"error");
  const c=attempt(q("causalite-transport"),"error");
  const d=attempt(q("tramways-quebec"),"guided");
  assert.deepEqual(select(a,b,c,d),["tramways","accidents","salaires"]);
  assert.match(exercisesFor(select(a))[0].takeaway,/salaire minimum/);
  assert.match(exercisesFor(select(c))[0].takeaway,/tramways/);
  assert.match(exercisesFor(select(attempt(q("saint-louis-1939"),"guided")))[0].takeaway,/Saint Louis/);
});
