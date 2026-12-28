import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import type { StudentSessionRepository } from "../lib/student-access/session.ts";
import { loadAuthorizedStudentDashboard } from "../lib/student-dashboard/access.ts";
import { createDemoStudentDashboard } from "../lib/student-dashboard/demo-provider.ts";
import type { StudentDashboardProvider } from "../lib/student-dashboard/provider.ts";
import { getHistoryReportUrl, getSelectedActivity, resolveSelectedActivityId } from "../lib/student-dashboard/selection.ts";

test("Le bouton final reprend le lien du bilan construit pour l’activité d’origine", () => {
  const page = readFileSync("app/eleve/revisions/[id]/page.tsx", "utf8");
  const view = readFileSync("app/components/history-revision/exercise.tsx", "utf8");
  assert.match(page, /returnTo = getHistoryReportUrl\(id\)/);
  assert.match(page, /<RevisionExercise [^>]*returnTo=\{returnTo\}/);
  assert.match(view, /href=\{returnTo \?\? "\/admin"\}>\s*<span[^>]*>←<\/span> Retour au tableau de bord/);
});

test("Même activité de groupe, deux bilans distincts et une autre activité prioritaire", async () => {
  const id = "activité A & B #2";
  const url = new URL(getHistoryReportUrl(id), "http://localhost");
  assert.equal(url.pathname, "/eleve/tableau-de-bord");
  assert.equal(url.hash, "#bilan");
  assert.deepEqual(Object.fromEntries(url.searchParams), { matiere: "histoire", activity: id });

  const sessions: StudentSessionRepository = {
    async create() { throw new Error("Non utilisé"); },
    async revokeByToken() {},
    async findActiveByToken(token) {
      const anonymousStudentId = new Map([["session1", "a"], ["session2", "b"], ["session3", "c"]]).get(token);
      return anonymousStudentId ? { token, anonymousStudentId, credentialId: "test", expiresAt: new Date("2099-01-01") } : null;
    },
  };
  const provider: StudentDashboardProvider = {
    async getForAnonymousStudent(student, requested) {
      const data = createDemoStudentDashboard();
      const completed = data.activities.find(a => a.activityStatus === "completed")!;
      if (student !== "c") data.activities.push({
        ...completed, id, summary: { ...completed.summary, strengths: ["Bilan " + student] },
      });
      return { ...data, selectedActivityId: resolveSelectedActivityId(data, requested) };
    },
  };
  const load = (token:string) => loadAuthorizedStudentDashboard(token, sessions, provider, url.searchParams.get("activity")!);
  for (const [token, student] of [["session1","a"], ["session2","b"]]) {
    const dashboard = await load(token);
    assert.ok(dashboard);
    assert.notEqual(dashboard.defaultActivityId, id);
    const activity = getSelectedActivity(dashboard);
    assert.equal(activity.id, id);
    assert.deepEqual(activity.summary.strengths, ["Bilan " + student]);
  }
  const other = await load("session3");
  assert.ok(other);
  assert.notEqual(other.selectedActivityId, id);
  assert.equal(await load("expirée"), null);
});
