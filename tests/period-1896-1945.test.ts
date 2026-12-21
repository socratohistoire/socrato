import assert from "node:assert/strict";
import test from "node:test";
import { getSecondaryFourPeriod, getSecondaryFourKnowledgeHeading } from "../lib/pedagogical-reference/secondary-four.ts";
import { validateHistoricalRecord } from "../lib/pedagogical-reference/historical-record.ts";
import { CANADA_1896_1945_HISTORICAL_RECORDS as records } from "../lib/pedagogical-reference/records/canada-1896-1945.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
import { selectRelevantMonographPassages } from "../lib/pedagogical-session-engine/openai-analyzer.ts";

const precisions: Record<string, string[]> = {
  "clerico-nationalisme": ["L’Action française", "Programme de restauration sociale", "Rôle des francophones dans l’économie"],
  "culture-de-masse": ["Radio", "Cinéma", "Romans du terroir", "Sport professionnel", "Cabarets"],
  "luttes-des-femmes": ["Accès à l’éducation", "Marché du travail", "Reconnaissance juridique", "Droit de vote et d’éligibilité"],
  "mouvement-syndical": ["Syndicats américains et catholiques", "Grèves", "Législation ouvrière"],
  "eglise-catholique": ["Importance de l’effectif religieux", "Influence morale et culturelle", "Coopératives"],
  "education-et-formation-technique": ["Fréquentation scolaire des francophones et des anglophones", "Législation", "Scolarisation des garçons et des filles", "Perfectionnement des pratiques agricoles"],
  "flux-migratoires": ["Origines ethniques des immigrants", "Structures d’accueil", "Contrôle de l’immigration", "Montée de la xénophobie"],
  "grande-depression": ["Krach boursier de 1929", "Problèmes socioéconomiques", "Colonisation", "Mesures des gouvernements fédéral et provincial"],
  "remise-en-question-du-capitalisme": ["Keynésianisme", "Idéologies sociopolitiques"],
  "seconde-guerre-mondiale": ["Climat politique et économique européen", "Gouvernement de guerre", "Plébiscite sur la conscription", "Effort de guerre des hommes et des femmes", "Démobilisation"],
};

test("les 15 notions de 1896-1945 ont chacune leur monographie dans l’ordre du programme", () => {
  const period = getSecondaryFourPeriod("1896-1945")!;
  assert.deepEqual(records.map(r => r.knowledgeHeadingId), period.knowledgeHeadings.map(h => h.id));
  assert.equal(records.flatMap(r => r.knowledgePrecisions).length, 62);
  for (const record of records) assert.deepEqual(validateHistoricalRecord(record), {});
});

for (const [id, labels] of Object.entries(precisions)) {
  test(id + " — précisions, sources et liens pédagogiques", () => {
    const record = records.find(r => r.knowledgeHeadingId === id)!;
    assert.equal(record.status, "ready-for-review");
    assert.equal(record.approvedAt, null);
    assert.deepEqual(record.knowledgePrecisions.map(p => p.officialLabel), labels);
    assert.deepEqual(record.expectedLearning.flatMap(o => o.knowledgeFocus), labels);
    const paragraphs = record.manual.sections.flatMap(section => section.paragraphs);
    assert.deepEqual(record.knowledgePrecisions.flatMap(p => p.linkedStatementIds), paragraphs.map(p => p.id));
    for (const p of paragraphs) {
      assert.ok(p.sourceIds.some(key => record.sourceCatalog.some(s => s.id === key && s.kind !== "official-program" && s.locator && s.url?.startsWith("https://"))));
    }
    for (const list of [record.chronologicalMarkers, record.actors, record.territories, record.relationships, record.vocabulary, record.misconceptions]) assert.ok(list.length);
    for (const heading of record.relationships.flatMap(r => r.relatedKnowledgeHeadingIds)) assert.ok(getSecondaryFourKnowledgeHeading(heading));
    for (const date of record.chronologicalMarkers) assert.ok(date.sortYear! >= 1896 && date.sortYear! <= 1945);
  });
}

test("en révision mixte, la comparaison 1914-1939 utilise la décision canadienne et ses trois documents", () => {
  const { questions, documents } = createCatalogLearningSessionQuestions(["question:seconde-guerre-mondiale:entree-en-guerre-1914-1939"]);
  const def = createPedagogicalQuestionDefinition(questions[0], "migrations", "Révision", documents);
  const mono = def.evaluationContext!.referenceMonograph;
  assert.equal(mono.knowledgeHeadingId, "seconde-guerre-mondiale");
  assert.deepEqual(mono.programPrecisions, ["Gouvernement de guerre"]);
  assert.deepEqual(def.documentIds, ["GM-ENTREE-GAZETTE-1914", "GM-ENTREE-LAURIER-1914", "GM-ENTREE-KING-1939"]);
  const passages = selectRelevantMonographPassages(def);
  assert.ok(passages.some(p => /1914.*automatiquement.*1939.*Parlement/.test(p.text)));
  assert.ok(passages.every(p => p.sources.length && !/rationnement|plébiscite/i.test(p.text)));
});
