import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const source = readFileSync("lib/server/teacher-activities.ts", "utf8");

test("fait remonter chaque élève prioritaire dès que son activité est terminée", () => {
  assert.match(source, /priority: row\.state === "completed" && assessment\.level === "high"/);
  assert.match(source, /assessStudentPriority\(row\.operation_results, row\.historical_knowledge_results\)/);
  assert.match(source, /if \(!pupil\.priority\) continue/);
  assert.match(source, /priorityByActivity\.get\(row\.id\) \?\? \[\]/);
  assert.doesNotMatch(source, /completed_count\s*>\s*targeted_count/);
  assert.doesNotMatch(source, /completed_count\s*\/\s*targeted_count/);
});

test("distingue une assignation personnelle et limite ses données à son élève", () => {
  assert.match(source, /aga.id like 'personal-%' as individual/);
  assert.ok(source.includes("aga.id not like 'personal-%' or aga.id = 'personal-' || a.id || '-' || gm.student_id"));
  assert.match(source, /individual: row.individual/);
});
