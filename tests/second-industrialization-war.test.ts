import assert from "node:assert/strict";
import test from "node:test";
import { validateApprovedQuestion } from "../lib/pedagogical-reference/approved-question.ts";
import { WAR_INDUSTRY_QUESTION as question } from "../lib/pedagogical-reference/second-industrialization-war.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
import { LocalActivityCreatorProvider } from "../lib/teacher-activity-creator/local-provider.ts";
import { createLocalActivityPreview, getEligibleActivityQuestions } from "../lib/teacher-activity-creator/preview.ts";

test("le dossier de section A associe trois documents à la chaîne de causalité sur l’industrie de guerre", async () => {
  assert.deepEqual(validateApprovedQuestion(question), {});
  const catalog = await new LocalActivityCreatorProvider("development").getCatalog();
  const config = { title: "Industrie de guerre", workType: "revision" as const, notionIds: [question.knowledgeHeadingId],
    durationMinutes: 10, questionCount: 1, selectedGroupIds: [], operationId: question.operationId, questionValidated: false };
  const index = getEligibleActivityQuestions(config, catalog).findIndex(q => q.id === question.id);
  assert.ok(index >= 0);
  const preview = createLocalActivityPreview(config, catalog, index);
  assert.deepEqual(preview.documents.map(d => d.id), question.historicalDocumentIds);
  assert.equal(question.instruction.split("\n").length, 4);
  const [report, table, employment] = preview.documents.map(d => d.content);
  assert.ok(report.kind === "historical_excerpt" && report.excerpt.includes("Alliés"));
  assert.ok(table.kind === "comparison_table");
  assert.match(table.headers[1], /millions de \$/);
  assert.deepEqual(table.rows.map(row => [row.label, row.value]), [
    ["1941", "1 171"], ["1942", "2 464"], ["1943", "3 115"], ["1944", "2 749"],
  ]);
  assert.equal(preview.documents[1].dateLabel, "1945");
  assert.match(preview.documents[1].sourceLabel, /tableau 53, p. 79/);
  assert.ok(employment.kind === "comparison_table");
  assert.deepEqual(employment.rows.map(row => [row.label, row.value]), [
    ["1939", "6 000"], ["1941", "78 000"], ["1943", "261 000"], ["1944", "229 000"],
  ]);
  assert.match(preview.documents[2].sourceLabel, /tableau 1, p. 10-11/);
});

test("l’accompagnement de section A vérifie les deux liens avec la monographie sur l’industrie de guerre", () => {
  const { questions: [q], documents } = createCatalogLearningSessionQuestions([question.id]);
  const def = createPedagogicalQuestionDefinition(q, question.knowledgeHeadingId, "Deuxième phase d’industrialisation", documents);
  assert.equal(def.primaryOperationId, "causal_connections");
  assert.equal(def.writingMethod, undefined);
  assert.deepEqual(def.requiredDocumentIds, []);
  const context = def.evaluationContext!;
  assert.deepEqual(context.approvedDocuments.map(d => d.id), question.historicalDocumentIds);
  assert.equal(context.evaluationGuide!.expectedAnswer, question.expectedAnswer);
  assert.match(context.successCriteria.join(" "), /deux liens de causalité.*main-d’œuvre.*femmes/);
  assert.doesNotMatch(context.successCriteria.join(" "), /photo|scène/i);
  const mono = context.referenceMonograph!;
  assert.deepEqual(mono.linkedSectionIds, ["mono:deuxieme-phase-d-industrialisation:guerre"]);
  for (const id of mono.linkedSectionIds!) assert.ok(mono.sections.some(s => s.id === id));
});
