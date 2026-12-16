import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PEDAGOGICAL_QUESTION_CATALOG } from "../lib/pedagogical-reference/question-catalog.ts";
import { validateApprovedQuestion } from "../lib/pedagogical-reference/approved-question.ts";
import { britishEmpireAccompaniment } from "../lib/pedagogical-reference/british-empire-evaluation.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createHintSequence } from "../lib/pedagogical-session-engine/demo-definition.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
const notion = "statut-du-canada-dans-l-empire-britannique";
const catalog = PEDAGOGICAL_QUESTION_CATALOG.filter(q => q.knowledgeHeadingId === notion);
const session = createCatalogLearningSessionQuestions(catalog.map(q => q.id));
function definition(id: string, context = notion) {
  return createPedagogicalQuestionDefinition(session.questions.find(q => q.id === `question:${notion}:${id}`)!, context, "Statut du Canada dans l’Empire britannique", session.documents);
}
function criteria(id: string) { return definition(id).evaluationContext!.successCriteria.join(" "); }

test("les cinq questions transmettent les seuils de leurs corrigés et leurs indices sans ARP", () => {
  assert.equal(catalog.length, 5);
  assert.equal(session.documents.length, 10);
  for (const q of catalog) {
    assert.deepEqual(validateApprovedQuestion(q), {});
    const live = session.questions.find(item => item.id === q.id)!;
    const def = definition(q.id.split(":").at(-1)!);
    const guide = britishEmpireAccompaniment(q.id)!;
    assert.equal(live.localHint, guide.hint);
    assert.ok(def.evaluationContext!.successCriteria.includes(guide.criteria[0]));
    assert.equal(def.evaluationContext!.evaluationGuide!.expectedAnswer, q.expectedAnswer);
    assert.equal(def.writingMethod, undefined);
    assert.deepEqual(live.documentRelations.map(d => d.documentId), q.historicalDocumentIds);
  }
  assert.equal(britishEmpireAccompaniment("question:migrations:short-answer-001"), undefined);
});

test("les précisions de la monographie suivent la question même dans une révision mixte", () => {
  for (const q of catalog) {
    const mono = definition(q.id.split(":").at(-1)!, "migrations").evaluationContext!.referenceMonograph!;
    assert.equal(mono.knowledgeHeadingId, notion);
    assert.ok(mono.linkedSectionIds!.length > 0);
    for (const id of mono.linkedSectionIds!) assert.ok(mono.sections.some(s => s.id === id));
  }
});

test("le compromis reste inchangé et Westminster demande les deux idées sans imposer les deux documents", () => {
  assert.deepEqual(definition("laurier-compromis-guerre-boers").requiredDocumentIds, ["EMPIRE-LAURIER-COMPROMIS-1900"]);
  assert.deepEqual(definition("imperialistes-soutien-guerres").requiredDocumentIds, []);
  assert.deepEqual(definition("westminster-autonomie-1931").requiredDocumentIds, []);
  assert.match(criteria("laurier-compromis-guerre-boers"), /le volontariat exprime déjà la limite/);
  assert.match(definition("laurier-compromis-guerre-boers").questionPrompt ?? "", /^Quel compromis Wilfrid Laurier/);
  assert.match(definition("laurier-compromis-guerre-boers").hintSequence[1], /n’impose pas un départ/);
  const westminster = definition("westminster-autonomie-1931");
  assert.match(westminster.questionPrompt ?? "", /un changement et une continuité/);
  assert.match(westminster.evaluationContext!.evaluationGuide!.expectedAnswer, /ne peut toujours pas modifier seul l’ensemble de la Constitution/);
  assert.match(criteria("westminster-autonomie-1931"), /DEUX idées/);
  assert.match(criteria("westminster-autonomie-1931"), /demander seulement l’autre/);
});

test("chaque question révisée fonctionne seule avec deux indices progressifs identiques dans la séance et l’analyse", () => {
  for (const q of catalog.filter(item => !item.id.endsWith(":laurier-compromis-guerre-boers"))) {
    const single = createCatalogLearningSessionQuestions([q.id]);
    const [question] = single.questions;
    assert.equal(single.questions.length, 1);
    assert.equal(single.documents.length, 2);
    const definition = createPedagogicalQuestionDefinition(question, notion, "Statut du Canada dans l’Empire britannique", single.documents);
    const hints = createHintSequence(question);
    assert.deepEqual(definition.hintSequence, hints);
    assert.equal(hints[1], question.localHint);
    assert.notEqual(hints[1], hints[2]);
    assert.ok(!hints[2].includes(hints[1]));
    assert.doesNotMatch(Object.values(hints).join(" "), /question précédente|pas assez aider l’Empire/);
  }
});

test("les comparaisons demandent deux positions et conservent la position déjà juste", () => {
  for (const id of ["positions-imperialistes-nationalistes", "marine-canadienne-desaccords-1910"]) {
    assert.equal(definition(id).requiredDocumentIds.length, 2);
    assert.match(criteria(id), /DEUX/);
    assert.match(criteria(id), /demander seulement l’autre/);
  }
  assert.match(criteria("marine-canadienne-desaccords-1910"), /crainte.*dispositions de la loi/);
  assert.match(criteria("positions-imperialistes-nationalistes"), /ne refuse pas toute défense/);
});

test("l’analyse reçoit la légende réelle de la carte et la distingue d’un document produit en 1914", () => {
  const map = definition("imperialistes-soutien-guerres").evaluationContext!.approvedDocuments.find(d => d.id === "EMPIRE-CARTE-1914")!;
  assert.match(map.content, /Canada, Terre-Neuve, Australie, Nouvelle-Zélande/);
  assert.match(map.content, /doré/);
  assert.match(criteria("imperialistes-soutien-guerres"), /ne prouve pas à elle seule les intentions/);
  const source = session.documents.find(d => d.id === "EMPIRE-CARTE-1914")!;
  assert.match(source.rightsLabel!, /CC BY 3\.0 US/);
});

test("le mode test peut analyser cette notion et les documents conservent des références sans RÉCIT", () => {
  const actions = readFileSync(new URL("../app/teacher/api-test/actions.ts", import.meta.url), "utf8");
  assert.ok(actions.includes(`"${notion}": "Statut du Canada dans l’Empire britannique"`));
  for (const doc of session.documents) {
    assert.ok(doc.sourceUrls?.length);
    assert.ok(doc.rightsLabel);
    assert.doesNotMatch(doc.sourceUrls!.join(" "), /recitus/);
  }
});


test("Denison renvoie à la page originale de 1909, sans changer de passage", () => {
  const q = catalog.find(q => q.id.endsWith(":positions-imperialistes-nationalistes"))!;
  const source = q.sourceCatalog.find(s => s.id === "source:empire-denison-1909")!;
  assert.equal(source.url, "https://archive.org/details/struggleforimper00deniuoft/page/262/mode/1up");
  assert.match(source.locator!, /p\. 262/);
  assert.match(source.publisher!, /Université de Toronto/);
  const doc = session.documents.find(d => d.id === "EMPIRE-DENISON-LIENS-1909")!;
  assert.deepEqual(doc.sourceUrls, [source.url]);
  assert.match(doc.rightsLabel!, /domaine public au Canada/);
});
