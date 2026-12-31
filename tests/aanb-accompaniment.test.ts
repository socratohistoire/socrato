import test from "node:test";
import assert from "node:assert/strict";
import { PEDAGOGICAL_QUESTION_CATALOG } from "../lib/pedagogical-reference/question-catalog.ts";
import { aanbAccompaniment } from "../lib/pedagogical-reference/aanb-evaluation.ts";
import { BRITISH_NORTH_AMERICA_INTERCOLONIAL_CONSTITUTION_DOCUMENT } from "../lib/pedagogical-reference/british-north-america-confederation-documents.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
const notion = "acte-de-l-amerique-du-nord-britannique";
const catalog = PEDAGOGICAL_QUESTION_CATALOG.filter(q => q.knowledgeHeadingId === notion);
const session = createCatalogLearningSessionQuestions(catalog.map(q => q.id));
function definition(suffix: string) {
  const q = session.questions.find(q => q.id === `question:${notion}:${suffix}`)!;
  return createPedagogicalQuestionDefinition(q, notion, "Acte de l’Amérique du Nord britannique", session.documents);
}
function criteria(suffix: string) { return definition(suffix).evaluationContext!.successCriteria.join(" "); }

test("les douze questions ouvertes transmettent un seuil et un indice propres à la consigne", () => {
  assert.equal(catalog.length, 20);
  const open = session.questions.filter(q => ["document-interpretation", "short-answer", "development-150"].includes(q.format!));
  assert.equal(open.length, 12);
  for (const q of open) {
    const guide = aanbAccompaniment(q.id);
    assert.ok(guide, q.id);
    assert.equal(q.localHint, guide.hint);
    assert.notEqual(q.localHint, q.instruction);
    const def = createPedagogicalQuestionDefinition(q, notion, "Acte de l’Amérique du Nord britannique", session.documents);
    assert.ok(def.evaluationContext!.successCriteria.includes(guide.criteria[0]));
    assert.equal(def.evaluationContext!.evaluationGuide!.expectedAnswer, q.answerExplanation);
    assert.equal(def.writingMethod, q.format === "development-150" ? "ARP" : undefined);
  }
  assert.equal(aanbAccompaniment("question:affaires-indiennes:document-interpretation-001"), undefined);
});

test("le discours de Brown utilise la monographie de l’AANB même dans une ancienne activité", () => {
  const q = session.questions.find(item => item.id === "question:gouvernement-responsable:document-interpretation-005")!;
  const def = createPedagogicalQuestionDefinition(q, "gouvernement-responsable", "Gouvernement responsable", session.documents);
  assert.equal(def.evaluationContext?.referenceMonograph.id, "historical-record:acte-de-l-amerique-du-nord-britannique");
  assert.deepEqual(def.documentIds, ["GR-T-007"]);
  assert.match(def.evaluationContext!.successCriteria.join(" "), /discours de Brown/);
});

test("l’article historique s’ajoute à la carte et au tableau sans les remplacer", () => {
  const def = definition("document-interpretation-005");
  assert.deepEqual(new Set(def.documentIds), new Set(["AANB-M-005", "AANB-S-001", "AANB-T-017"]));
  const statute = BRITISH_NORTH_AMERICA_INTERCOLONIAL_CONSTITUTION_DOCUMENT;
  assert.equal(statute.creator, "Parlement du Royaume-Uni");
  assert.match(statute.sourceLocator, /article 145.*1867/);
  assert.match(statute.transcription, /faire commencer, dans les six mois/);
  assert.match(statute.rightsStatement, /Traduction-adaptation/);
  assert.equal(def.evaluationContext!.approvedDocuments.find(d => d.id === statute.id)!.content, statute.transcription);
  const q = catalog.find(q => q.id === def.id)!;
  assert.ok(q.sourceCatalog.some(source => source.url === statute.sourceUrl));
  assert.match(criteria("document-interpretation-005"), /carte OU sur l’article/);
});

test("les données visibles et les institutions du schéma sont réellement transmises à l’API", () => {
  const table = definition("document-interpretation-005").evaluationContext!.approvedDocuments.find(d => d.id === "AANB-S-001")!.content;
  for (const value of ["342 196", "421 327", "522 710"]) assert.ok(table.includes(value));
  const diagram = definition("union-federation-change").evaluationContext!.approvedDocuments.find(d => d.id === "AANB-D-002")!.content;
  assert.match(diagram, /Chambre des communes élue/);
  assert.match(diagram, /Conseil exécutif.*Assemblée législative/);
  assert.match(diagram, /divisée en Ontario et Québec/);
  assert.match(criteria("union-federation-change"), /suffit pour réussir/);
});

test("les consignes rendent explicites les appuis requis sans ajouter tous les exemples du corrigé", () => {
  assert.match(definition("document-interpretation-002").questionPrompt!, /chacun, appuyée sur son texte/);
  assert.match(definition("document-interpretation-004").instruction!, /Grande Coalition[\s\S]*projet de fédération/);
  assert.match(definition("document-interpretation-005").questionPrompt!, /deux données du tableau/);
  assert.match(definition("document-interpretation-006").questionPrompt!, /deux documents de ton choix/);
  assert.match(criteria("document-interpretation-006"), /Ne pas imposer les trois sources/);
  assert.match(criteria("document-interpretation-001"), /Deux ajouts distincts suffisent/);
});

test("la question sur Annand et Fisher n’assimile pas une opinion à celle de toute une province", () => {
  const q = definition("document-interpretation-003");
  assert.match(q.questionPrompt!, /Annand et Fisher/);
  assert.match(criteria("document-interpretation-003"), /opposant.*pas une position unanime/);
  assert.match(criteria("document-interpretation-003"), /Ne pas exiger le calendrier/);
});

test("la section C garde ses six documents et accepte des causes alternatives avec de vraies preuves", () => {
  const q = definition("causes-politiques-economiques-development");
  assert.equal(q.documentIds.length, 6);
  assert.equal(q.writingMethod, "ARP");
  assert.match(criteria("causes-politiques-economiques-development"), /Un seul choix par catégorie suffit/);
  assert.match(criteria("causes-politiques-economiques-development"), /extrait exact et continu/);
  assert.match(criteria("causes-politiques-economiques-development"), /Ne pas imposer de réécrire le texte complet/);
  assert.match(q.evaluationContext!.evaluationGuide!.expectedAnswer, /2 août 1858.*6 août/);
  assert.match(q.evaluationContext!.evaluationGuide!.expectedAnswer, /avec ou sans le montant/);
});

test("toutes les questions gardent leurs documents, et les corrigés objectifs sont complets et cohérents", () => {
  for (const q of catalog) {
    const live = session.questions.find(item => item.id === q.id)!;
    assert.deepEqual(new Set(live.documentRelations.map(d => d.documentId)), new Set(q.historicalDocumentIds), q.id);
    for (const id of q.historicalDocumentIds) assert.ok(session.documents.some(d => d.id === id), id);
    const interaction = q.associationInteraction;
    if (interaction) {
      const assigned = [...interaction.targets.map(t => t.correctItemId), ...(interaction.categories ?? []).flatMap(c => c.correctItemIds)];
      assert.deepEqual(new Set(assigned), new Set(interaction.items.map(i => i.id)), q.id);
      assert.equal(assigned.length, new Set(assigned).size, q.id);
    }
    if (q.format === "multiple-choice") assert.equal(q.answerOptions!.filter(o => o.correct).length, 1);
    if (q.timelineInteraction) {
      assert.equal(new Set(q.timelineInteraction.entries.map(e => e.id)).size, q.timelineInteraction.entries.length);
    }
  }
});
