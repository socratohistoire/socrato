import { existsSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { revisionBank, selectRevisions } from "../lib/history-revisions/bank.ts";
import { textsBeforeRetry, buildQuiz, checkText, gradeQuiz, nearestSlot, nextTextIndex, placeWord, quizPage, revisionsToRetry, scoresByRevision } from "../lib/history-revisions/exercise.ts";

test("Chaque révision propose un texte réalisable et trois questions distinctes",()=>{
  assert.equal(new Set(revisionBank.map(r=>r.id)).size, revisionBank.length);
  for (const r of revisionBank) {
    assert.equal(r.fragments.length, r.answers.length+1);
    assert.equal(r.hints.length, r.answers.length);
    assert.equal(new Set(r.words).size,r.words.length);
    assert.equal(new Set(r.answers).size,r.answers.length);
    assert.ok(r.answers.every(w=>r.words.includes(w)));
    assert.equal(new Set(r.questions.map(q=>q.prompt)).size,3);
    for (const q of r.questions) {
      assert.equal(new Set(q.choices).size,4);
      assert.ok(q.choices[q.answer]);
    }
  }
});

test("La sélection retient Westminster une seule fois, uniquement pour la question ciblée",()=>{
  const id="question:statut-du-canada-dans-l-empire-britannique:westminster-autonomie-1931";
  assert.deepEqual(selectRevisions([id,id]).map(r=>r.id),["statut-de-westminster"]);
  assert.deepEqual(selectRevisions(["inconnue"]),[]);
});

test("Un déplacement échange les mots sans les dupliquer et une correction préserve les bonnes cases",()=>{
  const r=revisionBank[0];
  const mixed=placeWord(r.answers,1,"1931",r.words);
  assert.deepEqual(checkText(r,mixed),[false,false,true,true,true]);
  assert.deepEqual(placeWord(mixed,0,"1931",r.words),r.answers);
  assert.deepEqual(placeWord(mixed,-1,"1931",r.words),mixed);
  assert.deepEqual(placeWord(mixed,2,"inconnu",r.words),mixed);
  assert.deepEqual(gradeQuiz(r,[1,3,1]),[true,true,false]);
  assert.deepEqual(gradeQuiz(r,[1,3,0]),[true,true,true]);
});

test("Deux précisions donnent six questions alternées puis deux résultats distincts", () => {
  const selection = selectRevisions([
    "question:premiere-guerre-mondiale:identifier-conscription-1917",
    "question:statut-du-canada-dans-l-empire-britannique:westminster-autonomie-1931",
    "question:premiere-guerre-mondiale:consequence-conscription-emeutes-quebec",
  ]);
  assert.equal(selection.length, 2);
  const pair = [...selection].sort((a,b)=>a.id.localeCompare(b.id));
  const quiz = buildQuiz(pair);
  assert.deepEqual(quiz.map(q=>q.revisionId),Array(3).fill(["conscription-1917","statut-de-westminster"]).flat());
  const results = gradeQuiz({questions:quiz}, [2,1,0,3,0,0]);
  assert.deepEqual(results, [true,true,true,true,false,true]);
  assert.deepEqual(scoresByRevision(pair,quiz,results).map(s=>[s.correct,s.total]),[[2,3],[3,3]]);
  assert.deepEqual(gradeQuiz({questions:buildQuiz([pair[0]])},[2,0,3]),[true,true,true]);
  const slots=["volontaire","renforts","Robert Borden","obligatoire","adhésion"];
  assert.deepEqual(checkText(pair[0],slots),[true,true,true,true,false]);
  assert.ok(checkText(pair[0],placeWord(slots,4,"opposition",pair[0].words)).every(Boolean));
});

test("Trois textes distincts, quinze cases et neuf questions avec résultats par précision", () => {
  const ids = ["guerre-des-boers","conscription-1917","statut-de-westminster"];
  const revisions = ids.map(id=>revisionBank.find(r=>r.id===id)!);
  const boers = revisions[0];
  assert.deepEqual(selectRevisions(["question:statut-du-canada-dans-l-empire-britannique:laurier-compromis-guerre-boers"]),[boers]);
  assert.equal(revisions.flatMap(r=>r.answers).length,15);
  const slots=["1899","Afrique du Sud","Royaume-Uni","Wilfrid Laurier","conscrits"];
  assert.deepEqual(checkText(boers,slots),[true,true,true,true,false]);
  assert.ok(checkText(boers,placeWord(slots,4,"volontaires",boers.words)).every(Boolean));
  const quiz=buildQuiz(revisions);
  assert.deepEqual(quiz.map(q=>q.revisionId),[...ids,...ids,...ids]);
  const results=gradeQuiz({questions:quiz},[3,2,1,1,0,0,2,0,1]);
  assert.deepEqual(scoresByRevision(revisions,quiz,results).map(r=>r.correct),[3,2,1]);
});

test("Le dépôt tolère les bords et vise la case la plus proche sans sauter de ligne", () => {
  const isolated = {left:300, top:100, right:420, bottom:134};
  const bounds = [isolated, {left:300, top:144, right:420, bottom:178}];
  assert.equal(nearestSlot(360,141,[isolated]),0);
  assert.equal(nearestSlot(285,117,bounds),0);
  assert.equal(nearestSlot(360,137,bounds),0);
  assert.equal(nearestSlot(360,141,bounds),1);
  assert.equal(nearestSlot(360,144,bounds),1);
  assert.equal(nearestSlot(360,193,bounds),-1);
  assert.equal(nearestSlot(460,118,bounds),-1);
  assert.equal(nearestSlot(0,0,[]),-1);
});

test("Un remplacement et un déplacement libèrent les mots sans créer de doublons",()=>{
  const bank=["a","b","c","d"];
  const filled=["a","b","c"];
  assert.deepEqual(placeWord(filled,1,"d",bank),["a","d","c"]);
  assert.deepEqual(placeWord(["a","","c"],1,"a",bank),["","a","c"]);
  assert.deepEqual(placeWord(filled,0,"c",bank),["c","b","a"]);
  assert.deepEqual(filled,["a","b","c"]);
});

test("Précision suivante saute les précisions déjà révisées et laisse les questions pour la fin",()=>{
  const texts=revisionBank.slice(0,3);
  const [first,second,third]=texts.map(r=>r.id);
  assert.equal(nextTextIndex(texts,[first],0),1);
  assert.equal(nextTextIndex(texts,[second],1),2);
  assert.equal(nextTextIndex(texts,[second,third],2),0);
  assert.equal(nextTextIndex(texts,[second,first],0),2);
  assert.equal(nextTextIndex(texts,[first,second,third],2),-1);
  assert.equal(nextTextIndex(texts.slice(0,2),[second],1),0);
  assert.equal(nextTextIndex([texts[0]],[first],0),-1);
});

test("La reprise propose trois autres questions par précision, avec quatre choix et un corrigé",()=>{
  for (const revision of revisionBank) {
    const initial = buildQuiz([revision]);
    const retry = buildQuiz([revision],true);
    assert.equal(retry.length,3);
    assert.equal(new Set([...initial,...retry].map(q=>q.prompt)).size,6);
    for (const q of retry) {
      assert.equal(new Set(q.choices).size,4);
      assert.ok(q.choices[q.answer] && q.explanation);
    }
    if (revision.photo) assert.ok(existsSync("public"+revision.photo.src));
  }
});

test("Un résultat de 6/9 avec trois erreurs sur les Boers cible uniquement cette précision",()=>{
  const sample=revisionBank.slice(0,3);
  const quiz=buildQuiz(sample);
  const results=quiz.map(q=>q.revisionId!=="guerre-des-boers");
  const scores=scoresByRevision(sample,quiz,results);
  const targets=revisionsToRetry(sample,scores);
  assert.deepEqual(targets.map(r=>r.id),["guerre-des-boers"]);
  const retry=buildQuiz(targets,true);
  assert.equal(retry.length,3);
  assert.deepEqual(revisionsToRetry(targets,scoresByRevision(targets,retry,[true,true,true])),[]);
  assert.equal(revisionsToRetry(sample,scoresByRevision(sample,quiz,quiz.map(q=>q.index!==1))).length,3);
});

test("Chaque page signale la question oubliée même si les suivantes sont remplies",()=>{
  const answers:number[]=[];
  answers[0]=0; answers[2]=3;
  assert.deepEqual(quizPage(9,0,answers),{end:3,last:false,missing:[1]});
  answers[1]=2;
  assert.deepEqual(quizPage(3,0,answers),{end:3,last:true,missing:[]});
  assert.deepEqual(quizPage(9,3,answers),{end:6,last:false,missing:[3,4,5]});
  assert.deepEqual(quizPage(9,6,answers),{end:9,last:true,missing:[6,7,8]});
});

import { suggestedRevisions } from "../lib/history-revisions/suggestions.ts";
import { SECONDARY_FOUR_KNOWLEDGE_HEADINGS as headings, SECONDARY_FOUR_PERIODS as periods } from "../lib/pedagogical-reference/secondary-four.ts";
import { program } from "../lib/history-revisions/content/program.ts";

test("Les 219 précisions du PFEQ appartiennent à 56 notions dans l’ordre du programme",()=>{
  assert.equal(revisionBank.length,219);
  assert.deepEqual(periods.map(p=>revisionBank.filter(r=>r.periodId===p.id).length),[52,62,57,48]);
  assert.deepEqual(new Set(revisionBank.map(r=>r.code)),new Set(Object.keys(program)));
  assert.deepEqual(new Set(revisionBank.map(r=>r.headingId)),new Set(headings.map(h=>h.id)));
  assert.ok(revisionBank.slice(0,3).every(r=>r.photo));
  for(const r of revisionBank){
    assert.ok(r.programUrl.endsWith("#page="+(r.page+4)));
    assert.equal(r.answers.length,5);
    assert.equal(r.words.length,8);
    const placed=r.answers.reduce((slots,word,i)=>placeWord(slots,i,word,r.words),Array<string>(5).fill(""));
    assert.ok(checkText(r,placed).every(Boolean));
    for(const retry of [false,true]){
      const questions=buildQuiz([r],retry);
      assert.equal(questions.length,3);
      assert.ok(questions.every(q=>q.explanation.length>15 && !q.prompt.includes("undefined")));
      assert.deepEqual(gradeQuiz({questions},questions.map(q=>q.answer)),[true,true,true]);
      assert.deepEqual(gradeQuiz({questions},questions.map(q=>(q.answer+1)%4)),[false,false,false]);
    }
  }
});

test("Le bilan cible les faits validés sans extrapoler à l’opération, à la lecture ou aux autres critères",()=>{
  const input={questionId:"question:politique-nationale:document-interpretation-003",topics:["Canadien Pacifique","Colonisation de l’Ouest","Marché intérieur"]};
  assert.deepEqual(suggestedRevisions([input]),[]);
  const verdict={context:"none",facts:["independent","error","unknown"],reasoning:"independent"} as const;
  const item={...input,verdict:{...verdict,facts:[...verdict.facts]}};
  assert.deepEqual(suggestedRevisions([item,item]),["7d"]);
  assert.deepEqual(suggestedRevisions([{...input,verdict:{...item.verdict,context:"source"}}]),[]);
  assert.deepEqual(suggestedRevisions([{...input,verdict:{...item.verdict,reasoning:"error",facts:["independent","guided","unknown"]}}]),[]);
  assert.deepEqual(suggestedRevisions([{...input,verdict:{...item.verdict,facts:["unknown","unknown","partial"]}}]),[]);
  assert.deepEqual(suggestedRevisions([{...input,quotes:["","","les droits de douane"],verdict:{...item.verdict,facts:["unknown","unknown","partial"]}}]),["7b"]);
});

test("Après une reprise partielle, seules les précisions en difficulté non reprises restent disponibles",()=>{
  const revisions=revisionBank.slice(0,3);
  const [a,b,c]=revisions;
  const quiz=buildQuiz(revisions);
  const scores=scoresByRevision(revisions,quiz,quiz.map(q=>q.revisionId===c.id));
  assert.deepEqual(revisionsToRetry(revisions,scores,[]),[a,b]);
  assert.deepEqual(revisionsToRetry(revisions,scores,[a.id]),[b]);
  assert.deepEqual(revisionsToRetry(revisions,scores,[a.id,b.id]),[]);
  const allCorrect=scoresByRevision(revisions,quiz,quiz.map(()=>true));
  assert.deepEqual(revisionsToRetry(revisions,allCorrect,[a.id,b.id]),[]);
});

test("Chaque précision suit son propre parcours, quelle que soit sa position dans le groupe",()=>{
  const items=revisionBank.slice(0,3);
  const [a,b,c]=items;
  for(const low of [0,1]){
    const quiz=buildQuiz(items);
    const scores=scoresByRevision(items,quiz,quiz.map(q=>q.revisionId===a.id || q.index<(q.revisionId===b.id ? 2 : low)));
    const targets=revisionsToRetry(items,scores,[]);
    assert.deepEqual(targets,[b,c]);
    assert.deepEqual(textsBeforeRetry(targets,scores),[c]);
    assert.deepEqual(textsBeforeRetry([b],scores),[]);
    assert.deepEqual(textsBeforeRetry([c],scores),[c]);
    assert.deepEqual(buildQuiz(targets,true).map(q=>q.revisionId),[b.id,c.id,b.id,c.id,b.id,c.id]);
    assert.deepEqual(revisionsToRetry(items,scores,[c.id]),[b]);
  }
  const scores=items.map((r,i)=>({id:r.id,title:r.title,total:3,correct:i}));
  assert.deepEqual(textsBeforeRetry([c,b,a],scores),[b,a]);
});

test("Les deux essais couvrent 1 314 énoncés distincts avec quatre choix et une seule clé", () => {
  const prompts = new Set<string>();
  const normalize = (s:string) => s.normalize("NFC").trim().toLowerCase().replace(/[.?!]$/, "");
  for (const r of revisionBank) {
    assert.equal(new Set(r.words.map(normalize)).size, 8, r.code);
    assert.ok(r.words.every(word => word.trim() && !/[\[\]\/]/.test(word)), r.code);
    const text = r.fragments.map((part,i) => part + (r.answers[i] ?? "")).join("");
    for (const q of [...r.questions, ...r.retryQuestions]) {
      assert.ok(!prompts.has(normalize(q.prompt)), r.code);
      prompts.add(normalize(q.prompt));
      assert.equal(new Set(q.choices.map(normalize)).size, 4, r.code);
      assert.ok(q.choices.every(c => c.trim().length > 0), r.code);
      assert.ok(![q.prompt,...q.choices].some(s=>s.includes(text)), r.code);
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4, r.code);
      if (q.feedback) {
        assert.equal(q.feedback.length, 4, r.code);
        assert.equal(q.feedback[q.answer], "", r.code);
        assert.ok(q.feedback.every((f,i) => i === q.answer || f.trim().length > 0), r.code);
      }
    }
  }
  assert.equal(prompts.size, 1314);
});

test("Les associations exigent deux repères et distinguent les deux erreurs partielles", () => {
  for (const r of revisionBank.filter(r => r.id.startsWith("precision-"))) {
    for (const set of [r.questions,r.retryQuestions]) {
      const q=set[0];
      const [first,second]=q.choices[q.answer].split(" → ");
      assert.ok(r.answers.includes(first) && r.answers.includes(second), r.code);
      const hits=q.choices.map((choice,i)=>{
        const [a,b]=choice.split(" → ");
        assert.ok(r.words.includes(a) && r.words.includes(b), r.code);
        if (a===first && b!==second) assert.match(q.feedback![i],/premier repère est juste/);
        if (a!==first && b===second) assert.match(q.feedback![i],/second repère est juste/);
        return Number(a===first)+Number(b===second);
      });
      assert.deepEqual(hits.sort(),[0,1,1,2], r.code);
    }
  }
});

test("Les autres énoncés du même essai ne recopient pas les deux repères recherchés", () => {
  for (const r of revisionBank.filter(r => r.id.startsWith("precision-"))) {
    for (const [association, ...others] of [r.questions, r.retryQuestions]) {
      const tokens = (s: string) => " " + s.toLowerCase().replace(/[^\p{L}\d]+/gu, " ").trim() + " ";
      for (const term of association.choices[association.answer].split(" → ")) {
        for (const q of others) {
          assert.ok(!tokens(q.prompt).includes(tokens(term)), r.code+" · "+term+" · "+q.prompt);
        }
      }
    }
  }
});

test("Canadien Pacifique : distinguer le débouché manufacturier de l’approvisionnement en blé", () => {
  const item=revisionBank.find(r=>r.code==="7c")!;
  const initial=item.questions[1], retry=item.retryQuestions[1];
  assert.match(initial.choices[initial.answer], /machines de l’Ontario/);
  assert.match(retry.choices[retry.answer], /blé du Manitoba/);
});

test("Les QCM et les reprises se comprennent sans support visuel à consulter", () => {
  // Les illustrations de la fiche ne sont pas affichées pendant le quiz.
  // Une question peut toutefois porter sur un média ou sur la carte électorale.
  const references = [
    /(?:sur|dans|selon|d’après|observe|regarde|examine|consulte|vois) (?:la |le |ce |cet |cette |une? |l[’'])(?:photo(?:graphie)?|carte|schéma|graphique|tableau|illustration|image|affiche|document|caricature)\b/iu,
    /\b(?:photo(?:graphie)?|carte|schéma|graphique|tableau|illustration|image|affiche|document|caricature) (?:du scrutin |de \d{4} )?(?:montre|présente|illustre|indique|distingue|suivant|fourni)/iu,
    /pyramide des âges (?:de \d{4} )?(?:présente|s’élargit)|ci-dessous|ci-dessus|ci-contre/iu,
  ];
  for (const r of revisionBank) {
    for (const q of [...r.questions, ...r.retryQuestions]) {
      for (const text of [q.prompt, ...q.choices, q.explanation, ...(q.feedback ?? [])]) {
        for (const reference of references) assert.doesNotMatch(text, reference, r.code + " · " + text);
      }
    }
  }
});


test("Après le second essai, le résultat est final même si des réponses sont fausses", () => {
  const revision = revisionBank.find(r => r.code === "7c")!;
  const quiz = buildQuiz([revision], true);
  for (const correct of [0,1,2,3]) {
    const scores = scoresByRevision([revision], quiz, quiz.map((_,i) => i < correct));
    assert.deepEqual(revisionsToRetry([revision], scores, [revision.id]), []);
  }
});
