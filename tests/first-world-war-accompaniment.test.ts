import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PEDAGOGICAL_QUESTION_CATALOG } from "../lib/pedagogical-reference/question-catalog.ts";
import { validateApprovedQuestion } from "../lib/pedagogical-reference/approved-question.ts";
import { firstWorldWarAccompaniment } from "../lib/pedagogical-reference/first-world-war-evaluation.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
import { createHintSequence } from "../lib/pedagogical-session-engine/demo-definition.ts";
import { createPedagogicalSession, requestNextHint } from "../lib/pedagogical-session-engine/engine.ts";
const notion = "premiere-guerre-mondiale";
const catalog = PEDAGOGICAL_QUESTION_CATALOG.filter(q => q.knowledgeHeadingId === notion);
const session = createCatalogLearningSessionQuestions(catalog.map(q => q.id));
function definition(id: string, context = notion) {
  return createPedagogicalQuestionDefinition(session.questions.find(q => q.id === `question:${notion}:${id}`)!, context, "Première Guerre mondiale", session.documents);
}
function criteria(id: string) { return definition(id).evaluationContext!.successCriteria.join(" "); }

test("les dix questions écrites reçoivent leurs critères et indices, avec ARP uniquement pour la section C", () => {
  assert.equal(catalog.length, 11);
  assert.equal(session.documents.length, 28);
  let guided = 0;
  for (const q of catalog) {
    assert.deepEqual(validateApprovedQuestion(q), {});
    const live = session.questions.find(item => item.id === q.id)!;
    assert.deepEqual(live.documentRelations.map(d => d.documentId), q.historicalDocumentIds);
    if (q.format === "interactive-association") continue;
    guided++;
    const def = definition(q.id.split(":").at(-1)!);
    const guide = firstWorldWarAccompaniment(q.id)!;
    assert.equal(live.localHint, guide.hint);
    assert.ok(def.evaluationContext!.successCriteria.includes(guide.criteria[0]));
    assert.equal(def.evaluationContext!.evaluationGuide!.expectedAnswer, q.expectedAnswer);
    assert.equal(def.writingMethod, q.format === "development-150" ? "ARP" : undefined);
  }
  assert.equal(guided, 10);
  assert.equal(firstWorldWarAccompaniment("question:transversal:chronology-first-world-war"), undefined);
});

test("les neuf questions courtes ont deux indices progressifs identiques en démo et en séance", () => {
  const short = session.questions.filter(q => q.format === "document-interpretation");
  assert.equal(short.length, 9);
  for (const q of short) {
    const question = definition(q.id.split(":").at(-1)!);
    const activity = { sessionId: "test", activityId: "pgm", notionId: notion, dashboardHref: "/", questions: [question] };
    const first = requestNextHint(activity, createPedagogicalSession(activity));
    const second = requestNextHint(activity, first.state);
    assert.equal(first.hint?.text, q.localHint);
    assert.ok(second.hint?.text);
    assert.notEqual(first.hint?.text, second.hint.text);
    assert.doesNotMatch(second.hint.text, /Rébellions/);
    assert.deepEqual(createHintSequence(q), question.hintSequence);
    assert.equal(requestNextHint(activity, second.state).hint, undefined);
  }
});

test("les consignes ciblent les mêmes aspects que les critères de correction", () => {
  const social = definition("consequences-conscription-travail-femmes");
  assert.equal(social.questionPrompt, "Explique les conséquences sociales de la Première Guerre mondiale au Canada entre 1914 et 1918.");
  const item = catalog.find(q => q.id === social.id)!;
  assert.match(item.instruction, /deux conséquences distinctes/);
  assert.match(item.expectedAnswer, /Ces exemples ne sont pas obligatoires/);
  assert.match(criteria("consequences-conscription-travail-femmes"), /autre conséquence sociale valable/);
  const riots = definition("consequence-conscription-emeutes-quebec");
  assert.equal(riots.questionPrompt, "Explique comment l’opposition à la conscription entraîne des conséquences pour la population de Québec au printemps 1918.");
  assert.match(riots.evaluationContext!.evaluationGuide!.expectedAnswer, /deux conséquences distinctes/);
  assert.match(criteria("consequence-conscription-emeutes-quebec"), /DEUX conséquences distinctes.*un point par effet.*affrontements/);
  assert.match(criteria("travail-femmes-usines-effort-guerre"), /comparaison implicite suffit/);
});

test("chaque question conserve les précisions de sa monographie dans une activité mixte", () => {
  for (const q of catalog.filter(q => q.format !== "interactive-association")) {
    const mono = definition(q.id.split(":").at(-1)!, "migrations").evaluationContext!.referenceMonograph!;
    assert.equal(mono.knowledgeHeadingId, notion);
    assert.ok(mono.linkedSectionIds!.length > 0);
    for (const id of mono.linkedSectionIds!) assert.ok(mono.sections.some(s => s.id === id));
  }
});

test("les appuis alternatifs restent disponibles sans tous devenir obligatoires", () => {
  for (const q of catalog.filter(q => q.format !== "interactive-association")) {
    const def = definition(q.id.split(":").at(-1)!);
    assert.equal(def.requiredDocumentIds.length, q.id.endsWith(":causes-declenchement-1914") ? 3 : 0);
    assert.equal(def.documentIds.length, q.historicalDocumentIds.length);
  }
  assert.match(criteria("developpement-consequences"), /DEUX ensembles ARP/);
  assert.match(criteria("developpement-consequences"), /UN fait précis pertinent/);
  assert.match(criteria("developpement-consequences"), /préserver les cinq autres composantes justes/);
});

test("les seuils suivent les verbes et le nombre d’éléments de la consigne", () => {
  assert.match(criteria("identifier-conscription-1917"), /NOMMER la conscription suffit/);
  assert.match(criteria("causes-declenchement-1914"), /TROIS éléments/);
  assert.match(criteria("consequences-conscription-travail-femmes"), /DEUX conséquences/);
  assert.match(criteria("pouvoirs-mesures-guerre-1914"), /l’exemple intégré vaut appui/);
  assert.match(criteria("causalite-creation-sdn"), /TROIS éléments et DEUX liens/);
  assert.match(catalog.find(q => q.id.endsWith(":contributions-civiles-effort-guerre"))!.instruction, /Nomme deux moyens/);
});

test("l’analyse distingue les légendes et les détails visuels réellement disponibles", () => {
  const social = definition("consequences-conscription-travail-femmes").evaluationContext!.approvedDocuments;
  assert.match(social.find(d => d.id === "PGM-SOCIAL-CARICATURE")!.content, /Patronage/);
  assert.match(social.find(d => d.id === "PGM-SOCIAL-VERDUN")!.content, /rangées/);
  const riots = definition("consequence-conscription-emeutes-quebec").evaluationContext!.approvedDocuments.find(d => d.id === "PGM-EMEUTES-UNE-1918")!;
  assert.match(riots.content, /cinq morts.*quatre civils/);
  const painting = definition("developpement-consequences").evaluationContext!.approvedDocuments.find(d => d.id === "PGM-C-ORPEN-1919")!;
  assert.match(painting.content, /Peinture/);
  assert.match(painting.content, /non une photographie/);
  assert.match(criteria("consequence-conscription-emeutes-quebec"), /conserver son lien juste/);
  assert.match(criteria("consequence-conscription-emeutes-quebec"), /partiellement satisfaisante.*correction avant de terminer/);
});

test("l’activité chronologique garde ses quatre événements et son classement", () => {
  const q = catalog.find(q => q.format === "interactive-association")!;
  const interaction = q.associationInteraction!;
  assert.equal(interaction.items.length, 4);
  assert.deepEqual(interaction.categories!.map(c => [c.id, c.correctItemIds]), [["before", ["boers", "regulation-17"]], ["after", ["westminster", "quebec-vote"]]]);
  assert.deepEqual(q.historicalDocumentIds, []);
});

test("le mode test prend en charge la notion et les sources historiques restent attribuées", () => {
  const actions = readFileSync(new URL("../app/teacher/api-test/actions.ts", import.meta.url), "utf8");
  assert.ok(actions.includes(`"${notion}": "Première Guerre mondiale"`));
  for (const d of session.documents) {
    assert.ok(d.sourceUrls?.length);
    assert.ok(d.authorLabel);
    assert.ok(d.rightsLabel);
    assert.doesNotMatch(d.sourceUrls!.join(" "), /recitus/);
  }
});
