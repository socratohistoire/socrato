import assert from "node:assert/strict";
import test from "node:test";
import { createPreviewDashboard } from "../lib/student-dashboard/preview.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { applyStoredStudentActivityOutcomes, saveStudentActivityOutcome } from "../lib/student-activity-outcomes/browser-store.ts";
import { createDemoStudentDashboard } from "../lib/student-dashboard/demo-provider.ts";
import type { PedagogicalSummary } from "../lib/pedagogical-session-engine/types.ts";

class MemoryStorage implements Storage {
  private values = new Map<string, string>();
  get length() { return this.values.size; }
  clear() { this.values.clear(); }
  getItem(key: string) { return this.values.get(key) ?? null; }
  key(index: number) { return [...this.values.keys()][index] ?? null; }
  removeItem(key: string) { this.values.delete(key); }
  setItem(key: string, value: string) { this.values.set(key, value); }
}

const summary: PedagogicalSummary = {
  sessionId: "session-finale",
  activityId: "demo-teacher-practice-1",
  notionId: "acte-union",
  encouragement: "Bravo, tu as terminé l’activité.",
  strengths: ["Tu établis correctement les faits."],
  consolidationTargets: ["Précise encore tes justifications."],
  operationResults: [{ id: "establish_facts", status: "mastered" }],
  historicalKnowledgeResults: [{ id: "acte-union", status: "to_consolidate" }],
  recommendation: { kind: "optional_consolidation", targetOperationIds: [], targetHistoricalKnowledgeIds: ["acte-union"], label: "Reprendre une activité ciblée." },
  workbookReferences: [],
  localDemoNotice: "",
  completedAt: "2026-08-04T12:00:00.000Z",
};

test("restaure une activité terminée et son bilan depuis le stockage persistant", () => {
  const storage = new MemoryStorage();
  saveStudentActivityOutcome(storage, summary);
  const restored = applyStoredStudentActivityOutcomes(createDemoStudentDashboard(), storage);
  const activity = restored.activities.find(({ id }) => id === summary.activityId);
  assert.equal(activity?.activityStatus, "completed");
  assert.equal(activity?.progressPercentage, 100);
  assert.match(activity?.actionHref ?? "", /#bilan$/);
  assert.deepEqual(activity?.summary.strengths, summary.strengths);
  assert.equal(activity?.operations[0]?.status, "mastered");
  assert.equal(activity?.historicalKnowledge[0]?.status, "consolidate");
});

test("n’invente aucun élément à consolider lorsque le bilan n’en contient pas", () => {
  const storage = new MemoryStorage();
  saveStudentActivityOutcome(storage, {
    ...summary,
    consolidationTargets: [],
    operationResults: [{ id: "establish_facts", status: "mastered" }],
    historicalKnowledgeResults: [{ id: "acte-union", status: "mastered" }],
    recommendation: undefined,
  });
  const restored = applyStoredStudentActivityOutcomes(createDemoStudentDashboard(), storage);
  const activity = restored.activities.find(({ id }) => id === summary.activityId);
  assert.deepEqual(activity?.summary.consolidationTargets, []);
  assert.equal(activity?.summary.recommendation, null);
});

test("isole le bilan temporaire et garde les opérations des questions écrites et interactives", () => {
  const questions = createCatalogLearningSessionQuestions([
    "question:premiere-guerre-mondiale:contributions-civiles-effort-guerre",
    "question:transversal:chronology-first-world-war",
  ]).questions;
  assert.equal(questions.length, 2);
  const session = {
    activityTitle: "La Première Guerre mondiale", notionTitle: "Première Guerre mondiale",
    notionId: "premiere-guerre-mondiale", historicalPeriod: { startYear: 1896, endYear: 1945 }, questions,
  };
  const outcome: PedagogicalSummary = {
    ...summary, notionId: session.notionId, historicalKnowledgeResults: [], recommendation: undefined,
    operationResults: questions.map((q, index) => ({ id: q.primaryOperationId, status: index ? "to_work_on" : "to_consolidate" })),
  };
  const first = createPreviewDashboard(session, outcome);
  const second = createPreviewDashboard(session, { ...outcome, strengths: ["Autre essai"] });
  assert.equal(first.activities.length, 1);
  const activity = first.activities[0];
  assert.notEqual(activity.id, outcome.activityId);
  assert.equal(activity.activityTitle, session.activityTitle);
  assert.equal(activity.activityStatus, "completed");
  assert.equal(activity.progressPercentage, 100);
  assert.deepEqual(activity.operations.map(op => op.status), ["consolidate", "needs_work"]);
  assert.equal(activity.operations[1].label, questions[1].intellectualOperations[0].label);
  assert.deepEqual(activity.summary.strengths, summary.strengths);
  assert.deepEqual(second.activities[0].summary.strengths, ["Autre essai"]);
});
