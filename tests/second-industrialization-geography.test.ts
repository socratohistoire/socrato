import assert from "node:assert/strict";
import test from "node:test";
import { validateApprovedQuestion } from "../lib/pedagogical-reference/approved-question.ts";
import { INDUSTRIAL_GEOGRAPHY_QUESTION as question } from "../lib/pedagogical-reference/second-industrialization-geography.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
import { LocalActivityCreatorProvider } from "../lib/teacher-activity-creator/local-provider.ts";
import { createLocalActivityPreview, getEligibleActivityQuestions } from "../lib/teacher-activity-creator/preview.ts";

test("le dossier de section A associe deux publications d’époque à la localisation des industries", async () => {
  assert.deepEqual(validateApprovedQuestion(question), {});
  const catalog = await new LocalActivityCreatorProvider("development").getCatalog();
  const config = { title: "La localisation des industries", workType: "revision" as const, notionIds: [question.knowledgeHeadingId],
    durationMinutes: 10, questionCount: 1, selectedGroupIds: [], operationId: question.operationId, questionValidated: false };
  const index = getEligibleActivityQuestions(config, catalog).findIndex(q => q.id === question.id);
  assert.ok(index >= 0);
  const preview = createLocalActivityPreview(config, catalog, index);
  assert.deepEqual(preview.documents.map(d => d.id), question.historicalDocumentIds);
  const [census, report] = preview.documents.map(d => d.content);
  assert.ok(census.kind === "historical_excerpt" && report.kind === "historical_excerpt");
  assert.match(census.excerpt, /1891.*Montréal/);
  assert.match(report.excerpt, /1927.*Mauricie.*Saguenay.*Abitibi/);
  assert.deepEqual(question.sourceCatalog.map(s => s.publicationYear), [1892, 1929]);
});

test("l’accompagnement accepte un changement géographique et distingue expansion régionale et déménagement", () => {
  const { questions: [q], documents } = createCatalogLearningSessionQuestions([question.id]);
  const def = createPedagogicalQuestionDefinition(q, question.knowledgeHeadingId, "Deuxième phase d’industrialisation", documents);
  assert.equal(def.primaryOperationId, "changes_and_continuities");
  assert.equal(def.writingMethod, undefined);
  assert.deepEqual(def.requiredDocumentIds, []);
  const context = def.evaluationContext!;
  assert.deepEqual(context.approvedDocuments.map(d => d.id), question.historicalDocumentIds);
  assert.equal(context.evaluationGuide!.expectedAnswer, question.expectedAnswer);
  assert.match(context.successCriteria.join(" "), /Un seul changement.*Montréal demeure un centre industriel/);
  const mono = context.referenceMonograph!;
  assert.deepEqual(mono.linkedSectionIds, ["mono:deuxieme-phase-d-industrialisation:ressources", "mono:deuxieme-phase-d-industrialisation:production"]);
  for (const id of mono.linkedSectionIds!) assert.ok(mono.sections.some(s => s.id === id));
});
