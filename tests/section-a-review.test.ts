import { sectionARetries, sectionARetry } from "../lib/student-learning-session/section-a-retries.ts";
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

test("Salaires — distinguer les deux situations isolées, l’égalité salariale et la continuité", () => {
  const def = questionFor("question:mouvement-syndical:salaires-1919-1937");
  const feedback = (text: string, status: string, error = "") => {
    const result = reviewSectionA(raw(observation(1, status, error ? "" : text, error)), attempt(def, text), def);
    return createPedagogicalFeedback(result, def, 0);
  };
  assert.equal(feedback("En 1919, la loi protège le salaire des femmes dans les usines.", "partial").studentFacingText,
    "Bon début ! Tu as bien identifié les personnes protégées en 1919. Qu’est-ce qui change en 1937?");
  for (const text of ["En 1937, les femmes et les hommes sont protégés par la loi.", "La deuxième loi protège les salariés des deux sexes."]) {
    assert.equal(feedback(text, "partial").studentFacingText,
      "Tu as bien identifié les personnes protégées en 1937. Quelle était la situation en 1919?");
  }
  assert.doesNotMatch(feedback("En 1937, on peut réclamer le salaire minimum.", "partial").studentFacingText, /bien identifié les personnes/);
  assert.equal(feedback("Les hommes et les femmes gagnent le même salaire.", "incorrect", "gagnent le même salaire").priorityPrompt,
    "Relis la définition du mot « salarié » dans le document 2. Qui peut maintenant bénéficier de cette protection?");
  assert.equal(feedback("Les deux lois protègent le salaire des femmes.", "partial").studentFacingText,
    "Tu as bien relevé une protection présente dans les deux lois. Qu’est-ce qui change concernant les personnes visées?");
  assert.doesNotMatch(feedback("La commission est créée en 1925.", "partial").studentFacingText, /bien identifié|bien relevé une protection/);
  assert.equal(feedback("Les hommes aussi sont désormais protégés.", "accepted").priorityPrompt, undefined);
});

test("Accidents de 1909 — reconnaître l’indemnité et faire comparer les conditions", () => {
  const def = questionFor("question:mouvement-syndical:accidents-travail-1909");
  const feedback = (text: string) => createPedagogicalFeedback(
    reviewSectionA(raw(observation(1, "partial", text)), attempt(def, text), def), def, 0
  ).studentFacingText;
  assert.equal(feedback("Les ouvriers peuvent recevoir de l’argent après un accident."),
    "Bon début ! Tu as bien relevé la possibilité de recevoir une indemnité. En comparant les deux documents, qu’est-ce qui change dans les conditions pour l’obtenir?");
  assert.doesNotMatch(feedback("Greaves n’a reçu aucune indemnité."), /la possibilité de recevoir/);
});

test("Arvida — valider la reprise et guider vers son importance en temps de guerre", () => {
  const def = questionFor("question:mouvement-syndical:arvida-1941");
  const first = "Le gouvernement veut faire reprendre la production d’aluminium.";
  const response = attempt(def, first);
  const result = reviewSectionA(raw(observation(1, "partial", first)), response, def);
  assert.equal(createPedagogicalFeedback(result, def, 0).studentFacingText,
    "Bon début ! Tu as bien repéré que le gouvernement veut relancer la production. D’après la légende du document 1, que risque-t-il de se passer si la grève se prolonge?");
  const soldiers = "Les soldats sont arrivés le 27 juillet.";
  const other = reviewSectionA(raw(observation(1, "partial", soldiers)), attempt(def, soldiers), def);
  assert.doesNotMatch(createPedagogicalFeedback(other, def, 0).studentFacingText, /veut relancer la production/);
});

test("Midinettes — distinguer le contrat déjà nommé de la pression déjà expliquée", () => {
  const def = questionFor("question:mouvement-syndical:causalite-midinettes-1937");
  const first = "Les salaires sont faibles, donc elles font la grève.";
  const observations = [observation(1, "accepted", "salaires sont faibles"), observation(2, "accepted", "donc elles font la grève")];
  const contract = "Après, ils signent un contrat.";
  const response = attempt(def, first + " " + contract);
  const result = reviewSectionA({
    ...raw(...observations, observation(3, "partial", contract)),
    coaching: { target: 3, difficulty: "missing", document: 0, anchor: "", question: "Quand le contrat est-il signé?" },
  }, response, def);
  assert.equal(result.pedagogicalOutcome, "partially_satisfactory");
  assert.match(result.missingElements[0], /Pourquoi les employeurs ont-ils intérêt/);
  const again = reviewSectionA(raw(...[1, 2, 3].map(i => observation(i, "unchanged"))), {
    ...response, attemptNumber: 2, priorTurn: { pedagogicalOutcome: result.pedagogicalOutcome,
      observedStrengths: result.observedStrengths, missingElements: result.missingElements, sectionA: result.sectionA },
  }, def);
  assert.match(again.missingElements[0], /Documents 1, 2 .*ateliers restent à l’arrêt/);
  const pressure = "Les patrons veulent éviter de perdre des commandes.";
  const missingContract = reviewSectionA(raw(...observations, observation(3, "partial", pressure)), attempt(def, first + " " + pressure), def);
  assert.match(missingContract.missingElements[0], /Qu’acceptent de faire certains employeurs/);
});

test("Dominion Textile — distinguer les motifs du refus de la question en litige", () => {
  const def = questionFor("question:mouvement-syndical:dominion-textile-1937");
  for (const text of ["La compagnie craint la concurrence étrangère.", "Elle craint de ne pas pouvoir s’adapter aux changements technologiques."]) {
    const response = attempt(def, text);
    const first = reviewSectionA(raw(observation(1, "partial", text)), response, def);
    assert.equal(first.pedagogicalOutcome, "partially_satisfactory");
    assert.equal(first.correctionPassages?.length, 0);
    assert.match(first.missingElements[0], /demande de la Fédération.*refus de la direction/);
    const second = reviewSectionA(raw(observation(1, "unchanged")), {
      ...response, attemptNumber: 2, priorTurn: { pedagogicalOutcome: first.pedagogicalOutcome,
        observedStrengths: first.observedStrengths, missingElements: first.missingElements, sectionA: first.sectionA },
    }, def);
    assert.match(second.missingElements[0], /au nom des ouvriers.*directement avec ses employés/);
  }
});

test("Dominion Textile — maintenir la comparaison lorsque la relance proposée ne vise qu’un acteur", () => {
  const def = questionFor("question:mouvement-syndical:dominion-textile-1937");
  const text = "Ils ne sont pas d’accord sur les conditions de travail.";
  const result = reviewSectionA({
    ...raw(observation(1, "partial", "les conditions de travail")),
    coaching: { target: 1, difficulty: "missing", document: 0, anchor: "",
      question: "Qui les représentants syndicaux veulent-ils représenter auprès de la direction?" },
  }, attempt(def, text), def);
  assert.match(result.missingElements[0], /demande de la Fédération et la réponse de la direction/);
});

test("Grève — reconnaître l’arrêt, puis guider vers les commandes sans présumer d’une perte", () => {
  const def = questionFor("question:mouvement-syndical:pression-greve");
  const text = "Les ouvriers arrêtent de travailler et la production s’arrête.";
  const response = attempt(def, text);
  const first = reviewSectionA(raw(observation(1, "partial", text)), response, def);
  assert.equal(createPedagogicalFeedback(first, def, 0).studentFacingText,
    "Bon début ! Tu as bien relevé l’interruption de la production. Quelles difficultés cela peut-il entraîner pour l’employeur?");
  const second = reviewSectionA(raw(observation(1, "partial", text)), {
    ...response, priorTurn: { pedagogicalOutcome: first.pedagogicalOutcome, observedStrengths: first.observedStrengths,
      missingElements: first.missingElements, sectionA: first.sectionA },
  }, def);
  assert.equal(createPedagogicalFeedback(second, def, 0).studentFacingText,
    "Relis le document 2. Que risque l’entreprise si elle ne peut pas remplir les commandes de ses clients?");
  const motive = "Les travailleurs protestent contre une baisse de salaire.";
  const other = reviewSectionA(raw(observation(1, "partial", motive)), attempt(def, motive), def);
  assert.doesNotMatch(createPedagogicalFeedback(other, def, 0).studentFacingText, /Tu as bien relevé l’interruption/);
});

test("Mouvement syndical — le constat de la hausse mène à une relance sur le point de vue de l’Église", () => {
  const def = questionFor("question:mouvement-syndical:objectif-eglise");
  for (const text of ["Le nombre de syndicats internationaux augmente.", "Le nombre de membres des syndicats internationaux passe de 6 000 à 55 000."]) {
    const result = reviewSectionA(raw(observation(1, "partial", text)), attempt(def, text), def);
    assert.equal(createPedagogicalFeedback(result, def, 0).studentFacingText,
      "Bon début ! Tu as bien relevé la progression des syndicats internationaux. D’après le discours de l’archevêque, pourquoi cette progression pourrait-elle inquiéter l’Église?");
  }
  const wrong = "Le nombre de syndicats internationaux diminue.";
  const result = reviewSectionA(raw(observation(1, "incorrect", "", "diminue")), attempt(def, wrong), def);
  assert.doesNotMatch(createPedagogicalFeedback(result, def, 0).studentFacingText, /Bon début|cette progression/);
});

test("toute la banque écrite a un corrigé, des erreurs et deux pistes par élément, sans déborder sur les autres formats", () => {
  assert.equal(written.length,186);
  assert.ok(written.some(q => q.id === "question:gouvernement-responsable:short-answer-008"));
  assert.equal(new Set(written.map(q=>q.knowledgeHeadingId)).size,22);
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

test("section A — chaque choix et manipulation a une relance ouverte avant le corrigé", () => {
  for (const q of eligible.filter(q => !written.includes(q))) {
    const hints = sectionARetries[q.id];
    assert.ok(hints, q.id);
    assert.equal(hints.length, q.format === "multiple-choice" ? 2 : 1, q.id);
    assert.equal(new Set(hints).size, hints.length);
    for (const [i, hint] of hints.entries()) {
      assert.match(sectionARetry(q.id, i+1), /^[^?]+\?$/u, q.id);
      assert.equal(sectionARetry(q.id, i+1), hint);
    }
  }
  assert.match(sectionARetry("question:economie-coloniale:multiple-choice-001"), /Corn Laws/);
  assert.match(sectionARetry("question:economie-coloniale:multiple-choice-002", 2), /produits naturels/);
});

test("section A — chaque relance demande plus qu’un oui ou un non", () => {
  for (const q of written) {
    const def = questionFor(q.id);
    const hints = sectionAGuide(q.id)!.flatMap(([, , first, second]) => [first, second]);
    for (const hint of hints) assert.match(hint, /^[^?]+\?$/u, q.id + " — " + hint);
    hints.push(...Object.values(def.hintSequence));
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
          // Une piste qui invite à justifier l’erreur doit céder la place à la question du critère.
          const source = def.evaluationContext?.approvedDocuments.find(doc => doc.id === part[1][0]);
          const coaching = status === "incorrect" ? {
            target: index + 1, difficulty: "fact", question: "Comment peux-tu savoir si cette affirmation est exacte ?",
            document: source ? def.documentIds.indexOf(source.id) + 1 : 0,
            anchor: source?.content.split(" ").slice(0,4).join(" ") ?? "",
          } : undefined;
          const analysis=validateStructuredAnalysis(reviewSectionA({...mock, coaching},response,def),def);
          assert.equal(analysis.sectionA!.target,index);
          assert.deepEqual(analysis.missingElements,[part[2]]);
          const opening = parts.length > 1 && status !== "incorrect" ? "Bon début ! " + recognition
            : status === "partial" || parts.length > 1 ? recognition
            : status === "incorrect" ? "Un détail est à corriger." : "Reprenons une idée à la fois.";
          assert.equal(createPedagogicalFeedback(analysis,def,0).studentFacingText, opening+" "+part[2],q.id);
          assert.equal(analysis.correctionPassages!.length,status==="incorrect"?1:0);
          const follow={...response, priorTurn:{pedagogicalOutcome:analysis.pedagogicalOutcome,observedStrengths:analysis.observedStrengths,missingElements:analysis.missingElements,sectionA:analysis.sectionA}};
          const second=reviewSectionA({...mock, coaching},follow,def);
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
  assert.equal(feedback(summary), "Bon début ! " + summary + " Quel événement déclenche ensuite la crise?");
  for (const invalid of ["", "Tu as bien dit « " + one + " ».", "Tu as bien expliqué que " + one + ".", "Tu as bien compris. Quelle date?", "Tu as bien compris mais il manque la date."]) {
    assert.equal(feedback(invalid), "Bon début! Quel événement déclenche ensuite la crise?");
  }
});

test("Québec en 1918 — une conséquence appelle un complément, la deuxième suffit sans répétition", () => {
  const def = questionFor("question:premiere-guerre-mondiale:consequence-conscription-emeutes-quebec");
  const first = "Lors des affrontements avec les militaires, des civils sont blessés.";
  const second = "Des personnes sont aussi arrêtées.";
  const partial = reviewSectionA(raw(observation(1, "accepted", first), observation(2, "missing")), attempt(def, first), def);
  assert.equal(partial.pedagogicalOutcome, "partially_satisfactory");
  assert.equal(createPedagogicalFeedback(partial, def, 0).studentFacingText,
    "Bon début ! Tu as trouvé un des deux éléments. " + partial.missingElements[0]);
  assert.match(partial.missingElements.join(" "), /autre conséquence/);
  const follow = reviewSectionA(raw(observation(1, "unchanged"), observation(2, "accepted", second)), {
    ...attempt(def, second), attemptNumber: 2,
    priorTurn: { pedagogicalOutcome: partial.pedagogicalOutcome, observedStrengths: partial.observedStrengths,
      missingElements: partial.missingElements, sectionA: partial.sectionA },
  }, def);
  assert.equal(follow.pedagogicalOutcome, "satisfactory");
  assert.deepEqual(follow.missingElements, []);
  assert.equal(follow.sectionA?.items[0].evidence, partial.sectionA?.items[0].evidence);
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
    assert.equal(payload.text.format.schema.properties.items.minItems,2);
    assert.equal(payload.text.format.schema.properties.items.maxItems,2);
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
    { question: "Comment sais-tu que les hommes sont volontaires ?" },
    { question: "Quel indice te permet d’affirmer que les hommes sont volontaires ?" },
    { difficulty: "fact", document: 0, anchor: "" },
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

test("Rue Roy — renvoyer au rapport uniquement en cas de confusion avec les déchets solides", () => {
  const q = questionFor("question:milieux-urbains:consequence-egouts");
  for (const quote of ["ramasser les déchets dans la cour", "enlever les ordures", "évacuer les déchets solides"]) {
    const a = attempt(q, "Les égouts permettent de " + quote + ".");
    const result = reviewSectionA(raw(observation(1, "incorrect", "", quote)), a, q);
    assert.match(result.missingElements[0], /^Document 2.*écurie.*évacuation pour les habitants/u);
    assert.equal(result.correctionPassages?.[0].quote, quote);
  }
  const other = attempt(q, "Les égouts ne ramassent pas les ordures, ils fournissent de l’eau potable.");
  const result = reviewSectionA(raw(observation(1, "incorrect", "", "fournissent de l’eau potable")), other, q);
  assert.doesNotMatch(result.missingElements[0], /écurie/u);
  const partial = attempt(q, "Les égouts évacuent les eaux usées et non les déchets solides.");
  const prompt = reviewSectionA(raw(observation(1, "partial", partial.content)), partial, q);
  assert.equal(prompt.missingElements[0], partHint(q.id, q.documentIds, 0, 1)?.text);
});

test("Transport — distinguer la demande de la plainte et revenir au second lien", () => {
  const q = questionFor("question:milieux-urbains:causalite-transport");
  const wrong = "la plainte de 1916 est la seule cause du contrat de 1918";
  const r = attempt(q, "La ville grandit donc les voyageurs sont plus nombreux et " + wrong + ".");
  const review = {
    ...raw(observation(1, "accepted", "La ville grandit"), observation(2, "accepted", "les voyageurs sont plus nombreux"),
      observation(3, "incorrect", "", wrong)),
    recognition: "Tu as bien relié la croissance urbaine aux déplacements.",
    coaching: { target: 3, difficulty: "time", question: "Comment les dates permettent-elles d’ordonner le projet et la protestation ?",
      document: 3, anchor: "la rue Iberville" },
  };
  const result = reviewSectionA(review, r, q);
  assert.match(result.observedStrengths[0], /relié la croissance/u);
  assert.match(result.missingElements[0], /Documents 2 et 3.*besoin des ouvriers.*travaux/u);
  assert.equal(result.correctionPassages?.[0].quote, wrong);
  q.documentIds.reverse();
  assert.match(reviewSectionA(review, r, q).missingElements[0], /Documents 1 et 2/u);
});

test("Section A — les détails isolés cèdent la place au critère, même sans erreur de date", () => {
  for (const [id, prompt] of [
    ["milieux-urbains:objectif-commun", "Qui a écrit ce communiqué ?"],
    ["milieux-urbains:bains-publics", "Quelle année figure sur la photo ?"],
    ["milieux-urbains:causalite-transport", "Comment les dates permettent-elles d’ordonner les événements ?"],
    ["milieux-urbains:filtration-atwater", "Quel chiffre lis-tu dans le texte ?"],
  ]) {
    const q = questionFor("question:" + id);
    const parts = sectionAGuide(q.id)!;
    const a = attempt(q, "Je remarque un détail.");
    const data = raw(observation(1, "partial", a.content), ...parts.slice(1).map((_, i) => observation(i + 2, "missing")));
    const coach = { target: 1, difficulty: "missing", document: 0, anchor: "" };
    const result = reviewSectionA({ ...data, coaching: { ...coach, question: prompt } }, a, q);
    assert.equal(result.missingElements[0], parts[0][2], id);
  }
});

test("Section A — préserver la chronologie quand la consigne demande de situer un événement", () => {
  const q = questionFor("question:acte-union:short-answer-005");
  const a = attempt(q, "La loi entre en vigueur.");
  const prompt = "Quand la loi commence-t-elle à s’appliquer ?";
  const result = reviewSectionA({ ...raw(observation(1,"missing"), observation(2,"partial",a.content)),
    coaching: { target: 2, difficulty: "time", question: prompt, document: 0, anchor: "" } }, a, q);
  assert.equal(result.missingElements[0], prompt);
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
  const q=questionFor("question:acte-union:short-answer-002");
  const r=attempt(q,"Non, le gouvernement responsable est obtenu en 1830.");
  const data=raw(observation(1,"accepted",r.content));
  const result=reviewSectionA({...data,items:[{...data.items[0],donnees:[{nature:"date",document:0,eleve:"1830",source:"1848"}]}]},r,q);
  assert.equal(result.correctionPassages![0].quote,"1830");
  assert.doesNotMatch(result.missingElements[0],/document|1848/i);
});

test("A — une année accessoire erronée ne remplace pas la lecture de la tendance", () => {
  const q = questionFor("question:milieux-urbains:causalite-transport");
  const r = attempt(q, "Le premier recensement du tableau est en 1905.");
  const data = raw(observation(1, "incorrect", "", "1905"), observation(2, "missing"), observation(3, "missing"));
  const result = reviewSectionA({ ...data,
    coaching: { target: 1, difficulty: "task", document: 1, question: "Quelle année lis-tu ?", anchor: "1901" },
    items: data.items.map(item => item.number !== 1 ? item : { ...item,
      donnees: [{ nature: "date", document: 1, eleve: "1905", source: "1901" }] }),
  }, r, q);
  assert.equal(result.correctionPassages?.[0].quote, "1905");
  assert.match(result.missingElements[0], /date.*Quelle tendance/u);
  assert.equal(result.missingElements[0].match(/\?/g)?.length, 1);
});

test("aucune relance écrite ne dirige l’élève vers un document distracteur", () => {
  for (const q of catalog.questions) {
    const guide = sectionAGuide(q.id);
    if (!guide) continue;
    for (const [, refs] of guide) {
      for (const id of refs) assert.ok(!q.distractors.includes(id), q.id + " — " + id);
    }
  }
});

test("émigration — on conserve le premier facteur et on guide vers le rapport sur les départs", () => {
  const q = questionFor("question:migrations:short-answer-002");
  const a = attempt(q, "Les mauvaises récoltes réduisent les revenus et poussent les familles à partir aux États-Unis.");
  const first = reviewSectionA(raw(observation(1,"accepted",a.content), observation(2,"missing")), a, q);
  assert.equal(first.sectionA?.target, 1);
  const priorTurn = {pedagogicalOutcome:first.pedagogicalOutcome, observedStrengths:first.observedStrengths,
    missingElements:first.missingElements, sectionA:first.sectionA};
  const retry = reviewSectionA(raw(observation(1,"unchanged"), observation(2,"missing")),
    {...attempt(q,"Les mauvaises récoltes."), priorTurn}, q);
  assert.match(retry.missingElements[0], /^Document 1 — Dans le rapport/);
  assert.equal(partHint(q.id, [...q.documentIds].reverse(), 1, 2)?.documentId, "MIG-T-003");
  const extra = "Les dettes forcent aussi certaines familles à vendre leurs biens et à partir.";
  const finish = reviewSectionA(raw(observation(1,"unchanged"),observation(2,"accepted", extra)),
    {...attempt(q,extra), priorTurn}, q);
  assert.equal(finish.pedagogicalOutcome, "satisfactory");
  assert.deepEqual(finish.missingElements, []);
});

test("alumineries — l’approvisionnement par bateau et l’énergie sont deux réponses possibles à un seul critère", () => {
  const q = questionFor("question:deuxieme-phase-d-industrialisation:aluminium-entreprises-americaines");
  const guide = sectionAGuide(q.id)!;
  assert.equal(guide.length, 1);
  assert.match(guide[0][0], /énergie.*ou.*bauxite/);
  assert.match(q.evaluationContext!.evaluationGuide!.expectedAnswer,/Une seule de ces explications suffit/);
  assert.match(partHint(q.id,q.documentIds,0,2)!.text, /énergie ou le transport/);
});

test("salon bourgeois — sortir de l’impasse des toilettes et relancer la comparaison", () => {
  const q = questionFor("question:premiere-phase-d-industrialisation:conditions-de-logement");
  const answer = "La photo prouve que les bourgeois ont des toilettes à chasse d’eau, alors que certaines familles ouvrières utilisent des latrines dehors.";
  const bad = "des toilettes à chasse d’eau";
  const data = { ...raw(observation(1, "incorrect", "", bad), observation(2, "partial", "des latrines dehors")),
    coaching: {target:1, difficulty:"fact", question:"Comment sais-tu que la photo montre des toilettes ?", document:0, anchor:""} };
  const a = reviewSectionA(data, attempt(q, answer), q);
  const feedback = createPedagogicalFeedback(a, q, 0).studentFacingText;
  assert.match(feedback, /photo ne montre pas les toilettes.*salon du document 1.*pièces.*document 2.*espace disponible \?/);
  assert.deepEqual(a.correctionPassages?.map(p=>p.quote), [bad]);
  assert.equal(a.nextAction, "request_revision");
  const priorTurn = {sectionA:a.sectionA, pedagogicalOutcome:a.pedagogicalOutcome,
    observedStrengths:a.observedStrengths, missingElements:a.missingElements};
  const retry = reviewSectionA(data, {...attempt(q, answer), priorTurn}, q);
  assert.match(retry.missingElements[0], /fauteuils.*première phrase.*\?/);
  const withdrawal = "On ne voit pas les toilettes sur la photo.";
  const withdrawn = reviewSectionA(raw(observation(1,"unchanged"),observation(2,"unchanged")),
    {...attempt(q, withdrawal), priorTurn}, q);
  assert.equal(withdrawn.pedagogicalOutcome, "partially_satisfactory");
  assert.equal(createResponseRevision(withdrawal, withdrawn), undefined);
  assert.match(withdrawn.missingElements[0], /fauteuils.*première phrase/);
  const salon = "Les bourgeois ont un salon pour recevoir";
  const rooms = "certaines familles ouvrières vivent dans deux ou trois pièces";
  const corrected = reviewSectionA(raw(observation(1,"accepted",salon,"",true),observation(2,"accepted",rooms,"",true)),
    {...attempt(q, salon + " et " + rooms + "."), priorTurn:{ ...priorTurn, sectionA:withdrawn.sectionA,
      observedStrengths:withdrawn.observedStrengths, missingElements:withdrawn.missingElements }}, q);
  assert.equal(corrected.pedagogicalOutcome, "satisfactory");
  assert.deepEqual(corrected.missingElements, []);
});

test("logement ouvrier — les façades ne révèlent pas le nombre d’occupants", () => {
  const q = questionFor("question:premiere-phase-d-industrialisation:urbanisation-logement-ouvrier");
  const text = "Les bâtiments sont construits côte à côte.";
  const review = reviewSectionA(raw(observation(1,"partial",text)),attempt(q,text),q);
  assert.match(review.missingElements[0], /Document 1.*enquête.*logement \?/);
  assert.equal(review.correctionPassages?.length,0);
});

test("section A — juxtaposer les faits ne suffit pas à expliquer la chaîne causale", () => {
  const def = questionFor("question:industrie-forestiere:scieries-villages-saguenay");
  const response = attempt(def, "Les scieries ouvrent et les villages grossissent.");
  const data = raw(observation(1, "accepted", "Les scieries ouvrent"), observation(2, "missing"), observation(3, "partial", "les villages grossissent"));
  const feedback = (recognition: string) => createPedagogicalFeedback(
    reviewSectionA({ ...data, recognition }, response, def), def, 0).studentFacingText;
  const text = feedback("Tu as bien lié les scieries à la croissance des villages.");
  assert.doesNotMatch(text, /bien lié/u);
  assert.match(text, /Pourquoi des familles.*scieries\?$/u);
  assert.match(feedback("Tu as bien repéré la croissance des villages."), /^Bon début ! Tu as bien repéré/u);
});

test("causes et conséquences — guider sur le seul obstacle, sans imposer une autre réponse", () => {
  const machine = questionFor("question:exploitations-agricoles:machines-travail-cultivateurs");
  const coach = {target: 1, document: 0, anchor: "", difficulty: "cause", strategy: "explication",
    question: "Comment la machine permet-elle de produire davantage ?"};
  const named = "Une hausse de la production";
  const partial = {...raw(observation(1, "partial", named)), recognition: "Tu as bien nommé la hausse de production."};
  const check = (patch: Partial<typeof coach>) => reviewSectionA(
    {...partial, coaching: {...coach, ...patch}}, attempt(machine, named), machine);
  assert.equal(check({}).missingElements[0], coach.question);
  const reversed = check({question: "Comment la hausse de production change-t-elle le travail des cultivateurs ?"});
  assert.match(reversed.missingElements[0], /Comment la machine .*produire davantage/u);
  for (const bad of [{strategy:"moment_manquant"}, {strategy:"element_manquant"}, {question:"Quelle autre conséquence peux-tu nommer ?"}]) {
    assert.equal(check(bad).missingElements[0], partHint(machine.id, machine.documentIds, 0, 1)?.text);
  }
  const inverted = reviewSectionA({...raw(observation(1, "missing")),
    recognition: "Tu évoques une cause de la mécanisation.",
    coaching: {...coach, difficulty:"task", strategy:"sens_inverse", question:"Que change la batteuse pour les cultivateurs ?"}},
    attempt(machine,"Le battage à la main est difficile, donc on achète une machine."), machine);
  assert.equal(inverted.correctionPassages?.length, 0);
  assert.match(createPedagogicalFeedback(inverted, machine, 0).studentFacingText, /^Tu évoques une cause.*Que change/u);
  const effect = "La conscription divise les Canadiens français et anglais.";
  const missing = reviewSectionA({...raw(observation(1, "accepted", effect), observation(2, "missing")),
    recognition:"Tu as bien expliqué les tensions liées à la conscription.",
    coaching:{...coach, target:2, difficulty:"missing", strategy:"element_manquant", question:"Quel autre effet la guerre a-t-elle sur le travail des femmes ?"}},
    attempt(social, effect),social);
  assert.equal(createPedagogicalFeedback(missing, social, 0).studentFacingText,
    "Bon début ! Tu as bien expliqué les tensions liées à la conscription. Quel autre effet la guerre a-t-elle sur le travail des femmes ?");
});

test("établir des faits — répéter la mesure demandée ne démontre pas un acquis", () => {
  const def = questionFor("question:premiere-guerre-mondiale:identifier-conscription-1917");
  const text = "Le gouvernement impose une nouvelle mesure de recrutement.";
  const analysis = reviewSectionA({...raw(observation(1, "partial", text)),
    recognition:"Tu as bien repéré une mesure de recrutement."}, attempt(def, text),def);
  assert.equal(analysis.sectionA?.items[0].status, "missing");
  assert.doesNotMatch(createPedagogicalFeedback(analysis,def,0).studentFacingText, /Tu as bien/u);
});

test("une généralisation fausse ne peut à elle seule valider un autre critère", () => {
  const q = questionFor("question:exploitations-agricoles:abolition-seigneuriale-changement-continuite");
  const claim = "Tout paiement disparaît en 1854";
  const result = reviewSectionA(raw(observation(1,"accepted",claim),observation(2,"incorrect","",claim)),attempt(q,claim),q);
  assert.deepEqual(result.sectionA?.items.map(item=>item.status),["missing","incorrect"]);
  assert.equal(result.correctionPassages?.[0].quote,"Tout");
  assert.equal(result.sectionA?.target,1);
  assert.match(result.missingElements[0],/\?/);
});

test("la comparaison de deux montants conserve l’arrondi fidèle et cible la deuxième erreur", () => {
  const q = questionFor("question:economie-coloniale:document-interpretation-004");
  const text = "Les exportations augmentent de 2,08 millions de livres en 1854 à 8,17 millions en 1855.";
  const result = reviewSectionA({ ...raw(), items:[
    {...observation(1,"accepted","2,08 millions de livres en 1854"),donnees:[{nature:"montant",eleve:"2,08 millions de livres",source:"2 082 936 £",document:1}]},
    {...observation(2,"accepted","8,17 millions en 1855"),donnees:[{nature:"montant",eleve:"8,17 millions",source:"4 167 977 £",document:1}]},
  ]},attempt(q,text),q);
  assert.deepEqual(result.sectionA?.items.map(item => item.status),["accepted","incorrect"]);
  assert.equal(result.correctionPassages?.[0].quote,"8,17 millions");
});

test("si un contrôle est ambigu, reprendre le critère concerné avec une piste sans pénalité", async () => {
  const q = questionFor("question:affaires-indiennes:document-interpretation-004");
  const text = "La croix montre qu’on impose la religion chrétienne.";
  const step = await submitStudentResponse({...flow,questions:[q]},createPedagogicalSession({...flow,questions:[q]}),text,
    {async analyze(r) {
      return reviewSectionA(raw(observation(1,"accepted","La croix"),observation(2,"missing"),
        {...observation(3,"partial","on impose la religion chrétienne"),controle:"explicite"}),r,q);
    }});
  assert.equal(step.state.questionStates[0].attemptNumber,0);
  assert.equal(step.state.questionStates[0].lastAnalysis?.sectionA?.target,2);
  assert.ok(step.feedback?.priorityPrompt?.endsWith("?"));
  assert.doesNotMatch(step.feedback!.studentFacingText,/reformuler/);
});

test("un constat partiel bien cité malgré un contrôle discordant permet de guider sans valider", () => {
  const q = questionFor("question:premiere-guerre-mondiale:identifier-conscription-1917");
  const answer = "Il fait appel aux hommes.";
  const result = reviewSectionA(raw({...observation(1,"partial",answer),controle:"equivalent"}),attempt(q,answer),q);
  assert.equal(result.sectionA?.clarify,true);
  assert.equal(result.sectionA?.items[0].status,"missing");
  assert.match(result.missingElements[0],/recrutement volontaire/);
  assert.deepEqual(result.correctionPassages,[]);
});

test("Prairies — guider vers la décision des familles une fois le premier lien établi", () => {
  const def = questionFor("question:flux-migratoires:causalite-peuplement-ouest");
  for (const [means, prompt] of [
    ["diffuse des affiches en Europe pour offrir des terres gratuites", "Que décident de faire les familles attirées par cette offre?"],
    ["envoie des agents en Angleterre", "Que décident de faire les familles intéressées par ces campagnes?"],
  ]) {
    const response = attempt(def, "Pour peupler l’Ouest, le gouvernement " + means + ".");
    const result = reviewSectionA(raw(observation(1, "accepted", "peupler l’Ouest"),
      observation(2, "accepted", means), observation(3, "missing")), response, def);
    const feedback = createPedagogicalFeedback(result, def, 0).studentFacingText;
    assert.match(feedback, /^Bon début ! Tu as bien expliqué pourquoi le gouvernement/u);
    assert.ok(feedback.endsWith(prompt), feedback);
    assert.equal(feedback.includes("publicité"), means.includes("affiches"));
  }
});

test("Immigration — distinguer la dispense de passeport d’une entrée sans conditions", () => {
  const q = questionFor("question:flux-migratoires:traitement-immigrants");
  assert.match(q.questionPrompt!, /entre les mesures prises.*britanniques et celles prises.*chinois/);
  const tax = "les immigrants chinois doivent payer une taxe";
  for (const error of ["sans aucune condition", "sans conditions", "sans formalités"]) {
    const result = reviewSectionA(raw(observation(1, "incorrect", "", error), observation(2, "accepted", tax)),
      attempt(q, "Les Britanniques entrent " + error + ", alors que " + tax + "."), q);
    assert.equal(result.correctionPassages?.[0]?.quote, error);
    assert.match(createPedagogicalFeedback(result, q, 0).studentFacingText,
      /Tu as bien relevé la taxe imposée aux immigrants chinois\. D’après le document 3, de quelle obligation précise les Britanniques sont-ils dispensés\?/);
  }
  const missing = reviewSectionA(raw(observation(1, "missing"), observation(2, "accepted", tax)), attempt(q, tax), q);
  assert.equal(missing.missingElements[0], partHint(q.id, q.documentIds, 0, 1)?.text);
  const error = "sont interdits de séjour";
  const unrelated = reviewSectionA(raw(observation(1, "incorrect", "", error), observation(2, "missing")),
    attempt(q, "Les Britanniques " + error + "."), q);
  assert.doesNotMatch(unrelated.missingElements[0], /dispensés/);
});

test("Bagot et Ryerson — reconnaître la première association complète et guider vers la seconde", () => {
  const def = questionFor("question:affaires-indiennes:document-interpretation-001");
  const answer = "Bagot propose des écoles industrielles et Ryerson y prévoit des cours de jardinage.";
  const response = attempt(def, answer);
  const recognition = "Tu as bien relié les écoles industrielles au jardinage.";
  const data = raw(observation(1, "accepted", answer), observation(2, "missing"));
  const result = reviewSectionA({ ...data, recognition }, response, def);
  const feedback = createPedagogicalFeedback(result, def, 0).studentFacingText;
  assert.ok(feedback.includes(recognition), feedback);
  assert.match(feedback, /Qui participerait à ces écoles\s*\?/u);
});

test("Immigration chinoise — distinguer le contresens sur l’exception et l’absence de conséquence familiale", () => {
  const q = questionFor("question:flux-migratoires:separation-familles");
  const error = "peuvent maintenant venir au Canada";
  const wrong = reviewSectionA(raw(observation(1, "incorrect", "", error)),
    attempt(q, "Les femmes et les enfants " + error + "."), q);
  assert.match(wrong.missingElements[0], /^Document 2 — Relis la dernière phrase.*Willoughby/);
  assert.equal(wrong.correctionPassages?.[0]?.quote, error);
  const measure = "La loi limite l’immigration chinoise.";
  const missing = reviewSectionA(raw(observation(1, "missing")), attempt(q, measure), q);
  assert.equal(missing.pedagogicalOutcome, "insufficient");
  assert.match(missing.missingElements[0], /vivre ensemble/);
  const effect = "Les familles restent séparées pendant plusieurs années.";
  const complete = reviewSectionA(raw(observation(1, "accepted", effect)), attempt(q, effect), q);
  assert.equal(complete.nextAction, "complete_question");
});

test("Immigration chinoise — cibler le lien manquant sans répéter la même relance", () => {
  const q = questionFor("question:flux-migratoires:causalite-exclusion-1923");
  const demand = "Des groupes demandent de freiner l’immigration chinoise.";
  const decision = "Le Parlement adopte une loi en 1923.";
  const trend = "Les admissions baissent.";
  const list = reviewSectionA(raw(observation(1, "accepted", demand), observation(2, "partial", decision),
    observation(3, "partial", trend)), attempt(q, [demand, decision, trend].join(" ")), q);
  assert.match(list.missingElements[0], /demandes.*décision du Parlement/);
  const first = "Sous cette pression, le Parlement adopte une loi en 1923.";
  const oneLink = reviewSectionA(raw(observation(1, "accepted", demand), observation(2, "accepted", first),
    observation(3, "missing")), attempt(q, demand + " " + first), q);
  assert.match(oneLink.missingElements[0], /conditions.*chiffres du tableau/);
  const sloan = "Sloan réclame une interdiction totale de l’immigration asiatique.";
  const error = "interdit à tous les immigrants chinois sans exception";
  const mistaken = reviewSectionA(raw(observation(1, "accepted", sloan), observation(2, "accepted", first),
    observation(3, "incorrect", "", error)), attempt(q, sloan + " " + first + " Elle " + error + " de venir au Canada."), q);
  assert.match(mistaken.missingElements[0], /^Document 3 — .*article 5.*Sloan/);
  assert.equal(mistaken.correctionPassages?.[0]?.quote, error);
  const accurate = reviewSectionA(raw(observation(1, "accepted", sloan), observation(2, "accepted", first),
    observation(3, "missing")), attempt(q, sloan + " " + first), q);
  assert.match(accurate.missingElements[0], /conditions.*chiffres du tableau/);
  const second = "Elle ne permet qu’à certains groupes d’entrer, donc les admissions chutent.";
  const full = reviewSectionA(raw(observation(1, "accepted", demand), observation(2, "accepted", first),
    observation(3, "accepted", second)), attempt(q, [demand, first, second].join(" ")), q);
  assert.equal(full.nextAction, "complete_question");
});

test("Flux migratoires — valider les deux observations sans souffler leur interprétation", () => {
  const q = questionFor("question:flux-migratoires:attitude-entre-deux-guerres");
  const drawing = "Le personnage donne un coup de pied.";
  const article = "On propose de les faire habiter dans un seul quartier.";
  const analysis = reviewSectionA({
    ...raw(observation(1, "missing"), observation(2, "accepted", drawing), observation(3, "accepted", article)),
    recognition: "Tu as bien relevé les deux mesures d’exclusion.",
  }, attempt(q, drawing + " " + article), q);
  const feedback = createPedagogicalFeedback(analysis, q, 0).studentFacingText;
  assert.match(feedback, /un élément dans chaque document/);
  assert.match(feedback, /attitude commune/);
  assert.doesNotMatch(feedback, /exclusion|rejet|discrimination|xénophobie/i);
});

test("Saint Louis — une relance sur Blair seul revient à la décision qui oppose les auteurs", () => {
  const q = questionFor("question:flux-migratoires:saint-louis-1939");
  const coaching = { target: 1, difficulty: "source" as const, question: "Quelles réserves Blair exprime-t-il?", document: 2, anchor: "protestations" };
  for (const finding of [observation(1, "incorrect", "", "Les deux auteurs souhaitent accueillir les passagers"),
    observation(1, "partial", "Blair craint des protestations")]) {
    const result = reviewSectionA({ ...raw(finding), coaching }, attempt(q, finding.error || finding.evidence), q);
    assert.match(result.missingElements[0], /signataires.*Blair.*décision.*s’opposent/);
    assert.equal(result.correctionPassages?.[0]?.quote, finding.error || undefined);
  }
  const answer = "L’accueil des passagers au Canada.";
  const correct = reviewSectionA({ ...raw(observation(1, "accepted", answer)), coaching }, attempt(q, answer), q);
  assert.equal(correct.nextAction, "complete_question");
});

test("Xénophobie — accepter la conséquence seule et distinguer pétition, condition et interdiction", () => {
  const q = questionFor("question:flux-migratoires:antisemitisme-immigration-1939");
  const explanation = "Les préjugés freinent l’immigration juive.";
  const correct = reviewSectionA(raw(observation(1, "accepted", explanation)), attempt(q, explanation), q);
  assert.deepEqual(correct.missingElements, []);
  const petition = "Des gens s’opposent à l’immigration juive.";
  const partial = reviewSectionA(raw(observation(1, "partial", petition)), attempt(q, petition), q);
  assert.equal(createPedagogicalFeedback(partial, q, 0).studentFacingText,
    "Bon début ! Tu as bien identifié l’opposition à l’immigration. D’après le document 2, comment cette opposition peut-elle se traduire dans les conditions d’entrée au Canada?");
  const reversed = { ...q, documentIds: [...q.documentIds].reverse() };
  const against = "Des gens signent une pétition contre l’immigration juive.";
  const otherOrder = reviewSectionA(raw(observation(1, "partial", against)), attempt(reversed, against), reversed);
  assert.match(otherOrder.missingElements[0], /^D’après le document 1,/);
  const vague = "Il y a une pétition.";
  const noPosition = reviewSectionA(raw(observation(1, "partial", vague)), attempt(q, vague), q);
  assert.doesNotMatch(createPedagogicalFeedback(noPosition, q, 0).studentFacingText, /identifié l’opposition/);
  for (const [error, hint] of [
    ["La pétition est devenue une loi", /^Document 1 — Que demandent les signataires/],
    ["Tous les réfugiés sont interdits d’entrée", /^Document 2 — Que doivent obtenir/],
    ["Seuls les Juifs ont besoin d’une autorisation", /^Document 2 — .*quels réfugiés/],
  ] as const) {
    const wrong = reviewSectionA(raw(observation(1, "incorrect", "", error)), attempt(q, error + "."), q);
    assert.match(wrong.missingElements[0], hint);
    assert.equal(wrong.correctionPassages?.[0]?.quote, error);
  }
});

test("Relations ouvrières — cibler l’effet pour les salariés, distinguer négociation et résultat", () => {
  const def = questionFor("question:mouvement-syndical:relations-ouvrieres-1944");
  const feedback = (text: string, status: string) => {
    const error = status === "incorrect";
    const result = reviewSectionA(raw(observation(1, status, error ? "" : text, error ? text : "")), attempt(def, text), def);
    return createPedagogicalFeedback(result, def, 0);
  };
  for (const answer of ["Le patron risque une amende.", "L’employeur doit payer une amende.", "Il risque une sanction."]) {
    assert.equal(feedback(answer, "partial").studentFacingText,
      "Tu as bien repéré la sanction prévue par la loi. Quel avantage les couturières du document 1 auraient-elles eu si cette loi avait existé en 1937?");
  }
  assert.doesNotMatch(feedback("Les couturières doivent payer une amende.", "incorrect").studentFacingText, /Tu as bien repéré/);
  assert.equal(feedback("Le patron aurait dû négocier avec leur syndicat pour éviter une amende.", "accepted").priorityPrompt, undefined);
  assert.match(feedback("Ils ont plus de poids.", "partial").priorityPrompt!, /refuser de faire/);
  for (const text of ["La loi garantit une hausse de salaire.", "Le patron doit signer la convention."]) {
    assert.match(feedback(text, "incorrect").priorityPrompt!, /quelle démarche.*résultat des discussions/);
  }
  assert.equal(feedback("Le boss doit discuter avec le syndicat des ouvriers.", "accepted").priorityPrompt, undefined);
});
