import test from "node:test";
import assert from "node:assert/strict";
import { PEDAGOGICAL_QUESTION_CATALOG } from "../lib/pedagogical-reference/question-catalog.ts";
import { validateApprovedQuestion } from "../lib/pedagogical-reference/approved-question.ts";
import { agricultureAccompaniment } from "../lib/pedagogical-reference/agriculture-evaluation.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
const notion = "exploitations-agricoles";
const catalog = PEDAGOGICAL_QUESTION_CATALOG.filter(q => q.knowledgeHeadingId === notion);
const session = createCatalogLearningSessionQuestions(catalog.map(q => q.id));
const machines = "machines-travail-cultivateurs";
const dairy = "transformation-lait-beurre-fromage";
const tenure = "abolition-seigneuriale-changement-continuite";
function definition(id: string, context = notion) {
  return createPedagogicalQuestionDefinition(session.questions.find(q => q.id === `question:${notion}:${id}`)!, context, "Exploitations agricoles", session.documents);
}
function criteria(id: string) { return definition(id).evaluationContext!.successCriteria.join(" "); }

test("les trois questions conservent leurs documents et reçoivent leurs critères et indices sans ARP", () => {
  assert.equal(catalog.length, 3);
  assert.equal(session.documents.length, 6);
  for (const q of catalog) {
    assert.deepEqual(validateApprovedQuestion(q), {});
    const live = session.questions.find(item => item.id === q.id)!;
    const def = definition(q.id.split(":").at(-1)!);
    const guide = agricultureAccompaniment(q.id)!;
    assert.equal(live.localHint, guide.hint);
    assert.ok(def.evaluationContext!.successCriteria.includes(guide.criteria[0]));
    assert.equal(def.evaluationContext!.evaluationGuide!.expectedAnswer, live.answerExplanation);
    assert.equal(def.writingMethod, undefined);
    assert.deepEqual(live.documentRelations.map(d => d.documentId), q.historicalDocumentIds);
  }
  assert.equal(agricultureAccompaniment("question:migrations:short-answer-001"), undefined);
});

test("chaque question transmet la bonne précision même dans une activité de plusieurs notions", () => {
  for (const [id, section] of [[machines, "agr-machines"], [dairy, "agr-dairy"], [tenure, "agr-tenure"]]) {
    const mono = definition(id, "migrations").evaluationContext!.referenceMonograph!;
    assert.equal(mono.knowledgeHeadingId, notion);
    assert.deepEqual(mono.linkedSectionIds, [section]);
    assert.ok(mono.sections.some(s => s.id === section));
  }
});

test("une conséquence suffit sans imposer les deux photos ni transformer 1887 en avant-après", () => {
  assert.deepEqual(definition(machines).requiredDocumentIds, ["AGR-I-001"]);
  assert.match(criteria(machines), /UNE conséquence/);
  assert.match(criteria(machines), /pas un avant et un après/);
  assert.match(criteria(machines), /Ne pas imposer les trois effets/);
  const images = definition(machines).evaluationContext!.approvedDocuments;
  assert.match(images.find(d => d.id === "AGR-I-001")!.content, /travailleurs.*courroie/);
  assert.match(images.find(d => d.id === "AGR-I-002")!.content, /deux chevaux/);
});

test("les raisons laitières sont distinctes sans imposer chiffres ou procédés", () => {
  assert.equal(definition(dairy).requiredDocumentIds.length, 2);
  assert.match(criteria(dairy), /DEUX éléments distincts/);
  assert.match(criteria(dairy), /même élément matériel/);
  assert.match(criteria(dairy), /Ne pas exiger les 672/);
});

test("un seul changement et une continuité suffisent, avec conservation des acquis", () => {
  assert.equal(definition(tenure).requiredDocumentIds.length, 2);
  assert.match(criteria(tenure), /UN changement ET UNE continuité/);
  assert.match(criteria(tenure), /sans les termes franc-aleu roturier/);
  assert.match(criteria(tenure), /Conserver le changement juste/);
  assert.match(criteria(tenure), /premier décrit les obligations antérieures/);
});

test("les six documents gardent leurs sources primaires et leurs indications de réutilisation", () => {
  for (const doc of session.documents) {
    assert.ok(doc.sourceUrls?.length);
    assert.match(doc.rightsLabel!, /domaine public|aucune restriction de droit d’auteur connue/);
    assert.doesNotMatch(doc.sourceUrls!.join(" "), /recitus/);
  }
  assert.match(session.documents.find(d => d.id === "AGR-DAIRY-CONSERVATION")!.rightsLabel!, /publié en France/);
  assert.match(session.documents.find(d => d.id === "AGR-SEIGNEURIAL-CHARGES")!.sourceLabel!, /obligations antérieures/);
});
