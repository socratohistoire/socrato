import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { validateApprovedQuestion } from "../lib/pedagogical-reference/approved-question.ts";
import { AMERICAN_ALUMINUM_INVESTMENT_QUESTION as question } from "../lib/pedagogical-reference/second-industrialization-american-investment.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
import { LocalActivityCreatorProvider } from "../lib/teacher-activity-creator/local-provider.ts";
import { createLocalActivityPreview, getEligibleActivityQuestions } from "../lib/teacher-activity-creator/preview.ts";

test("le dossier de section A associe la photo de Shawinigan au rapport sur le Saguenay", async () => {
  assert.deepEqual(validateApprovedQuestion(question), {});
  const catalog = await new LocalActivityCreatorProvider("development").getCatalog();
  const config = { title: "Aluminium", workType: "revision" as const, notionIds: [question.knowledgeHeadingId],
    durationMinutes: 10, questionCount: 1, selectedGroupIds: [], operationId: question.operationId, questionValidated: false };
  const index = getEligibleActivityQuestions(config, catalog).findIndex(q => q.id === question.id);
  assert.ok(index >= 0);
  const preview = createLocalActivityPreview(config, catalog, index);
  assert.deepEqual(preview.documents.map(d => d.id), question.historicalDocumentIds);
  const [photo, report] = preview.documents.map(d => d.content);
  assert.ok(photo.kind === "historical_image" && existsSync("public" + photo.localSrc));
  assert.ok(report.kind === "historical_excerpt" && report.adapted);
  assert.match(report.excerpt, /Saguenay.*électricité à peu de frais.*bauxite/);
});

test("la correction accepte une cause expliquée et distingue l’énergie du minerai importé", () => {
  const { questions: [q], documents } = createCatalogLearningSessionQuestions([question.id]);
  const def = createPedagogicalQuestionDefinition(q, question.knowledgeHeadingId, "Deuxième phase d’industrialisation", documents);
  assert.equal(def.primaryOperationId, "causes_and_consequences");
  assert.equal(def.writingMethod, undefined);
  assert.deepEqual(def.requiredDocumentIds, []);
  const context = def.evaluationContext!;
  assert.deepEqual(context.approvedDocuments.map(d => d.id), question.historicalDocumentIds);
  assert.equal(context.evaluationGuide!.expectedAnswer, question.expectedAnswer);
  assert.match(context.successCriteria.join(" "), /Une seule cause expliquée suffit.*navigation sur le Saguenay.*bauxite/);
  const mono = context.referenceMonograph!;
  assert.equal(mono.linkedSectionIds!.length, 2);
  for (const id of mono.linkedSectionIds!) assert.ok(mono.sections.some(s => s.id === id));
});
