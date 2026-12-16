import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { validateApprovedQuestion } from "../lib/pedagogical-reference/approved-question.ts";
import { MARKET_CRISIS_QUESTION as question } from "../lib/pedagogical-reference/second-industrialization-market-crisis.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
import { LocalActivityCreatorProvider } from "../lib/teacher-activity-creator/local-provider.ts";
import { createLocalActivityPreview, getEligibleActivityQuestions } from "../lib/teacher-activity-creator/preview.ts";

test("la section A présente le rapport sur le marché américain et le refuge Meurling en 1933", async () => {
  assert.deepEqual(validateApprovedQuestion(question), {});
  const catalog = await new LocalActivityCreatorProvider("development").getCatalog();
  const config = { title: "Le Québec et la crise de 1929", workType: "revision" as const, notionIds: [question.knowledgeHeadingId],
    durationMinutes: 10, questionCount: 1, selectedGroupIds: [], operationId: question.operationId, questionValidated: false };
  const index = getEligibleActivityQuestions(config, catalog).findIndex(q => q.id === question.id);
  assert.ok(index >= 0);
  const preview = createLocalActivityPreview(config, catalog, index);
  assert.deepEqual(preview.documents.map(d => d.id), question.historicalDocumentIds);
  const [report, image] = preview.documents.map(d => d.content);
  assert.ok(report.kind === "historical_excerpt" && image.kind === "historical_image");
  assert.match(report.excerpt, /États-Unis.*85 %.*1929 et 1933.*30 %/);
  assert.ok(image.localSrc && existsSync("public" + image.localSrc));
  assert.match(report.excerpt, /lourdes dettes à rembourser[.]$/);
  assert.match(image.visibleCaption ?? "", /Montréal.*1933.*font la file.*refuge Meurling/);
  assert.doesNotMatch([image.visibleCaption, image.description, image.alt].join(" "), /sans emploi|chômeurs|chômage/i);
  assert.equal(image.description, image.visibleCaption);
});

test("une seule conséquence expliquée suffit et la correction distingue la demande américaine du chômage au Québec", () => {
  const { questions: [q], documents } = createCatalogLearningSessionQuestions([question.id]);
  const def = createPedagogicalQuestionDefinition(q, question.knowledgeHeadingId, "Deuxième phase d’industrialisation", documents);
  assert.equal(def.primaryOperationId, "causes_and_consequences");
  assert.equal(def.writingMethod, undefined);
  assert.deepEqual(def.requiredDocumentIds, []);
  const context = def.evaluationContext!;
  assert.deepEqual(context.approvedDocuments.map(d => d.id), question.historicalDocumentIds);
  assert.equal(context.evaluationGuide!.expectedAnswer, question.expectedAnswer);
  assert.match(context.successCriteria.join(" "), /Une seule conséquence.*Ne pas exiger le chômage.*consommation américaine.*une seule question/);
  assert.doesNotMatch(q.localHint, /chômage|pertes d’emplois|pauvreté/i);
  assert.match(context.successCriteria.join(" "), /seulement le chômage.*seulement la baisse des achats.*seulement la pauvreté/);
  const mono = context.referenceMonograph!;
  assert.deepEqual(mono.linkedSectionIds, ["mono:deuxieme-phase-d-industrialisation:echanges"]);
  assert.ok(mono.sections.some(s => s.id === mono.linkedSectionIds![0]));
});
