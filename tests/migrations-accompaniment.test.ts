import test from "node:test";
import assert from "node:assert/strict";
import { PEDAGOGICAL_QUESTION_CATALOG } from "../lib/pedagogical-reference/question-catalog.ts";
import { migrationsAccompaniment, migrationsRequiredDocuments } from "../lib/pedagogical-reference/migrations-evaluation.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";

const notion = "migrations";
const catalog = PEDAGOGICAL_QUESTION_CATALOG.filter(q => q.knowledgeHeadingId === notion);
const session = createCatalogLearningSessionQuestions(catalog.map(q => q.id));
function definition(suffix: string) {
  const q = session.questions.find(q => q.id === `question:${notion}:${suffix}`)!;
  return createPedagogicalQuestionDefinition(q, notion, "Migrations", session.documents);
}
function criteria(suffix: string) { return definition(suffix).evaluationContext!.successCriteria.join(" "); }

test("les neuf questions ouvertes transmettent leurs critères et indices au correcteur sans ARP pour les réponses courtes", () => {
  assert.equal(catalog.length, 11);
  const open = session.questions.filter(q => q.format !== "interactive-association");
  assert.equal(open.length, 9);
  for (const q of open) {
    const guide = migrationsAccompaniment(q.id);
    assert.ok(guide, q.id);
    assert.equal(q.localHint, guide.hint);
    const def = definition(q.id.split(":").at(-1)!);
    assert.ok(def.evaluationContext!.successCriteria.includes(guide.criteria[0]));
    assert.equal(def.evaluationContext!.evaluationGuide!.expectedAnswer, q.answerExplanation);
    assert.equal(def.writingMethod, q.format === "development-150" ? "ARP" : undefined);
  }
  assert.equal(migrationsAccompaniment("question:politique-nationale:document-interpretation-001"), undefined);
  assert.equal(migrationsRequiredDocuments("question:politique-nationale:document-interpretation-001"), undefined);
});

test("les documents de contexte et distracteurs restent visibles sans devenir tous des preuves obligatoires", () => {
  const q = definition("short-answer-002");
  assert.equal(q.documentIds.length, 2);
  assert.ok(q.documentIds.includes("MIG-T-005"));
  assert.deepEqual(q.requiredDocumentIds, ["MIG-T-003"]);
  assert.deepEqual(definition("short-answer-006").requiredDocumentIds, []);
  assert.equal(definition("short-answer-006").documentIds.length, 2);
  assert.match(criteria("short-answer-002"), /Deux liens au départ suffisent/);
  assert.match(criteria("short-answer-002"), /peuvent exprimer le même problème/);
});

test("l’évolution démographique et les observations visuelles réellement affichées parviennent à l’analyse", () => {
  const table = definition("short-answer-001").evaluationContext!.approvedDocuments.find(d => d.id === "MIG-S-001")!.content;
  for (const value of ["19,5", "22,8", "29,2"]) assert.ok(table.includes(value), value);
  const image = definition("developpement-causes-migrations").evaluationContext!.approvedDocuments.find(d => d.id === "MIG-I-001")!.content;
  assert.match(image, /corps.*charrette/);
  assert.match(criteria("short-answer-001"), /même sans l’étiquette exode rural/);
  assert.match(criteria("short-answer-001"), /ne prouvent pas une baisse absolue/);
});

test("Grosse-Île demande une fonction sanitaire et respecte l’ordre des causes et de l’arrivée", () => {
  const c = criteria("short-answer-004");
  assert.match(c, /UNE fonction sanitaire/);
  assert.match(c, /Une seule fonction précise suffit/);
  assert.match(c, /ne prouvent pas que tous les soins sont immédiatement fournis/);
  assert.match(c, /Ne pas réclamer.*chiffres/);
});

test("une conséquence innue suffit et les deux mécanismes de transport ne réclament pas tous les horaires", () => {
  assert.match(definition("short-answer-006").questionPrompt!, /pour les Innus/);
  assert.match(criteria("short-answer-006"), /UNE conséquence/);
  assert.match(criteria("short-answer-006"), /l’un des textes/);
  assert.match(criteria("short-answer-007"), /deux mécanismes distincts/);
  assert.match(criteria("short-answer-007"), /Ne pas exiger.*deux horaires/);
});

test("le développement garde quatre documents et deux ensembles ARP avec correction locale", () => {
  const q = definition("developpement-causes-migrations");
  assert.equal(q.documentIds.length, 4);
  assert.equal(q.writingMethod, "ARP");
  const c = q.evaluationContext!.successCriteria.join(" ");
  assert.match(c, /deux ensembles ARP/);
  assert.match(c, /ne pas demander d’utiliser les quatre documents/);
  assert.match(c, /exact et continu/);
  assert.match(c, /Conserver les composantes justes/);
  assert.match(c, /maladie.*après le départ ne prouve pas/);
});

test("les cinq mouvements cartographiés ont chacun une cible et un document-cause distinct", () => {
  const a = catalog.find(q => q.id.endsWith("interactive-association-001"))!.associationInteraction!;
  assert.equal(a.items.length, 5);
  assert.deepEqual(new Set(a.targets.map(t => t.correctItemId)), new Set(a.items.map(i => i.id)));
  assert.equal(a.causeTargets!.length, 5);
  assert.deepEqual(new Set(a.causeTargets!.map(t => t.correctDocumentId)), new Set(a.causeDocuments!.map(d => d.documentId)));
  assert.equal(new Set(a.causeTargets!.map(t => t.correctDocumentId)).size, 5);
  const chronology = catalog.find(q => q.id.endsWith("interactive-association-002"))!;
  assert.deepEqual(new Set(chronology.associationInteraction!.targets.map(t => t.correctItemId)), new Set(chronology.associationInteraction!.items.map(i => i.id)));
  assert.match(chronology.instruction, /non ses dates exactes de début et de fin/);
});

test("chaque document reste associé à sa question et disponible dans le dossier", () => {
  for (const q of catalog) {
    const live = session.questions.find(item => item.id === q.id)!;
    assert.deepEqual(new Set(live.documentRelations.map(d => d.documentId)), new Set(q.historicalDocumentIds), q.id);
    for (const id of q.historicalDocumentIds) assert.ok(session.documents.some(d => d.id === id), id);
  }
});
