import test from "node:test";
import assert from "node:assert/strict";
import { PEDAGOGICAL_QUESTION_CATALOG } from "../lib/pedagogical-reference/question-catalog.ts";
import { churchPresenceAccompaniment } from "../lib/pedagogical-reference/church-presence-evaluation.ts";
import { EGLISE_BOURGET_SOCIETE_CIVILE_DOCUMENT } from "../lib/pedagogical-reference/eglise-ultramontains-anticlericaux.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";

const notion = "presence-de-l-eglise-catholique";
const catalog = PEDAGOGICAL_QUESTION_CATALOG.filter(q => q.knowledgeHeadingId === notion);
const session = createCatalogLearningSessionQuestions(catalog.map(q => q.id));
function definition(n: number) {
  const q = session.questions.find(q => q.id === `question:${notion}:short-answer-${String(n).padStart(3, "0")}`)!;
  return createPedagogicalQuestionDefinition(q, notion, "Présence de l’Église catholique", session.documents);
}
function criteria(n: number) { return definition(n).evaluationContext!.successCriteria.join(" "); }

test("les quatre questions écrites transmettent leurs critères, leur corrigé et leur indice sans ARP", () => {
  assert.equal(catalog.length, 5);
  assert.equal(catalog.filter(q => q.format === "short-answer").length, 4);
  for (const n of [1, 2, 4, 5]) {
    const def = definition(n);
    const q = session.questions.find(q => q.id === def.id)!;
    const guide = churchPresenceAccompaniment(q.id)!;
    assert.ok(guide);
    assert.equal(q.localHint, guide.hint);
    assert.notEqual(q.localHint, q.instruction);
    assert.ok(def.evaluationContext!.successCriteria.includes(guide.criteria[0]));
    assert.equal(def.evaluationContext!.evaluationGuide!.expectedAnswer, q.answerExplanation);
    assert.equal(def.writingMethod, undefined);
    assert.equal(def.evaluationContext!.referenceMonograph!.knowledgeHeadingId, notion);
    assert.equal(def.requiredDocumentIds.length, 2);
  }
  assert.equal(churchPresenceAccompaniment("question:migrations:short-answer-001"), undefined);
});

test("l’analyse reçoit les deux branches du schéma et les proportions du recensement", () => {
  const docs = definition(4).evaluationContext!.approvedDocuments;
  const schema = docs.find(d => d.id === "EGL-D-005")!.content;
  assert.match(schema, /comité catholique responsable des écoles catholiques/);
  assert.match(schema, /comité protestant responsable des écoles protestantes/);
  const table = docs.find(d => d.id === "EGL-S-006")!.content;
  assert.match(table, /Population — Nombre et proportion/);
  assert.match(table, /1 019 850 · 85,6 %/);
  assert.match(table, /Autres confessions ou réponses: 171 666 · 14,4 %/);
  assert.match(criteria(4), /appui qualitatif au tableau/);
  assert.match(criteria(4), /Ne pas affirmer que tous les non-catholiques sont protestants/);
});

test("une divergence ou une continuité suffit et les détails facultatifs ne deviennent pas obligatoires", () => {
  assert.match(criteria(1), /UNE divergence/);
  assert.match(criteria(1), /Un fait de chaque extrait/);
  assert.match(criteria(1), /Ne pas assimiler anticléricalisme et athéisme obligatoire/);
  assert.match(criteria(5), /UN changement OU UNE continuité/);
  assert.match(criteria(5), /Ne pas exiger à la fois changement et continuité/);
  assert.match(criteria(2), /deux actions distinctes/);
  assert.match(criteria(2), /catéchisme peuvent nommer le même mécanisme/);
  assert.match(criteria(2), /nationalisme de survivance.*facultatifs/);
  for (const n of [1, 2, 4, 5]) assert.match(criteria(n), /Conserver les éléments justes d’un tour précédent/);
});

test("les sept documents restent associés aux cinq questions et l’association conserve ses quatre concepts", () => {
  assert.equal(session.documents.length, 7);
  for (const q of catalog) {
    const live = session.questions.find(item => item.id === q.id)!;
    assert.deepEqual(new Set(live.documentRelations.map(d => d.documentId)), new Set(q.historicalDocumentIds));
    for (const id of q.historicalDocumentIds) assert.ok(session.documents.some(d => d.id === id), id);
  }
  const interaction = catalog.find(q => q.format === "interactive-association")!.associationInteraction!;
  assert.equal(interaction.items.length, 4);
  assert.equal(new Set(interaction.targets.map(i => i.correctItemId)).size, 4);
  assert.equal(new Set(interaction.items.map(i => i.documentId)).size, 4);
});

test("Bourget renvoie à l’original du domaine public plutôt qu’à une transcription du RÉCIT", () => {
  const doc = EGLISE_BOURGET_SOCIETE_CIVILE_DOCUMENT;
  assert.match(doc.sourceUrl, /^https:\/\/archive.org\/details\/lettrespastorale00cath\/page\/n19/);
  assert.match(doc.assetUrl, /lettrespastorale00cath.pdf$/);
  assert.match(doc.sourceLocator, /1858, p. 9, directives 1, 3 et 4/);
  assert.match(doc.rightsStatement, /domaine public.*1799-1885/);
  assert.match(doc.holdingInstitution, /Queen’s University Library/);
  assert.doesNotMatch(doc.rightsStatement + doc.sourceUrl + doc.holdingInstitution, /RÉCIT|recitus/i);
  assert.match(doc.transcription, /approuvées par l’Église.*pasteurs.*institut littéraire.*jetés au feu/);
});
