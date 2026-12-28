import test from "node:test";
import assert from "node:assert/strict";
import { PEDAGOGICAL_QUESTION_CATALOG } from "../lib/pedagogical-reference/question-catalog.ts";
import { validateApprovedQuestion } from "../lib/pedagogical-reference/approved-question.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createHintSequence } from "../lib/pedagogical-session-engine/demo-definition.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
import { createPedagogicalSession, requestNextHint, submitStudentResponse } from "../lib/pedagogical-session-engine/engine.ts";

const notion = "politique-interieure-canadienne";
const catalog = PEDAGOGICAL_QUESTION_CATALOG.filter(q => q.knowledgeHeadingId === notion);
const session = createCatalogLearningSessionQuestions(catalog.map(q => q.id));
function definition(key: string) {
  const question = session.questions.find(q => q.id === "question:" + notion + ":" + key)!;
  return createPedagogicalQuestionDefinition(question, "migrations", "Révision", session.documents);
}

test("les sept interprétations gardent leurs documents utiles, leur notion et deux indices distincts en mode élève et pour l’analyse", () => {
  const written = catalog.filter(q => q.format === "document-interpretation");
  assert.equal(written.length, 7);
  for (const q of written) {
    assert.deepEqual(validateApprovedQuestion(q), {});
    const live = session.questions.find(item => item.id === q.id)!;
    const def = definition(q.id.split(":").at(-1)!);
    assert.equal(def.writingMethod, undefined);
    assert.equal(def.evaluationContext!.referenceMonograph.knowledgeHeadingId, notion);
    assert.equal(def.documentIds.length, q.id.endsWith("territoire-quebec-1896-1912") ? 1 : 2);
    assert.deepEqual(def.documentIds, q.historicalDocumentIds);
    assert.deepEqual(def.evaluationContext!.approvedDocuments.map(doc => doc.id), def.documentIds);
    assert.deepEqual(def.hintSequence, createHintSequence(live));
    assert.equal(live.localHint, def.hintSequence[1]);
    const activity = { sessionId: "s", activityId: "a", notionId: notion, dashboardHref: "/", questions: [def] };
    const first = requestNextHint(activity, createPedagogicalSession(activity));
    const second = requestNextHint(activity, first.state);
    assert.notEqual(first.hint!.text, second.hint!.text);
    assert.notEqual(first.hint!.text, q.instruction);
    assert.match(def.evaluationContext!.successCriteria.join(" "), /ce qui manque/);
  }
});

test("les appuis de remplacement et les photographies de contexte ne deviennent pas obligatoires", () => {
  for (const key of ["impot-revenu-cause-1917", "pensionnats-assimilation-1896-1945"]) {
    assert.deepEqual(definition(key).requiredDocumentIds, []);
  }
  assert.deepEqual(definition("inuit-responsabilite-federale-1939").requiredDocumentIds, ["PIC-INUIT-JUGEMENT-1939"]);
  assert.deepEqual(definition("reglement-17-positions").requiredDocumentIds, ["PIC-R17-REGLEMENT-1912", "PIC-R17-BELCOURT-1916"]);
});

test("la loi de 1912 suffit pour la maîtrise avancée sans texte sur les écoles", async () => {
  const q = definition("territoire-quebec-1896-1912");
  assert.match(q.questionPrompt!, /direction/);
  assert.deepEqual(q.requiredDocumentIds, ["PIC-TERRITOIRE-EXTENSION-1912"]);
  const activity = { sessionId: "s", activityId: "a", notionId: notion, dashboardHref: "/", questions: [q] };
  const attempt = await submitStudentResponse(activity, createPedagogicalSession(activity), "Le Québec s’agrandit vers le nord jusqu’au détroit d’Hudson.", {
    async analyze() {
      return {
        responseDisposition: "substantive", pedagogicalOutcome: "satisfactory", historicalAccuracy: "demonstrated",
        primaryOperationPerformance: "demonstrated", justificationQuality: "demonstrated", documentUse: "demonstrated",
        demonstratedKnowledgeIds: [notion], observedOperationIds: [q.primaryOperationId], usedDocumentIds: ["PIC-TERRITOIRE-EXTENSION-1912"],
        observedStrengths: ["Tu situes correctement l’agrandissement."], missingElements: [], nextAction: "complete_question", confidence: "high",
      };
    },
  });
  assert.equal(attempt.state.questionStates[0].result?.advancedMastery, true);
});

test("la classe de Fort George est la même dans le dossier, les indices et le corrigé", () => {
  const q = definition("pensionnats-assimilation-1896-1945");
  const photo = q.evaluationContext!.approvedDocuments[1];
  assert.equal(photo.id, "AI-I-004");
  assert.match(photo.attribution, /Archives Deschâtelets.*1939/);
  assert.match(photo.content, /Fort George.*religieuse.*croix/);
  assert.match(q.hintSequence[1], /Fort George/);
  assert.match(q.evaluationContext!.evaluationGuide!.expectedAnswer, /Fort George.*croix/);
});

test("la cause de l’impôt et le changement fiscal sont deux questions distinctes, sans document commun", () => {
  const cause = definition("impot-revenu-cause-1917");
  const change = definition("financement-federal-guerre");
  assert.equal(cause.primaryOperationId, "causes_and_consequences");
  assert.equal(change.primaryOperationId, "changes_and_continuities");
  assert.ok(cause.documentIds.every(id => !change.documentIds.includes(id)));
  assert.deepEqual(cause.evaluationContext!.referenceMonograph.linkedSectionIds, ["mono:politique-interieure-canadienne:fiscal"]);
  const [table, speech] = cause.evaluationContext!.approvedDocuments;
  assert.match(table.content, /1914–1915.*60,8[\s\S]*1915–1916.*166,2[\s\S]*1916–1917.*306,5/);
  assert.match(speech.attribution, /Maclean.*1918/);
  assert.match(cause.evaluationContext!.evaluationGuide!.expectedAnswer, /financer l’effort de guerre/);
  assert.match(change.questionPrompt!, /continuité/);
  assert.match(change.evaluationContext!.evaluationGuide!.expectedAnswer, /droits de douane/);
  assert.deepEqual(change.requiredDocumentIds, ["PIC-FIN-WHITE-1917"]);
});

test("les nouvelles exigences sont visibles dans les énoncés et reprises dans les critères", () => {
  const laurier = definition("election-laurier-1896");
  assert.equal(laurier.questionPrompt!.split("?").length - 1, 1);
  assert.match(laurier.questionPrompt!, /Wilfrid Laurier.*1896.*première/);
  assert.doesNotMatch([laurier.questionPrompt, laurier.instruction, ...Object.values(laurier.hintSequence)].join(" "), /partis?|libéraux|conservateurs/i);
  assert.match(laurier.evaluationContext!.successCriteria[0], /Une seule réponse suffit/);
  assert.deepEqual(laurier.requiredDocumentIds, ["PIC-LAURIER-PREMIER-1900"]);
  assert.match(laurier.evaluationContext!.evaluationGuide!.expectedAnswer, /premier Canadien français.*premier ministre du Canada/);
  const territory = definition("territoire-quebec-1896-1912");
  assert.match(territory.questionPrompt!, /direction.*repère géographique/);
  assert.match(territory.evaluationContext!.successCriteria[0], /repère géographique/);
});

test("la carte garde ses quatre associations et son corrigé utilise les dates", () => {
  const map = catalog.find(q => q.format === "interactive-association")!.associationInteraction!;
  assert.deepEqual(map.targets.map(t => map.items.find(i => i.id === t.correctItemId)?.label), ["1898", "1905", "1870", "1949"]);
  assert.match(map.correction ?? "", /^1870 .*1898 .*1905 .*1949 /);
});
