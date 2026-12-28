import test from "node:test";
import assert from "node:assert/strict";
import { studentCases, scenarios } from "./section-a-scenarios.ts";
import { sectionAGuide } from "../lib/pedagogical-reference/section-a/index.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
import { createPedagogicalSession, submitStudentResponse } from "../lib/pedagogical-session-engine/engine.ts";
import { OpenAIPedagogicalResponseAnalyzer } from "../lib/pedagogical-session-engine/openai-analyzer.ts";
import { reviewSectionA } from "../lib/pedagogical-session-engine/section-a-review.ts";
import type { ResponseAnalyzer } from "../lib/pedagogical-session-engine/ports.ts";

// Aucun service distant. Les verdicts sémantiques sont fournis pour isoler
// le routage, le texte affiché, le compteur, les reprises et la correction.
const offline: ResponseAnalyzer = new OpenAIPedagogicalResponseAnalyzer({
  apiKey:"simulation", model:"simulation", fetch:async()=>{ throw new Error("hors ligne"); }
});
for (const [id,[start,finish,wrong]] of Object.entries(studentCases)) {
  const notionId = id.split(":")[1];
  const {questions:[live],documents} = createCatalogLearningSessionQuestions([id]);
  const q = createPedagogicalQuestionDefinition(live,notionId,notionId,documents);
  const def = {sessionId:"essai",activityId:"essai",notionId,dashboardHref:"/",questions:[q]};
  const initial = createPedagogicalSession(def);
  const parts = sectionAGuide(id)!;
  const simulate = (kind:"accepted"|"partial"|"incorrect"|"unsure"): ResponseAnalyzer => ({
    async analyze(r) {
      const items = parts.map((_, index)=>{
        const status = index && kind !== "accepted" ? "missing" : kind;
        const controle = {accepted:"equivalent",partial:"manque",incorrect:"contradiction",unsure:"doute",missing:"manque"}[status];
        return {number:index+1,status,controle,revised:false,donnees:[],
          error:status==="incorrect"?r.content:"",
          evidence:status==="partial"||status==="accepted"?r.content.slice(0,120):""};
      });
      return reviewSectionA({responseDisposition:"substantive",confidence:"high",items,usedDocumentIds:[]},r,q);
    },
  });
  const submit = (text:string,analyzer:ResponseAnalyzer=offline,state=initial) =>
    submitStudentResponse(def,state,text,analyzer);

  for (const text of ["Je ne sais pas comment commencer.", "Donne-moi la réponse.", "J’ai aucune idée.", "jsp"]) {
    test(id+" / aide sans essai / "+text,async()=>{
      const step = await submit(text);
      assert.equal(step.state.questionStates[0].attemptNumber,0);
      assert.ok(step.hint?.text.endsWith("?"));
      assert.ok(!step.feedback?.technicalNotice);
    });
  }
  for (const prefix of ["Je ne sais pas trop, mais je dirais que ", "J’ai aucune idée si c’est bon, mais "]) {
    test(id+" / proposition hésitante / "+prefix,async()=>{
      const step=await submit(prefix+scenarios(id).bref[0],simulate("accepted"));
      assert.equal(step.questionCompleted,true);
      assert.equal(step.state.questionStates[0].result?.status,"mastered");
    });
  }
  test(id+" / hésitation sur le sens de la réponse",async()=>{
    const step=await submit("C’est pour ça.",simulate("unsure"));
    assert.equal(step.state.questionStates[0].attemptNumber,0);
    assert.ok(step.feedback?.priorityPrompt?.endsWith("?"));
    assert.equal(step.questionCompleted,false);
  });
  test(id+" / erreur, aide, panne, reprise",async()=>{
    const error=await submit(wrong,simulate("incorrect"));
    assert.equal(error.state.questionStates[0].lastAnalysis?.correctionPassages?.[0]?.quote,wrong);
    const help=await submit("Aide-moi",offline,error.state);
    assert.equal(help.state.questionStates[0].attemptNumber,1);
    assert.ok(help.hint?.text.endsWith("?"));
    assert.notEqual(help.hint?.text,error.feedback?.priorityPrompt);
    const interrupted=await submit(start,{async analyze(){throw new Error("indisponible");}},help.state);
    assert.ok(interrupted.feedback?.technicalNotice);
    assert.equal(interrupted.state.questionStates[0].attemptNumber,1);
    assert.equal(interrupted.state.questionStates[0].lastAnalysis?.sectionA?.items[0].error,wrong);
    const fixed=await submit(start+" "+finish,simulate("accepted"),interrupted.state);
    assert.equal(fixed.state.questionStates[0].result?.status,"to_consolidate");
  });
  test(id+" / réponse partielle, erreur, correction",async()=>{
    const partial=await submit(start,simulate("partial"));
    const error=await submit(wrong,simulate("incorrect"),partial.state);
    assert.equal(error.state.questionStates[0].attemptNumber,2);
    assert.equal(error.state.questionStates[0].lastAnalysis?.correctionPassages?.[0]?.quote,wrong);
    assert.ok(error.feedback?.priorityPrompt?.endsWith("?"));
    assert.notEqual(partial.feedback?.priorityPrompt,error.feedback?.priorityPrompt);
    const fixed=await submit(scenarios(id).modèle[0],simulate("accepted"),error.state);
    assert.equal(fixed.state.questionStates[0].result?.status,"to_consolidate");
    assert.doesNotMatch(fixed.feedback!.studentFacingText,/Exemple de réponse/);
  });
  test(id+" / salut et retour à la tâche",async()=>{
    const step=await submit("Bonjour Socrato !",offline);
    assert.ok(!step.feedback?.technicalNotice && step.feedback?.studentFacingText.endsWith("?"));
    assert.equal(step.questionCompleted,false);
  });
}
