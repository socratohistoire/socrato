import { simplifyIndustrializationReasons } from "../lib/pedagogical-reference/industrialization-evaluation.ts";
import type { ARPElement } from "../lib/pedagogical-session-engine/types.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { validateApprovedQuestion } from "../lib/pedagogical-reference/approved-question.ts";
import { SECOND_INDUSTRIALIZATION_QUESTION as question } from "../lib/pedagogical-reference/second-industrialization-development.ts";
import { SECOND_INDUSTRIALIZATION_HISTORICAL_RECORD as record } from "../lib/pedagogical-reference/records/second-industrialization.ts";
import { LocalActivityCreatorProvider } from "../lib/teacher-activity-creator/local-provider.ts";
import { createLocalActivityPreview, getEligibleActivityQuestions } from "../lib/teacher-activity-creator/preview.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { sectionCPlanColumns } from "../lib/student-learning-session/section-c-writing-plan.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
import { selectRelevantMonographPassages } from "../lib/pedagogical-session-engine/openai-analyzer.ts";

test("la section C de 1896–1945 ouvre le dossier de la deuxième industrialisation au complet", async () => {
  const catalog = await new LocalActivityCreatorProvider("development").getCatalog();
  const config = {
    title: "Industrialisation", workType: "development" as const, notionIds: [question.knowledgeHeadingId],
    durationMinutes: 10 as const, questionCount: 1, selectedGroupIds: [], operationId: null, questionValidated: false,
  };
  assert.deepEqual(validateApprovedQuestion(question), {});
  assert.equal(question.historicalRecordId, record.id);
  assert.equal(catalog.notions.find(n => n.id === question.knowledgeHeadingId)?.periodId, "1896-1945");
  const index = getEligibleActivityQuestions(config, catalog).findIndex(q => q.id === question.id);
  assert.ok(index >= 0);
  const preview = createLocalActivityPreview(config, catalog, index);
  assert.equal(preview.questionId, question.id);
  assert.equal(preview.format, "development-150");
  assert.deepEqual(preview.documents.map(d => d.id), question.historicalDocumentIds);
  assert.deepEqual(preview.documents.map(d => d.content.kind), [
    "historical_image", "comparison_table", "historical_excerpt", "comparison_table", "historical_excerpt", "historical_image",
  ]);
  for (const doc of preview.documents) {
    assert.ok(doc.sourceUrls.length && doc.rightsLabel);
    if (doc.content.kind === "historical_image") assert.ok(existsSync("public" + doc.content.localSrc));
  }
});

test("la relance brève reste dans la raison manquante et préserve les autres cases", () => {
  const example = (idea: string, fact: string): ARPElement => ({
    label: idea,
    affirmation: { status: "present", quote: idea, comment: "" },
    reason: { status: "missing", quote: "", comment: "La raison manque. Pourquoi ?" },
    evidence: { status: "present", quote: fact, comment: "" },
    coherence: { status: "incomplete", comment: "" },
  });
  const production = example("La production augmente.", "2 174 805 tonnes en 1929.");
  const cities = example("Les villes grandissent.", "10 625 habitants en 1921.");
  const error = { ...cities, evidence: { ...cities.evidence, status: "incorrect" as const } };
  const elements = [cities, production, error];
  const updated = simplifyIndustrializationReasons(question.id, elements);
  assert.equal(updated[0].reason.comment, "Tes données montrent bien que la population augmente. Pourquoi les nouvelles usines attirent-elles des habitants dans ces villes ?");
  assert.match(updated[1].reason.comment, /^Tes chiffres montrent.*Comment les machines/);
  assert.equal(updated[1].evidence, production.evidence);
  assert.equal(updated[2], error);
  assert.equal(simplifyIndustrializationReasons("autre", elements), elements);
});

test("le plan et l’analyse ARP évaluent deux conséquences avec un choix de preuves", () => {
  const {questions, documents} = createCatalogLearningSessionQuestions([question.id]);
  const definition = createPedagogicalQuestionDefinition(questions[0], "migrations", "Révision", documents);
  assert.equal(definition.writingMethod, "ARP");
  assert.deepEqual(sectionCPlanColumns(question.id), ["La production industrielle", "Le développement des villes"]);
  assert.deepEqual(definition.requiredDocumentIds, []);
  const context = definition.evaluationContext!;
  assert.equal(context.referenceMonograph.id, record.id);
  assert.equal(context.evaluationGuide?.expectedAnswer, question.expectedAnswer);
  assert.deepEqual(context.approvedDocuments.map(d => d.id), question.historicalDocumentIds);
  const docs = context.approvedDocuments;
  assert.deepEqual(docs.map(d => d.id), [
    "IND2-C-PAPETERIE", "IND2-C-POPULATION", "IND2-C-HABITATIONS",
    "IND2-C-PATE", "IND2-C-COURANT", "IND2-C-ARVIDA",
  ]);
  assert.match(docs[0].content, /papetière|machines|défibreurs/i);
  assert.match(docs[1].content, /Ville — 1911 — 1921/);
  assert.match(docs[1].content, /Shawinigan Falls: 1911 = 4 265, 1921 = 10 625/);
  assert.match(docs[1].content, /Grand-Mère: 1911 = 4 783, 1921 = 7 631/);
  assert.match(docs[1].content, /Trois-Rivières: 1911 = 13 691, 1921 = 22 367/);
  assert.match(docs[2].content, /^\[…\] La compagnie a acheté.*usines.*lots.*maisons.*\[…\] La ville possède/);
  assert.doesNotMatch(docs[2].content, /besoins des industries|quartier résidentiel/);
  assert.match(docs[3].content, /2 174 805/);
  assert.match(docs[4].content, /aluminium/);
  assert.match(context.successCriteria.join(" "), /terrains destinés aux habitations à Shawinigan Falls .*document 3/);
  assert.doesNotMatch(context.successCriteria.join(" "), /effectif habituel|1894/);
  const criteria = context.successCriteria.join(" ");
  assert.match(criteria, /croissance/);
  assert.match(criteria, /reason\.comment.*une seule question simple/);
  assert.match(criteria, /Pourquoi les nouvelles usines attirent-elles des habitants/);
  assert.match(criteria, /Comment les machines du document 1 permettent-elles de produire davantage/);
  for (const topic of ["ressources", "production"]) {
    assert.ok(selectRelevantMonographPassages(definition).some(p => p.id.startsWith("mono:" + question.knowledgeHeadingId + ":" + topic + ":")));
  }
});
