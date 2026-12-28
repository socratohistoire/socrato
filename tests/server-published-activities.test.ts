import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createLocalPublishedActivity } from "../lib/local-published-activities/store.ts";
import { savePersonalizedPublishedActivity, validateDemoPublishedActivity } from "../lib/server/published-activities.ts";

const source = readFileSync("lib/server/published-activities.ts", "utf8");
const progressActionsSource = readFileSync("app/eleve/activite/progress-actions.ts", "utf8");
const databaseDashboardSource = readFileSync("lib/student-dashboard/database-provider.ts", "utf8");

test("valide une activité destinée aux groupes de l’enseignant local", () => {
  const activity = createLocalPublishedActivity({
    title: "Publication Supabase",
    workType: "revision",
    targetedGroupIds: ["group-demo-401", "group-demo-402"],
    notionIds: ["acte-union"],
    operationId: null,
    questionIds: ["question:acte-union:001"],
  }, new Date("2026-08-06T14:30:00.000Z"));
  assert.deepEqual(validateDemoPublishedActivity(activity), activity);
});

test("refuse de publier dans un groupe qui n’appartient pas à l’enseignant local", () => {
  const activity = createLocalPublishedActivity({
    title: "Publication interdite",
    workType: "revision",
    targetedGroupIds: ["group-externe"],
    notionIds: ["acte-union"],
    operationId: null,
    questionIds: ["question:acte-union:001"],
  }, new Date("2026-08-06T14:31:00.000Z"));
  assert.throws(() => validateDemoPublishedActivity(activity), /n’appartient pas/);
});

test("valide la publication réelle avec les groupes actifs appartenant à l’enseignant connecté", () => {
  assert.match(source, /where teacher_id = \$\{teacher\.id\}/);
  assert.match(source, /and archived_at is null/);
  assert.match(source, /id = any\(\$\{activity\.targetedGroupIds\}\)/);
  assert.match(source, /ownedGroupIds\.has\(id\)/);
  assert.doesNotMatch(source.match(/export async function saveDemoPublishedActivity[\s\S]*/)?.[0] ?? "", /LOCAL_ACADEMIC_CONTEXT\.groups/);
});

test("enregistre et restitue le bilan final dans la même séance Supabase", () => {
  assert.match(progressActionsSource, /saveStudentOutcomeToDatabase/);
  assert.match(progressActionsSource, /session\.progress_state !== "completed"/);
  assert.match(progressActionsSource, /insert into socrato\.student_outcomes/);
  assert.match(databaseDashboardSource, /left join socrato\.student_outcomes outcomes on outcomes\.session_id = sp\.session_id/);
  assert.match(databaseDashboardSource, /state: "server_structured"/);
});

test("une assignation individuelle garde le titre et ne crée aucun envoi collectif", async () => {
  const teacher = { id: "teacher-test", identityProviderSubject: "test", displayName: "Prof", email: null, onboardingCompletedAt: null };
  const target = { groupId: "group-401", studentId: "student-luc" };
  const activity = {
    ...createLocalPublishedActivity({
      title: "Révision de la guerre des Boers",
      workType: "revision", targetedGroupIds: [target.groupId], notionIds: ["statut-du-canada-dans-l-empire-britannique"],
      operationId: null, questionIds: ["section-b:boers"],
    }),
    id: "activity-personal-test",
  };
  const cache = globalThis as typeof globalThis & { socratoDatabaseUnprepared?: unknown; socratoDatabasePoolVersion?: number };
  const previous = [cache.socratoDatabaseUnprepared, cache.socratoDatabasePoolVersion] as const;
  const env = { DATABASE_URL: process.env.DATABASE_URL, SOCRATO_DEMO_DATABASE_WRITES: process.env.SOCRATO_DEMO_DATABASE_WRITES };
  const writes: unknown[][] = [];
  const insert = async (parts: TemplateStringsArray, ...args: unknown[]) => {
    assert.match(parts.join("?"), /insert into socrato\.(activities|activity_group_assignments)/);
    writes.push(args);
  };
  const sql = async (parts: TemplateStringsArray, ...args: unknown[]) => {
    const query = parts.join("?");
    assert.match(query, /gm.active = true/);
    assert.match(query, /s.archived_at is null/);
    assert.match(query, /g.archived_at is null/);
    return args[0] === target.studentId && args[1] === target.groupId && args[2] === teacher.id ? [{id: target.studentId}] : [];
  };
  sql.begin = (run: (transaction: typeof insert) => Promise<void>) => run(insert);
  try {
    process.env.DATABASE_URL = "postgres://test.invalid/socrato";
    process.env.SOCRATO_DEMO_DATABASE_WRITES = "enabled";
    cache.socratoDatabasePoolVersion = 2;
    cache.socratoDatabaseUnprepared = sql;
    await assert.rejects(savePersonalizedPublishedActivity(activity, teacher, { ...target, studentId: "student-absent" }), /n’appartient pas/);
    await assert.rejects(savePersonalizedPublishedActivity({ ...activity, targetedGroupIds: [target.groupId, "group-402"] }, teacher, target), /invalide/);
    assert.equal(writes.length, 0);
    await savePersonalizedPublishedActivity(activity, teacher, target);
    assert.equal(writes.length, 2);
    assert.ok(writes[0].includes(activity.title));
    assert.deepEqual(writes[1], ["personal-activity-personal-test-student-luc", activity.id, target.groupId]);
  } finally {
    [cache.socratoDatabaseUnprepared, cache.socratoDatabasePoolVersion] = previous;
    for (const [key, value] of Object.entries(env)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
