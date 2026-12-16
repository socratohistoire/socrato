import assert from "node:assert/strict";
import { test } from "node:test";
import { INTELLECTUAL_OPERATION_IDS } from "../lib/pedagogical-reference/intellectual-operations.ts";
import { PEDAGOGICAL_QUESTION_CATALOG } from "../lib/pedagogical-reference/question-catalog.ts";
import { OPERATION_HELP, SECTION_B_HELP } from "../lib/student-learning-session/operation-help.ts";

test("chaque opération du programme et chaque question du catalogue ont une aide", () => {
  assert.deepEqual(Object.keys(OPERATION_HELP).sort(), [...INTELLECTUAL_OPERATION_IDS].sort());
  for (const question of PEDAGOGICAL_QUESTION_CATALOG) {
    assert.ok(OPERATION_HELP[question.operationId], question.id);
  }
  for (const help of [...Object.values(OPERATION_HELP), SECTION_B_HELP]) {
    assert.ok(help.description.trim());
    assert.ok(help.tip.trim());
  }
});
