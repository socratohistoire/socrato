import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { validateApprovedQuestion } from "../lib/pedagogical-reference/approved-question.ts";
import { INDUSTRIAL_POLICY_QUESTION as question } from "../lib/pedagogical-reference/second-industrialization-government.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
import { LocalActivityCreatorProvider } from "../lib/teacher-activity-creator/local-provider.ts";
import { createLocalActivityPreview, getEligibleActivityQuestions } from "../lib/teacher-activity-creator/preview.ts";

test("la section A présente le bulletin forestier puis la formation en atelier soutenue par Québec", async () => {
  assert.deepEqual(validateApprovedQuestion(question), {});
  const catalog = await new LocalActivityCreatorProvider("development").getCatalog();
  const config = { title: "Le rôle du gouvernement", workType: "revision" as const, notionIds: [question.knowledgeHeadingId],
    durationMinutes: 10, questionCount: 1, selectedGroupIds: [], operationId: question.operationId, questionValidated: false };
  const index = getEligibleActivityQuestions(config, catalog).findIndex(q => q.id === question.id);
  assert.ok(index >= 0);
  const preview = createLocalActivityPreview(config, catalog, index);
  assert.deepEqual(preview.documents.map(d => d.id), question.historicalDocumentIds);
  const [report, image] = preview.documents.map(d => d.content);
  assert.ok(report.kind === "historical_excerpt" && image.kind === "historical_image");
  assert.match(report.excerpt, /bois à pâte.*terres publiques.*Canada/);
  assert.ok(image.localSrc && existsSync("public" + image.localSrc));
  assert.match(image.visibleCaption ?? "", /gouvernement du Québec.*mécanique.*électricité.*machines/);
  assert.equal(image.description, image.visibleCaption);
});

test("le corrigé distingue deux interventions du Québec et utilise la section sur l’État", () => {
  const { questions: [q], documents } = createCatalogLearningSessionQuestions([question.id]);
  const def = createPedagogicalQuestionDefinition(q, question.knowledgeHeadingId, "Deuxième phase d’industrialisation", documents);
  assert.equal(def.primaryOperationId, "establish_facts");
  assert.equal(def.writingMethod, undefined);
  assert.deepEqual(def.requiredDocumentIds, []);
  const context = def.evaluationContext!;
  assert.deepEqual(context.approvedDocuments.map(d => d.id), question.historicalDocumentIds);
  assert.equal(context.evaluationGuide!.expectedAnswer, question.expectedAnswer);
  assert.match(context.successCriteria.join(" "), /Deux moyens distincts.*une seule question/);
  const mono = context.referenceMonograph!;
  assert.deepEqual(mono.linkedSectionIds, ["mono:deuxieme-phase-d-industrialisation:etat"]);
  assert.ok(mono.sections.some(s => s.id === mono.linkedSectionIds![0]));
});
