import assert from "node:assert/strict";
import test from "node:test";
import { SECOND_INDUSTRIALIZATION_HISTORICAL_RECORD as record } from "../lib/pedagogical-reference/records/second-industrialization.ts";
import { validateHistoricalRecord } from "../lib/pedagogical-reference/historical-record.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
import { selectRelevantMonographPassages } from "../lib/pedagogical-session-engine/openai-analyzer.ts";
import type { LearningSessionQuestion } from "../lib/student-learning-session/types.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";

const official = ["Ressources naturelles", "Production manufacturière et domestique", "Industrie de guerre", "Capitalisme de monopole", "Investissements étrangers", "Rôle de l’État", "Échanges commerciaux"];

test("la monographie couvre les sept précisions, avec des paragraphes sourcés et aucun lien orphelin", () => {
  assert.deepEqual(validateHistoricalRecord(record), {});
  assert.deepEqual(record.knowledgePrecisions.map(p => p.officialLabel), official);
  assert.equal(record.status, "ready-for-review");
  assert.equal(record.approvedAt, null);
  const paragraphs = record.manual.sections.flatMap(s => s.paragraphs);
  assert.equal(new Set(paragraphs.map(p => p.id)).size, paragraphs.length);
  const linked = new Set(record.knowledgePrecisions.flatMap(p => p.linkedStatementIds));
  for (const paragraph of paragraphs) {
    assert.ok(linked.has(paragraph.id), paragraph.id);
    for (const sourceId of paragraph.sourceIds) {
      const source = record.sourceCatalog.find(s => s.id === sourceId);
      assert.ok(source?.url && source.locator && source.verificationStatus === "verified", paragraph.id);
    }
  }
  for (const precision of record.knowledgePrecisions) {
    assert.ok(precision.linkedStatementIds.length);
    assert.ok(precision.linkedStatementIds.every(id => paragraphs.some(p => p.id === id)));
  }
});

test("les repères et nuances évitent les anachronismes et les généralisations économiques", () => {
  const text = record.manual.sections.flatMap(s => s.paragraphs).map(p => p.text).join(" ");
  assert.match(text, /Au début du XXe siècle, le Royaume-Uni est encore/);
  assert.match(text, /à partir de 1922/);
  assert.match(text, /production domestique.*cadre du ménage/);
  assert.match(text, /ne place pas encore.*l’ensemble des compagnies/);
  assert.match(text, /Atikamekw/);
  assert.match(text, /ne se limite pas à regarder agir/);
  assert.match(record.manual.scopeBoundary!, /1963.*hors période/);
  for (const marker of record.chronologicalMarkers) assert.ok(marker.sortYear! >= 1896 && marker.sortYear! <= 1945);
  assert.equal(record.expectedLearning.length, 7);
  assert.ok(record.expectedLearning.every(objective => objective.origin === "socrato-editorial-derivation"));
});

function question(prompt: string, answer: string): LearningSessionQuestion {
  return { id: "test:deuxieme-industrialisation:reference", type: "question_without_documents", format: "short-answer", number: 1,
    prompt, instruction: "Explique ta réponse.", primaryOperationId: "causes_and_consequences",
    intellectualOperations: [{ id: "causes_and_consequences", label: "Déterminer des causes et des conséquences" }],
    historicalKnowledgeIds: [record.knowledgeHeadingId], documentRelations: [], localHint: "Consulte le dossier.", initialMessages: [],
    evaluationGuide: { expectedAnswer: answer, commonErrors: [] } };
}

test("l’API reçoit la monographie et retrouve un passage pertinent pour chaque précision", () => {
  const cases = [
    ["Pourquoi une aluminerie s’installe-t-elle à Shawinigan?", "L’électricité disponible alimente la production d’aluminium.", "ressources"],
    ["Explique la coexistence de la production domestique et des manufactures.", "Un ménage peut acheter du tissu tout en continuant à coudre, tricoter ou tisser.", "production"],
    ["Comment les commandes militaires transforment-elles la production?", "Les commandes d’obus et de matériel soutiennent l’expansion et les contrats de guerre.", "guerre"],
    ["Que signifie le capitalisme de monopole?", "La concentration d’entreprises peut donner la domination d’un marché à une seule entreprise.", "monopole"],
    ["Comment évolue l’origine des investissements étrangers au Canada?", "Les capitaux américains dépassent les investissements britanniques à partir de 1922.", "investissements"],
    ["Quel changement entraîne la création d’Hydro-Québec en 1944?", "La nationalisation de Montreal Light, Heat and Power donne une propriété publique aux activités visées.", "etat"],
    ["Explique comment une baisse des débouchés extérieurs affecte les exportations.", "La baisse des commandes et des prix peut freiner la production de pâte et de papier.", "echanges"],
  ];
  for (const [prompt, answer, key] of cases) {
    const definition = createPedagogicalQuestionDefinition(question(prompt, answer), record.knowledgeHeadingId, record.manual.title, []);
    const reference = definition.evaluationContext!.referenceMonograph;
    assert.equal(reference.id, record.id);
    assert.equal(reference.sections.length, record.manual.sections.length);
    assert.equal(reference.sourceCatalog?.length, record.sourceCatalog.length);
    const passages = selectRelevantMonographPassages(definition);
    assert.ok(passages.some(p => p.id.startsWith(`mono:${record.knowledgeHeadingId}:${key}:`)), prompt);
    assert.ok(passages.every(p => p.sources.length && p.sourceIds.every(id => p.sources.some(s => s.id === id))));
    assert.notEqual(definition.writingMethod, "ARP");
  }
});

test("une activité mixte garde la monographie canonique de sa question existante", () => {
  const catalog = createCatalogLearningSessionQuestions(["question:premiere-guerre-mondiale:travail-femmes-usines-effort-guerre"]);
  assert.equal(catalog.questions.length, 1);
  const definition = createPedagogicalQuestionDefinition(catalog.questions[0], record.knowledgeHeadingId, record.manual.title, catalog.documents);
  assert.equal(definition.evaluationContext!.referenceMonograph.knowledgeHeadingId, "premiere-guerre-mondiale");
});
