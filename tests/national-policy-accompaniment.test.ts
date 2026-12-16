import test from "node:test";
import assert from "node:assert/strict";
import { PEDAGOGICAL_QUESTION_CATALOG } from "../lib/pedagogical-reference/question-catalog.ts";
import { nationalPolicyAccompaniment, nationalPolicyRequiredDocuments } from "../lib/pedagogical-reference/national-policy-evaluation.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
const notion = "politique-nationale";
const catalog = PEDAGOGICAL_QUESTION_CATALOG.filter(q => q.knowledgeHeadingId === notion);
const session = createCatalogLearningSessionQuestions(catalog.map(q => q.id));
function definition(suffix: string) {
  const q = session.questions.find(q => q.id === `question:${notion}:${suffix}`)!;
  return createPedagogicalQuestionDefinition(q, notion, "Politique nationale", session.documents);
}
function criteria(n: number) { return definition(`document-interpretation-${String(n).padStart(3, "0")}`).evaluationContext!.successCriteria.join(" "); }

test("les dix questions ouvertes transmettent leur seuil, leur corrigé et un indice distinct", () => {
  assert.equal(catalog.length, 11);
  const open = session.questions.filter(q => q.format !== "interactive-association");
  assert.equal(open.length, 10);
  for (const q of open) {
    const guide = nationalPolicyAccompaniment(q.id);
    assert.ok(guide, q.id);
    assert.equal(q.localHint, guide.hint);
    assert.notEqual(q.localHint, q.instruction);
    const def = definition(q.id.split(":").at(-1)!);
    assert.ok(def.evaluationContext!.successCriteria.includes(guide.criteria[0]));
    assert.equal(def.evaluationContext!.evaluationGuide!.expectedAnswer, q.answerExplanation);
    assert.equal(def.writingMethod, q.format === "development-150" ? "ARP" : undefined);
  }
  assert.equal(nationalPolicyAccompaniment("question:affaires-indiennes:document-interpretation-001"), undefined);
  assert.equal(nationalPolicyRequiredDocuments("question:affaires-indiennes:document-interpretation-001"), undefined);
});

test("le correcteur reçoit les unités et les valeurs réellement affichées dans les deux tableaux", () => {
  const docs = definition("document-interpretation-002").evaluationContext!.approvedDocuments;
  const price = docs.find(d => d.id === "PN-S-001")!.content;
  assert.match(price, /¢\/lb/);
  for (const value of ["7,21", "4,61"]) assert.ok(price.includes(value));
  const bankruptcies = docs.find(d => d.id === "PN-S-002")!.content;
  assert.match(bankruptcies, /Montants associés aux faillites \(\$\)/);
  for (const value of ["12 334 000", "29 347 000"]) assert.ok(bankruptcies.includes(value));
});

test("les distracteurs demeurent associés sans être imposés comme appuis de la réponse", () => {
  for (const [n, required, total] of [[2, ["PN-S-001", "PN-S-002"], 3], [5, ["PN-T-005"], 2], [6, ["PN-T-006"], 2]] as const) {
    const def = definition(`document-interpretation-${String(n).padStart(3, "0")}`);
    assert.equal(def.documentIds.length, total);
    assert.deepEqual(def.requiredDocumentIds, [...required]);
  }
  assert.match(criteria(2), /sans demander.*justifier le rejet/);
});

test("les liens entre mesures n’imposent plus une causalité linéaire artificielle", () => {
  const q = definition("document-interpretation-003");
  assert.doesNotMatch(q.instruction!, /chaque élément entraîne.*le suivant/);
  assert.match(q.instruction!, /se renforcent/);
  assert.match(criteria(3), /ne prouvent pas que le tarif crée directement le projet/);
  assert.match(criteria(8), /Ne pas imposer une chronologie unique/);
});

test("les consignes précisent leurs exigences et les critères acceptent des variantes suffisantes", () => {
  assert.match(definition("document-interpretation-005").questionPrompt!, /deux raisons/);
  assert.match(definition("document-interpretation-009").questionPrompt!, /un objectif économique.*territorial ou démographique/);
  assert.match(criteria(6), /Ne pas exiger les deux flux/);
  assert.match(criteria(4), /Un indice.*suffit/);
  assert.match(criteria(4), /contient déjà la mesure, le but et l’appui visible/);
  assert.match(criteria(9), /deux au total/);
  assert.match(criteria(9), /Ne pas exiger les trois images/);
  assert.equal(definition("document-interpretation-009").documentIds.length, 3);
});

test("la section C garde ses cinq documents et ses deux volets ARP sans imposer tous les exemples", () => {
  const q = definition("developpement-manufactures-peuplement");
  assert.equal(q.documentIds.length, 5);
  assert.equal(q.writingMethod, "ARP");
  assert.match(q.evaluationContext!.successCriteria.join(" "), /exact et continu/);
  assert.match(q.evaluationContext!.successCriteria.join(" "), /Les terres gratuites seules ne remplacent pas le rôle du transport/);
  assert.match(q.evaluationContext!.successCriteria.join(" "), /Ne pas exiger les cinq documents/);
  assert.match(q.evaluationContext!.successCriteria.join(" "), /Conserver chaque composante juste/);
  assert.match(q.evaluationContext!.evaluationGuide!.expectedAnswer, /sans citation ni chiffre/);
});

test("les trois mesures de la carte ont chacune une cible et un corrigé cohérent", () => {
  const interaction = catalog.find(q => q.format === "interactive-association")!.associationInteraction!;
  assert.equal(interaction.items.length, 3);
  assert.deepEqual(new Set(interaction.targets.map(t => t.correctItemId)), new Set(interaction.items.map(i => i.id)));
  assert.equal(new Set(interaction.targets.map(t => t.correctItemId)).size, 3);
});

test("toutes les questions conservent leurs documents historiques et leurs identifiants", () => {
  for (const q of catalog) {
    const live = session.questions.find(item => item.id === q.id)!;
    assert.deepEqual(new Set(live.documentRelations.map(d => d.documentId)), new Set(q.historicalDocumentIds), q.id);
    for (const id of q.historicalDocumentIds) assert.ok(session.documents.some(d => d.id === id), id);
  }
});
