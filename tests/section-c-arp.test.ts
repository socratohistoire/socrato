import test from "node:test";
import assert from "node:assert/strict";
import { validateStructuredAnalysis } from "../lib/pedagogical-session-engine/validation.ts";
import { createPedagogicalFeedback } from "../lib/pedagogical-session-engine/feedback.ts";
import { OpenAIPedagogicalResponseAnalyzer } from "../lib/pedagogical-session-engine/openai-analyzer.ts";
import type { PedagogicalQuestionDefinition, StructuredResponseAnalysis } from "../lib/pedagogical-session-engine/types.ts";

const question: PedagogicalQuestionDefinition = {
  id: "arp-test", notionId: "federation", writingMethod: "ARP", primaryOperationId: "causal_connections",
  operationIds: ["causal_connections"], historicalKnowledgeIds: [], documentIds: [], requiredDocumentIds: [], hintSequence: { 1: "Relis le document 5.", 2: "Observe les échanges." },
};
const text = "La fin du traité favorise l’union. Elle interdit tout commerce. Brown propose de nouveaux débouchés.";
const analysis: StructuredResponseAnalysis = {
  responseDisposition: "substantive", pedagogicalOutcome: "partially_satisfactory", historicalAccuracy: "partial", documentUse: "demonstrated", justificationQuality: "partial", primaryOperationPerformance: "partial",
  demonstratedKnowledgeIds: [], observedOperationIds: [], usedDocumentIds: [], observedStrengths: ["La cause est juste."],
  missingElements: ["La raison est à corriger. Dans le document 5, Brown parle-t-il d’une interdiction de tout commerce? Revois seulement cette raison."], nextAction: "request_revision", confidence: "high",
  arpAnalysis: [{ label: "Cause économique", affirmation: { quote: "La fin du traité favorise l’union.", status: "present", comment: "Cause pertinente." }, reason: { quote: "Elle interdit tout commerce.", status: "incorrect", comment: "Vérifie la portée de la fin du traité." }, evidence: { quote: "Brown propose de nouveaux débouchés.", status: "present", comment: "Fait du dossier pertinent." }, coherence: { status: "to_review", comment: "Ce fait ne prouve pas une interdiction complète." } }],
};
test("réserve les précisions aux cases ARP et évite un message séparé", () => {
  const output = createPedagogicalFeedback(validateStructuredAnalysis(analysis, question, text), question, 0).studentFacingText;
  assert.equal(output, "");
  assert.doesNotMatch(output, /Brown propose de nouveaux débouchés/);
  assert.match(createPedagogicalFeedback(analysis, question, 0).missingElement ?? "", /document 5/);
});
test("refuse les citations inventées et une réussite avec un lien erroné", () => {
  const invented = structuredClone(analysis);
  invented.arpAnalysis![0].reason.quote = "Une phrase absente du texte.";
  assert.throws(() => validateStructuredAnalysis(invented, question, text), /texte réel/);
  assert.throws(() => validateStructuredAnalysis({ ...analysis, pedagogicalOutcome: "satisfactory", nextAction: "complete_question" }, question, text), /incomplète ou erronée/);
  assert.throws(() => validateStructuredAnalysis({ ...analysis, arpAnalysis: [] }, question, text), /obligatoire/);
});
test("signale une preuve absente sans inventer une citation", () => {
  const missing = structuredClone(analysis);
  missing.arpAnalysis![0].evidence = { quote: "", status: "missing", comment: "Ajoute un fait précis du dossier." };
  missing.arpAnalysis![0].coherence.status = "incomplete";
  assert.equal(validateStructuredAnalysis(missing, question, text).arpAnalysis?.[0].evidence.status, "missing");
});
test("transmet ARP à l’analyse et répare un repérage absent", async () => {
  let calls = 0;
  const analyzer = new OpenAIPedagogicalResponseAnalyzer({ apiKey: "test", model: "test", fetch: async (_url, init) => {
    const body = JSON.parse(String(init?.body));
    assert.equal(JSON.parse(body.input).question.writingMethod, "ARP");
    assert.match(body.instructions, /ACCOMPAGNEMENT ARP/);
    assert.match(body.instructions, /au maximum deux courtes phrases/);
    const result = structuredClone(analysis);
    if (++calls === 1) delete result.arpAnalysis;
    return new Response(JSON.stringify({ output: [{ content: [{ type: "output_text", text: JSON.stringify(result) }] }] }));
  } });
  const result = await analyzer.analyze({ sessionId: "test", activityId: "test", questionId: question.id, notionId: question.notionId, primaryOperationId: question.primaryOperationId, operationIds: question.operationIds, historicalKnowledgeIds: [], documentIds: [], attemptNumber: 1, hintLevel: 0, content: text }, question);
  assert.equal(calls, 2);
  assert.equal(result.arpAnalysis?.[0].reason.status, "incorrect");
});

test("filtre un commentaire mal écrit sans solliciter une deuxième analyse IA", async () => {
  let calls = 0;
  const candidate = structuredClone(analysis);
  candidate.arpAnalysis![0].reason.comment = "Quelle raison politique քաղաքական peux-tu vérifier dans le document 5?";
  const analyzer = new OpenAIPedagogicalResponseAnalyzer({ apiKey: "test", model: "test", fetch: async () => {
    calls += 1;
    return new Response(JSON.stringify({ output: [{ content: [{ type: "output_text", text: JSON.stringify(candidate) }] }] }));
  } });
  const result = await analyzer.analyze({ sessionId: "test", activityId: "test", questionId: question.id, notionId: question.notionId, primaryOperationId: question.primaryOperationId, operationIds: question.operationIds, historicalKnowledgeIds: [], documentIds: [], attemptNumber: 1, hintLevel: 0, content: text }, question);
  assert.equal(calls, 1);
  assert.doesNotMatch(result.arpAnalysis![0].reason.comment, /քաղաքական/);
  assert.equal(result.arpAnalysis![0].reason.status, "incorrect");
  assert.equal(result.arpAnalysis![0].reason.quote, candidate.arpAnalysis![0].reason.quote);
  assert.equal(result.pedagogicalOutcome, candidate.pedagogicalOutcome);
  assert.deepEqual(result.demonstratedKnowledgeIds, candidate.demonstratedKnowledgeIds);
});
