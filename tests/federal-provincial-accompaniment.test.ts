import test from "node:test";
import assert from "node:assert/strict";
import { PEDAGOGICAL_QUESTION_CATALOG } from "../lib/pedagogical-reference/question-catalog.ts";
import { federalProvincialAccompaniment, federalProvincialRequiredDocuments } from "../lib/pedagogical-reference/federal-provincial-evaluation.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
const notion = "relations-federales-provinciales";
const catalog = PEDAGOGICAL_QUESTION_CATALOG.filter(q => q.knowledgeHeadingId === notion);
const session = createCatalogLearningSessionQuestions(catalog.map(q => q.id));
function definition(n: number) {
  const q = session.questions.find(q => q.id.endsWith(`document-interpretation-${String(n).padStart(3, "0")}`))!;
  return createPedagogicalQuestionDefinition(q, notion, "Relations fédérales-provinciales", session.documents);
}
function criteria(n: number) { return definition(n).evaluationContext!.successCriteria.join(" "); }

test("les vingt questions ouvertes transmettent leur propre seuil, leur corrigé et un indice ciblé", () => {
  assert.equal(catalog.length, 21);
  const open = session.questions.filter(q => q.format === "document-interpretation");
  assert.equal(open.length, 20);
  for (const q of open) {
    const guide = federalProvincialAccompaniment(q.id);
    assert.ok(guide, q.id);
    assert.equal(q.localHint, guide.hint);
    assert.notEqual(q.localHint, q.instruction);
    const def = createPedagogicalQuestionDefinition(q, notion, notion, session.documents);
    assert.ok(def.evaluationContext!.successCriteria.includes(guide.criteria[0]));
    assert.equal(def.evaluationContext!.evaluationGuide!.expectedAnswer, q.answerExplanation);
    assert.equal(def.writingMethod, undefined);
  }
  assert.equal(federalProvincialAccompaniment("question:affaires-indiennes:document-interpretation-001"), undefined);
  assert.equal(federalProvincialRequiredDocuments("question:affaires-indiennes:document-interpretation-001"), undefined);
});

test("le correcteur reçoit les indices visuels de la caricature sans modifier la légende affichée", () => {
  const image = session.documents.find(d => d.id === "RFP-I-004")!;
  assert.equal(image.content.kind, "historical_image");
  if (image.content.kind !== "historical_image") return;
  assert.equal(image.content.description, "John A. Macdonald porte Louis Riel sur ses épaules.");
  const content = definition(18).evaluationContext!.approvedDocuments.find(d => d.id === image.id)!.content;
  assert.match(content, /pied sur chacun de deux chevaux/);
  assert.match(content, /English Influence et French Influence/);
  assert.match(content, /directions différentes/);
  const tomb = definition(8).evaluationContext!.approvedDocuments.find(d => d.id === "RFP-I-002")!.content;
  assert.match(tomb, /fosse ouverte et vide/);
  assert.match(tomb, /Conciliation.*Compromis/);
});

test("les documents à discriminer demeurent associés mais ne sont pas tous exigés comme preuves", () => {
  for (const [n, required, total] of [[3, ["RFP-T-005"], 2], [9, ["RFP-T-010", "RFP-T-021"], 4], [12, ["RFP-T-005", "RFP-T-004"], 3]] as const) {
    const def = definition(n);
    assert.equal(def.documentIds.length, total);
    assert.deepEqual(def.requiredDocumentIds, [...required]);
    for (const id of def.requiredDocumentIds) assert.ok(def.documentIds.includes(id));
  }
  assert.match(criteria(9), /ne pas exiger d’expliquer le rejet/);
});

test("Mercier remplace l’ancienne attribution fautive du corrigé à La Presse", () => {
  const answer = definition(2).evaluationContext!.evaluationGuide!.expectedAnswer;
  assert.match(answer, /Honoré Mercier condamne/);
  assert.doesNotMatch(answer, /La Presse présente/);
  assert.match(criteria(2), /sans citation littérale/);
});

test("les deux comparaisons des issues métisses restent distinctes et ne demandent pas de faits absents", () => {
  assert.match(criteria(1), /Ne pas imposer le foncier comme seule cause/);
  assert.match(criteria(12), /mobilisation ou opposition politique/);
  assert.match(criteria(12), /ne pas exiger l’appel à briser une alliance/);
  assert.match(criteria(15), /poursuite judiciaire de Riel/);
  assert.match(criteria(15), /Ne pas exiger.*exécution ultérieure/);
});

test("l’aide sur les causes de 1885 préserve l’acquis et corrige explicitement la chronologie", () => {
  assert.match(criteria(9), /postérieure au soulèvement/);
  assert.match(criteria(9), /conserver toute cause juste/);
  assert.match(criteria(9), /Arpentage et arrivée des colons ne comptent pas.*deux causes séparées/);
});

test("une seule concession, une seule différence et des appuis paraphrasés peuvent suffire", () => {
  assert.match(criteria(5), /non confessionnel OU le retrait/);
  assert.match(criteria(6), /religieuse OU linguistique/);
  assert.match(criteria(8), /Ne pas exiger ces deux lectures ensemble/);
  assert.match(criteria(21), /sans montant exact/);
  assert.match(criteria(22), /différence correcte de dates, de territoire/);
  assert.match(definition(10).questionPrompt!, /une revendication politique et une revendication financière/);
});

test("le classement porte sur les hôpitaux et conserve un corrigé complet sans doublon", () => {
  const q = catalog.find(q => q.format === "interactive-association")!;
  const interaction = q.associationInteraction!;
  assert.equal(interaction.items.length, 7);
  assert.equal(interaction.items.find(i => i.id === "health")!.label, "Hôpitaux");
  const assigned = interaction.categories!.flatMap(c => c.correctItemIds);
  assert.deepEqual(new Set(assigned), new Set(interaction.items.map(i => i.id)));
  assert.equal(new Set(assigned).size, assigned.length);
  assert.ok(interaction.categories!.find(c => c.id === "provincial")!.correctItemIds.includes("health"));
  assert.ok(interaction.categories!.find(c => c.id === "shared")!.correctItemIds.includes("agriculture-immigration"));
});

test("les vingt et une questions conservent tous leurs documents et leurs identifiants", () => {
  for (const q of catalog) {
    const live = session.questions.find(item => item.id === q.id)!;
    assert.deepEqual(new Set(live.documentRelations.map(d => d.documentId)), new Set(q.historicalDocumentIds), q.id);
    for (const id of q.historicalDocumentIds) assert.ok(session.documents.some(d => d.id === id), id);
  }
});
