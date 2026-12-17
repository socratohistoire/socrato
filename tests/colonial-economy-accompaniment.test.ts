import { sectionAGuide, partHint } from "../lib/pedagogical-reference/section-a/index.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { PEDAGOGICAL_QUESTION_CATALOG } from "../lib/pedagogical-reference/question-catalog.ts";
import { colonialEconomyAccompaniment } from "../lib/pedagogical-reference/colonial-economy-evaluation.ts";
import { COLONIAL_ECONOMY_RECIPROCITY_TRADE_MAP_DOCUMENT } from "../lib/pedagogical-reference/colonial-economy-primary-documents.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
const catalog = PEDAGOGICAL_QUESTION_CATALOG.filter(q => q.knowledgeHeadingId === "economie-coloniale");
const session = createCatalogLearningSessionQuestions(catalog.map(q => q.id));
function definition(suffix: string) {
  const q = session.questions.find(q => q.id === `question:economie-coloniale:${suffix}`)!;
  return createPedagogicalQuestionDefinition(q, "economie-coloniale", "Économie coloniale", session.documents);
}

test("les six questions ouvertes transmettent un seuil propre à leur consigne et un indice distinct", () => {
  assert.equal(catalog.length, 9);
  const open = session.questions.filter(q => q.format === "document-interpretation");
  assert.equal(open.length, 6);
  for (const q of open) {
    const guide = colonialEconomyAccompaniment(q.id);
    assert.ok(guide, q.id);
    assert.equal(q.localHint, guide.hint);
    assert.notEqual(q.localHint, q.instruction);
    const def = definition(q.id.split(":").at(-1)!);
    assert.ok(def.evaluationContext!.successCriteria.includes(guide.criteria[0]));
    assert.equal(def.evaluationContext!.evaluationGuide!.expectedAnswer, q.answerExplanation);
    assert.equal(def.writingMethod, undefined);
  }
  assert.equal(colonialEconomyAccompaniment("question:acte-union:document-interpretation-001"), undefined);
});

test("un changement suffit et la protection du blé est présentée sans modifier le QCM", () => {
  const question = catalog.find(q => q.id.endsWith("document-interpretation-001"))!;
  assert.match(question.prompt, /Quel changement.*Royaume-Uni.*politique commerciale.*blé canadien.*1843 et 1849/);
  assert.doesNotMatch([question.prompt, question.instruction, question.expectedAnswer, ...question.commonErrors].join(" "), /continuité/i);
  const context = definition("document-interpretation-001").evaluationContext!;
  assert.match(context.successCriteria.join(" "), /Une seule différence suffit/);
  assert.match(context.approvedDocuments[0].content, /blé canadien.*faibles droits.*colonies.*plus élevés.*pays étrangers/);
  assert.equal(context.approvedDocuments[1].id, "EC-T-009");
  assert.match(context.approvedDocuments[1].content, /1er février 1849.*même droit.*un shilling/);
  assert.match(context.evaluationGuide!.expectedAnswer, /protectionnisme au libre-échange.*cesse de favoriser le blé canadien/);
  assert.doesNotMatch(context.successCriteria.join(" "), /marché américain|réciprocité/i);
  assert.ok(catalog.find(q => q.id.endsWith("multiple-choice-002"))!.historicalDocumentIds.includes("EC-T-002"));
  assert.ok(catalog.find(q => q.id.endsWith("multiple-choice-001"))!.historicalDocumentIds.includes("EC-T-001"));
});

test("le graphique transmet à l’API chacune des valeurs visibles et son unité", () => {
  const content = definition("document-interpretation-004").evaluationContext!.approvedDocuments.find(d => d.id === "EC-G-001")!.content;
  for (const value of ["2 189 731 £", "2 082 936 £", "4 167 977 £", "4 418 885 £"]) assert.ok(content.includes(value), value);
  assert.match(content, /livres en monnaie courante/);
  assert.doesNotMatch(content, /Schéma de la structure politique/);
});

test("l’analyse de la carte dispose de son contenu même sans description visible", () => {
  const content = definition("document-interpretation-006").evaluationContext!.approvedDocuments.find(d => d.id === "EC-M-001")!.content;
  assert.match(content, /sans tarifs douaniers/);
  assert.match(content, /blé, le bois et le charbon/);
  assert.match(content, /Province du Canada.*États-Unis/);
});

test("signature et entrée en vigueur ne sont plus confondues dans la question ou la notice", () => {
  const def = definition("document-interpretation-006");
  assert.match(def.questionPrompt!, /signé en 1854/);
  assert.doesNotMatch(def.questionPrompt!, /entrée en vigueur.*1854/);
  assert.match(COLONIAL_ECONOMY_RECIPROCITY_TRADE_MAP_DOCUMENT.historicalContext, /signé en 1854.*application en 1855/);
  assert.match(def.evaluationContext!.successCriteria.join(" "), /ne pas exiger 1855/);
});

test("les corrigés distinguent seuil de réussite, exemples et enrichissements", () => {
  assert.match(definition("document-interpretation-004").questionPrompt!, /deux valeurs du graphique/);
  assert.match(definition("document-interpretation-005").questionPrompt!, /un élément de chaque texte/);
  assert.match(definition("document-interpretation-001").evaluationContext!.successCriteria.join(" "), /fin de la protection du blé canadien/);
  assert.match(definition("document-interpretation-004").evaluationContext!.successCriteria.join(" "), /deux valeurs/);
  assert.match(definition("document-interpretation-004").evaluationContext!.successCriteria.join(" "), /Toute paire.*recevable/);
  assert.match(definition("document-interpretation-004").evaluationContext!.evaluationGuide!.expectedAnswer, /Ne pas exiger les quatre valeurs/);
  assert.match(definition("document-interpretation-005").evaluationContext!.successCriteria.join(" "), /Un détail par auteur suffit/);
  assert.match(definition("document-interpretation-006").evaluationContext!.successCriteria.join(" "), /un exemple est facultatif/);
});

test("Corn Laws — distinguer les réactions des éléments qui les appuient", () => {
  const q = definition("document-interpretation-005");
  assert.match(q.questionPrompt!, /ce que souhaite Cobden et une conséquence/);
  const criteria = q.evaluationContext!.successCriteria.join(" ");
  assert.match(criteria, /inquiétude est partiel/);
  assert.match(criteria, /opinion publique britannique seule/);
  assert.match(criteria, /concurrence accrue/);
  const guide = sectionAGuide(q.id)!;
  assert.match(guide[0][0], /conséquence concrète/);
  assert.match(partHint(q.id, q.documentIds, 0, 2)!.text, /^Document 2 .*produits canadiens/);
  assert.match(partHint(q.id, q.documentIds, 1, 2)!.text, /^Document 1 .*Cobden/);
});

test("les documents restent présents et les trois questions objectives ont un corrigé cohérent", () => {
  for (const q of catalog) {
    const live = session.questions.find(item => item.id === q.id)!;
    assert.deepEqual(live.documentRelations.map(d => d.documentId), q.historicalDocumentIds);
    for (const id of q.historicalDocumentIds) assert.ok(session.documents.some(d => d.id === id), id);
  }
  const choices = catalog.filter(q => q.format === "multiple-choice");
  assert.equal(choices.length, 2);
  for (const q of choices) assert.equal(q.answerOptions!.filter(o => o.correct).length, 1);
  const association = catalog.find(q => q.format === "interactive-association")!.associationInteraction!;
  assert.deepEqual(new Set(association.targets.map(t => t.correctItemId)), new Set(association.items.map(i => i.id)));
});
