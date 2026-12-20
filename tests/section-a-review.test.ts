import { checkChoice, checkPlacements } from "../lib/student-learning-session/closed-answer-check.ts";
import { matchesCausalChainAnswer } from "../lib/student-learning-session/causal-chain-answers.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { LocalActivityCreatorProvider } from "../lib/teacher-activity-creator/local-provider.ts";
import { getEligibleActivityQuestions } from "../lib/teacher-activity-creator/preview.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createResponseRevision } from "../lib/student-learning-session/response-revision.ts";
import { sectionAGuide, partHint } from "../lib/pedagogical-reference/section-a/index.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
import { createHintSequence } from "../lib/pedagogical-session-engine/demo-definition.ts";
import { createPedagogicalSession, submitStudentResponse } from "../lib/pedagogical-session-engine/engine.ts";
import { createPedagogicalFeedback } from "../lib/pedagogical-session-engine/feedback.ts";
import { reviewSectionA } from "../lib/pedagogical-session-engine/section-a-review.ts";
import { validateStructuredAnalysis } from "../lib/pedagogical-session-engine/validation.ts";
import { OpenAIPedagogicalResponseAnalyzer } from "../lib/pedagogical-session-engine/openai-analyzer.ts";
import type { StudentResponse, PedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/types.ts";

const catalog = await new LocalActivityCreatorProvider("test").getCatalog();
const eligible = getEligibleActivityQuestions({
  title: "Section A", durationMinutes: null, questionCount: null, selectedGroupIds: [],
  workType: "revision", notionIds: catalog.notions.map(n => n.id), operationId: null, questionValidated: true,
}, catalog);
const written = eligible.filter(q => !q.causalChainInteraction && ["short-answer","document-interpretation"].includes(q.format));
function questionFor(id: string) {
  const { questions, documents } = createCatalogLearningSessionQuestions([id]);
  const live = questions[0];
  const def = createPedagogicalQuestionDefinition(live,"migrations","Révision mixte",documents);
  assert.deepEqual(createHintSequence(live), def.hintSequence);
  return def;
}
function observation(number: number, status: string, evidence = "", error = "", revised = false) {
  const checks: Record<string,string> = { accepted:"explicite", partial:"manque", missing:"manque", incorrect:"contradiction", unchanged:"inchange", unsure:"doute" };
  return { number, donnees: [], controle: checks[status], status, evidence, error, revised };
}
const raw = (...items: ReturnType<typeof observation>[]) => ({
  responseDisposition: "substantive", confidence: "high", items, usedDocumentIds: ["document-inventé"],
});
function attempt(question: PedagogicalQuestionDefinition, content: string): StudentResponse {
  return { sessionId:"s",activityId:"a",questionId:question.id,notionId:question.notionId,
    primaryOperationId:question.primaryOperationId,operationIds:question.operationIds,
    historicalKnowledgeIds:question.historicalKnowledgeIds,documentIds:question.documentIds,
    attemptNumber:1,hintLevel:0,content };
}

test("toute la banque écrite a un corrigé, des erreurs et deux pistes par élément, sans déborder sur les autres formats", () => {
  assert.equal(written.length,147);
  assert.ok(written.some(q => q.id === "question:gouvernement-responsable:short-answer-008"));
  assert.equal(new Set(written.map(q=>q.knowledgeHeadingId)).size,19);
  for (const q of catalog.questions) {
    if (q.format === "development-150" || q.format === "multiple-choice" || q.causalChainInteraction || q.format.startsWith("interactive")) {
      assert.equal(sectionAGuide(q.id),undefined,q.id);
    }
  }
  for (const q of written) {
    const def = questionFor(q.id);
    assert.ok(def.evaluationContext?.evaluationGuide?.expectedAnswer,q.id);
    assert.ok(def.evaluationContext.evaluationGuide.commonErrors.length,q.id);
    assert.notEqual(def.hintSequence[1],def.hintSequence[2],q.id);
    const parts = sectionAGuide(q.id)!;
    assert.ok(parts.length && parts.length <= 4,q.id);
    for (const [index,[criterion,refs,one,two]] of parts.entries()) {
      assert.ok(criterion && one && two && one !== two,q.id);
      assert.ok(refs.length || !q.historicalDocumentIds.length,q.id);
      for (const ref of refs) assert.ok(def.documentIds.includes(ref),q.id + ref);
      const reverse = [...def.documentIds].reverse();
      const hint = partHint(q.id,reverse,index,2)!;
      assert.ok(hint.text.endsWith(two));
      if (refs.length) assert.ok(hint.text.startsWith((refs.length === 1 ? "Document " : "Documents ") + (reverse.indexOf(refs[0])+1)));
      if (refs.length) assert.equal(partHint(q.id,[],index,2)!.text,one);
    }
  }
});

test("section A — chaque relance demande plus qu’un oui ou un non", () => {
  for (const q of written) {
    const def = questionFor(q.id);
    const hints = [...Object.values(def.hintSequence), ...sectionAGuide(q.id)!.flatMap(([, , first, second]) => [first, second])];
    for (const text of hints) {
      assert.doesNotMatch(text, /(?:^|[.!?]\s+)(?:est-ce que|peux-tu|pourrais-tu|vérifie si|as-tu|y a-t-il)|\boui ou non\b/iu, q.id);
      for (const sentence of text.split(/[.!?]\s+/u).filter(value => value.endsWith("?"))) {
        assert.match(sentence, /(?:^|[ ,’])(?:quel(?:le)?s?|que|qu’|comment|qui|quand|pourquoi|où|combien|quoi|lequel|laquelle|lesquel(?:le)?s)(?:\s|’|$)|qu’/iu, q.id + " — " + sentence);
      }
    }
  }
});

test("conscription — au deuxième essai, revenir au nom de la mesure dans le document pertinent", () => {
  const question = questionFor("question:premiere-guerre-mondiale:identifier-conscription-1917");
  const hint = partHint(question.id,question.documentIds,0,2)!;
  assert.match(hint.text, /^Document 1 — D’après la fin de la loi, comment appelle-t-on cette forme de recrutement\?$/u);
  assert.equal(hint.text, "Document 1 — " + question.hintSequence[2]);
  assert.match(partHint(question.id,[...question.documentIds].reverse(),0,2)!.text, /^Document 2/);
});

// Le contrat est simulé pour isoler les décisions du site du jugement sémantique du modèle.
for (const notion of new Set(written.map(q => q.knowledgeHeadingId))) {
  test(notion + " — réussite, oubli, réponse partielle, erreur, deux pistes et correction ciblée", () => {
    for (const q of written.filter(x=>x.knowledgeHeadingId===notion)) {
      const def=questionFor(q.id);
      const parts=sectionAGuide(q.id)!;
      const text=parts.map((_,i)=>"fait "+i).join(", ")+" et erreur";
      const response=attempt(def,text);
      const ok=parts.map((_,i)=>observation(i+1,"accepted","fait "+i));
      const complete=reviewSectionA(raw(...ok),response,def);
      assert.equal(complete.pedagogicalOutcome,"satisfactory");
      assert.deepEqual(complete.missingElements,[]);
      assert.deepEqual(complete.usedDocumentIds,[]);
      for (const [index,part] of parts.entries()) {
        for (const status of ["missing","partial","incorrect"]) {
          const recognition = "Tu as bien identifié le fait historique étudié.";
          const mock={...raw(...ok.with(index,observation(index+1,status,status==="partial"?"fait "+index:"",status==="incorrect"?"erreur":""))), recognition};
          const analysis=validateStructuredAnalysis(reviewSectionA(mock,response,def),def);
          assert.equal(analysis.sectionA!.target,index);
          assert.deepEqual(analysis.missingElements,[part[2]]);
          const opening = status === "partial" || parts.length > 1 ? recognition
            : status === "incorrect" ? "Un détail est à corriger." : "Reprenons une idée à la fois.";
          assert.equal(createPedagogicalFeedback(analysis,def,0).studentFacingText, opening+" "+part[2],q.id);
          assert.equal(analysis.correctionPassages!.length,status==="incorrect"?1:0);
          const follow={...response, priorTurn:{pedagogicalOutcome:analysis.pedagogicalOutcome,observedStrengths:analysis.observedStrengths,missingElements:analysis.missingElements,sectionA:analysis.sectionA}};
          const second=reviewSectionA(mock,follow,def);
          assert.ok(second.missingElements[0].endsWith(part[3]));
          const repeat = createPedagogicalFeedback(second,def,0).studentFacingText;
          const correction = status === "incorrect" ? "Un détail est à corriger. " : "";
          assert.equal(repeat,correction+second.missingElements[0],q.id);
          assert.doesNotMatch(repeat,/Tu as bien|Bon début/u,q.id);
          const fixed=parts.map((_,i)=>i===index?observation(i+1,"accepted","correction"):observation(i+1,"missing"));
          const result=reviewSectionA(raw(...fixed),{...follow,content:"correction"},def);
          assert.equal(result.pedagogicalOutcome,"satisfactory",q.id);
        }
      }
    }
  });
}

test("réponse incomplète en section A : résumer les acquis puis demander seulement le déclencheur", () => {
  const def = questionFor("question:premiere-guerre-mondiale:causes-declenchement-1914");
  const one = "La course aux armements augmente les tensions entre les pays européens";
  const two = "Les alliances étendent le conflit à d’autres pays";
  const response = attempt(def, one + ". " + two + ".");
  const data = raw(observation(1,"accepted",one), observation(2,"accepted",two), observation(3,"missing"));
  const feedback = (recognition: string) => {
    const analysis = reviewSectionA({...data, recognition}, response, def);
    assert.equal(createResponseRevision(response.content, analysis), undefined);
    return createPedagogicalFeedback(analysis,def,0).studentFacingText;
  };
  const summary = "Tu as bien expliqué la course aux armements et le rôle des alliances.";
  assert.equal(feedback(summary), summary + " Quel événement déclenche ensuite la crise?");
  for (const invalid of ["", "Tu as bien dit « " + one + " ».", "Tu as bien expliqué que " + one + ".", "Tu as bien compris. Quelle date?", "Tu as bien compris mais il manque la date."]) {
    assert.equal(feedback(invalid), "Bon début! Quel événement déclenche ensuite la crise?");
  }
});

const social=questionFor("question:premiere-guerre-mondiale:consequences-conscription-travail-femmes");
const flow={sessionId:"s",activityId:"a",notionId:"premiere-guerre-mondiale",dashboardHref:"/",questions:[social]};
test("deux erreurs, une demande d’aide, puis deux corrections successives sans recopier la première",async()=>{
  const first="La conscription unit les deux groupes. Les usines excluent les femmes.";
  const second="Le service obligatoire divise les deux groupes.";
  const third="Les besoins de guerre font augmenter le travail des femmes en usine.";
  const outputs=[
    raw(observation(1,"incorrect","","unit"),observation(2,"incorrect","","excluent")),
    raw(observation(1,"accepted","« "+second+" »"),observation(2,"unchanged")),
    raw(observation(1,"unchanged"),observation(2,"accepted",third))
  ];
  let calls=0;
  const analyzer=new OpenAIPedagogicalResponseAnalyzer({apiKey:"test",model:"test",fetch:async(_,init)=>{
    const payload=JSON.parse(String(init?.body));
    assert.equal(payload.text.format.name,"socrato_section_a");
    assert.match(payload.instructions,/VÉRIFICATION PÉDAGOGIQUE/);
    assert.ok(payload.text.format.schema.properties.items.items.required.includes("controle"));
    const input=JSON.parse(payload.input);
    assert.equal(input.question.elements.length,2);
    if(calls===2) assert.equal(input.priorTurn.sectionA.items[0].status,"accepted");
    return Response.json({output:[{content:[{type:"output_text",text:JSON.stringify(outputs[calls++])}]}]});
  }});
  const initial=await submitStudentResponse(flow,createPedagogicalSession(flow),first,analyzer);
  assert.equal(createResponseRevision(first,initial.state.questionStates[0].lastAnalysis)?.passage.quote,"unit");
  const help=await submitStudentResponse(flow,initial.state,"Aide-moi",analyzer);
  assert.equal(help.state.questionStates[0].attemptNumber,1);
  assert.match(help.hint!.text,/Documents 1, 2/);
  const next=await submitStudentResponse(flow,help.state,second,analyzer);
  assert.equal(next.state.questionStates[0].lastAnalysis?.sectionA?.target,1);
  assert.equal(createResponseRevision(second,next.state.questionStates[0].lastAnalysis)?.fromEarlierAnswer,true);
  assert.match(next.feedback!.studentFacingText,/emploi des femmes/);
  const end=await submitStudentResponse(flow,next.state,third,analyzer);
  assert.equal(calls,3);
  assert.ok(end.sessionCompleted);
  assert.match(end.feedback!.studentFacingText,/Bravo/);
});

test("un doute, une citation inventée ou une contradiction ambiguë ne coûtent pas un essai",async()=>{
  for(const candidate of [
    {...raw(observation(1,"accepted","vrai"),observation(2,"missing")),confidence:"low"},
    raw(observation(1,"incorrect","","passage inventé"),observation(2,"missing")),
    raw(observation(1,"unsure"),observation(2,"missing")),
    raw({...observation(1,"incorrect","","vrai"),controle:"equivalent"},observation(2,"missing")),
    raw({...observation(1,"partial","vrai"),controle:""},observation(2,"missing")),
  ]){
    const step=await submitStudentResponse(flow,createPedagogicalSession(flow),"vrai",{async analyze(r,q){return reviewSectionA(candidate,r,q);}});
    assert.equal(step.state.questionStates[0].attemptNumber,0);
    assert.match(step.feedback!.studentFacingText,/reformuler/);
    assert.deepEqual(step.state.questionStates[0].lastAnalysis?.correctionPassages,[]);
    assert.equal(step.questionCompleted,false);
  }
});

test("une contradiction nouvelle peut rouvrir un acquis et aucune citation ambiguë n’est soulignée",()=>{
  const previous=reviewSectionA(raw(observation(1,"accepted","divise"),observation(2,"missing")),attempt(social,"divise"),social);
  const r=attempt(social,"unit puis unit");
  r.priorTurn={sectionA:previous.sectionA,observedStrengths:[],missingElements:[],pedagogicalOutcome:"partially_satisfactory"};
  const a=reviewSectionA(raw(observation(1,"incorrect","","unit",true),observation(2,"missing")),r,social);
  assert.equal(a.sectionA!.items[0].status,"incorrect");
  assert.equal(createResponseRevision(r.content,a),undefined);
  assert.throws(()=>validateStructuredAnalysis({...a,pedagogicalOutcome:"satisfactory",nextAction:"complete_question"},social));
});

test("trois éléments à corriger successivement, une aide distincte pour chaque difficulté", async () => {
  const question = questionFor("question:premiere-guerre-mondiale:causes-declenchement-1914");
  const session = { ...flow, questions: [question] };
  let state = createPedagogicalSession(session);
  const texts = [
    "Il y a eu une crise en Europe.",
    "Les puissances accumulent des armes, ce qui augmente la tension.",
    "Les alliés interviennent à leur tour et la guerre s’étend.",
    "L’assassinat de François-Ferdinand à Sarajevo déclenche la crise.",
  ];
  const hints = new Set<string>();
  for (const [index, text] of texts.entries()) {
    const answers = [1,2,3].map(i => i === index ? observation(i,"accepted",text) : observation(i,"unchanged"));
    const step = await submitStudentResponse(session,state,text,{
      async analyze(r,q) { return reviewSectionA(raw(...answers),r,q); },
    });
    assert.equal(step.sessionCompleted,index === 3);
    state = step.state;
    if (index === 3) break;
    const help = await submitStudentResponse(session,state,"Aide-moi",{
      async analyze() { throw new Error("appel inutile"); },
    });
    assert.ok(help.hint);
    hints.add(help.hint.text);
    state = help.state;
  }
  assert.equal(hints.size,3);
  assert.equal(state.questionStates[0].lastAnalysis?.pedagogicalOutcome,"satisfactory");
});

test("section A — ne valider que la partie juste, même dans un seul critère", () => {
  const q = questionFor("question:premiere-guerre-mondiale:consequences-conscription-travail-femmes");
  const correct = "les femmes travaillent en usine";
  const error = "unit les deux groupes";
  const response = attempt(q, correct + " et la conscription " + error);
  const data = raw(observation(1, "incorrect", "", error), observation(2, "accepted", correct));
  const assess = (recognition: string) => createPedagogicalFeedback(
    reviewSectionA({...data,recognition},response,q),q,0).assessment;
  const ok = "Tu as bien relevé le travail des femmes en usine.";
  assert.equal(assess(ok),ok);
  assert.equal(assess("Tu as bien vu que la conscription unit les deux groupes."), "Un détail est à corriger.");
  assert.equal(assess(""), "Un détail est à corriger.");
  const mixed = raw(observation(1,"missing"),observation(2,"incorrect",correct,"dès 1901"));
  const a = reviewSectionA({...mixed,recognition:ok}, attempt(q,correct + " dès 1901"),q);
  assert.equal(createPedagogicalFeedback(a,q,0).assessment,ok);
  assert.equal(a.correctionPassages?.[0].quote,"dès 1901");
});

test("investissements étrangers — distinguer la variation des montants du changement de rang", () => {
  const def = questionFor("question:deuxieme-phase-d-industrialisation:provenance-investissements-etrangers");
  const correct = "les investissements américains augmentent";
  const text = "on peut voir que " + correct + " alors que ceux du royaume-uni diminue";
  const data = raw(observation(1, "incorrect", "", "diminue"), observation(2, "partial", correct));
  const analysis = reviewSectionA(data, attempt(def, text), def);
  assert.equal(analysis.pedagogicalOutcome, "partially_satisfactory");
  assert.deepEqual(analysis.correctionPassages?.map(p => p.quote), ["diminue"]);
  assert.equal(createPedagogicalFeedback(analysis, def, 0).studentFacingText,
    "Tu as bien relevé la hausse des investissements américains. Observe les investissements britanniques en 1900 et en 1929. Quelle différence remarques-tu dans le classement des deux pays entre ces deux années ?");
  const next = reviewSectionA(data, {...attempt(def, text), priorTurn: {
    sectionA: analysis.sectionA, pedagogicalOutcome: analysis.pedagogicalOutcome,
    observedStrengths: analysis.observedStrengths, missingElements: analysis.missingElements,
  }}, def);
  assert.match(next.missingElements[0], /^Document 2 — .*1900/);
  const wrong = reviewSectionA(raw(observation(1,"incorrect","","diminue"), observation(2,"missing")),
    attempt(def, "Le montant du Royaume-Uni diminue."), def);
  assert.doesNotMatch(createPedagogicalFeedback(wrong,def,0).studentFacingText, /Tu as bien/);
  const comparison = "Le Royaume-Uni domine en 1900, puis les États-Unis en 1929.";
  const complete = reviewSectionA(raw(observation(1,"accepted","Le Royaume-Uni domine en 1900"),
    observation(2,"accepted","les États-Unis en 1929")), attempt(def,comparison), def);
  assert.equal(complete.pedagogicalOutcome, "satisfactory");
});

test("investissements — un dépassement corrige les deux rangs après une erreur sur les montants", async () => {
  const q = questionFor("question:deuxieme-phase-d-industrialisation:provenance-investissements-etrangers");
  const first = "on peut voir que les investissements américains augmentent alors que ceux du royaume-uni diminue";
  const correction = "Les investissements américains dépassent ceux du Royaume-Uni.";
  const session = { ...flow, questions: [q] };
  const analyzer = {
    async analyze(response: StudentResponse, question: PedagogicalQuestionDefinition) {
      const data = response.content === first
        ? raw(observation(1,"incorrect","","diminue"), observation(2,"partial","les investissements américains augmentent"))
        : raw(observation(1,"unchanged"), observation(2,"accepted",correction));
      return reviewSectionA(data, response, question);
    },
  };
  const initial = await submitStudentResponse(session, createPedagogicalSession(session), first, analyzer);
  assert.equal(initial.sessionCompleted,false);
  const revised = await submitStudentResponse(session, initial.state, correction, analyzer);
  assert.equal(revised.sessionCompleted,true);
  const analysis = revised.state.questionStates[0].lastAnalysis!;
  assert.equal(analysis.pedagogicalOutcome,"satisfactory");
  assert.deepEqual(analysis.sectionA?.items.map(item => [item.status,item.error]), [["accepted",""],["accepted",""]]);
  assert.deepEqual(analysis.missingElements,[]);
});

test("investissements — reconnaître seulement une comparaison complète et dans le bon sens", () => {
  const q = questionFor("question:deuxieme-phase-d-industrialisation:provenance-investissements-etrangers");
  const data = raw(observation(1,"missing"),observation(2,"missing"));
  const assess = (answer:string, copied=false) => reviewSectionA(data,attempt(q,answer),q,copied).pedagogicalOutcome;
  const correct = "Les investissements américains dépassent ceux du Royaume-Uni.";
  assert.equal(assess(correct),"satisfactory");
  assert.equal(assess("Les États-Unis ont dépassé la Grande-Bretagne."),"satisfactory");
  assert.notEqual(assess(correct,true),"satisfactory");
  for (const answer of [
    "Les investissements américains augmentent.",
    "Les investissements américains ne dépassent pas ceux du Royaume-Uni.",
    "Les investissements britanniques dépassent ceux des États-Unis.",
    "Les investissements américains dépassent ceux du Royaume-Uni en 1900.",
    "Les investissements américains dépassent ceux du Royaume-Uni car les montants britanniques diminuent.",
  ]) assert.notEqual(assess(answer),"satisfactory",answer);
});

test("section A — reconnaître une piste connexe sans la compter ni oublier les acquis, dans chaque notion", () => {
  const aside = "Tu évoques une autre idée du document.";
  for (const question of written) {
    const q = questionFor(question.id);
    const parts = sectionAGuide(q.id)!;
    const text = "un élément du document";
    const first = reviewSectionA({...raw(...parts.map((_,i) => i === 0
      ? observation(1,"partial",text) : observation(i+1,"missing"))),
      recognition:"Tu as bien repéré un élément du document."}, attempt(q,text),q);
    const response = {...attempt(q,"une autre idée du document"), attemptNumber:2, priorTurn:{
      sectionA:first.sectionA,observedStrengths:first.observedStrengths,
      missingElements:first.missingElements,pedagogicalOutcome:first.pedagogicalOutcome,
    }};
    const noProgress = raw(...parts.map((_,i) => observation(i+1,"unchanged")));
    const next = validateStructuredAnalysis(reviewSectionA({...noProgress,recognition:aside},response,q),q);
    assert.equal(next.pedagogicalOutcome,"partially_satisfactory",q.id);
    assert.equal(next.sectionA?.items[0].evidence,text,q.id);
    assert.equal(next.sectionA?.target,0,q.id);
    assert.equal(createResponseRevision(response.content,next),undefined,q.id);
    assert.ok(!next.observedStrengths.includes(aside),q.id);
    const hint = partHint(q.id,q.documentIds,0,2)!.text;
    assert.equal(createPedagogicalFeedback(next,q,0).studentFacingText,aside+" "+hint,q.id);
    const stale = reviewSectionA({...noProgress, recognition:"Tu as bien identifié un élément du dossier."},response,q);
    assert.equal(createPedagogicalFeedback(stale,q,0).studentFacingText,hint,q.id);
  }
});

test("monopoles — distinguer le constat sur les tarifs, le recours proposé et la conséquence expliquée", async () => {
  const q = questionFor("question:deuxieme-phase-d-industrialisation:monopoles-consommateurs");
  const session = { ...flow, notionId:q.notionId, questions:[q] };
  const first = "les consommateurs du quebec nont pas le emem prix pour éclairer leur logement dune ville a lautre";
  const second = "demander a lorganisme de prtection du consommateur";
  const third = "Une seule compagnie vend l’électricité donc les familles ne peuvent pas en choisir une autre.";
  const recognition = "Tu as bien relevé que les factures d’électricité varient selon les villes.";
  const aside = "Tu évoques la protection des consommateurs.";
  const results = [
    {...raw(observation(1,"partial",first)),recognition},
    {...raw(observation(1,"unchanged")),recognition:aside},
    raw(observation(1,"accepted",third)),
  ];
  let calls = 0;
  const analyzer = new OpenAIPedagogicalResponseAnalyzer({apiKey:"test",model:"test",fetch:async(_,init)=>{
    const request = JSON.parse(String(init?.body));
    const input = JSON.parse(request.input);
    assert.equal(request.text.format.name,"socrato_section_a");
    if (calls === 1) assert.match(input.priorTurn.missingElements[0],/choix des familles|quel choix ont les familles/);
    if (calls === 2) assert.equal(input.priorTurn.sectionA.refocus,aside);
    return Response.json({output:[{content:[{type:"output_text",text:JSON.stringify(results[calls++])}]}]});
  }});
  const a = await submitStudentResponse(session,createPedagogicalSession(session),first,analyzer);
  assert.ok(a.feedback!.studentFacingText.startsWith(recognition));
  assert.doesNotMatch(a.feedback!.studentFacingText,/Que peut faire un client/);
  const b = await submitStudentResponse(session,a.state,second,analyzer);
  assert.equal(b.questionCompleted,false);
  assert.ok(b.feedback!.studentFacingText.startsWith(aside));
  assert.match(b.feedback!.studentFacingText,/choix de fournisseur/);
  assert.doesNotMatch(b.feedback!.studentFacingText,/Tu as bien|corriger|Bon début/);
  assert.equal(createResponseRevision(second,b.state.questionStates[0].lastAnalysis),undefined);
  const c = await submitStudentResponse(session,b.state,third,analyzer);
  assert.equal(c.sessionCompleted,true);
  assert.match(c.feedback!.studentFacingText,/Bravo/);
  assert.equal(calls,3);
});

test("section A — reconnaître un nouveau progrès, sans confondre une erreur avec une piste connexe", () => {
  const q = social;
  const first = "la population se divise";
  const second = "les femmes travaillent";
  const initial = reviewSectionA({...raw(observation(1,"accepted",first),observation(2,"missing")),
    recognition:"Tu as bien relevé les divisions."},attempt(q,first),q);
  const priorTurn = {sectionA:initial.sectionA,observedStrengths:initial.observedStrengths,
    missingElements:initial.missingElements,pedagogicalOutcome:initial.pedagogicalOutcome};
  const fresh = "Tu as bien relevé le travail des femmes.";
  const progress = reviewSectionA({...raw(observation(1,"unchanged"),observation(2,"partial",second)),
    recognition:fresh},{...attempt(q,second),priorTurn},q);
  assert.equal(createPedagogicalFeedback(progress,q,0).assessment,fresh);
  const wrong = "les femmes sont exclues des usines";
  const error = reviewSectionA({...raw(observation(1,"unchanged"),observation(2,"incorrect","","exclues")),
    recognition:"Tu évoques le travail en usine."},{...attempt(q,wrong),priorTurn},q);
  assert.equal(error.sectionA?.refocus,undefined);
  assert.equal(createResponseRevision(wrong,error)?.passage.quote,"exclues");
});

test("monopoles — accepter le lien explicite dès le premier essai et relancer sur le simple constat", async () => {
  const q = questionFor("question:deuxieme-phase-d-industrialisation:monopoles-consommateurs");
  const session = { ...flow, notionId:q.notionId, questions:[q] };
  const fact = "les consommateurs du quebec nont pas le emem prix pour éclairer leur logement dune ville a lautre";
  const answer = fact + " a cause du monopole dans ces villes";
  const detail = "ils peuvent pas aller ailleurs";
  const analyzer = new OpenAIPedagogicalResponseAnalyzer({apiKey:"test",model:"test",fetch:async(_,init)=>{
    const input = JSON.parse(JSON.parse(String(init?.body)).input);
    assert.match(input.question.elements[0].criterion,/attribués au monopole = accepted/);
    assert.match(input.question.successCriteria.join(" "),/à cause du monopole » suffit pour accepted/);
    const result = input.studentResponse === fact
      ? {...raw(observation(1,"partial",fact)),recognition:"Tu as bien remarqué les différences de prix entre les villes."}
      : raw(observation(1,"accepted",input.studentResponse));
    return Response.json({output:[{content:[{type:"output_text",text:JSON.stringify(result)}]}]});
  }});
  const direct = await submitStudentResponse(session,createPedagogicalSession(session),answer,analyzer);
  assert.equal(direct.state.questionStates[0].lastAnalysis?.pedagogicalOutcome,"satisfactory");
  assert.match(direct.feedback!.studentFacingText,/Bravo/);
  const first = await submitStudentResponse(session,createPedagogicalSession(session),fact,analyzer);
  const analysis = first.state.questionStates[0].lastAnalysis;
  assert.equal(analysis?.pedagogicalOutcome,"partially_satisfactory");
  assert.equal(createResponseRevision(fact,analysis),undefined);
  assert.match(first.feedback!.studentFacingText,/^Tu as bien .*prix.*choix/);
  assert.doesNotMatch(first.feedback!.studentFacingText,/corriger/);
  const next = await submitStudentResponse(session,first.state,detail,analyzer);
  assert.equal(next.state.questionStates[0].lastAnalysis?.pedagogicalOutcome,"satisfactory");
});

test("les indices de lecture doivent correspondre au critère et à une source visible", () => {
  const q = questionFor("question:premiere-guerre-mondiale:identifier-conscription-1917");
  const a = attempt(q, "Le volontariat.");
  const wrong = raw(observation(1, "incorrect", "", "volontariat"));
  const coach = { target: 1, difficulty: "source", question: "Que risquent les hommes qui refusent de se présenter ?", document: 1, anchor: "une peine de prison" };
  const check = (patch: Partial<typeof coach>) => reviewSectionA({ ...wrong, coaching: { ...coach, ...patch } }, a, q);
  const valid = check({});
  assert.equal(valid.missingElements[0], "Document 1 — " + coach.question);
  assert.equal(valid.sectionA?.difficulty, "source");
  for (const invalid of [
    { target: 2 }, { document: 8 }, { anchor: "une prime de 10 dollars" }, { anchor: "peine de pri" },
    { question: "Que dit le document 9 ?" }, { question: "Pourquoi les 400 hommes partent-ils ?" },
    { question: "Les hommes peuvent-ils refuser ?" }, { question: "Comment appelle-t-on la conscription ?" },
    { difficulty: "proof" }, { question: "Quelle preuve peux-tu donner pour appuyer ta réponse ?" },
  ]) {
    assert.equal(check(invalid).missingElements[0], partHint(q.id, q.documentIds, 0, 1)?.text);
  }
  const next = reviewSectionA({ ...wrong, coaching: coach }, { ...a, priorTurn: valid, attemptNumber: 2 }, q);
  assert.match(next.missingElements[0], /Document 1.*comment appelle-t-on/u);
  const final = reviewSectionA({ ...wrong, coaching: coach }, { ...a, priorTurn: next, attemptNumber: 3 }, q);
  const feedback = createPedagogicalFeedback(final, q, 0, true);
  assert.match(feedback.studentFacingText, /sanction.*\n\nExemple de réponse\nLa conscription/u);
  assert.equal(feedback.priorityPrompt, undefined);
});

test("1849 — distinguer une accusation satirique d’un fait et suivre l’ordre des documents", () => {
  const q = questionFor("question:gouvernement-responsable:document-interpretation-002");
  q.documentIds.reverse();
  const a = attempt(q, "La Fontaine a mis le feu au Parlement.");
  const wrong = raw(observation(1, "incorrect", "", "La Fontaine"), observation(2, "missing"));
  const result = reviewSectionA(wrong, a, q);
  assert.equal(result.sectionA?.difficulty, "source");
  assert.match(result.missingElements[0], /^Document 3.*caricature.*témoins/u);
  assert.equal(result.correctionPassages?.[0].quote, "La Fontaine");
  const unclear = reviewSectionA({ ...wrong, confidence: "low" }, a, q);
  assert.equal(unclear.sectionA?.difficulty, "unclear");
  assert.equal(unclear.correctionPassages?.length, 0);
});

test("une source présente mais sans lien avec le critère ne doit pas servir à la relance", () => {
  const q = questionFor("question:acte-union:short-answer-003");
  const a = attempt(q, "La population change.");
  const wrongDoc = q.evaluationContext!.approvedDocuments.find(d => d.id === "AU-G-001")!;
  const coach = { target: 1, difficulty: "source", question: "Où vois-tu le chiffre de la dette ?",
    document: q.documentIds.indexOf(wrongDoc.id) + 1, anchor: wrongDoc.content.split(" ").slice(0,5).join(" ") };
  const result = reviewSectionA({ ...raw(observation(1, "partial", a.content), observation(2, "missing"),
    observation(3, "missing")), coaching: coach }, a, q);
  assert.equal(result.missingElements[0], partHint(q.id, q.documentIds, 0, 1)?.text);
  assert.equal(result.correctionPassages?.length, 0);
});

test("1917 — ne pas féliciter pour le thème répété sous une caractéristique fausse", () => {
  const q = questionFor("question:premiere-guerre-mondiale:identifier-conscription-1917");
  const result = reviewSectionA({ ...raw(observation(1, "partial", "recrutement")),
    recognition: "Tu as bien nommé le recrutement." }, attempt(q, "Le recrutement volontaire."), q);
  assert.equal(result.pedagogicalOutcome, "insufficient");
  assert.equal(result.correctionPassages?.[0].quote, "volontaire");
  assert.deepEqual(result.observedStrengths, []);
  const answer = "Le recrutement volontaire ne suffit plus, le service devient obligatoire.";
  const corrected = reviewSectionA(raw(observation(1, "accepted", answer)), attempt(q, answer), q);
  assert.equal(corrected.pedagogicalOutcome, "satisfactory");
});

test("les corrigés fermés de la section A sont réalisables avec les éléments proposés", () => {
  for (const q of eligible.filter(q => q.format === "multiple-choice" || q.format.startsWith("interactive") || q.causalChainInteraction)) {
    const {questions:[live]} = createCatalogLearningSessionQuestions([q.id]);
    const a = live.associationInteraction, t = live.timelineInteraction;
    if (live.answerOptions) {
      for (const opt of live.answerOptions) assert.equal(checkChoice(live.answerOptions,opt.label),opt.correct,q.id);
      assert.equal(checkChoice(live.answerOptions,null),undefined);
    } else if (t) {
      const key = Object.fromEntries(t.entries.map(e=>[e.date,e.id]));
      assert.ok(checkPlacements(t.dates,t.entries.map(e=>e.id),key,key),q.id);
    } else if (a?.categories?.length) {
      const pairs = a.categories.flatMap(c=>c.correctItemIds.map(id=>[id,c.id]));
      assert.equal(pairs.length,a.items.length);
      const key = Object.fromEntries(pairs);
      assert.ok(checkPlacements(a.items.map(v=>v.id),a.categories.map(c=>c.id),key,key,true),q.id);
    } else if (a) {
      const key = Object.fromEntries(a.targets.map(v=>[v.id,v.correctItemId]));
      assert.ok(checkPlacements(a.targets.map(v=>v.id),a.items.map(v=>v.id),key,key),q.id);
      if (a.causeTargets?.length) {
        const causes = Object.fromEntries(a.causeTargets.map(v=>[v.id,v.correctDocumentId]));
        assert.ok(checkPlacements(a.causeTargets.map(v=>v.id),a.causeDocuments!.map(v=>v.documentId),causes,causes),q.id);
      }
    } else {
      assert.ok(live.causalChainInteraction,q.id);
      for (const step of live.causalChainInteraction.steps) assert.ok(matchesCausalChainAnswer(step,step.expectedAnswer));
    }
  }
  assert.equal(checkPlacements(["a"],["x"],{a:"z"},{a:"x"}),false);
  assert.equal(checkPlacements(["a","b"],["x","y"],{a:"x",b:"y"},{a:"x",b:"x"}),false);
  const step={id:"gr-chain-cause",acceptedAnswers:[]};
  assert.ok(matchesCausalChainAnswer(step,"Les partis ont du mal à garder une majorité."));
  assert.equal(matchesCausalChainAnswer(step,"Les partis ont une majorité stable."),false);
});

test("A — vérifier l’échelle du tableau et cibler seulement le montant avant de valider la reprise",()=>{
  const q=questionFor("question:deuxieme-phase-d-industrialisation:provenance-investissements-etrangers");
  const grade=(eleve:string, document=2)=>{
    const text="Le Royaume-Uni domine en 1900. Les États-Unis le dépassent en 1929 avec "+eleve+".";
    const items=raw(observation(1,"accepted","Le Royaume-Uni domine en 1900"),observation(2,"accepted","Les États-Unis le dépassent en 1929"));
    return reviewSectionA({...items,items:[items.items[0], {...items.items[1],donnees:[{nature:"montant",document,eleve,source:"3 609"}]}]},attempt(q,text),q);
  };
  const error=grade("3 609 milliards de dollars");
  assert.equal(error.sectionA!.items[0].status,"accepted");
  assert.equal(error.sectionA!.items[1].status,"incorrect");
  assert.equal(error.correctionPassages![0].quote,"milliards");
  assert.match(error.missingElements[0],/Document 2.*grandeur/);
  assert.doesNotMatch(error.missingElements[0],/millions|3 609/);
  for (const ok of ["3 609","3 609 millions de dollars","3,609 milliards de dollars","3 609 000 000 $"]) {
    assert.equal(grade(ok).pedagogicalOutcome,"satisfactory",ok);
  }
  const r=attempt(q,"3 609 millions de dollars");
  r.priorTurn={sectionA:error.sectionA,observedStrengths:[],missingElements:error.missingElements,pedagogicalOutcome:"partially_satisfactory"};
  assert.equal(reviewSectionA(raw(observation(1,"unchanged"),observation(2,"accepted",r.content,"",true)),r,q).pedagogicalOutcome,"satisfactory");
});

test("A — une date du critère sans document ne crée pas de renvoi fictif",()=>{
  const q=questionFor("question:acte-union:short-answer-005");
  const r=attempt(q,"Adoption en 1830 et entrée en vigueur en 1841.");
  const data=raw(observation(1,"accepted","Adoption en 1830"),observation(2,"accepted","entrée en vigueur en 1841"));
  const result=reviewSectionA({...data,items:[{...data.items[0],donnees:[{nature:"date",document:0,eleve:"1830",source:"1840"}]},data.items[1]]},r,q);
  assert.equal(result.correctionPassages![0].quote,"1830");
  assert.doesNotMatch(result.missingElements[0],/document|1840/i);
  assert.equal(result.sectionA!.items[1].status,"accepted");
});
