import assert from "node:assert/strict";
import test from "node:test";
import { parseSectionCPlan, sectionCPlanColumns } from "../lib/student-learning-session/section-c-writing-plan.ts";

test("adapte les deux volets à la question sans remplir les réponses", () => {
  assert.deepEqual(sectionCPlanColumns("question:acte-de-l-amerique-du-nord-britannique:causes-politiques-economiques-development"), ["Une cause politique", "Une cause économique"]);
  assert.deepEqual(sectionCPlanColumns("question:inconnue"), ["Premier élément de réponse", "Deuxième élément de réponse"]);
  assert.ok(Object.values(parseSectionCPlan(null)).every((value) => value === ""));
});

test("restaure les notes séparément et ignore les champs étrangers ou invalides", () => {
  const result = parseSectionCPlan(JSON.stringify({ firstElement: "Mon idée", secondExplanation: "Un fait du document 4", response: "Ce champ ne fait pas partie du plan", secondElement: 42, firstExplanation: "x".repeat(2100) }));
  assert.deepEqual(Object.keys(result), ["firstElement", "firstExplanation", "secondElement", "secondExplanation"]);
  assert.equal(result.firstElement, "Mon idée");
  assert.equal(result.secondExplanation, "Un fait du document 4");
  assert.equal(result.firstExplanation.length, 2000);
  assert.equal(result.secondElement, "");
  for (const raw of ["{", "[]", "null", "42"]) assert.deepEqual(parseSectionCPlan(raw), parseSectionCPlan(null));
});
