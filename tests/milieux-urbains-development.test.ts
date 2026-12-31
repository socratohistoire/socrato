import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { validateApprovedQuestion } from "../lib/pedagogical-reference/approved-question.ts";
import { URBAN_DEVELOPMENT_QUESTION as question } from "../lib/pedagogical-reference/milieux-urbains-development.ts";
import { URBAN_AREAS_HISTORICAL_RECORD as record } from "../lib/pedagogical-reference/records/milieux-urbains.ts";
import { LocalActivityCreatorProvider } from "../lib/teacher-activity-creator/local-provider.ts";
import { createLocalActivityPreview, getEligibleActivityQuestions } from "../lib/teacher-activity-creator/preview.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { sectionCPlanColumns, sectionCSchema } from "../lib/student-learning-session/section-c-writing-plan.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
import { reviewWriting, writingContext } from "../lib/pedagogical-session-engine/section-c-review.ts";

test("la section C de 1896–1945 ouvre le dossier des milieux urbains au complet", async () => {
  const catalog = await new LocalActivityCreatorProvider("development").getCatalog();
  const config = {
    title: "Les milieux urbains", workType: "development" as const, notionIds: [question.knowledgeHeadingId],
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
    "comparison_table", "historical_image", "historical_excerpt", "historical_excerpt", "historical_excerpt", "historical_image",
  ]);
  const testimony = preview.documents[2];
  assert.equal(testimony.id, "MU-C-PAYETTE");
  assert.ok(testimony.content.kind === "historical_excerpt" && testimony.content.adapted);
  assert.match(testimony.authorLabel ?? "", /A. Payette/);
  assert.match(testimony.sourceLabel, /Men’s Wear Review, janvier 1922, p. 34/);
  assert.match(testimony.content.excerpt, /loyers.*tramway plus souvent.*Saint-Henri/);
  assert.match(question.expectedAnswer, /logement moins cher/);
  assert.doesNotMatch(question.expectedAnswer, /Sainte-Catherine|correspondance|contrat de 1918/);
  for (const doc of preview.documents) {
    assert.ok(doc.sourceUrls.length && doc.rightsLabel);
    if (doc.content.kind === "historical_image") assert.ok(existsSync("public" + doc.content.localSrc));
  }
});

test("les deux plans suivent les mêmes volets, sans imposer la citation des six documents", () => {
  const { questions: [q], documents } = createCatalogLearningSessionQuestions([question.id]);
  assert.deepEqual(q.requiredDocumentIds, []);
  assert.equal(new Set(documents.map(doc => doc.id)).size, 6);
  assert.deepEqual(sectionCPlanColumns(q.id), ["Les infrastructures sanitaires", "Le transport en commun"]);
  const schema = sectionCSchema(q.id);
  assert.match(schema.elements[0], /sanitaires/);
  assert.match(schema.elements[1], /transport/);
  const definition = createPedagogicalQuestionDefinition(q, question.knowledgeHeadingId, "test", documents);
  const axes = writingContext(definition);
  assert.deepEqual(axes.map(axis => axis.preuvesPossibles.map(proof => proof.document)), [[2, 4, 6], [3, 5]]);
});

test("la relance sur le témoignage de Payette laisse déduire l’effet sans orienter un élève qui parle des lignes", () => {
  const { questions: [q], documents } = createCatalogLearningSessionQuestions([question.id]);
  const d = createPedagogicalQuestionDefinition(q, question.knowledgeHeadingId, "test", documents);
  const part = (quote: string) => ({ quote, status: "present", controle: "explicite", comment: "", contradiction: false });
  const check = (document: number, idea: string, fact: string, comment: string) => {
    const axes = [
      { document: 4, affirmation: part("La ville désinfecte son eau."), reason: part("Les familles risquent moins de tomber malades."), evidence: part("Deux installations assurent le traitement.") },
      { document, affirmation: part(idea), reason: { ...part(""), status: "missing", controle: "manque", comment }, evidence: part(fact) },
    ];
    const content = axes.map(a => [a.affirmation.quote, a.reason.quote, a.evidence.quote].join(" ")).join("\n");
    return reviewWriting({ substantive: true, axes }, {
      sessionId: "test", activityId: "test", questionId: d.id, notionId: d.notionId, primaryOperationId: d.primaryOperationId,
      operationIds: d.operationIds, historicalKnowledgeIds: d.historicalKnowledgeIds, documentIds: d.documentIds, attemptNumber: 1, hintLevel: 0, content,
    }, d, () => false).arpAnalysis![1].reason.comment;
  };
  assert.equal(check(3, "Le tramway dessert des quartiers plus éloignés.", "Selon Payette, des gens prennent le tramway plus souvent à Saint-Henri.", "Comment ce changement aide-t-il les usagers ?"),
    "Document 3 — Quel avantage le tramway offre-t-il aux familles qui trouvent les loyers du centre-ville trop chers ?");
  assert.equal(check(5, "La compagnie agrandit son réseau.", "Elle prolonge deux lignes.", "Comment ces prolongements facilitent-ils les déplacements ?"),
    "Document 5 — Comment ces prolongements facilitent-ils les déplacements ?");
});
