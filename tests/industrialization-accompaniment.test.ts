import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PEDAGOGICAL_QUESTION_CATALOG } from "../lib/pedagogical-reference/question-catalog.ts";
import { validateApprovedQuestion } from "../lib/pedagogical-reference/approved-question.ts";
import { industrializationAccompaniment } from "../lib/pedagogical-reference/industrialization-evaluation.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";

const notion = "premiere-phase-d-industrialisation";
const catalog = PEDAGOGICAL_QUESTION_CATALOG.filter(q => q.knowledgeHeadingId === notion);
const session = createCatalogLearningSessionQuestions(catalog.map(q => q.id));
function definition(id: string, context = notion) {
  const q = session.questions.find(q => q.id === `question:${notion}:${id}`)!;
  return createPedagogicalQuestionDefinition(q, context, "Première phase d’industrialisation", session.documents);
}
function criteria(id: string) { return definition(id).evaluationContext!.successCriteria.join(" "); }

test("les sept questions du catalogue se construisent avec la monographie et ses sections pertinentes", () => {
  assert.equal(catalog.length, 7);
  for (const q of catalog) {
    assert.deepEqual(validateApprovedQuestion(q), {});
    const id = q.id.split(":").at(-1)!;
    const def = definition(id);
    const mono = def.evaluationContext!.referenceMonograph!;
    assert.equal(mono.knowledgeHeadingId, notion);
    assert.equal(mono.sections.length, 7);
    assert.ok(mono.linkedSectionIds!.length, q.id);
    for (const linked of mono.linkedSectionIds!) assert.ok(mono.sections.some(s => s.id === linked), linked);
    assert.equal(def.writingMethod, q.format === "development-150" ? "ARP" : undefined);
  }
  assert.equal(definition("capitalisme-industriel", "migrations").evaluationContext!.referenceMonograph!.knowledgeHeadingId, notion);
  assert.match(readFileSync("app/teacher/api-test/actions.ts", "utf8"), /"premiere-phase-d-industrialisation": "Première phase d’industrialisation"/);
});

test("les six questions écrites transmettent leur indice et leur corrigé à l’API", () => {
  for (const q of session.questions.filter(q => q.format !== "interactive-association")) {
    const guide = industrializationAccompaniment(q.id)!;
    assert.ok(guide);
    assert.equal(q.localHint, guide.hint);
    assert.notEqual(q.localHint, q.instruction);
    const def = definition(q.id.split(":").at(-1)!);
    assert.ok(def.evaluationContext!.successCriteria.includes(guide.criteria[0]));
    assert.equal(def.evaluationContext!.evaluationGuide!.expectedAnswer, q.answerExplanation);
    assert.equal(def.evaluationContext!.approvedDocuments.length, q.documentRelations.length);
  }
  assert.equal(industrializationAccompaniment("question:migrations:short-answer-001"), undefined);
});

test("les appuis alternatifs ne rendent pas tous les documents obligatoires", () => {
  for (const id of ["capitalisme-industriel", "organisation-des-ouvriers", "urbanisation-logement-ouvrier", "developpement-economie"]) {
    assert.deepEqual(definition(id).requiredDocumentIds, [], id);
    assert.ok(definition(id).documentIds.length >= 2);
  }
  assert.equal(definition("conditions-de-logement").requiredDocumentIds.length, 2);
  assert.equal(definition("canal-lachine-manufactures").requiredDocumentIds.length, 2);
  assert.match(criteria("organisation-des-ouvriers"), /Deux revendications peuvent venir du seul texte/);
  assert.match(criteria("urbanisation-logement-ouvrier"), /le terme surpeuplement.*suffit/);
});

test("l’analyse reçoit les données du recensement et les détails visibles de la photographie", () => {
  const cap = definition("capitalisme-industriel").evaluationContext!.approvedDocuments;
  assert.match(cap.find(d => d.id === "IND-CAP-CENSUS")!.content, /117 millions.*117 000.*31 millions.*153 millions/);
  const production = definition("developpement-economie").evaluationContext!.approvedDocuments;
  const table = production.find(d => d.id === "IND-ECO-CENSUS")!.content;
  assert.match(table, /Indicateur — Valeur recensée/);
  assert.match(table, /Personnes employées: 5 439/);
  assert.match(table, /Salaires versés dans l’année: 1 428 225/);
  const photo = definition("conditions-de-logement").evaluationContext!.approvedDocuments.find(d => d.id === "IND-HOUSING-MCDOUGALL")!;
  assert.match(photo.content, /Salon de la résidence de Mme Alex McDougall/);
  assert.match(photo.content, /fauteuils, un lustre et un foyer/);
  assert.match(criteria("conditions-de-logement"), /La photo ne montre ni toutes les pièces ni les toilettes/);
});

test("le développement distingue les deux volets ARP sans imposer les quatre documents", () => {
  const c = criteria("developpement-economie");
  assert.match(c, /DEUX ensembles ARP/);
  assert.match(c, /transformation de la production/);
  assert.match(c, /transformation de l’emploi/);
  assert.match(c, /les quatre documents et tous les chiffres ne sont pas obligatoires/);
  assert.match(c, /ne pas réévaluer comme absents les autres acquis/);
  assert.match(c, /quote.*exactement/);
  const def = definition("developpement-economie");
  assert.equal(def.writingMethod, "ARP");
  assert.equal(def.evaluationContext!.approvedDocuments.length, 4);
});

test("l’association ferroviaire conserve les trois réponses et les couleurs de la carte", () => {
  const q = catalog.find(q => q.format === "interactive-association")!;
  const interaction = q.associationInteraction!;
  assert.deepEqual(interaction.targets.map(t => [t.id, t.correctItemId]), [
    ["trace-rouge", "canadien-pacifique"], ["trace-bleu", "grand-tronc"], ["trace-vert", "intercolonial"],
  ]);
  assert.equal(interaction.items.length, 3);
  assert.ok(interaction.items.every(i => interaction.targets.some(t => t.correctItemId === i.id)));
  assert.match(interaction.map!.imageAlt, /Portland/);
});

test("la photo conserve le même sujet et utilise la provenance du domaine public du musée", () => {
  const d = session.documents.find(d => d.id === "IND-HOUSING-MCDOUGALL")!;
  assert.match(d.sourceUrls![0], /musee-mccord-stewart.ca\/fr\/objects\/105090/);
  assert.match(d.sourceLabel!, /II-112762/);
  assert.match(d.rightsLabel!, /Domaine public.*y compris à des fins commerciales/);
  assert.doesNotMatch(d.rightsLabel! + d.sourceUrls!.join(" "), /RÉCIT|recitus|BY-NC-ND/);
  assert.equal(d.content.kind, "historical_image");
});
