import assert from "node:assert/strict";
import test from "node:test";
import { estimatedMinutes, questionMinutes } from "../lib/teacher-activity-creator/estimated-duration.ts";

test("distingue les formats de la section A, y compris les chaînes causales interactives", () => {
  assert.equal(questionMinutes({ section: "A", format: "multiple-choice" }), 2);
  assert.equal(questionMinutes({ section: "A", format: "short-answer" }), 4);
  assert.equal(questionMinutes({ section: "A", format: "document-interpretation" }), 5);
  assert.equal(questionMinutes({ section: "A", format: "short-answer", icon: "interactive" }), 3);
  assert.equal(questionMinutes({ section: "A", format: "interactive-timeline" }), 3);
  assert.equal(questionMinutes({ section: "A", format: "interactive-association" }), 3);
});

test("la durée suit la sélection, indépendamment de l’ordre des questions", () => {
  const items = [{ section: "A", format: "document-interpretation" }, { section: "B" }, { section: "C" }] as const;
  assert.equal(estimatedMinutes([]), 0);
  assert.equal(estimatedMinutes(items), 45);
  assert.equal(estimatedMinutes([...items].reverse()), 45);
  assert.equal(estimatedMinutes(items.slice(0, 2)), 20);
});
