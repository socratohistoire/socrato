import assert from "node:assert/strict";
import test from "node:test";
import { URBAN_AREAS_HISTORICAL_RECORD as record } from "../lib/pedagogical-reference/records/milieux-urbains.ts";
import { validateHistoricalRecord } from "../lib/pedagogical-reference/historical-record.ts";
import { getSecondaryFourKnowledgeHeading } from "../lib/pedagogical-reference/secondary-four.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
import { selectRelevantMonographPassages } from "../lib/pedagogical-session-engine/openai-analyzer.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import type { LearningSessionQuestion } from "../lib/student-learning-session/types.ts";

test("Milieux urbains couvre les trois précisions de 1896-1945 et relie le contenu à ses sources", () => {
  assert.deepEqual(validateHistoricalRecord(record), {});
  assert.equal(getSecondaryFourKnowledgeHeading(record.knowledgeHeadingId)?.periodId, "1896-1945");
  const labels = ["Santé publique", "Infrastructures", "Services"];
  assert.deepEqual(record.knowledgePrecisions.map(p => p.officialLabel), labels);
  assert.deepEqual(record.expectedLearning.flatMap(o => o.knowledgeFocus), labels);
  const items = record.manual.sections.flatMap(s => [...s.paragraphs, ...(s.tables ?? []).flatMap(t => t.rows)]);
  const ids = new Set(items.map(item => item.id));
  assert.equal(ids.size, items.length);
  assert.deepEqual(new Set(record.knowledgePrecisions.flatMap(p => p.linkedStatementIds)), ids);
  for (const ref of record.sourceCatalog) {
    assert.ok(ref.url?.startsWith("https://") && ref.locator && ref.verificationStatus === "verified");
  }
  for (const id of record.relationships.flatMap(r => r.relatedKnowledgeHeadingIds)) assert.ok(getSecondaryFourKnowledgeHeading(id));
  for (const marker of record.chronologicalMarkers) assert.ok(marker.sortYear! >= 1896 && marker.sortYear! <= 1945);
});

test("l’accompagnement retrouve le bon passage et ses références pour chaque précision", () => {
  const cases = [
    ["Comment les Gouttes de lait cherchent-elles à réduire la mortalité infantile?", "Les dispensaires distribuent du lait pasteurisé aux familles.", "sante:lait"],
    ["Pourquoi Montréal construit-elle une usine de filtration à Atwater?", "La fièvre typhoïde amène Montréal à filtrer et à chlorer son eau.", "eau:atwater"],
    ["Pourquoi fréquenter les bains publics malgré l’eau courante?", "Les ménages qui n’ont pas de baignoire peuvent se laver.", "services:bains"],
    ["Quel changement observe-t-on dans le transport en commun à Québec en 1937?", "Les autobus remplacent progressivement les tramways.", "mobilite:autobus"],
  ];
  for (const [prompt, expectedAnswer, key] of cases) {
    const question: LearningSessionQuestion = {
      id: "test:milieux-urbains:" + key, type: "question_without_documents", format: "short-answer", number: 1,
      prompt, instruction: "Explique ta réponse.", primaryOperationId: "relationships_between_facts",
      intellectualOperations: [{ id: "relationships_between_facts", label: "Mettre en relation des faits" }],
      historicalKnowledgeIds: [record.knowledgeHeadingId], documentRelations: [], localHint: "", initialMessages: [],
      evaluationGuide: { expectedAnswer, commonErrors: [] },
    };
    const definition = createPedagogicalQuestionDefinition(question, record.knowledgeHeadingId, record.manual.title, []);
    assert.equal(definition.evaluationContext?.referenceMonograph.id, record.id);
    const selected = selectRelevantMonographPassages(definition);
    assert.ok(selected.some(p => p.id === "mono:milieux-urbains:" + key), prompt);
    assert.ok(selected.every(p => p.sources.length && p.sourceIds.every(id => p.sources.some(s => s.id === id))));
  }
});

test("une activité mixte conserve la référence propre à une question sur la guerre", () => {
  const { questions, documents } = createCatalogLearningSessionQuestions(["question:premiere-guerre-mondiale:travail-femmes-usines-effort-guerre"]);
  const def = createPedagogicalQuestionDefinition(questions[0], record.knowledgeHeadingId, record.manual.title, documents);
  assert.equal(def.evaluationContext?.referenceMonograph.knowledgeHeadingId, "premiere-guerre-mondiale");
});
