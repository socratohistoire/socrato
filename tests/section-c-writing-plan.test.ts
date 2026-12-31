import assert from "node:assert/strict";
import test from "node:test";
import { SOCRATO_INITIAL_RESPONSE_PROMPT } from "../lib/student-learning-session/initial-message.ts";
import { parseSectionCPlan, sectionCOpeningMessage, sectionCPlanColumns, SECTION_C_PLANNING_GREETING } from "../lib/student-learning-session/section-c-writing-plan.ts";

test("réserve le nouveau message d’accueil à la section C et conserve les avis techniques", () => {
  assert.equal(sectionCOpeningMessage("development-150", SOCRATO_INITIAL_RESPONSE_PROMPT), SECTION_C_PLANNING_GREETING);
  for (const format of [undefined, "short-answer", "multiple-choice", "document-interpretation"]) {
    assert.equal(sectionCOpeningMessage(format, SOCRATO_INITIAL_RESPONSE_PROMPT), SOCRATO_INITIAL_RESPONSE_PROMPT);
  }
  assert.equal(sectionCOpeningMessage("development-150", "Le service d’analyse est indisponible."), "Le service d’analyse est indisponible.");
});

test("adapte les deux volets à la question sans remplir les réponses", () => {
  assert.deepEqual(sectionCPlanColumns("question:acte-de-l-amerique-du-nord-britannique:causes-politiques-economiques-development"), ["Une cause politique", "Une cause économique"]);
  assert.deepEqual(sectionCPlanColumns("question:premiere-guerre-mondiale:developpement-consequences"), ["Le retour à la vie civile", "La place du Canada dans le monde"]);
  assert.deepEqual(sectionCPlanColumns("question:inconnue"), ["Premier élément de réponse", "Deuxième élément de réponse"]);
  assert.ok(Object.values(parseSectionCPlan(null)).every((value) => value === ""));
});

test("restaure les notes séparément et ignore les champs étrangers ou invalides", () => {
  const result = parseSectionCPlan(JSON.stringify({ firstElement: "Mon idée", secondExplanation: "Un fait du document 4", response: "Ce champ ne fait pas partie du plan", secondElement: 42, firstExplanation: "x".repeat(2100) }));
  assert.deepEqual(Object.keys(result), ["firstElement", "firstExplanation", "secondElement", "secondExplanation", "firstEvidence", "secondEvidence"]);
  assert.equal(result.firstElement, "Mon idée");
  assert.equal(result.secondExplanation, "Un fait du document 4");
  assert.equal(result.firstExplanation.length, 2000);
  assert.equal(result.secondElement, "");
  for (const raw of ["{", "[]", "null", "42"]) assert.deepEqual(parseSectionCPlan(raw), parseSectionCPlan(null));
});

import { PEDAGOGICAL_QUESTION_CATALOG, isArchivedActivityQuestion } from "../lib/pedagogical-reference/question-catalog.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { sectionCSchema, sectionCSchemas } from "../lib/student-learning-session/section-c-writing-plan.ts";

test("les deux rédactions retirées restent lisibles uniquement dans les anciennes assignations", () => {
  const ids = ["question:gouvernement-responsable:development-001", "question:acte-union:development-002"];
  assert.ok(ids.every(isArchivedActivityQuestion));
  for (const id of ids) {
    assert.equal(Object.hasOwn(sectionCSchemas, id), false);
    assert.equal(PEDAGOGICAL_QUESTION_CATALOG.some(q => q.id === id), false);
    assert.doesNotMatch(sectionCSchema(id).explanations.join(" "), /premier élément/);
  }
  const previous = createCatalogLearningSessionQuestions(ids, true);
  assert.deepEqual(previous.questions.map(q => q.id), ids);
  assert.ok(previous.questions.every(q => q.documentRelations.length > 0));
});

test("chaque rédaction de la section C a deux éléments et deux consignes spécifiques, sans question ni réponse préremplie", () => {
  const ids = PEDAGOGICAL_QUESTION_CATALOG.filter(q => q.format === "development-150").map(q => q.id);
  assert.deepEqual(Object.keys(sectionCSchemas).sort(), ids.sort());
  for (const id of ids) {
    const { elements, explanations } = sectionCSchema(id);
    assert.equal(new Set(elements).size, 2);
    assert.equal(explanations.length, 2);
    for (const title of [...elements, ...explanations]) assert.doesNotMatch(title, /\?|\bARP\b|document \d/i);
    for (const instruction of explanations) assert.match(instruction, /^Explique /);
  }
  const message = sectionCOpeningMessage("development-150", SOCRATO_INITIAL_RESPONSE_PROMPT, "schema");
  assert.match(message, /ton plan/);
  assert.doesNotMatch(message, /schéma/i);
  assert.doesNotMatch(message, /ARP/);
  assert.equal(sectionCOpeningMessage("short-answer", SOCRATO_INITIAL_RESPONSE_PROMPT, "schema"), SOCRATO_INITIAL_RESPONSE_PROMPT);
});
