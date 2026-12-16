import assert from "node:assert/strict";
import test from "node:test";
import { getStudentAccessRuntime } from "../lib/student-access/local-runtime.ts";
import { loadAssignedSectionBActivity } from "../lib/server/section-b-assignments.ts";

test("la section B exige une séance valide et une assignation autorisée avant d’ouvrir le modèle", async () => {
  const cache = globalThis as typeof globalThis & { socratoDatabaseUnprepared?: unknown; socratoDatabasePoolVersion?: number };
  const oldDatabase = cache.socratoDatabaseUnprepared;
  const oldVersion = cache.socratoDatabasePoolVersion;
  const oldUrl = process.env.DATABASE_URL;
  const oldDemo = process.env.SOCRATO_LOCAL_DEMO;
  process.env.SOCRATO_LOCAL_DEMO = "1";
  process.env.DATABASE_URL = "postgres://test.invalid/socrato";
  const queries: { text: string; values: unknown[] }[] = [];
  let assigned = true;
  let questionIds = ["section-b:politique-nationale"];
  cache.socratoDatabasePoolVersion = 2;
  cache.socratoDatabaseUnprepared = async (parts: TemplateStringsArray, ...values: unknown[]) => {
    queries.push({ text: parts.join("?"), values });
    return assigned ? [{ question_ids: questionIds }] : [];
  };
  try {
    const session = await getStudentAccessRuntime().sessions.create({ anonymousStudentId: "student-test", credentialId: "credential-test" });
    assert.equal(await loadAssignedSectionBActivity(undefined, "activity-section-b-test"), null);
    assert.equal(await loadAssignedSectionBActivity("invalid", "activity-section-b-test"), null);
    assert.equal(queries.length, 0);
    const result = await loadAssignedSectionBActivity(session.token, "activity-section-b-test");
    assert.equal(result?.template.id, "politique-nationale");
    assert.equal(result?.storageScope, "activity-section-b-test-student-test");
    assert.ok(queries[0].values.includes("student-test"));
    assert.match(queries[0].text, /gm\.active = true/);
    assert.match(queries[0].text, /a\.publication_status = 'published'/);
    assert.match(queries[0].text, /g\.teacher_id = a\.teacher_id/);
    assert.match(queries[0].text, /aga\.id not like 'personal-%'/);
    questionIds = ["section-b:premiere-guerre-mondiale"];
    const warAssignment = await loadAssignedSectionBActivity(session.token, "activity-section-b-war-test");
    assert.equal(warAssignment?.template.id, "premiere-guerre-mondiale");
    assert.equal(warAssignment?.template.periodId, "1896-1945");
    assert.equal(warAssignment?.storageScope, "activity-section-b-war-test-student-test");
    assigned = false;
    assert.equal(await loadAssignedSectionBActivity(session.token, "activity-section-b-test"), null);
    assigned = true;
    questionIds = ["section-b:unknown"];
    assert.equal(await loadAssignedSectionBActivity(session.token, "activity-section-b-test"), null);
    questionIds = ["section-b:politique-nationale", "section-b:migrations"];
    assert.equal(await loadAssignedSectionBActivity(session.token, "activity-section-b-test"), null);
  } finally {
    cache.socratoDatabaseUnprepared = oldDatabase;
    cache.socratoDatabasePoolVersion = oldVersion;
    if (oldUrl === undefined) delete process.env.DATABASE_URL; else process.env.DATABASE_URL = oldUrl;
    if (oldDemo === undefined) delete process.env.SOCRATO_LOCAL_DEMO; else process.env.SOCRATO_LOCAL_DEMO = oldDemo;
  }
});
