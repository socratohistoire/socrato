import assert from "node:assert/strict";
import test from "node:test";
import { ARCHIVED_ACTIVITY_QUESTIONS, ACTE_UNION_1840_1841_SHORT_ANSWER_QUESTION, PEDAGOGICAL_QUESTION_CATALOG } from "../lib/pedagogical-reference/question-catalog.ts";
import { CAUSES_CONSEQUENCES_LEARNING_QUESTION } from "../lib/teacher-activity-creator/intellectual-operation-learning.ts";
import { validateApprovedQuestion } from "../lib/pedagogical-reference/approved-question.ts";
import { sectionAGuide } from "../lib/pedagogical-reference/section-a/index.ts";
import { SECTION_B_ACTIVITIES } from "../lib/section-b-activities.ts";
import { SECTION_B_ACCEPTED_ANSWERS } from "../lib/section-b-validation.ts";
import { questionTarget, targets } from "../lib/history-revisions/content/targets.ts";
import { revisionBank } from "../lib/history-revisions/bank.ts";
import { suggestedRevisions } from "../lib/history-revisions/suggestions.ts";
import { precisionHeading, revisionEvidence } from "../lib/history-revisions/evidence.ts";
import type { StudentQuestionRuntimeProgress } from "../lib/student-progress/types.ts";
import type { StructuredResponseAnalysis, PedagogicalSessionState } from "../lib/pedagogical-session-engine/types.ts";
import { createStudentProgressContract, restoreStudentProgress } from "../lib/student-progress/browser-store.ts";
import { DatabaseStudentLearningSessionProvider } from "../lib/student-learning-session/database-provider.ts";
import { DatabaseStudentDashboardProvider } from "../lib/student-dashboard/database-provider.ts";
import { createDemoPedagogicalDefinition } from "../lib/pedagogical-session-engine/demo-definition.ts";
import { createPedagogicalSession } from "../lib/pedagogical-session-engine/engine.ts";

const questions: import("../lib/pedagogical-reference/types.ts").ApprovedQuestion[] = [...PEDAGOGICAL_QUESTION_CATALOG, CAUSES_CONSEQUENCES_LEARNING_QUESTION, ACTE_UNION_1840_1841_SHORT_ANSWER_QUESTION, ...ARCHIVED_ACTIVITY_QUESTIONS];
test("Chaque question, schéma et ancienne assignation retrouve une fiche et sa notion officielle", () => {
  const ids = new Set([...questions.map(q => q.id), ...SECTION_B_ACTIVITIES.map(b => "section-b:" + b.id)]);
  assert.deepEqual(new Set(Object.values(targets).flat()), ids);
  for (const code of Object.keys(targets)) assert.ok(revisionBank.some(r => r.code === code), code);
  for (const q of questions) {
    const t = questionTarget(q.id);
    assert.ok(t, q.id);
    assert.equal(validateApprovedQuestion(q).precision, undefined, q.id);
    const r = revisionBank.find(r => r.code === t.primary);
    assert.ok(r && r.questionIds.includes(q.id), q.id);
    assert.equal(r.headingId, precisionHeading(t.primary).id);
    if (t.parts || q.format === "development-150") {
      assert.equal(t.parts?.length, q.format === "development-150" ? 2 : sectionAGuide(q.id)?.length, q.id);
    }
    if (t.fields) {
      const a = q.associationInteraction;
      const fields = q.timelineInteraction?.entries ?? q.causalChainInteraction?.steps ??
        (a?.categories ? a.items : [...a?.targets ?? [], ...a?.causeTargets ?? []]);
      assert.deepEqual(new Set(Object.keys(t.fields)), new Set(fields.map(f => f.id)), q.id);
    }
  }
  for (const b of SECTION_B_ACTIVITIES) {
    const target = questionTarget("section-b:" + b.id)!;
    assert.equal(precisionHeading(target.primary).id, b.notionId);
    assert.deepEqual(new Set(Object.keys(target.fields!)), new Set(Object.keys(SECTION_B_ACCEPTED_ANSWERS[b.id])));
  }
  assert.ok(validateApprovedQuestion({...questions[0], status:"approved", id:"question:nouvelle:001"}).precision);
  assert.ok(validateApprovedQuestion({...questions[0], status:"approved", relatedKnowledgeHeadingIds:["acte-union"]}).precision);
});

const west = "question:statut-du-canada-dans-l-empire-britannique:westminster-autonomie-1931";
const war = "question:premiere-guerre-mondiale:identifier-conscription-1917";
function completed(questionId: string, missedFields?: string[]): StudentQuestionRuntimeProgress {
  return {questionId, status:"completed", attemptNumber:2, resultStatus:"to_work_on", hintLevel:0,
    nonExploitableCount:0, hintRequestCount:0, missedFields};
}
function wrong(id:string, index=0, error="fait inexact"): StudentQuestionRuntimeProgress {
  const lastAnalysis: StructuredResponseAnalysis = {
    historicalAccuracy:"partial", responseDisposition:"substantive", confidence:"high",
    pedagogicalOutcome:"partially_satisfactory", nextAction:"request_revision", primaryOperationPerformance:"demonstrated",
    sectionA:{ questionId:id, items:sectionAGuide(id)!.map((_,i)=>i===index ?
      {status:"incorrect",error,evidence:"",level:1} : {status:"accepted",error:"",evidence:"acquis",level:0}),
      difficulty:"fact", target:index, clarify:false },
    documentUse:"demonstrated", justificationQuality:"demonstrated", demonstratedKnowledgeIds:[],
    observedOperationIds:[],usedDocumentIds:[],observedStrengths:[],missingElements:[],
  };
  return {...completed(id),lastAnalysis};
}
const suggestions = (...states:StudentQuestionRuntimeProgress[]) =>
  suggestedRevisions([],revisionEvidence(states.map(s=>s.questionId),states));
test("Bilan sans pilote, isolé par assignation et par copie, sans confondre une opération avec un fait",()=>{
  assert.deepEqual(suggestions(wrong(west),wrong(war)),["15d","26c"]);
  assert.deepEqual(suggestedRevisions([],revisionEvidence([west],[wrong(war)])),[]);
  for(const difficulty of ["source","cause","task","time","missing","proof","unclear"] as const){
    const state=wrong(west);
    state.lastAnalysis!.sectionA!.difficulty=difficulty;
    assert.deepEqual(suggestions(state),[]);
  }
  const corrected = wrong(west);
  corrected.lastAnalysis!.pedagogicalOutcome="satisfactory";
  assert.deepEqual(suggestions(corrected,{...wrong(war),skippedWithoutEvaluation:true}),[]);
  const evidence = revisionEvidence([west],[wrong(west)]);
  const row = {questionId:west,attempt:2,topics:["Pouvoir","Limite"],verdict:{context:"source",facts:["error","guided"],reasoning:"unknown"}} as const;
  const verdict = {...row.verdict, facts:[...row.verdict.facts]};
  const manual = {...row, topics:[...row.topics], verdict};
  assert.deepEqual(suggestedRevisions([manual],evidence),[]);
  assert.deepEqual(suggestedRevisions([{...manual,attempt:1}],evidence),["15d"]);
});
test("Critères distincts, réponses en ordre libre et questions transversales",()=>{
  const id="question:politique-nationale:document-interpretation-008";
  for(const [i,code] of ["7b","7c","7d"].entries()) assert.deepEqual(suggestions(wrong(id,i)),[code]);
  const social="question:premiere-guerre-mondiale:consequences-conscription-travail-femmes";
  assert.deepEqual(suggestions(wrong(social,1,"la conscription est volontaire")),["26c"]);
  assert.deepEqual(suggestions(wrong(social,0,"les usines ferment")),["26d"]);
  assert.deepEqual(suggestions(wrong(social,0,"la situation change")),[]);
  assert.deepEqual(suggestions(completed("question:transversal:chronology-first-world-war",["westminster","boers"])),["15d","15c"]);
  assert.deepEqual(suggestions(completed("section-b:politique-nationale",["railway","trade","inconnue"])),["7c"]);
  assert.deepEqual(suggestions(completed("section-b:boers"),completed(west)),[]);
  assert.deepEqual(suggestions(completed("section-b:premiere-guerre-mondiale",["finance","tension"]),wrong(west),wrong(war)),["26c","26d","15d"]);
});
test("Section C, seules les erreurs explicites de l’axe concerné déclenchent une fiche",()=>{
  const state=wrong(west);
  state.questionId="question:migrations:developpement-causes-migrations";
  const analysis=state.lastAnalysis!;
  delete analysis.sectionA;
  const part={status:"missing" as const,quote:"",comment:""};
  const axis={label:"",affirmation:part,reason:part,evidence:part,coherence:{status:"incomplete" as const,comment:""}};
  analysis.arpAnalysis=[axis,axis];
  assert.deepEqual(suggestions(state),[]);
  analysis.arpAnalysis[1]={...axis,affirmation:{...part,status:"incorrect",quote:"vers la France"}};
  assert.deepEqual(suggestions(state),["8b"]);
  analysis.arpAnalysis.reverse();
  assert.deepEqual(suggestions(state),["8d"]);
});
test("Les cases à revoir survivent à la sauvegarde et au rechargement de la séance",()=>{
  const state:PedagogicalSessionState={sessionId:"s",activityId:"a",notionId:"migrations",dashboardHref:"/",status:"active",currentQuestionIndex:0,
    questionStates:[{...completed("section-b:migrations",["famine"]),sessionId:"s",activityId:"a",notionId:"migrations",
      primaryOperationId:"characterize_period",operationIds:[],historicalKnowledgeIds:[],documentIds:[]}]};
  const saved=createStudentProgressContract(state);
  state.questionStates[0].missedFields=undefined;
  const restored=restoreStudentProgress(state,saved);
  assert.deepEqual(restored.questionStates[0].missedFields,["famine"]);
});

test("Schéma B assigné seul, de la séance au bilan de deux élèves du même groupe", async () => {
  const cache = globalThis as typeof globalThis & { socratoDatabaseUnprepared?: unknown; socratoDatabasePoolVersion?: number };
  const { socratoDatabaseUnprepared: db, socratoDatabasePoolVersion: version } = cache;
  const url = process.env.DATABASE_URL;
  const activityId = "activity-section-b-test";
  const questionId = "section-b:politique-nationale";
  process.env.DATABASE_URL = "postgres://test.invalid/socrato";
  cache.socratoDatabasePoolVersion = 2;
  cache.socratoDatabaseUnprepared = async (query: TemplateStringsArray, ...params: string[]) => {
    assert.match(query.join("?"), /gm.student_id/);
    return [{ id:activityId, title:"Politique nationale", work_type:"revision", question_ids:[questionId],
      published_at:new Date(), notion_ids:["politique-nationale"], question_count:1, state:"completed",
      question_runtime:[completed(questionId, [params.includes("eleve-a") ? "railway" : "tariff"])],
      operation_results:[], historical_knowledge_results:[], outcome_summary:{strengths:[]} }];
  };
  try {
    for (const [student, code] of [["eleve-a","7c"],["eleve-b","7b"]]) {
      const session = await new DatabaseStudentLearningSessionProvider().getForAnonymousStudent(student,activityId);
      assert.ok(session);
      assert.equal(session.sectionBScope,activityId+"-"+student);
      const engine = createPedagogicalSession(createDemoPedagogicalDefinition(session));
      assert.equal(engine.questionStates[0].questionId,questionId);
      const dashboard = await new DatabaseStudentDashboardProvider().getForAnonymousStudent(student,activityId);
      assert.deepEqual(suggestedRevisions([],dashboard.activities[0].revisionEvidence),[code]);
    }
  } finally {
    cache.socratoDatabaseUnprepared = db;
    cache.socratoDatabasePoolVersion = version;
    if (url === undefined) delete process.env.DATABASE_URL; else process.env.DATABASE_URL = url;
  }
});

test("Une réussite guidée suggère la fiche du seul critère retravaillé, après les erreurs restantes", () => {
  function guided(id: string, index = 0) {
    const state = wrong(id, index);
    state.resultStatus = "to_consolidate";
    const analysis = state.lastAnalysis!;
    analysis.pedagogicalOutcome = "satisfactory";
    analysis.historicalAccuracy = "demonstrated";
    const review = analysis.sectionA!;
    review.target = -1;
    review.difficulty = undefined;
    review.items[index] = { status:"accepted", evidence:"une réponse corrigée", level:1, error:"" };
    return state;
  }
  const law = guided("question:mouvement-syndical:relations-ouvrieres-1944");
  assert.deepEqual(suggestions(law), ["22c"]);
  assert.match(revisionBank.find(item=>item.code==="22c")!.takeaway, /1944.*négocier/);
  assert.deepEqual(suggestions(guided("question:politique-nationale:document-interpretation-008",1)), ["7c"]);
  assert.deepEqual(suggestions(law, wrong(west), wrong(war)), ["15d","26c","22c"]);
  assert.deepEqual(suggestions({...law, attemptNumber:1}), []);
  assert.deepEqual(suggestions({...law, skippedWithoutEvaluation:true}), []);
  assert.deepEqual(suggestions({...law, lastAnalysis:{...law.lastAnalysis!,confidence:"low"}}), []);
  law.lastAnalysis!.sectionA!.items[0].level = 0;
  assert.deepEqual(suggestions(law), []);
});
