import assert from "node:assert/strict";
import test from "node:test";
import { validateApprovedQuestion } from "../lib/pedagogical-reference/approved-question.ts";
import { NEWSPRINT_QUESTION as question } from "../lib/pedagogical-reference/second-industrialization-newsprint.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
import { LocalActivityCreatorProvider } from "../lib/teacher-activity-creator/local-provider.ts";
import { createLocalActivityPreview, getEligibleActivityQuestions } from "../lib/teacher-activity-creator/preview.ts";

test("la section A relie les journaux américains et les papetières québécoises avec deux extraits", async () => {
  assert.deepEqual(validateApprovedQuestion(question), {});
  const catalog = await new LocalActivityCreatorProvider("development").getCatalog();
  const config = { title: "Le papier journal", workType: "revision" as const, notionIds: [question.knowledgeHeadingId],
    durationMinutes: 10, questionCount: 1, selectedGroupIds: [], operationId: question.operationId, questionValidated: false };
  const index = getEligibleActivityQuestions(config, catalog).findIndex(q => q.id === question.id);
  assert.ok(index >= 0);
  const preview = createLocalActivityPreview(config, catalog, index);
  assert.deepEqual(preview.documents.map(d => d.id), question.historicalDocumentIds);
  const [us, qc] = preview.documents.map(d => d.content);
  assert.ok(us.kind === "historical_excerpt" && us.adapted);
  assert.ok(qc.kind === "historical_excerpt" && qc.adapted);
  assert.match(question.prompt, /l’évolution de la presse américaine contribue au développement/);
  assert.match(us.excerpt, /^Les entreprises demandent.*journaux.*1921.*1929/);
  assert.match(qc.excerpt, /papetières du Québec.*10,2 %.*87 %.*Canada/);
});

test("le corrigé relie les besoins américains à la production québécoise et distingue les deux pourcentages", () => {
  const { questions: [q], documents } = createCatalogLearningSessionQuestions([question.id]);
  const def = createPedagogicalQuestionDefinition(q, question.knowledgeHeadingId, "Deuxième phase d’industrialisation", documents);
  assert.equal(def.primaryOperationId, "causes_and_consequences");
  assert.equal(def.writingMethod, undefined);
  assert.deepEqual(def.requiredDocumentIds, []);
  const context = def.evaluationContext!;
  assert.deepEqual(context.approvedDocuments.map(d => d.id), question.historicalDocumentIds);
  assert.equal(context.evaluationGuide!.expectedAnswer, question.expectedAnswer);
  assert.match(context.successCriteria.join(" "), /demande américaine.*10,2 %.*exportations canadiennes.*une seule question/);
  assert.match(q.localHint, /consommation.*1921 et 1929/);
  for (const focus of ["Cause manquante", "Lien manquant", "Conséquence manquante"]) {
    assert.ok(context.successCriteria.some(c => c.includes(focus)), focus);
  }
  const mono = context.referenceMonograph!;
  assert.deepEqual(mono.linkedSectionIds, ["mono:deuxieme-phase-d-industrialisation:echanges"]);
  assert.ok(mono.sections.some(s => s.id === mono.linkedSectionIds![0]));
});
