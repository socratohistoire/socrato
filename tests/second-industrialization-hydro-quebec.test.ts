import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { validateApprovedQuestion } from "../lib/pedagogical-reference/approved-question.ts";
import { HYDRO_1944_QUESTION as question } from "../lib/pedagogical-reference/second-industrialization-hydro-quebec.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
import { LocalActivityCreatorProvider } from "../lib/teacher-activity-creator/local-provider.ts";
import { createLocalActivityPreview, getEligibleActivityQuestions } from "../lib/teacher-activity-creator/preview.ts";

test("la section A réunit le journal, la loi de 1944 et la photographie de Beauharnois", async () => {
  assert.deepEqual(validateApprovedQuestion(question), {});
  const catalog = await new LocalActivityCreatorProvider("development").getCatalog();
  const config = { title: "Hydro-Québec en 1944", workType: "revision" as const, notionIds: [question.knowledgeHeadingId],
    durationMinutes: 10, questionCount: 1, selectedGroupIds: [], operationId: question.operationId, questionValidated: false };
  const index = getEligibleActivityQuestions(config, catalog).findIndex(q => q.id === question.id);
  assert.ok(index >= 0);
  const preview = createLocalActivityPreview(config, catalog, index);
  assert.deepEqual(preview.documents.map(d => d.id), question.historicalDocumentIds);
  const [article, law, photo] = preview.documents.map(d => d.content);
  assert.ok(article.kind === "historical_excerpt" && article.adapted);
  assert.match(article.excerpt, /projet de loi/);
  assert.ok(law.kind === "historical_excerpt" && law.adapted);
  assert.match(law.excerpt, /dirigeants.*gouvernement du Québec.*fournir de l’énergie.*tarifs.*construire, acheter ou louer/);
  assert.doesNotMatch(law.excerpt, /propriétaire|nationalisation|Montreal Light/i);
  assert.match(preview.documents[1].sourceLabel, /articles 4, 5, 22 et 29/);
  assert.ok(photo.kind === "historical_image" && existsSync("public" + photo.localSrc));
  assert.match(photo.visibleCaption ?? "", /1941.*compagnie privée/);
});

test("le corrigé accepte un changement et distingue la première nationalisation de celle de 1963", () => {
  const { questions: [q], documents } = createCatalogLearningSessionQuestions([question.id]);
  const def = createPedagogicalQuestionDefinition(q, question.knowledgeHeadingId, "Deuxième phase d’industrialisation", documents);
  assert.equal(def.primaryOperationId, "changes_and_continuities");
  assert.equal(def.writingMethod, undefined);
  assert.deepEqual(def.requiredDocumentIds, []);
  const context = def.evaluationContext!;
  assert.deepEqual(context.approvedDocuments.map(d => d.id), question.historicalDocumentIds);
  assert.equal(context.evaluationGuide!.expectedAnswer, question.expectedAnswer);
  assert.match(context.successCriteria.join(" "), /Un seul changement.*1963.*une seule question/);
  assert.match(question.expectedAnswer, /producteur et distributeur.*une partie.*privées/);
  assert.doesNotMatch(context.successCriteria.join(" "), /quelle entreprise y est nommée/);
  assert.match(q.localHint, /document 3.*document 2/);
  const mono = context.referenceMonograph!;
  assert.deepEqual(mono.linkedSectionIds, ["mono:deuxieme-phase-d-industrialisation:etat"]);
  assert.ok(mono.sections.some(s => s.id === mono.linkedSectionIds![0]));
});
