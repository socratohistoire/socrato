import assert from "node:assert/strict";
import test from "node:test";
import { PEDAGOGICAL_QUESTION_CATALOG } from "../lib/pedagogical-reference/question-catalog.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
import { reviewWriting, writingContext, writingQuote, writingHint } from "../lib/pedagogical-session-engine/section-c-review.ts";
import { writingGuides } from "../lib/pedagogical-reference/section-c-proofs.ts";
import { safeQuestion } from "../lib/pedagogical-session-engine/guided-question.ts";
import { applyARPRevision } from "../lib/student-learning-session/arp-review.ts";

for (const q of PEDAGOGICAL_QUESTION_CATALOG.filter(q=>q.format==="development-150")) {
  test(q.id+" — les deux axes, les passages, la reprise et les six cases",()=>{
    const { questions,documents }=createCatalogLearningSessionQuestions([q.id]);
    const d=createPedagogicalQuestionDefinition(questions[0],q.knowledgeHeadingId,"test",documents);
    const plan=writingContext(d);
    const ref=d.evaluationContext!.referenceMonograph;
    assert.ok(ref.programPrecisions?.length && ref.linkedSectionIds?.length);
    for (const id of ref.linkedSectionIds) assert.ok(ref.sections.some(s=>s.id===id));
    for(const axis of writingGuides[d.id]!.axes) for(const id of Object.keys(axis.facts)) assert.ok(d.documentIds.includes(id));
    const part=(quote:string,status="present")=>({quote,status,controle:"explicite",comment:"As-tu consulté le document 80 ?",contradiction:false});
    const axes=plan.map(({preuvesPossibles},i)=>({ document: preuvesPossibles[0].document,
      affirmation: part("Mon idée "+i+"."), reason: part("Mon explication "+i+"."), evidence:part("Mon fait "+i+".") }));
    const content=axes.map(a=>[a.evidence.quote,a.affirmation.quote,a.reason.quote].join(" ")).reverse().join("\n");
    const response={sessionId:"test",activityId:"test",questionId:d.id,notionId:d.notionId,primaryOperationId:d.primaryOperationId,operationIds:d.operationIds,historicalKnowledgeIds:d.historicalKnowledgeIds,documentIds:d.documentIds,attemptNumber:1,hintLevel:0 as const,content};
    const check=()=>reviewWriting({substantive:true,axes},response,d,()=>false);
    assert.equal(check().pedagogicalOutcome,"satisfactory");
    assert.equal(check().sectionCScore?.total,8);
    const original= response.content;
    response.content=axes.map(a=>[a.reason.quote,a.affirmation.quote,a.evidence.quote].join(" ")).join("\n");
    assert.equal(check().sectionCScore?.total,8);
    if (plan.every((axis,i)=> !axis.preuvesPossibles.some(p=>p.document===axes[1-i].document))) {
      const inverted=()=>reviewWriting({substantive:true,axes:[...axes].reverse()},response,d,()=>false);
      assert.equal(inverted().sectionCScore?.total,8);
      assert.equal(inverted().arpAnalysis![0].affirmation.quote,axes[0].affirmation.quote);
      const saved=axes[0].evidence;
      axes[0].evidence=axes[1].evidence;
      axes[1].evidence=saved;
      assert.notEqual(inverted().sectionCScore?.total,8);
      axes[1].evidence=axes[0].evidence;
      axes[0].evidence=saved;
    }
    response.content=original;
    axes[0].evidence.controle="equivalent";
    assert.equal(check().pedagogicalOutcome,"satisfactory");
    axes[0].evidence.status="incorrect";
    assert.equal(check().confidence,"low");
    assert.equal(check().arpAnalysis![0].evidence.status,"partial");
    axes[0].evidence.controle="manque"; axes[1].reason.controle="manque";
    axes[0].evidence.status="unrelated"; axes[1].reason.status="repeated";
    const elements=check().arpAnalysis!;
    assert.equal(elements[0].reason.status,"present");
    assert.match(elements[0].evidence.comment,/n’appuie pas/);
    assert.match(elements[1].reason.comment,/répète/);
    assert.doesNotMatch(elements[1].reason.comment,/80/);
    response.content=applyARPRevision({sourceText:content,elements},0,"evidence","Un autre fait.");
    assert.equal(response.content,content.replace("Mon fait 0.","Un autre fait."));
    axes[0].evidence=part("Un autre fait.");
    assert.equal(check().arpAnalysis![1].reason.status,"partial");
    const priorTurn = {pedagogicalOutcome:"partially_satisfactory" as const,observedStrengths:[],missingElements:[],
      writing:{index:0,role:"evidence" as const,acquired:[{reason:axes[0].reason.quote},{}]}};
    axes[0].reason.status="incorrect"; axes[0].reason.controle="contradiction";
    const revised=()=>reviewWriting({substantive:true,axes},{...response,priorTurn},d,()=>false);
    assert.equal(revised().arpAnalysis![0].reason.status,"present");
    axes[0].reason.contradiction=true;
    assert.equal(revised().arpAnalysis![0].reason.status,"incorrect");
    axes[0].reason=part("Mon explication 0.");
    axes[1].reason=part("Un extrait inexistant.");
    assert.equal(check().confidence,"low");
    axes[1].reason=part("Mon explication 1.");
    assert.equal(check().pedagogicalOutcome,"satisfactory");
  });
}
test("les relances sont ouvertes et ne citent que des documents permis",()=>{
  assert.ok(safeQuestion("Document 1 — Quel indice justifie ton idée ?",[1]));
  assert.equal(safeQuestion("As-tu bien lu le document 1 ?",[1]),false);
  assert.equal(safeQuestion("Que montrent les documents 1 et 10 ?",[1]),false);
});

test("les extraits à corriger restent continus et fidèles au texte",()=>{
  assert.equal(writingQuote("En 1848, les réformistes s’allient.","En 1848 les réformistes s'allient"),"En 1848, les réformistes s’allient");
  assert.equal(writingQuote("En 1848, les réformistes s’allient.","En 1848 […] s’allient"),undefined);
});

test("une relance ouverte ne commence pas par la solution",()=>{
  const question="Quel changement politique de 1841 explique que des députés des deux sections doivent s’unir ?";
  assert.equal(writingHint("Il manque le lien avec l’entrée en vigueur de l’Acte d’Union et l’Assemblée commune. "+question,"autre",[],false),question);
  assert.equal(writingHint(question,"autre",["Document 1 — "+question],false),"autre");
});
