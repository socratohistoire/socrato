import { sectionARetry } from "../lib/student-learning-session/section-a-retries.ts";
import { individualQuestions } from "../lib/teacher-activity-creator/individual.ts";
import { LocalActivityCreatorProvider } from "../lib/teacher-activity-creator/local-provider.ts";
import { sectionCPlanColumns } from "../lib/student-learning-session/section-c-writing-plan.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { PEDAGOGICAL_QUESTION_CATALOG } from "../lib/pedagogical-reference/question-catalog.ts";
import { acteUnionAccompaniment } from "../lib/pedagogical-reference/acte-union-evaluation.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
import { createPedagogicalFeedback } from "../lib/pedagogical-session-engine/feedback.ts";
import type { StructuredResponseAnalysis } from "../lib/pedagogical-session-engine/types.ts";

const questions = PEDAGOGICAL_QUESTION_CATALOG.filter(q => q.knowledgeHeadingId === "acte-union");
const session = createCatalogLearningSessionQuestions(questions.map(q => q.id));
function definition(suffix: string) {
  const [question] = createCatalogLearningSessionQuestions([`question:acte-union:${suffix}`]).questions;
  return createPedagogicalQuestionDefinition(question, "acte-union", "Acte d’Union", session.documents);
}

test("les 21 questions ouvertes transmettent un seuil propre à la consigne et un indice distinct", () => {
  const open = session.questions.filter(q => ["short-answer", "document-interpretation", "development-150"].includes(q.format!));
  assert.equal(open.length, 21);
  for (const q of open) {
    const guide = acteUnionAccompaniment(q.id);
    assert.ok(guide, q.id);
    assert.equal(q.localHint, guide.hint, q.id);
    assert.notEqual(q.localHint, q.instruction, q.id);
    const target = definition(q.id.split(":").at(-1)!);
    assert.ok(target.evaluationContext?.successCriteria.includes(guide.criteria[0]), q.id);
    assert.equal(target.evaluationContext?.evaluationGuide?.expectedAnswer, q.answerExplanation);
  }
  assert.equal(acteUnionAccompaniment("question:migrations:short-answer-001"), undefined);
});

test("les variantes correctes et les justifications alternatives sont explicites dans le dossier API", () => {
  assert.match(definition("short-answer-001").evaluationContext!.evaluationGuide!.expectedAnswer, /Canada-Uni/);
  assert.match(definition("short-answer-002").evaluationContext!.successCriteria.join(" "), /alternatives; ne pas exiger les deux/);
  assert.match(definition("document-interpretation-010").evaluationContext!.successCriteria.join(" "), /Haut-Canada au Canada-Ouest.*Bas-Canada au Canada-Est.*inversée/);
  assert.match(definition("development-005").evaluationContext!.successCriteria.join(" "), /chiffre absent/);
});

test("la conséquence expliquée dans deux documents n’impose pas le troisième", () => {
  const q = definition("document-interpretation-011");
  assert.equal(q.documentIds.length, 3);
  assert.doesNotMatch(q.questionPrompt!, /aux trois documents/);
  assert.match(q.evaluationContext!.successCriteria.join(" "), /troisième document est facultatif/);
});

test("le schéma politique fournit à l’API les faits visibles et pas une simple étiquette", () => {
  const diagram = definition("document-interpretation-005").evaluationContext!.approvedDocuments.find(d => d.id === "AU-D-001")!;
  assert.match(diagram.content, /Canada-Ouest, 42; Canada-Est, 42/);
  assert.match(diagram.content, /84 députés/);
  assert.match(diagram.content, /pas encore obligé de conserver la confiance/);
});

test("la comparaison de 150 mots attend tout le texte et réserve ARP à la section C", () => {
  const q = definition("development-003");
  assert.match(q.questionPrompt!, /un changement et une continuité/);
  assert.match(q.instruction!, /avant et après/);
  assert.doesNotMatch(q.instruction!, /Commençons/);
  assert.equal(q.writingMethod, "ARP");
  for (const question of session.questions.filter(q => q.format !== "development-150")) {
    assert.equal(definition(question.id.split(":").at(-1)!).writingMethod, undefined);
  }
});

test("une réponse insuffisante ne reçoit pas une formule de réussite ajoutée automatiquement", () => {
  const analysis: StructuredResponseAnalysis = {
    responseDisposition: "substantive", pedagogicalOutcome: "insufficient",
    historicalAccuracy: "not_demonstrated", documentUse: "not_assessed", justificationQuality: "not_demonstrated", primaryOperationPerformance: "not_demonstrated",
    demonstratedKnowledgeIds: [], observedOperationIds: [], usedDocumentIds: [],
    observedStrengths: ["Les deux positions sont inversées."], missingElements: ["Quel auteur appuie le projet d’Union ?"], nextAction: "offer_hint", confidence: "high",
  };
  const feedback = createPedagogicalFeedback(analysis, definition("document-interpretation-003"), 0);
  assert.equal(feedback.acknowledgement, "Les deux positions sont inversées.");
  assert.doesNotMatch(feedback.studentFacingText, /Cette observation est juste|Bonne piste|Une partie est juste/);
});

test("les choix et associations gardent leur corrigé, y compris dans les anciennes séances", () => {
  const choices = questions.filter(q => q.format === "multiple-choice");
  assert.equal(choices.length, 8);
  for (const q of choices) {
    assert.equal(q.answerOptions!.filter(o => o.correct).length, 1, q.id);
    assert.equal(new Set(q.answerOptions!.map(o => o.label)).size, 4, q.id);
  }
  const timeline = createCatalogLearningSessionQuestions(["question:acte-union:timeline-001"]).questions[0].timelineInteraction!;
  assert.deepEqual(timeline.entries.map(e => e.date), ["1837-1838", "1839", "1840", "1841", "1841-1842", "1848"]);
  const association = session.questions.find(q => q.format === "interactive-association")!.associationInteraction!;
  assert.deepEqual(new Set(association.targets.map(t => t.correctItemId)), new Set(association.items.map(i => i.id)));
});

test("l’Acte d’Union distingue changement législatif, statut du français et effets attendus par Durham", () => {
  const law = definition("document-interpretation-002");
  assert.equal(law.primaryOperationId, "changes_and_continuities");
  assert.match(law.questionPrompt!, /pouvoir législatif/);
  assert.match(law.evaluationContext!.evaluationGuide!.expectedAnswer, /un seul Parlement/);
  const language = definition("short-answer-007");
  assert.match(language.questionPrompt!, /valeur officielle.*traduction française/);
  assert.equal(language.primaryOperationId, "differences_and_similarities");
  assert.match(language.evaluationContext!.evaluationGuide!.expectedAnswer, /Seul le compte rendu anglais fait foi/);
  const confidence = definition("document-interpretation-008");
  assert.equal(confidence.primaryOperationId, "causes_and_consequences");
  assert.equal(confidence.documentIds.length, 2);
  assert.deepEqual(confidence.requiredDocumentIds, ["historical-presentation:acte-union:durham-responsabilite"]);
  assert.match(confidence.questionPrompt!, /réduire les tensions/);
  const economy = definition("document-interpretation-015");
  assert.match(economy.questionPrompt!, /deux éléments/);
  assert.match(economy.evaluationContext!.successCriteria.join(" "), /Deux avantages économiques distincts/);
});

test("les trois plans de l’Union transmettent à la correction les mêmes deux volets que ceux du plan élève", () => {
  for (const q of session.questions.filter(q => q.format === "development-150")) {
    const columns = sectionCPlanColumns(q.id);
    const context = definition(q.id.split(":").at(-1)!).evaluationContext!;
    for (const column of columns) {
      assert.doesNotMatch(column, /élément de réponse/);
      assert.ok(context.successCriteria.some(c => c.includes(column)));
    }
  }
  const timeline = definition("development-001");
  assert.doesNotMatch(timeline.instruction!, /six étapes/);
  assert.match(timeline.questionPrompt!, /cause de l’union des deux Canadas.*conséquence.*réformistes/);
  const opposition = definition("development-005");
  assert.match(opposition.questionPrompt!, /Durham.*La Fontaine/);
  assert.equal(opposition.documentIds.length, 4);
  assert.deepEqual(opposition.requiredDocumentIds, [opposition.documentIds[0], opposition.documentIds[3]]);
});

test("les quatre retraits s’appliquent aux nouvelles activités, sans perdre les anciennes", async () => {
  const provider = new LocalActivityCreatorProvider("test");
  const bank = individualQuestions(await provider.getCatalog()).filter(q => q.notionId === "acte-union");
  assert.equal(bank.length, 20);
  const removed = ["multiple-choice-004", "document-interpretation-006", "multiple-choice-006", "multiple-choice-007"].map(key => "question:acte-union:" + key);
  const archived = await provider.getCatalog(removed);
  for (const id of removed) {
    assert.ok(!bank.some(q => q.id === id));
    assert.ok(archived.questions.some(q => q.id === id));
  }
});

test("le mélange préserve les cinq solutions et ne présente pas les réponses dans l’ordre", () => {
  for (let run = 0; run < 20; run++) {
    const q = createCatalogLearningSessionQuestions(["question:acte-union:interactive-association-001"]).questions[0];
    const { items, targets } = q.associationInteraction!;
    assert.notDeepEqual(items.map(i => i.id), targets.map(t => t.correctItemId));
    assert.deepEqual(items.map(i => i.id).sort(), targets.map(t => t.correctItemId).sort());
  }
});

test("chaque distracteur du rapport Durham appelle une piste distincte", () => {
  const id = "question:acte-union:multiple-choice-002";
  for (const [label, subject] of Object.entries({ A: /ministres/, B: /lois|parlements/, D: /langue|objectif/ })) {
    const first = sectionARetry(id, 1, label);
    const next = sectionARetry(id, 2, label);
    assert.match(first, subject);
    assert.match(next, subject);
    assert.notEqual(first, next);
  }
});

test("les preuves alternatives restent possibles et le plan d’opposition ne donne pas les réponses", () => {
  const rebellion = definition("development-002");
  assert.match(rebellion.evaluationContext!.successCriteria.join(" "), /une seule conséquence/);
  assert.deepEqual(rebellion.requiredDocumentIds, []);
  assert.deepEqual(sectionCPlanColumns("question:acte-union:development-004"), ["Une raison politique", "Une raison économique"]);
  assert.match(definition("short-answer-003").evaluationContext!.successCriteria.join(" "), /sans chiffre/);
});
