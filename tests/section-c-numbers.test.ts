import assert from "node:assert/strict";
import test from "node:test";
import { checkEvidenceNumbers, type NumericPair } from "../lib/pedagogical-session-engine/section-c-numbers.ts";
import { writingSchema, reviewWriting } from "../lib/pedagogical-session-engine/section-c-review.ts";
import { OpenAIPedagogicalResponseAnalyzer } from "../lib/pedagogical-session-engine/openai-analyzer.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";

const compare = (nature: NumericPair["nature"],eleve: string,source: string,quote = eleve,content = source) =>
  checkEvidenceNumbers(quote,{id:"doc",content},[{nature,eleve,source}]);

test("équivalences, dates partielles, arrondis et unités de la preuve",()=>{
  for (const n of ["7 millions $","7 000 000 $","7 000 000 dollars","7 M$","0,007 milliard de dollars"]) {
    assert.equal(compare("montant",n,"sept millions de dollars"),undefined,n);
  }
  assert.equal(compare("date","1858","2 août 1858"),undefined);
  assert.equal(compare("pourcentage","cinquante pour cent","50 %"),undefined);
  assert.equal(compare("quantite","cinq cents acres","500 acres"),undefined);
  assert.equal(compare("quantite","1,17 million","1 170 314","environ 1,17 million de tonnes"),undefined);
  assert.equal(compare("quantite","10 625","10 625"),undefined);
  assert.match(compare("montant","sept milliards de dollars","sept millions de dollars")!,/grandeur/);
  assert.match(compare("montant","25 millions de dollars","25 millions d’acres")!,/unité/);
  assert.match(compare("pourcentage","5 %","50 %")!,/pourcentage/);
  assert.match(compare("quantite","13 691","22 367")!,/quantité/);
  assert.match(compare("date","6 août 1858","2 août 1858")!,/date/);
  assert.match(compare("date","octobre 1910","octobre 1901")!,/date/);
  assert.match(compare("montant","1 540 000 £","133 000 £")!,/montant/);
});

test("aucun refus local sur une paire inventée, tronquée ou un nombre sans rapport",()=>{
  assert.equal(compare("date","1920","1858","en 1920","en 1862"),undefined);
  assert.equal(compare("date","1920","1858","en 1858"),undefined);
  assert.equal(compare("quantite","7","17","17"),undefined);
  assert.equal(compare("montant","7","sept millions","7 millions"),undefined);
  assert.equal(compare("quantite","265","100","4 265"),undefined);
  assert.equal(compare("montant","sept milliards","sept millions","sept millions et non sept milliards"),undefined);
  assert.equal(checkEvidenceNumbers("Le nombre a augmenté de 6 360 habitants.", {id:"doc",content:"4 265 et 10 625"}),undefined);
  assert.equal(checkEvidenceNumbers("La population augmente.", {id:"doc",content:"4 265 et 10 625"}),undefined);
});

const id="question:acte-de-l-amerique-du-nord-britannique:causes-politiques-economiques-development";
const {questions,documents}=createCatalogLearningSessionQuestions([id]);
const q=createPedagogicalQuestionDefinition(questions[0],"acte-de-l-amerique-du-nord-britannique","Fédération",documents);
const part=(quote:string)=>({quote,status:"present",controle:"equivalent",comment:"",contradiction:false});
const cases=[
  {document:1,affirmation:part("Instabilité."),reason:part("Il faut une majorité."),evidence:part("Le gouvernement de Brown et Dorion est formé en 1920 et dure quatre jours."),donnees:[{nature:"date",eleve:"1920",source:"2 août 1858"}]},
  {document:5,affirmation:part("Fin possible du traité."),reason:part("Les colonies deviennent des clients."),evidence:part("Les Maritimes achètent pour sept milliards de dollars en 1863."),donnees:[{nature:"montant",eleve:"sept milliards de dollars",source:"sept millions de dollars"}]},
];
const response={sessionId:"test",activityId:"test",questionId:q.id,notionId:q.notionId,primaryOperationId:q.primaryOperationId,operationIds:q.operationIds,historicalKnowledgeIds:q.historicalKnowledgeIds,documentIds:q.documentIds,attemptNumber:1,hintLevel:0 as const,content:cases.map(a=>[a.affirmation.quote,a.reason.quote,a.evidence.quote].join(" ")).join("\n")};

test("deux preuves jugées justes ou ambiguës à tort sont corrigées dans le même appel",async()=>{
  let calls=0;
  const analyzer=new OpenAIPedagogicalResponseAnalyzer({apiKey:"test",model:"test",fetch:async(_,init)=>{
    calls++;
    const payload=JSON.parse(String(init?.body));
    assert.equal(payload.text.format.name,"socrato_section_c");
    assert.deepEqual(payload.text.format.schema,writingSchema);
    assert.ok(payload.text.format.schema.properties.axes.items.required.includes("donnees"));
    const axes=structuredClone(cases);
    axes[1].evidence.status="unclear";axes[1].evidence.controle="doute";
    return Response.json({output:[{content:[{type:"output_text",text:JSON.stringify({substantive:true,axes})}]}]});
  }});
  const result=await analyzer.analyze(response,q);
  assert.equal(calls,1);
  assert.equal(result.confidence,"high");
  const arp=result.arpAnalysis!;
  for(const item of arp){
    assert.equal(item.reason.status,"present");
    assert.equal(item.affirmation.status,"present");
    assert.equal(item.evidence.status,"incorrect");
    assert.doesNotMatch(item.evidence.comment,/1858|millions/);
  }
  assert.match(arp[0].evidence.comment,/Document 1 — La date/);
  assert.match(arp[1].evidence.comment,/Document 5 — L’ordre de grandeur/);
});

test("un fait de l’autre axe reste soumis à la vérification numérique avant d’être reconnu exact", () => {
  const axes = cases.map((a,i)=>({
    ...a, document:cases[1-i].document, donnees:cases[1-i].donnees,
    evidence:{...cases[1-i].evidence, status:"other_axis", controle:"manque"},
  }));
  const analyze=()=>reviewWriting({substantive:true,axes},response,q,()=>false);
  assert.deepEqual(analyze().arpAnalysis!.map(a=>a.evidence.status),["incorrect","incorrect"]);
  for (const item of analyze().arpAnalysis!) assert.doesNotMatch(item.evidence.comment,/fait est exact/);
});

test("absence de paire, puis correction des deux preuves séparément",()=>{
  const axes=cases.map(a=>({...a,donnees:[]}));
  const r={...response};
  const analyze=()=>reviewWriting({substantive:true,axes},r,q,()=>false);
  assert.deepEqual(analyze().arpAnalysis!.map(a=>a.evidence.status),["incorrect","incorrect"]);
  axes[0].evidence=part(axes[0].evidence.quote.replace("1920","1858"));
  r.content=r.content.replace("1920","1858");
  assert.deepEqual(analyze().arpAnalysis!.map(a=>a.evidence.status),["present","incorrect"]);
  axes[1].evidence=part(axes[1].evidence.quote.replace("milliards","millions"));
  r.content=r.content.replace("milliards","millions");
  assert.equal(analyze().pedagogicalOutcome,"satisfactory");
});
