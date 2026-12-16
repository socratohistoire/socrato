import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { validateApprovedQuestion } from "../lib/pedagogical-reference/approved-question.ts";
import { TEXTILE_PRODUCTION_QUESTION as question } from "../lib/pedagogical-reference/second-industrialization-textiles.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
import { LocalActivityCreatorProvider } from "../lib/teacher-activity-creator/local-provider.ts";
import { createLocalActivityPreview, getEligibleActivityQuestions } from "../lib/teacher-activity-creator/preview.ts";

test("la section A présente les deux photographies de filage dans le bon ordre", async () => {
  assert.deepEqual(validateApprovedQuestion(question), {});
  const catalog = await new LocalActivityCreatorProvider("development").getCatalog();
  const config = { title: "La fabrication du fil", workType: "revision" as const, notionIds: [question.knowledgeHeadingId],
    durationMinutes: 10, questionCount: 1, selectedGroupIds: [], operationId: question.operationId, questionValidated: false };
  const index = getEligibleActivityQuestions(config, catalog).findIndex(q => q.id === question.id);
  assert.ok(index >= 0);
  const preview = createLocalActivityPreview(config, catalog, index);
  assert.equal(preview.question, question.prompt);
  assert.deepEqual(preview.documents.map(d => d.id), ["IND2-FILAGE-CAP", "IND2-FILAGE-SHAWINIGAN"]);
  for (const doc of preview.documents) {
    assert.ok(doc.content.kind === "historical_image" && existsSync("public" + doc.content.localSrc));
    assert.match(doc.rightsLabel, /CC BY 4.0/);
    assert.doesNotMatch(doc.content.visibleCaption ?? "", /production (domestique|manufacturière)/);
  }
  assert.equal(preview.documents[1].dateLabel, "Date inconnue");
});

test("la correction cible les moyens de production et relance une comparaison limitée aux lieux", () => {
  assert.match(question.prompt, /Compare les moyens de production utilisés dans les foyers et dans les manufactures/);
  assert.match(question.expectedAnswer, /rouet.*machines à filer/);
  const { questions: [q], documents } = createCatalogLearningSessionQuestions([question.id]);
  const def = createPedagogicalQuestionDefinition(q, question.knowledgeHeadingId, "Deuxième phase d’industrialisation", documents);
  assert.equal(def.primaryOperationId, "differences_and_similarities");
  assert.equal(def.writingMethod, undefined);
  assert.deepEqual(def.requiredDocumentIds, []);
  const context = def.evaluationContext!;
  assert.deepEqual(context.approvedDocuments.map(d => d.id), question.historicalDocumentIds);
  assert.equal(context.evaluationGuide!.expectedAnswer, question.expectedAnswer);
  const criteria = context.successCriteria.join(" ");
  assert.match(criteria, /Une seule différence entre les moyens de production.*une seule question.*jamais une omission/);
  assert.match(criteria, /limitée aux lieux.*est incomplète.*Tu as bien distingué les lieux de production/);
  assert.match(criteria, /Ne pas exiger le mot rouet/);
  assert.deepEqual(context.referenceMonograph?.linkedSectionIds, ["mono:deuxieme-phase-d-industrialisation:production"]);
});
