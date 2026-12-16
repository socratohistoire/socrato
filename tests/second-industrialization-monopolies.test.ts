import assert from "node:assert/strict";
import test from "node:test";
import { validateApprovedQuestion } from "../lib/pedagogical-reference/approved-question.ts";
import { MONOPOLY_QUESTION as question } from "../lib/pedagogical-reference/second-industrialization-monopolies.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
import { LocalActivityCreatorProvider } from "../lib/teacher-activity-creator/local-provider.ts";
import { createLocalActivityPreview, getEligibleActivityQuestions } from "../lib/teacher-activity-creator/preview.ts";

test("les monopoles en section A réunissent la commission Lapointe et cinq factures comparables", async () => {
  assert.deepEqual(validateApprovedQuestion(question), {});
  const catalog = await new LocalActivityCreatorProvider("development").getCatalog();
  const config = { title: "Les monopoles", workType: "revision" as const, notionIds: [question.knowledgeHeadingId],
    durationMinutes: 10, questionCount: 1, selectedGroupIds: [], operationId: question.operationId, questionValidated: false };
  const index = getEligibleActivityQuestions(config, catalog).findIndex(q => q.id === question.id);
  assert.ok(index >= 0);
  const preview = createLocalActivityPreview(config, catalog, index);
  assert.deepEqual(preview.documents.map(d => d.id), question.historicalDocumentIds);
  const [report, table] = preview.documents.map(d => d.content);
  assert.ok(report.kind === "historical_excerpt" && table.kind === "comparison_table");
  assert.match(report.excerpt, /une seule entreprise.*surveiller/);
  assert.match(table.caption, /40 kWh.*1930/);
  assert.deepEqual(table.rows.map(r => [r.label, r.value]), [
    ["Hull", "1,15 $"], ["Joliette", "2,80 $"], ["Montréal", "1,35 $"], ["Québec", "2,00 $"], ["Sherbrooke", "2,16 $"],
  ]);
});

test("une conséquence expliquée suffit et les écarts entre villes ne démontrent pas une hausse", () => {
  const { questions: [q], documents } = createCatalogLearningSessionQuestions([question.id]);
  const def = createPedagogicalQuestionDefinition(q, question.knowledgeHeadingId, "Deuxième phase d’industrialisation", documents);
  assert.equal(def.primaryOperationId, "causes_and_consequences");
  assert.equal(def.writingMethod, undefined);
  assert.deepEqual(def.requiredDocumentIds, []);
  const context = def.evaluationContext!;
  assert.deepEqual(context.approvedDocuments.map(d => d.id), question.historicalDocumentIds);
  assert.equal(context.evaluationGuide!.expectedAnswer, question.expectedAnswer);
  assert.match(context.successCriteria.join(" "), /Une seule conséquence.*manque de choix.*ne prouve ni une hausse/);
  const mono = context.referenceMonograph!;
  assert.deepEqual(mono.linkedSectionIds, ["mono:deuxieme-phase-d-industrialisation:monopole"]);
  assert.ok(mono.sections.some(s => s.id === mono.linkedSectionIds![0]));
});
