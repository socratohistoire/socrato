import test from "node:test";
import assert from "node:assert/strict";
import { PEDAGOGICAL_QUESTION_CATALOG } from "../lib/pedagogical-reference/question-catalog.ts";
import { socioculturalAccompaniment } from "../lib/pedagogical-reference/sociocultural-evaluation.ts";
import { MANIFESTATIONS_LAURE_CONAN_LITERARY_ENTRY_DOCUMENT } from "../lib/pedagogical-reference/manifestations-socioculturelles-femmes-vie-litteraire.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";

const notion = "manifestations-socioculturelles";
const catalog = PEDAGOGICAL_QUESTION_CATALOG.filter(q => q.knowledgeHeadingId === notion);
const session = createCatalogLearningSessionQuestions(catalog.map(q => q.id));
function definition(n: number) {
  const q = session.questions.find(q => q.id === `question:${notion}:short-answer-${String(n).padStart(3, "0")}`)!;
  return createPedagogicalQuestionDefinition(q, notion, "Manifestations socioculturelles", session.documents);
}
function criteria(n: number) { return definition(n).evaluationContext!.successCriteria.join(" "); }

test("les trois questions transmettent leur corrigé, leur indice et leurs critères spécifiques sans ARP", () => {
  assert.equal(catalog.length, 3);
  for (const n of [1, 2, 3]) {
    const def = definition(n);
    const q = session.questions.find(q => q.id === def.id)!;
    const guide = socioculturalAccompaniment(q.id)!;
    assert.ok(guide);
    assert.equal(q.localHint, guide.hint);
    assert.notEqual(q.localHint, q.instruction);
    assert.ok(def.evaluationContext!.successCriteria.includes(guide.criteria[0]));
    assert.equal(def.evaluationContext!.evaluationGuide!.expectedAnswer, q.answerExplanation);
    assert.equal(def.writingMethod, undefined);
    assert.equal(def.evaluationContext!.referenceMonograph!.knowledgeHeadingId, notion);
    assert.equal(def.requiredDocumentIds.length, 2);
  }
  assert.equal(socioculturalAccompaniment("question:migrations:short-answer-001"), undefined);
});

test("le patriotisme demande un lien expliqué avec les deux sources sans imposer deux causes", () => {
  assert.doesNotMatch(session.questions[0].prompt, /Indiquez deux éléments/);
  assert.match(criteria(1), /UN lien/);
  assert.match(criteria(1), /ne pas exiger deux causes distinctes/);
  assert.match(criteria(1), /demander seulement l’autre fait documentaire manquant/);
  const docs = definition(1).evaluationContext!.approvedDocuments;
  assert.match(docs[0].content, /banni de ses foyers/);
  assert.match(docs[1].content, /Union des Canadas/);
});

test("une similitude et une différence suffisent et les étapes institutionnelles sont admises par la consigne", () => {
  assert.match(criteria(2), /Un seul domaine commun/);
  assert.match(criteria(2), /création de Laval contre réorganisation de McGill/);
  assert.match(session.questions[1].instruction, /étapes du développement/);
  assert.match(criteria(2), /Français\/anglais seul n’est pas la différence demandée/);
  assert.match(criteria(2), /ne prouve pas.*absolument interdit/);
  const docs = definition(2).evaluationContext!.approvedDocuments;
  assert.match(docs[0].content, /Repère — Renseignement tiré des sources/);
  assert.match(docs[0].content, /Facultés: Théologie · Droit · Médecine · Arts/);
  assert.match(docs[1].content, /réorganisée par une charte amendée/);
  assert.match(docs[1].content, /cours Donalda pour les femmes/);
});

test("le changement littéraire n’exige ni tous les rôles ni le nom véritable de l’autrice", () => {
  assert.match(criteria(3), /Un changement|UN élargissement/);
  assert.match(criteria(3), /Ne pas exiger tous les rôles/);
  assert.match(criteria(3), /Félicité Angers/);
  assert.match(criteria(3), /l’utiliser pour désigner l’autrice est correct/);
  for (const n of [1, 2, 3]) assert.match(criteria(n), /Conserver les éléments justes d’un tour précédent/);
});

test("les six documents sont associés et la monographie couvre les trois précisions du programme", () => {
  assert.equal(session.documents.length, 6);
  for (const q of catalog) {
    const live = session.questions.find(item => item.id === q.id)!;
    assert.deepEqual(new Set(live.documentRelations.map(d => d.documentId)), new Set(q.historicalDocumentIds));
    for (const id of q.historicalDocumentIds) assert.ok(session.documents.some(d => d.id === id), id);
  }
  const text = definition(1).evaluationContext!.referenceMonograph!.sections.map(s => s.title).join(" ");
  assert.match(text, /[Œœ]uvres patriotiques/);
  assert.match(text, /littérature féminine/);
  assert.match(text, /[Ee]nseignement supérieur/);
  for (const doc of session.documents) assert.match(doc.rightsLabel, /domaine public/);
});

test("Casgrain renvoie au fac-similé de 1884 et non à l’édition critique moderne ou à celle de 1905", () => {
  const doc = MANIFESTATIONS_LAURE_CONAN_LITERARY_ENTRY_DOCUMENT;
  assert.match(doc.sourceUrl, /archive.org\/details\/anglinedemontbru00cona\/page\/5/);
  assert.match(doc.sourceLocator, /1884, p. 5-6/);
  assert.match(doc.assetUrl, /anglinedemontbru00cona.pdf$/);
  assert.match(doc.rightsStatement, /1831-1904.*domaine public/);
  assert.match(doc.holdingInstitution, /Thomas Fisher/);
  assert.doesNotMatch(doc.sourceUrl + doc.assetUrl, /75952|bibliotheque-mobile/);
  assert.match(doc.transcription, /pseudonyme de Laure Conan.*droit de cité.*réclamer sa place/);
});
