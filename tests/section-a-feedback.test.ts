import assert from "node:assert/strict";
import test from "node:test";
import { createPedagogicalFeedback } from "../lib/pedagogical-session-engine/feedback.ts";
import { createResponseRevision } from "../lib/student-learning-session/response-revision.ts";
import { SECTION_A_FEEDBACK_INSTRUCTIONS, OpenAIPedagogicalResponseAnalyzer } from "../lib/pedagogical-session-engine/openai-analyzer.ts";
import type { PedagogicalQuestionDefinition, StructuredResponseAnalysis } from "../lib/pedagogical-session-engine/types.ts";

const question: PedagogicalQuestionDefinition = {
  id: "question:premiere-guerre-mondiale:consequences-conscription-travail-femmes",
  notionId: "premiere-guerre-mondiale", primaryOperationId: "causes_and_consequences",
  operationIds: ["causes_and_consequences"], historicalKnowledgeIds: ["consequences"],
  documentIds: ["doc-1", "doc-2"], requiredDocumentIds: [], hintSequence: { 1: "Observe les documents.", 2: "Compare les situations." },
};
const partial: StructuredResponseAnalysis = {
  responseDisposition: "substantive", pedagogicalOutcome: "partially_satisfactory",
  historicalAccuracy: "demonstrated", primaryOperationPerformance: "partial", documentUse: "partial", justificationQuality: "partial",
  demonstratedKnowledgeIds: ["consequences"], observedOperationIds: ["causes_and_consequences"], usedDocumentIds: ["doc-1"],
  observedStrengths: ["Tu expliques correctement les tensions entre Canadiens français et Canadiens anglais."],
  missingElements: ["Il reste une conséquence à expliquer. Dans le document 2, comment le travail des femmes change-t-il durant la guerre?"],
  correctionPassages: [], nextAction: "request_revision", confidence: "high",
};

test("une réponse incomplète reçoit un encouragement bref puis une seule question", () => {
  const feedback = createPedagogicalFeedback(partial, question, 0);
  assert.equal(feedback.studentFacingText, "Bon début! Dans le document 2, comment le travail des femmes change-t-il durant la guerre?");
  assert.equal(feedback.studentFacingText.match(/\?/g)?.length, 1);
  assert.doesNotMatch(feedback.studentFacingText, /erroné|incorrect/);
  assert.equal(createResponseRevision("La conscription accentue les tensions entre Canadiens français et Canadiens anglais.", partial), undefined);
});

test("seul le passage faux est souligné, sans masquer le fait juste voisin", () => {
  const answer = "Les femmes travaillent dans les usines. La conscription rapproche les francophones et les anglophones.";
  const analysis: StructuredResponseAnalysis = { ...partial, historicalAccuracy: "partial", correctionPassages: [{ quote: "rapproche les francophones et les anglophones", explanation: "Vérifie les relations entre ces groupes dans le document 1." }] };
  const revision = createResponseRevision(answer, analysis)!;
  assert.equal(answer.slice(revision.start, revision.end), "rapproche les francophones et les anglophones");
  assert.equal(answer.slice(0, revision.start), "Les femmes travaillent dans les usines. La conscription ");
});

test("les consignes A sont transmises dans le même appel d’analyse, sans appel additionnel", async () => {
  let calls = 0;
  const analyzer = new OpenAIPedagogicalResponseAnalyzer({ apiKey: "test", model: "test", fetch: async (_url, init) => {
    calls++;
    const request = JSON.parse(String(init?.body));
    assert.ok(request.instructions.includes(SECTION_A_FEEDBACK_INSTRUCTIONS));
    return new Response(JSON.stringify({ output: [{ content: [{ type: "output_text", text: JSON.stringify(partial) }] }] }));
  } });
  const result = await analyzer.analyze({ sessionId: "test", activityId: "test", questionId: question.id, notionId: question.notionId, primaryOperationId: question.primaryOperationId, operationIds: question.operationIds, historicalKnowledgeIds: question.historicalKnowledgeIds, documentIds: question.documentIds, attemptNumber: 1, hintLevel: 0, content: "La conscription provoque des tensions entre Canadiens français et Canadiens anglais." }, question);
  assert.deepEqual(result.correctionPassages, []);
  assert.equal(calls, 1);
});
