import test from "node:test";
import assert from "node:assert/strict";
import { examples, questions } from "../lib/history-diagnostics/examples.ts";
import { advice, diagnose, historyFor, validVerdict, type Diagnostic } from "../lib/history-diagnostics/diagnosis.ts";
import { rubric } from "../lib/history-diagnostics/rubrics.ts";
import { createEncouragements } from "../lib/pedagogical-session-engine/encouragement.ts";
import { OpenAIPedagogicalResponseAnalyzer } from "../lib/pedagogical-session-engine/openai-analyzer.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
import { createPedagogicalFeedback } from "../lib/pedagogical-session-engine/feedback.ts";
import { scenarios } from "./section-a-scenarios.ts";

const first = examples[0].diagnostic;
test("les trois notions couvrent 34 questions écrites et 300 situations de contrôle hors ligne",()=>{
  assert.equal(questions.length,34);
  assert.deepEqual([...new Set(questions.map(q=>q.notion))].sort(),["acte-union","politique-nationale","premiere-guerre-mondiale"]);
  let cases=0;
  for(const q of questions){
    const grid=rubric(q.id)!;
    assert.ok(grid.parts.length);
    for(const turns of Object.values(scenarios(q.id))){
      // Test de sûreté : aucune difficulté inférée des seuls mots de la réponse
      // faute de citation vérifiée. Ce n’est pas un test de précision de l’IA.
      const result=diagnose({questionId:q.id,question:q.prompt,operation:q.operation,attempt:turns.length,answer:turns.at(-1)!,helped:turns.length>1},
        {facts:[{number:1,status:"error",quote:"passage fabriqué"}],reasoning:"error",reasoningQuote:"absent de la copie"});
      assert.ok(result);
      assert.ok(result.decision.facts.every(f=>f==="unknown"));
      assert.equal(result.decision.reasoning,"unknown");
      cases++;
    }
  }
  for(const answer of ["?", "C’est ça.", "je ne comprends pas", "Ça change des choses.", "Il voyage.", "Le gouvernement.", "Je sais pas.", "Le train.", "J’ai une idée.", "Les deux.", "Avant.", "C’est le contraire.", "Je bloque.", "Il est parti.", "La guerre.", "Ça dépend.", "J’hésite.", "En même temps.", "Le document.", "Ça veut dire quoi ?", "Les deux pensent pareil.", "Je cherche qui.", "Au Canada.", "Quel texte ?", "C’est lui.", "On les compare ?", "Le premier.", "J’ai oublié."]){
    assert.equal(diagnose({...first,answer},undefined,true)!.decision.context,"unclear");cases++;
  }
  assert.equal(cases,300);
  assert.equal(rubric("question:migrations:document-interpretation-001"),undefined);
});

test("aucune double pénalité sans preuve distincte, aucune confusion entre consigne, source et opération",()=>{
  assert.deepEqual(first.decision.facts,["independent","independent","error"]);
  assert.equal(first.decision.reasoning,"unknown");
  assert.equal(advice(first)[0],"Connaissance à vérifier");
  const data = {facts:[{number:1,status:"error",quote:"aux États-Unis"}],reasoning:"partial",reasoningQuote:"aux États-Unis",independentIssue:true};
  assert.equal(diagnose(first,data)!.decision.reasoning,"unknown");
  const other={...data,reasoningQuote:"Le train permet"};
  assert.equal(diagnose(first,other)!.decision.reasoning,"partial");
  for (const context of ["source","task"]) {
    const r=diagnose(first,{...other,context,contextQuote:"Le train"})!;
    assert.equal(r.decision.context,context);
    assert.equal(r.decision.reasoning,"unknown");
    assert.equal(r.decision.facts[0],"unknown");
  }
  assert.equal(examples[5].diagnostic.decision.reasoning,"guided");
  assert.equal(advice(examples[4].diagnostic)[0],"Vérifier la consigne");
  assert.equal(advice(examples[2].diagnostic)[0],"Opération à travailler");
  assert.ok(validVerdict({...first.decision,note:""},first));
  assert.ok(!validVerdict({...first.decision,note:"",facts:[]},first));
});

test("une difficulté récurrente exige des questions distinctes et tient compte des rectifications",()=>{
  const row=examples[0];
  const another={...row,diagnostic:{...first,questionId:"question:politique-nationale:document-interpretation-003"}};
  const history=(rows:typeof examples)=>historyFor(first,rows).join(" ");
  assert.match(history([row,row]),/à confirmer/);
  assert.doesNotMatch(history([row,row]),/récurrente/);
  assert.match(history([row,another]),/récurrente/);
  assert.doesNotMatch(history([row,another,{...row,verdict:{...first.decision,facts:["independent","independent","independent"],note:""}}]),/récurrente/);
});

test("une seule requête, aucun diagnostic dans le résultat élève, encouragements sans répétition",async()=>{
  const {questions,documents}=createCatalogLearningSessionQuestions([first.questionId]);
  const q=createPedagogicalQuestionDefinition(questions[0],first.notion,"Politique nationale",documents);
  let calls=0;
  const response={sessionId:"s",activityId:"a",questionId:q.id,notionId:q.notionId,
    primaryOperationId:q.primaryOperationId,operationIds:q.operationIds,historicalKnowledgeIds:q.historicalKnowledgeIds,
    documentIds:q.documentIds,attemptNumber:1,hintLevel:0 as const,content:first.answer};
  const analyzer=new OpenAIPedagogicalResponseAnalyzer({apiKey:"test",model:"test",fetch:async(_,init)=>{
    const payload=JSON.parse(String(init?.body));
    assert.equal(payload.text.format.schema.required.includes("diagnostic"),calls===0);
    calls++;
    const output={responseDisposition:"substantive",confidence:"high",usedDocumentIds:[],
      recognition:"Tu as bien expliqué le rôle du train.",
      items:[{number:1,controle:"explicite",status:"accepted",evidence:first.parts[0].quote,error:"",revised:false},
        {number:2,controle:"manque",status:"missing",evidence:"",error:"",revised:false},
        {number:3,controle:"manque",status:"missing",evidence:"",error:"",revised:false}],
      diagnostic:{facts:[{number:1,status:"correct",quote:first.parts[0].quote}]}};
    return Response.json({output:[{content:[{type:"output_text",text:JSON.stringify(output)}]}]});
  }});
  let stored:Diagnostic|undefined;
  const result=await analyzer.analyze(response,q,undefined,d=>{stored=d;});
  assert.equal(calls,1);
  assert.deepEqual(stored?.decision.facts,["independent","unknown","unknown"]);
  assert.deepEqual(result,await analyzer.analyze(response,q));
  assert.ok(!("diagnostic" in result));
  const feedback=createPedagogicalFeedback(result,q,0);
  const vary=createEncouragements();
  const line=vary(feedback,result,false);
  assert.match(line, /^Bon début ! Tu as bien expliqué le rôle du train\./u);
  assert.equal(line, feedback.studentFacingText);
  const generic = {...feedback, studentFacingText: "Bon début! Quel autre effet observes-tu ?"};
  const firstGreeting = vary(generic,result,false);
  assert.ok(firstGreeting.endsWith("Quel autre effet observes-tu ?"));
  assert.notEqual(vary(generic,result,false),firstGreeting);
  const win={...result,pedagogicalOutcome:"satisfactory" as const};
  let last="";
  for(let i=0;i<20;i++){
    const text=vary(feedback,win,true);
    assert.notEqual(text,last);last=text;
  }
  assert.equal(vary(feedback,{...result,pedagogicalOutcome:"insufficient"},false),feedback.studentFacingText);
});
