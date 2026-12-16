import test from "node:test";
import assert from "node:assert/strict";
import { PEDAGOGICAL_QUESTION_CATALOG } from "../lib/pedagogical-reference/question-catalog.ts";
import { indianAffairsAccompaniment } from "../lib/pedagogical-reference/indian-affairs-evaluation.ts";
import { INDIAN_AFFAIRS_INDIAN_ACT_STATUS_DOCUMENT } from "../lib/pedagogical-reference/indian-affairs-primary-documents.ts";
import { INDIAN_AFFAIRS_QUAPPELLE_FAMILIES_DOCUMENT } from "../lib/pedagogical-reference/indian-affairs-iconography.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
const catalog = PEDAGOGICAL_QUESTION_CATALOG.filter(q => q.knowledgeHeadingId === "affaires-indiennes");
const session = createCatalogLearningSessionQuestions(catalog.map(q => q.id));
function definition(n: number) {
  const q = session.questions.find(q => q.id.endsWith(`document-interpretation-${String(n).padStart(3, "0")}`))!;
  return createPedagogicalQuestionDefinition(q, "affaires-indiennes", "Affaires indiennes", session.documents);
}

test("les neuf questions transmettent leur corrigé et un guidage ciblé, sans ARP", () => {
  assert.equal(catalog.length, 9);
  for (const q of session.questions) {
    const guide = indianAffairsAccompaniment(q.id);
    assert.ok(guide, q.id);
    assert.equal(q.localHint, guide.hint);
    assert.notEqual(q.localHint, q.instruction);
    const def = createPedagogicalQuestionDefinition(q, "affaires-indiennes", "Affaires indiennes", session.documents);
    assert.ok(def.evaluationContext!.successCriteria.includes(guide.criteria[0]));
    assert.equal(def.evaluationContext!.evaluationGuide!.expectedAnswer, q.answerExplanation);
    assert.equal(def.writingMethod, undefined);
  }
  assert.equal(indianAffairsAccompaniment("question:acte-union:document-interpretation-001"), undefined);
});

test("l’émancipation est expliquée par la loi fédérale de 1876 et non une règle électorale provinciale", () => {
  const doc = INDIAN_AFFAIRS_INDIAN_ACT_STATUS_DOCUMENT;
  assert.equal(doc.creator, "Parlement du Canada");
  assert.match(doc.sourceUrl, /lac-bac.gc.ca.*1876ap12/);
  assert.match(doc.sourceLocator, /article 88/);
  assert.match(doc.transcription, /ne sont plus considérées/);
  assert.doesNotMatch(doc.transcription, /Ontario|vote|électoral/);
  const def = definition(5);
  assert.match(def.questionPrompt!, /gestion des terres.*statut juridique/);
  const source = def.evaluationContext!.approvedDocuments.find(d => d.id === doc.id)!;
  assert.ok(source.content.includes(doc.transcription));
  assert.match(def.evaluationContext!.successCriteria.join(" "), /Ne pas exiger une explication du vote/);
  assert.match(def.evaluationContext!.successCriteria.join(" "), /pas un troisième élément demandé/);
  assert.match(def.evaluationContext!.successCriteria.join(" "), /complète la réponse et doit être validée/);
});

test("la légende de Qu’Appelle conserve l’incertitude archivistique dans le contexte fourni à l’API", () => {
  const caption = INDIAN_AFFAIRS_QUAPPELLE_FAMILIES_DOCUMENT.studentVisibleCaption;
  assert.match(caption, /pourraient appartenir/);
  assert.doesNotMatch(caption, /pour rendre visite|viennent visiter/);
  assert.ok(definition(3).evaluationContext!.approvedDocuments[0].content.includes(caption));
  assert.match(definition(3).evaluationContext!.successCriteria.join(" "), /Une conséquence et un fait suffisent/);
});

test("les photographies postérieures sont présentées comme un prolongement au XXe siècle", () => {
  assert.match(definition(4).questionPrompt!, /photographies du XXe siècle/);
  const content = definition(4).evaluationContext!.approvedDocuments.map(d => d.content).join(" ");
  assert.match(content, /1964/);
  assert.match(definition(4).evaluationContext!.successCriteria.join(" "), /prolongement/);
  assert.match(definition(4).evaluationContext!.successCriteria.join(" "), /croyances personnelles/);
});

test("la quantité d’éléments exigés correspond aux consignes et tolère les réponses équivalentes", () => {
  assert.match(definition(2).questionPrompt!, /un changement visible/);
  assert.match(definition(2).evaluationContext!.successCriteria.join(" "), /cheveux OU des vêtements/);
  assert.match(definition(6).evaluationContext!.successCriteria.join(" "), /Deux traces visibles.*suffisent/);
  assert.match(definition(7).evaluationContext!.successCriteria.join(" "), /accepter des arrondis/);
  assert.match(definition(8).evaluationContext!.successCriteria.join(" "), /Un détail fidèle de chaque texte suffit/);
  assert.match(definition(9).evaluationContext!.successCriteria.join(" "), /Un changement et une observation suffisent/);
});

test("tous les documents demeurent associés et les effectifs restent accessibles au correcteur", () => {
  for (const q of catalog) {
    const live = session.questions.find(item => item.id === q.id)!;
    assert.deepEqual(live.documentRelations.map(d => d.documentId), q.historicalDocumentIds);
    for (const id of q.historicalDocumentIds) assert.ok(session.documents.some(d => d.id === id), id);
  }
  const table = definition(7).evaluationContext!.approvedDocuments.find(d => d.id === "AI-S-001")!.content;
  for (const value of ["6 671", "7 554", "9 628"]) assert.ok(table.includes(value), value);
});
