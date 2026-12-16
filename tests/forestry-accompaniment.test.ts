import test from "node:test";
import assert from "node:assert/strict";
import { PEDAGOGICAL_QUESTION_CATALOG } from "../lib/pedagogical-reference/question-catalog.ts";
import { validateApprovedQuestion } from "../lib/pedagogical-reference/approved-question.ts";
import { forestryAccompaniment } from "../lib/pedagogical-reference/forestry-evaluation.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";

const notion = "industrie-forestiere";
const catalog = PEDAGOGICAL_QUESTION_CATALOG.filter(q => q.knowledgeHeadingId === notion);
const session = createCatalogLearningSessionQuestions(catalog.map(q => q.id));
function definition(id: string, context = notion) {
  const q = session.questions.find(q => q.id === `question:${notion}:${id}`)!;
  return createPedagogicalQuestionDefinition(q, context, "Industrie forestière", session.documents);
}
function criteria(id: string) { return definition(id).evaluationContext!.successCriteria.join(" "); }

test("les six questions restent liées aux deux précisions et les cinq questions écrites reçoivent leur guide sans ARP", () => {
  assert.equal(catalog.length, 6);
  for (const q of catalog) {
    assert.deepEqual(validateApprovedQuestion(q), {});
    const id = q.id.split(":").at(-1)!;
    const def = definition(id);
    assert.equal(def.writingMethod, undefined);
    const mono = def.evaluationContext!.referenceMonograph!;
    assert.equal(mono.knowledgeHeadingId, notion);
    assert.deepEqual(mono.sections.map(s => s.title), ["Régions d’exploitation", "Industrie du bois de sciage"]);
    for (const linked of mono.linkedSectionIds!) assert.ok(mono.sections.some(s => s.id === linked));
    if (q.format !== "interactive-association") {
      const guide = forestryAccompaniment(q.id)!;
      assert.ok(guide);
      const live = session.questions.find(item => item.id === q.id)!;
      assert.equal(live.localHint, guide.hint);
      assert.notEqual(live.localHint, live.instruction);
      assert.ok(def.evaluationContext!.successCriteria.includes(guide.criteria[0]));
      assert.equal(def.evaluationContext!.evaluationGuide!.expectedAnswer, live.answerExplanation);
    }
  }
  assert.equal(definition("scieries-cours-eau", "migrations").evaluationContext!.referenceMonograph!.knowledgeHeadingId, notion);
  assert.equal(forestryAccompaniment("question:migrations:short-answer-001"), undefined);
});

test("les documents alternatifs ne deviennent pas tous obligatoires et les deux rôles de l’eau restent distincts", () => {
  assert.deepEqual(definition("scieries-villages-saguenay").requiredDocumentIds, []);
  assert.deepEqual(definition("villes-americaines-bois-sciage").requiredDocumentIds, []);
  for (const id of ["scieries-cours-eau", "bois-equarri-bois-de-sciage", "facteurs-regions-exploitation"]) assert.equal(definition(id).requiredDocumentIds.length, 2);
  assert.match(criteria("scieries-cours-eau"), /DEUX rôles distincts/);
  assert.match(criteria("scieries-cours-eau"), /pas la production d’électricité/);
  assert.match(criteria("facteurs-regions-exploitation"), /pas de deux facteurs indépendants/);
  assert.match(criteria("scieries-villages-saguenay"), /UN appui documentaire précis suffit/);
});

test("une transformation étayée suffit sans faire disparaître le bois équarri ni imposer les marchés", () => {
  const c = criteria("bois-equarri-bois-de-sciage");
  assert.match(c, /UNE transformation/);
  assert.match(c, /ne pas exiger à la fois changement de produit et changement de marché/i);
  assert.match(c, /sans disparition totale du premier/);
  assert.match(c, /total des cinq provinces n’est pas le total du Québec/);
  assert.match(criteria("villes-americaines-bois-sciage"), /Ne pas inverser le sens de l’échange/);
});

test("les détails effectivement lisibles des trois visuels sont transmis à l’analyse", () => {
  const plan = definition("facteurs-regions-exploitation").evaluationContext!.approvedDocuments.find(d => d.id === "FOR-I-003")!;
  assert.match(plan.content, /glissoire à bois/);
  const carte = definition("scieries-villages-saguenay").evaluationContext!.approvedDocuments.find(d => d.id === "FOR-VILLAGES-MAP")!;
  assert.match(carte.content, /McLeod et Price.*1842/);
  assert.match(carte.content, /ne prouvent pas leur activité en 1880/);
  const photo = definition("bois-equarri-bois-de-sciage").evaluationContext!.approvedDocuments.find(d => d.id === "FOR-I-001")!;
  assert.match(photo.content, /quatre faces/);
  assert.match(photo.content, /1872/);
});

test("les onze documents et l’association conservent leur place dans la notion", () => {
  assert.equal(session.documents.length, 11);
  for (const q of catalog) {
    const live = session.questions.find(item => item.id === q.id)!;
    assert.deepEqual(live.documentRelations.map(d => d.documentId), q.historicalDocumentIds);
  }
  const interaction = catalog.find(q => q.format === "interactive-association")!.associationInteraction!;
  assert.deepEqual(interaction.targets.map(t => [t.id, t.correctItemId]), [["marche-britannique", "bois-equarri"], ["marche-americain", "bois-sciage"]]);
  assert.equal(interaction.items.length, 2);
});

test("la photo conserve sa cote avec une reproduction libre et la carte n’est pas déclarée vérifiée sans preuve", () => {
  const photo = session.documents.find(d => d.id === "FOR-I-001")!;
  assert.match(photo.sourceUrls![0], /commons.wikimedia.org/);
  assert.match(photo.sourceLabel!, /I-76312/);
  assert.match(photo.rightsLabel!, /domaine public/);
  assert.doesNotMatch(photo.sourceUrls!.join(" ") + photo.rightsLabel, /RÉCIT|recitus/);
  assert.equal(photo.content.kind === "historical_image" && photo.content.localSrc, "/historical-documents/bois-equarri-notman-1872.jpg");
  const carte = catalog.find(q => q.id.endsWith("scieries-villages-saguenay"))!.sourceCatalog.find(s => s.id === "document-source:FOR-VILLAGES-MAP")!;
  assert.equal(carte.verificationStatus, "to-verify");
  assert.match(carte.rightsNote!, /non indiqués/);
});
