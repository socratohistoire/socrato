import test from "node:test";
import assert from "node:assert/strict";
import { PEDAGOGICAL_QUESTION_CATALOG } from "../lib/pedagogical-reference/question-catalog.ts";
import { womenRoleAccompaniment, womenRoleRequiredDocuments } from "../lib/pedagogical-reference/women-role-evaluation.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";

const notion = "role-des-femmes";
const catalog = PEDAGOGICAL_QUESTION_CATALOG.filter(q => q.knowledgeHeadingId === notion);
const session = createCatalogLearningSessionQuestions(catalog.map(q => q.id));
function definition(n: number) {
  const q = session.questions.find(q => q.id === `question:${notion}:short-answer-${String(n).padStart(3, "0")}`)!;
  return createPedagogicalQuestionDefinition(q, notion, "Rôle des femmes", session.documents);
}
function criteria(n: number) { return definition(n).evaluationContext!.successCriteria.join(" "); }

test("les cinq questions transmettent leur corrigé et leur indice spécifique à l’analyse sans ARP", () => {
  assert.equal(catalog.length, 5);
  for (const q of session.questions) {
    const guide = womenRoleAccompaniment(q.id);
    assert.ok(guide, q.id);
    assert.equal(q.localHint, guide.hint);
    assert.notEqual(q.localHint, q.instruction);
    const def = definition(Number(q.id.split("-").at(-1)));
    assert.ok(def.evaluationContext!.successCriteria.includes(guide.criteria[0]));
    assert.equal(def.evaluationContext!.evaluationGuide!.expectedAnswer, q.answerExplanation);
    assert.equal(def.writingMethod, undefined);
    assert.equal(def.evaluationContext!.referenceMonograph!.knowledgeHeadingId, notion);
  }
  assert.equal(womenRoleAccompaniment("question:migrations:short-answer-001"), undefined);
  assert.equal(womenRoleRequiredDocuments("question:migrations:short-answer-004"), undefined);
});

test("les choix de secteurs et d’objectifs gardent deux documents sans imposer un exemple de chacun", () => {
  for (const n of [4, 9]) {
    const q = definition(n);
    assert.equal(q.documentIds.length, 2);
    assert.equal(q.evaluationContext!.approvedDocuments.length, 2);
    assert.deepEqual(q.requiredDocumentIds, []);
  }
  for (const n of [1, 2, 7]) assert.equal(definition(n).requiredDocumentIds.length, 1);
  assert.match(criteria(4), /du même document/);
  assert.match(criteria(9), /seul YWCA/);
});

test("l’analyse reçoit les dispositions et les actions réellement présentes dans les documents", () => {
  const code = definition(1).evaluationContext!.approvedDocuments[0].content;
  assert.match(code, /autorisation ou l’assistance de son mari/);
  const law = definition(2).evaluationContext!.approvedDocuments[0].content;
  assert.match(law, /Aucune femme ne peut voter/);
  const ywca = definition(9).evaluationContext!.approvedDocuments.find(d => d.id === "RF-D-6")!.content;
  assert.match(ywca, /service de placement/);
  assert.match(ywca, /logement/);
});

test("le seuil juridique demande une seule restriction et distingue la situation avant et après 1849", () => {
  assert.match(criteria(1), /UNE limite/);
  assert.match(criteria(1), /Ne pas exiger les trois exemples/);
  assert.match(criteria(2), /certaines femmes propriétaires/);
  assert.match(criteria(2), /Le retrait seul sans situation antérieure est partiel/);
  assert.match(criteria(2), /pas d’une citation à inventer/);
});

test("les associations implicites sont recevables tout en exigeant deux domaines ou objectifs distincts", () => {
  assert.match(criteria(4), /école, magasin ou usine/);
  assert.match(criteria(7), /sans répéter les mots éducation et santé/);
  assert.match(criteria(7), /Deux services dans un seul domaine ne suffisent pas/);
  assert.match(criteria(9), /ne sont pas automatiquement deux objectifs/);
  assert.match(criteria(9), /Conserver les éléments justes des tours précédents/);
});

test("les documents restent associés et les quatre précisions de la monographie sont disponibles", () => {
  assert.equal(session.documents.length, 6);
  for (const q of catalog) {
    const live = session.questions.find(item => item.id === q.id)!;
    assert.deepEqual(new Set(live.documentRelations.map(d => d.documentId)), new Set(q.historicalDocumentIds));
    for (const id of q.historicalDocumentIds) assert.ok(session.documents.some(d => d.id === id), id);
  }
  const text = definition(1).evaluationContext!.referenceMonograph!.sections.map(s => s.title).join(" ");
  assert.match(text, /statuts juridiques et politiques/);
  assert.match(text, /secteurs d’activité/);
  assert.match(text, /communautés religieuses/);
  assert.match(text, /organisations féminines anglophones/);
});
