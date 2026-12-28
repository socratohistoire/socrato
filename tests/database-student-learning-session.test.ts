import assert from "node:assert/strict";
import test from "node:test";
import { DatabaseStudentDashboardProvider } from "../lib/student-dashboard/database-provider.ts";
import { assignmentColumns, dashboardLists } from "../lib/student-dashboard/selection.ts";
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
    if (parts.join("?").includes("as individual")) {
      return [true, false].map(individual => ({
        id: individual ? "activity-personal-test" : "activity-group-test", individual,
        title: "Révision", work_type: "revision", notion_ids: ["acte-union"],
        question_ids: ["question:acte-union:short-answer-001"], question_count: 1, published_at: new Date(),
      }));
    }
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
    const { activities } = await new DatabaseStudentDashboardProvider().getForAnonymousStudent("student-test");
    const columns = assignmentColumns(dashboardLists(activities, activities[0].id).active, activities[0]);
    assert.deepEqual(columns?.groups.map(a => a.id), ["activity-group-test"]);
    assert.deepEqual(columns?.individual.map(a => a.id), ["activity-personal-test"]);
    assert.ok(queries.every(query => query.includes("s.archived_at is null") && query.includes("gm.active = true")));
    assert.ok(queries.every(query => /g.teacher_id = a.teacher_id|a.teacher_id = g.teacher_id/.test(query)));
    assert.ok(queries.every((query) => query.includes("aga.id = 'personal-' || a.id || '-'")));
  } finally {
    cache.socratoDatabaseUnprepared = previousDatabase;
    cache.socratoDatabasePoolVersion = previousVersion;
    if (previousUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = previousUrl;
  }
});
