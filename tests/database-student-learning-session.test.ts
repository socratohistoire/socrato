import assert from "node:assert/strict";
import test from "node:test";
import { DatabaseStudentLearningSessionProvider } from "../lib/student-learning-session/database-provider.ts";

test("une activité individuelle utilise la même séance de révision que l’activité de groupe, sans coach ajouté", async () => {
  const cache = globalThis as typeof globalThis & { socratoDatabaseUnprepared?: unknown; socratoDatabasePoolVersion?: number };
  const previousDatabase = cache.socratoDatabaseUnprepared;
  const previousVersion = cache.socratoDatabasePoolVersion;
  const previousUrl = process.env.DATABASE_URL;
  let individual = true;
  const queries: string[] = [];
  cache.socratoDatabasePoolVersion = 2;
  cache.socratoDatabaseUnprepared = async (parts: TemplateStringsArray) => {
    queries.push(parts.join("?"));
    return [{ title: "Révision", notion_ids: ["acte-union"], question_ids: ["question:acte-union:short-answer-001"], group_id: "group-test", personal_assignment: individual, session_id: null }];
  };
  process.env.DATABASE_URL = "postgres://test.invalid/socrato";
  try {
    const provider = new DatabaseStudentLearningSessionProvider();
    const personal = await provider.getForAnonymousStudent("student-test", "activity-test");
    individual = false;
    const group = await provider.getForAnonymousStudent("student-test", "activity-test");
    assert.ok(personal);
    assert.deepEqual(personal, group);
    assert.equal(personal.consolidationStrategyLabel, undefined);
    assert.equal(personal.consolidationContext, undefined);
    assert.equal(personal.origin, "teacher_assigned");
    assert.ok(personal.questions.length > 0);
    assert.ok(queries.every((query) => query.includes("aga.id = 'personal-' || a.id || '-'")));
  } finally {
    cache.socratoDatabaseUnprepared = previousDatabase;
    cache.socratoDatabasePoolVersion = previousVersion;
    if (previousUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = previousUrl;
  }
});
