import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  acceptHistoricalRecordReviewItems,
  ACTE_UNION_HISTORICAL_RECORD,
  BRITISH_NORTH_AMERICA_ACT_HISTORICAL_RECORD,
  BRITISH_NORTH_AMERICA_ACT_TERRITORIAL_MAPS,
  CATHOLIC_CHURCH_PRESENCE_HISTORICAL_RECORD,
  FEDERAL_PROVINCIAL_RELATIONS_HISTORICAL_RECORD,
  INDIAN_AFFAIRS_HISTORICAL_RECORD,
  MIGRATIONS_HISTORICAL_RECORD,
  NATIONAL_POLICY_HISTORICAL_RECORD,
  RESPONSIBLE_GOVERNMENT_HISTORICAL_RECORD,
  SOCIOCULTURAL_MANIFESTATIONS_HISTORICAL_RECORD,
  WOMEN_ROLE_HISTORICAL_RECORD,
  ACTE_UNION_CAUSAL_PILOT_QUESTION,
  ACTE_UNION_TIMELINE_PROTOTYPE_QUESTION,
  ACTE_UNION_TIMELINE_CAUSAL_DEVELOPMENT_QUESTION,
  ACTE_UNION_DEFINITION_MULTIPLE_CHOICE_QUESTION,
  ACTE_UNION_DURHAM_DEFINITION_MULTIPLE_CHOICE_QUESTION,
  ACTE_UNION_EQUAL_REPRESENTATION_MULTIPLE_CHOICE_QUESTION,
  ACTE_UNION_LANGUAGE_MULTIPLE_CHOICE_QUESTION,
  ACTE_UNION_PROVINCE_SECTIONS_SHORT_ANSWER_QUESTION,
  ACTE_UNION_RESPONSIBLE_GOVERNMENT_SHORT_ANSWER_QUESTION,
  ACTE_UNION_SHARED_DEBT_SHORT_ANSWER_QUESTION,
  ACTE_UNION_LAFONTAINE_OPPOSITION_SHORT_ANSWER_QUESTION,
  ACTE_UNION_DOCUMENT_SOURCE_CATALOG,
  createEmptyApprovedQuestion,
  createEmptyHistoricalRecord,
  PEDAGOGICAL_REFERENCE_PILOTS,
  PEDAGOGICAL_QUESTION_CATALOG,
  getQuestionsForKnowledgeHeading,
  validateApprovedQuestion,
  validateHistoricalRecord,
  canApproveHistoricalRecord,
  countHistoricalRecordReview,
  createHistoricalRecordReviewDraft,
  getHistoricalRecordReviewItems,
  type HistoricalRecord,
} from "../lib/pedagogical-reference/index.ts";

function assertCompleteMonographRecord(record: HistoricalRecord, expectedSectionIds: readonly string[], minimumParagraphs: number) {
  const paragraphs = record.manual.sections.flatMap(({ paragraphs }) => paragraphs);
  const tables = record.manual.sections.flatMap(({ tables = [] }) => tables);
  assert.deepEqual(record.manual.sections.map(({ id }) => id), expectedSectionIds);
  assert.ok(paragraphs.length >= minimumParagraphs);
  assert.equal(tables.length, 2);
  assert.ok(tables.every(({ columns, rows }) => rows.every(({ cells }) => cells.length === columns.length)));
  const statements = [
    ...record.knowledgePrecisions, ...paragraphs, ...tables.flatMap(({ rows }) => rows), ...record.narrative,
    ...record.chronologicalMarkers, ...record.actors, ...record.territories, ...record.relationships,
    ...record.vocabulary, ...record.misconceptions, ...record.expectedLearning,
  ];
  const statementIds = new Set(statements.map(({ id }) => id));
  assert.equal(statementIds.size, statements.length);
  const sourceIds = new Set(record.sourceCatalog.map(({ id }) => id));
  assert.ok(statements.every(({ sourceIds: links }) => links.length > 0 && links.every((id) => sourceIds.has(id))));
  assert.ok(record.knowledgePrecisions.every(({ coverageStatus, linkedStatementIds }) => coverageStatus === "complete" && linkedStatementIds.length >= 5 && linkedStatementIds.every((id) => statementIds.has(id))));
  assert.ok(record.sourceCatalog.every(({ verificationStatus, url, locator }) => verificationStatus === "verified" && Boolean(url) && locator.length > 20));
  assert.deepEqual(new Set(record.expectedLearning.flatMap(({ operationIds }) => operationIds)), new Set([
    "time_and_space", "establish_facts", "differences_and_similarities", "causes_and_consequences",
    "changes_and_continuities", "relationships_between_facts", "causal_connections",
  ]));
  assert.deepEqual(validateHistoricalRecord(record), {});
  assert.deepEqual(validateHistoricalRecord({ ...record, status: "ready-for-review" }), {});
}

test("documente les quatre précisions du rôle des femmes sans approuver le dossier", () => {
  const record = WOMEN_ROLE_HISTORICAL_RECORD;
  assert.equal(record.id, "historical-record:role-des-femmes");
  assert.equal(record.knowledgeHeadingId, "role-des-femmes");
  assert.equal(record.status, "draft");
  assert.equal(record.version, null);
  assert.equal(record.approvedAt, null);
  assert.deepEqual(record.knowledgePrecisions.map(({ officialLabel }) => officialLabel), [
    "Statuts juridique et politique",
    "Secteurs d’activité",
    "Communautés religieuses féminines",
    "Organisations féminines anglophones",
  ]);
  assert.deepEqual(record.knowledgePrecisions.map(({ officialOrder }) => officialOrder), [1, 2, 3, 4]);
  assertCompleteMonographRecord(record, [
    "rf-mono-definition",
    "rf-mono-status",
    "rf-mono-family",
    "rf-mono-work",
    "rf-mono-religious",
    "rf-mono-organizations",
    "rf-mono-contrasts",
    "rf-mono-balance",
  ], 36);
  assert.deepEqual(record.chronologicalMarkers.map(({ sortYear }) => sortYear), [1843, 1849, 1866, 1871, 1884, 1888, 1893, 1896]);
  const monographText = record.manual.sections.flatMap(({ paragraphs }) => paragraphs).map(({ text }) => text).join("\n");
  assert.match(monographText, /L’absence d’une profession inscrite au recensement ne signifie donc pas l’absence de travail/);
  assert.match(monographText, /Responsabilité institutionnelle ne signifie donc pas égalité dans l’Église/);
  const route = readFileSync(new URL("../app/admin/pedagogical-reference/notions/[notionId]/page.tsx", import.meta.url), "utf8");
  assert.match(route, /notionId === "role-des-femmes".*record=\{WOMEN_ROLE_HISTORICAL_RECORD\}/);
});

test("documente les trois précisions des manifestations socioculturelles sans approuver le dossier", () => {
  const record = SOCIOCULTURAL_MANIFESTATIONS_HISTORICAL_RECORD;
  assert.equal(record.id, "historical-record:manifestations-socioculturelles");
  assert.equal(record.knowledgeHeadingId, "manifestations-socioculturelles");
  assert.equal(record.status, "draft");
  assert.equal(record.version, null);
  assert.equal(record.approvedAt, null);
  assert.deepEqual(record.knowledgePrecisions.map(({ officialLabel }) => officialLabel), [
    "Œuvres patriotiques",
    "Émergence de la littérature féminine",
    "Enseignement supérieur",
  ]);
  assert.deepEqual(record.knowledgePrecisions.map(({ officialOrder }) => officialOrder), [1, 2, 3]);
  assertCompleteMonographRecord(record, [
    "ms-mono-definition",
    "ms-mono-context",
    "ms-mono-patriotic",
    "ms-mono-networks",
    "ms-mono-women",
    "ms-mono-higher",
    "ms-mono-connections",
    "ms-mono-balance",
  ], 36);
  assert.deepEqual(record.chronologicalMarkers.map(({ sortYear }) => sortYear), [1842, 1845, 1852, 1858, 1861, 1871, 1878, 1884, 1888, 1893]);
  const monographText = record.manual.sections.flatMap(({ paragraphs }) => paragraphs).map(({ text }) => text).join("\n");
  assert.match(monographText, /Une production culturelle dépend donc d’un réseau/);
  assert.match(monographText, /ne signifie pas que l’université devient accessible à tous/);
  const route = readFileSync(new URL("../app/admin/pedagogical-reference/notions/[notionId]/page.tsx", import.meta.url), "utf8");
  assert.match(route, /notionId === "manifestations-socioculturelles".*record=\{SOCIOCULTURAL_MANIFESTATIONS_HISTORICAL_RECORD\}/);
});

test("documente les quatre précisions de la présence de l’Église catholique sans approuver le dossier", () => {
  const record = CATHOLIC_CHURCH_PRESENCE_HISTORICAL_RECORD;
  assert.equal(record.id, "historical-record:presence-de-l-eglise-catholique");
  assert.equal(record.knowledgeHeadingId, "presence-de-l-eglise-catholique");
  assert.equal(record.status, "draft");
  assert.equal(record.version, null);
  assert.equal(record.approvedAt, null);
  assert.deepEqual(record.knowledgePrecisions.map(({ officialLabel }) => officialLabel), [
    "Ultramontanisme",
    "Anticléricalisme",
    "Nationalisme de survivance",
    "Dualisme confessionnel des institutions sociales",
  ]);
  assert.deepEqual(record.knowledgePrecisions.map(({ officialOrder }) => officialOrder), [1, 2, 3, 4]);
  assert.ok(record.knowledgePrecisions.every(({ coverageStatus, linkedStatementIds }) => coverageStatus === "complete" && linkedStatementIds.length >= 7));
  assert.deepEqual(record.manual.sections.map(({ id }) => id), [
    "ec-mono-definition",
    "ec-mono-expansion",
    "ec-mono-ultramontanisme",
    "ec-mono-anticlericalisme",
    "ec-mono-nationalisme",
    "ec-mono-dualisme",
    "ec-mono-oeuvres",
    "ec-mono-bilan",
  ]);
  const paragraphs = record.manual.sections.flatMap(({ paragraphs }) => paragraphs);
  const tables = record.manual.sections.flatMap(({ tables = [] }) => tables);
  assert.ok(paragraphs.length >= 36);
  assert.equal(tables.length, 2);
  assert.ok(tables.every(({ columns, rows }) => rows.every(({ cells }) => cells.length === columns.length)));
  const statements = [
    ...record.knowledgePrecisions, ...paragraphs, ...tables.flatMap(({ rows }) => rows), ...record.narrative,
    ...record.chronologicalMarkers, ...record.actors, ...record.territories, ...record.relationships,
    ...record.vocabulary, ...record.misconceptions, ...record.expectedLearning,
  ];
  const statementIds = new Set(statements.map(({ id }) => id));
  assert.equal(statementIds.size, statements.length);
  const sourceIds = new Set(record.sourceCatalog.map(({ id }) => id));
  assert.ok(statements.every(({ sourceIds: links }) => links.length > 0 && links.every((id) => sourceIds.has(id))));
  assert.ok(record.knowledgePrecisions.every(({ linkedStatementIds }) => linkedStatementIds.every((id) => statementIds.has(id))));
  assert.ok(record.sourceCatalog.every(({ verificationStatus, url, locator }) => verificationStatus === "verified" && Boolean(url) && locator.length > 20));
  assert.ok(record.sourceCatalog.some(({ kind, locator }) => kind === "official-program" && locator.includes("quatre précisions")));
  assert.deepEqual(record.chronologicalMarkers.map(({ sortYear }) => sortYear), [1840, 1841, 1844, 1848, 1866, 1867, 1868, 1869, 1874, 1875, 1888, 1896]);
  const monographText = paragraphs.map(({ text }) => text).join("\n");
  assert.match(monographText, /ne signifie pas automatiquement le rejet de toute religion/);
  assert.match(monographText, /Le dualisme ne signifie pas que l’État disparaît/);
  assert.match(monographText, /femmes laïques et des religieuses fondent, administrent/);
  assert.ok(record.misconceptions.some(({ misconception }) => /remplace complètement l’État/.test(misconception)));
  assert.deepEqual(new Set(record.expectedLearning.flatMap(({ operationIds }) => operationIds)), new Set([
    "time_and_space", "establish_facts", "differences_and_similarities", "causes_and_consequences",
    "changes_and_continuities", "relationships_between_facts", "causal_connections",
  ]));
  assert.deepEqual(validateHistoricalRecord(record), {});
  assert.deepEqual(validateHistoricalRecord({ ...record, status: "ready-for-review" }), {});
  const route = readFileSync(new URL("../app/admin/pedagogical-reference/notions/[notionId]/page.tsx", import.meta.url), "utf8");
  assert.match(route, /notionId === "presence-de-l-eglise-catholique".*record=\{CATHOLIC_CHURCH_PRESENCE_HISTORICAL_RECORD\}/);
});

test("documente les quatre précisions des Migrations sans approuver le dossier", () => {
  const record = MIGRATIONS_HISTORICAL_RECORD;
  assert.equal(record.id, "historical-record:migrations");
  assert.equal(record.knowledgeHeadingId, "migrations");
  assert.equal(record.status, "draft");
  assert.equal(record.version, null);
  assert.equal(record.approvedAt, null);
  assert.deepEqual(record.knowledgePrecisions.map(({ officialLabel }) => officialLabel), [
    "Exode rural",
    "Émigration vers les États-Unis",
    "Ouverture de régions de colonisation",
    "Immigration transatlantique",
  ]);
  assert.deepEqual(record.knowledgePrecisions.map(({ officialOrder }) => officialOrder), [1, 2, 3, 4]);
  assert.ok(record.knowledgePrecisions.every(({ coverageStatus, linkedStatementIds }) => coverageStatus === "complete" && linkedStatementIds.length >= 6));
  assert.deepEqual(record.manual.sections.map(({ id }) => id), [
    "mig-mono-definition",
    "mig-mono-context",
    "mig-mono-exode",
    "mig-mono-emigration",
    "mig-mono-colonization",
    "mig-mono-immigration",
    "mig-mono-connections",
    "mig-mono-balance",
  ]);
  const paragraphs = record.manual.sections.flatMap(({ paragraphs }) => paragraphs);
  const tables = record.manual.sections.flatMap(({ tables = [] }) => tables);
  assert.ok(paragraphs.length >= 48);
  assert.equal(tables.length, 3);
  assert.ok(tables.every(({ columns, rows }) => rows.every(({ cells }) => cells.length === columns.length)));
  const statements = [
    ...record.knowledgePrecisions, ...paragraphs, ...tables.flatMap(({ rows }) => rows), ...record.narrative,
    ...record.chronologicalMarkers, ...record.actors, ...record.territories, ...record.relationships,
    ...record.vocabulary, ...record.misconceptions, ...record.expectedLearning,
  ];
  const statementIds = new Set(statements.map(({ id }) => id));
  assert.equal(statementIds.size, statements.length);
  const sourceIds = new Set(record.sourceCatalog.map(({ id }) => id));
  assert.ok(statements.every(({ sourceIds: links }) => links.length > 0 && links.every((id) => sourceIds.has(id))));
  assert.ok(record.knowledgePrecisions.every(({ linkedStatementIds }) => linkedStatementIds.every((id) => statementIds.has(id))));
  assert.ok(record.sourceCatalog.every(({ verificationStatus, url, locator }) => verificationStatus === "verified" && Boolean(url) && locator.length > 20));
  assert.ok(record.sourceCatalog.some(({ kind, locator }) => kind === "official-program" && locator.includes("quatre précisions")));
  assert.deepEqual(record.chronologicalMarkers.map(({ sortYear }) => sortYear), [1832, 1845, 1847, 1848, 1849, 1871, 1872, 1876, 1879, 1880, 1891, 1896]);
  const monographText = paragraphs.map(({ text }) => text).join("\n");
  assert.match(monographText, /19,5 % en 1871[\s\S]*29,2 % en 1891/);
  assert.match(monographText, /ne sont pas des territoires vides/);
  assert.match(monographText, /arrivée au port de Québec ne signifie pas nécessairement un établissement permanent/);
  assert.ok(record.misconceptions.some(({ misconception }) => /Ouest canadien/.test(misconception)));
  assert.deepEqual(new Set(record.expectedLearning.flatMap(({ operationIds }) => operationIds)), new Set([
    "time_and_space", "establish_facts", "differences_and_similarities", "causes_and_consequences",
    "changes_and_continuities", "relationships_between_facts", "causal_connections",
  ]));
  assert.deepEqual(validateHistoricalRecord(record), {});
  assert.deepEqual(validateHistoricalRecord({ ...record, status: "ready-for-review" }), {});
  const route = readFileSync(new URL("../app/admin/pedagogical-reference/notions/[notionId]/page.tsx", import.meta.url), "utf8");
  assert.match(route, /notionId === "migrations".*record=\{MIGRATIONS_HISTORICAL_RECORD\}/);
});

test("documente les quatre précisions de la Politique nationale sans approuver le dossier", () => {
  const record = NATIONAL_POLICY_HISTORICAL_RECORD;
  assert.equal(record.id, "historical-record:politique-nationale");
  assert.equal(record.knowledgeHeadingId, "politique-nationale");
  assert.equal(record.status, "draft");
  assert.equal(record.version, null);
  assert.equal(record.approvedAt, null);
  assert.deepEqual(record.knowledgePrecisions.map(({ officialLabel }) => officialLabel), [
    "Crise économique de 1873",
    "Politique tarifaire",
    "Chemin de fer transcontinental du Canadien Pacifique",
    "Colonisation des terres de l’Ouest",
  ]);
  assert.deepEqual(record.knowledgePrecisions.map(({ officialOrder }) => officialOrder), [1, 2, 3, 4]);
  assert.ok(record.knowledgePrecisions.every(({ coverageStatus, linkedStatementIds }) => coverageStatus === "complete" && linkedStatementIds.length >= 5));
  assert.deepEqual(record.manual.sections.map(({ id }) => id), [
    "pn-mono-definition",
    "pn-mono-crisis",
    "pn-mono-tariff",
    "pn-mono-market",
    "pn-mono-railway",
    "pn-mono-settlement",
    "pn-mono-consequences",
    "pn-mono-balance",
  ]);
  const paragraphs = record.manual.sections.flatMap(({ paragraphs }) => paragraphs);
  const tables = record.manual.sections.flatMap(({ tables = [] }) => tables);
  assert.ok(paragraphs.length >= 45);
  assert.equal(tables.length, 3);
  assert.ok(tables.every(({ columns, rows }) => rows.every(({ cells }) => cells.length === columns.length)));
  const statements = [
    ...record.knowledgePrecisions, ...paragraphs, ...tables.flatMap(({ rows }) => rows), ...record.narrative,
    ...record.chronologicalMarkers, ...record.actors, ...record.territories, ...record.relationships,
    ...record.vocabulary, ...record.misconceptions, ...record.expectedLearning,
  ];
  const statementIds = new Set(statements.map(({ id }) => id));
  assert.equal(statementIds.size, statements.length);
  const sourceIds = new Set(record.sourceCatalog.map(({ id }) => id));
  assert.ok(statements.every(({ sourceIds: links }) => links.length > 0 && links.every((id) => sourceIds.has(id))));
  assert.ok(record.knowledgePrecisions.every(({ linkedStatementIds }) => linkedStatementIds.every((id) => statementIds.has(id))));
  assert.ok(record.sourceCatalog.every(({ verificationStatus, url, locator }) => verificationStatus === "verified" && Boolean(url) && locator.length > 20));
  assert.ok(record.sourceCatalog.some(({ kind, locator }) => kind === "official-program" && locator.includes("quatre précisions")));
  assert.deepEqual(record.chronologicalMarkers.map(({ sortYear }) => sortYear), [1871, 1872, 1873, 1878, 1878, 1879, 1880, 1881, 1885, 1886, 1891, 1896]);
  assert.ok(record.misconceptions.some(({ misconception }) => /territoire vide/.test(misconception)));
  assert.ok(record.misconceptions.some(({ misconception }) => /Clifford Sifton/.test(misconception)));
  assert.deepEqual(new Set(record.expectedLearning.flatMap(({ operationIds }) => operationIds)), new Set([
    "time_and_space", "establish_facts", "differences_and_similarities", "causes_and_consequences",
    "changes_and_continuities", "relationships_between_facts", "causal_connections",
  ]));
  assert.deepEqual(validateHistoricalRecord(record), {});
  assert.deepEqual(validateHistoricalRecord({ ...record, status: "ready-for-review" }), {});
  const route = readFileSync(new URL("../app/admin/pedagogical-reference/notions/[notionId]/page.tsx", import.meta.url), "utf8");
  assert.match(route, /notionId === "politique-nationale".*record=\{NATIONAL_POLICY_HISTORICAL_RECORD\}/);
});

test("documente les cinq précisions des relations fédérales-provinciales sans approuver le dossier", () => {
  const record = FEDERAL_PROVINCIAL_RELATIONS_HISTORICAL_RECORD;
  assert.equal(record.id, "historical-record:relations-federales-provinciales");
  assert.equal(record.knowledgeHeadingId, "relations-federales-provinciales");
  assert.equal(record.status, "draft");
  assert.deepEqual(record.knowledgePrecisions.map(({ officialLabel }) => officialLabel), [
    "Champs de compétence", "Répartition des revenus", "Conférence interprovinciale", "Soulèvements des Métis", "Écoles catholiques hors Québec",
  ]);
  assert.deepEqual(record.knowledgePrecisions.map(({ officialOrder }) => officialOrder), [1, 2, 3, 4, 5]);
  assert.ok(record.knowledgePrecisions.every(({ coverageStatus, linkedStatementIds }) => coverageStatus === "complete" && linkedStatementIds.length >= 5));
  assert.equal(record.manual.sections.length, 9);
  const paragraphs = record.manual.sections.flatMap(({ paragraphs }) => paragraphs);
  const tables = record.manual.sections.flatMap(({ tables = [] }) => tables);
  assert.ok(paragraphs.length >= 39);
  assert.equal(tables.length, 4);
  assert.ok(tables.every(({ columns, rows }) => rows.every(({ cells }) => cells.length === columns.length)));
  const statements = [
    ...record.knowledgePrecisions, ...paragraphs, ...tables.flatMap(({ rows }) => rows), ...record.narrative,
    ...record.chronologicalMarkers, ...record.actors, ...record.territories, ...record.relationships,
    ...record.vocabulary, ...record.misconceptions, ...record.expectedLearning,
  ];
  assert.equal(new Set(statements.map(({ id }) => id)).size, statements.length);
  const sourceIds = new Set(record.sourceCatalog.map(({ id }) => id));
  assert.ok(statements.every(({ sourceIds: links }) => links.length > 0 && links.every((id) => sourceIds.has(id))));
  assert.ok(record.sourceCatalog.every(({ verificationStatus, url }) => verificationStatus === "verified" && Boolean(url)));
  assert.ok(record.sourceCatalog.some(({ kind, locator }) => kind === "official-program" && locator.includes("cinq précisions")));
  assert.deepEqual(new Set(record.expectedLearning.flatMap(({ operationIds }) => operationIds)), new Set([
    "time_and_space", "establish_facts", "differences_and_similarities", "causes_and_consequences",
    "changes_and_continuities", "relationships_between_facts", "causal_connections",
  ]));
  assert.deepEqual(validateHistoricalRecord(record), {});
  assert.deepEqual(validateHistoricalRecord({ ...record, status: "ready-for-review" }), {});
  const questions = getQuestionsForKnowledgeHeading(record.knowledgeHeadingId);
  assert.equal(questions.length, 23);
  const metisComparison = questions.find(({ id }) => id === "question:relations-federales-provinciales:document-interpretation-001");
  assert.deepEqual(metisComparison?.historicalDocumentIds, ["RFP-T-001", "RFP-T-002"]);
  assert.equal(metisComparison?.operationId, "differences_and_similarities");
  assert.match(metisComparison?.prompt, /compare les causes des résistances métisses.*1869-1870.*1885.*ressemblance.*contexte/iu);
  const competencyAssociation = questions.find(({ id }) => id === "question:relations-federales-provinciales:interactive-association-001");
  assert.equal(competencyAssociation?.operationId, "establish_facts");
  assert.deepEqual(competencyAssociation?.historicalDocumentIds, ["RFP-T-003"]);
  assert.equal(competencyAssociation?.associationInteraction?.items.length, 7);
  assert.deepEqual(competencyAssociation?.associationInteraction?.categories?.map(({ label }) => label), ["Ordre fédéral", "Fédéral et provincial", "Ordre provincial"]);
  assert.deepEqual(competencyAssociation?.associationInteraction?.categories?.map(({ articleLabel }) => articleLabel), ["", "", ""]);
  assert.equal(competencyAssociation?.associationInteraction?.tension, undefined);
});

test("documente les quatre précisions de l’AANB de secondaire 4 et son évolution territoriale", () => {
  const record = BRITISH_NORTH_AMERICA_ACT_HISTORICAL_RECORD;
  assert.equal(record.id, "historical-record:acte-de-l-amerique-du-nord-britannique");
  assert.equal(record.knowledgeHeadingId, "acte-de-l-amerique-du-nord-britannique");
  assert.equal(record.status, "draft");
  assert.equal(record.version, null);
  assert.equal(record.approvedAt, null);
  assert.deepEqual(record.knowledgePrecisions.map(({ officialLabel }) => officialLabel), [
    "Grande Coalition", "Conférences", "Structure du fédéralisme canadien", "Territoire du Dominion du Canada",
  ]);
  assert.deepEqual(record.knowledgePrecisions.map(({ officialOrder }) => officialOrder), [1, 2, 3, 4]);
  assert.ok(record.knowledgePrecisions.every(({ coverageStatus }) => coverageStatus === "complete"));
  assert.equal(record.manual.sections.length, 9);
  const paragraphs = record.manual.sections.flatMap(({ paragraphs }) => paragraphs);
  const tables = record.manual.sections.flatMap(({ tables = [] }) => tables);
  assert.ok(paragraphs.length >= 35);
  assert.equal(tables.length, 3);
  assert.ok(tables.every(({ columns, rows }) => rows.every(({ cells }) => cells.length === columns.length)));
  const statements = [
    ...record.knowledgePrecisions, ...paragraphs, ...tables.flatMap(({ rows }) => rows),
    ...record.narrative, ...record.chronologicalMarkers, ...record.actors, ...record.territories,
    ...record.relationships, ...record.vocabulary, ...record.misconceptions, ...record.expectedLearning,
  ];
  const statementIds = new Set(statements.map(({ id }) => id));
  assert.equal(statementIds.size, statements.length);
  const sourceIds = new Set(record.sourceCatalog.map(({ id }) => id));
  assert.ok(statements.every(({ sourceIds: linkedSources }) => linkedSources.length > 0 && linkedSources.every((id) => sourceIds.has(id))));
  assert.ok(record.knowledgePrecisions.every(({ linkedStatementIds }) => linkedStatementIds.length >= 4 && linkedStatementIds.every((id) => statementIds.has(id))));
  assert.ok(record.sourceCatalog.every(({ verificationStatus, url }) => verificationStatus === "verified" && Boolean(url)));
  assert.ok(record.sourceCatalog.some(({ kind, locator }) => kind === "official-program" && locator.includes("p. 46")));
  const monographText = paragraphs.map(({ text }) => text).join("\n");
  assert.match(monographText, /181 députés/);
  assert.match(monographText, /72 membres/);
  assert.match(monographText, /29 mars 1867/);
  assert.match(monographText, /1er juillet/);
  assert.match(monographText, /exclus des négociations officielles/);
  assert.ok(record.misconceptions.some(({ misconception }) => /entièrement indépendant/.test(misconception)));
  assert.deepEqual(new Set(record.expectedLearning.flatMap(({ operationIds }) => operationIds)), new Set([
    "time_and_space", "establish_facts", "differences_and_similarities", "causes_and_consequences",
    "changes_and_continuities", "relationships_between_facts", "causal_connections",
  ]));
  const questions = getQuestionsForKnowledgeHeading(record.knowledgeHeadingId);
  assert.equal(questions.length, 21);
  assert.equal(questions[0]?.operationId, "changes_and_continuities");
  assert.deepEqual(questions[0]?.historicalDocumentIds, ["AANB-M-001", "AANB-M-002"]);
  assert.match(questions[0]?.prompt ?? "", /deux changements territoriaux/);
  const confederationViewpoints = questions.find(({ id }) => id === "question:acte-de-l-amerique-du-nord-britannique:document-interpretation-002");
  assert.equal(confederationViewpoints?.operationId, "differences_and_similarities");
  assert.deepEqual(confederationViewpoints?.historicalDocumentIds, ["AANB-T-001", "AANB-T-002", "AANB-T-003"]);
  assert.match(confederationViewpoints?.expectedAnswer ?? "", /Macdonald.*centre fort.*Cartier.*maîtrise provinciale.*Dorion.*oppose/iu);
  const railwayCondition = questions.find(({ id }) => id === "question:acte-de-l-amerique-du-nord-britannique:document-interpretation-003");
  assert.equal(railwayCondition?.operationId, "establish_facts");
  assert.deepEqual(railwayCondition?.historicalDocumentIds, ["AANB-T-004", "AANB-T-005"]);
  assert.match(railwayCondition?.expectedAnswer ?? "", /chemin de fer reliant les colonies.*Intercolonial/iu);
  const coalitionInterpretation = questions.find(({ id }) => id === "question:gouvernement-responsable:document-interpretation-005");
  assert.equal(coalitionInterpretation?.prompt, "Pourquoi d’anciens adversaires politiques forment-ils la Grande Coalition en 1864?");
  assert.deepEqual(coalitionInterpretation?.historicalDocumentIds, ["GR-T-007"]);
  const coalitionCausal = questions.find(({ id }) => id === "question:acte-de-l-amerique-du-nord-britannique:document-interpretation-004");
  assert.equal(coalitionCausal?.operationId, "causal_connections");
  assert.deepEqual(coalitionCausal?.historicalDocumentIds, ["AANB-T-006", "AANB-T-007", "AANB-T-008"]);
  assert.match(coalitionCausal?.expectedAnswer ?? "", /crises ministérielles.*Grande Coalition.*projet fédéral.*résolutions/iu);
  const intercolonialCauseConsequence = questions.find(({ id }) => id === "question:acte-de-l-amerique-du-nord-britannique:document-interpretation-005");
  assert.equal(intercolonialCauseConsequence?.operationId, "causes_and_consequences");
  assert.deepEqual(intercolonialCauseConsequence?.historicalDocumentIds, ["AANB-M-005", "AANB-S-001", "AANB-T-017"]);
  assert.match(intercolonialCauseConsequence?.expectedAnswer ?? "", /342 196.*522 710.*53 %/);
  const americanThreat = questions.find(({ id }) => id === "question:acte-de-l-amerique-du-nord-britannique:document-interpretation-006");
  assert.equal(americanThreat?.operationId, "causes_and_consequences");
  assert.deepEqual(americanThreat?.historicalDocumentIds, ["AANB-I-001", "AANB-T-009", "AANB-T-010"]);
  assert.match(americanThreat?.expectedAnswer ?? "", /menace militaire américaine.*unir les colonies.*défense.*Intercolonial/iu);
  const territorialFear = questions.find(({ id }) => id === "question:acte-de-l-amerique-du-nord-britannique:document-interpretation-007");
  assert.equal(territorialFear?.operationId, "establish_facts");
  assert.deepEqual(territorialFear?.historicalDocumentIds, ["AANB-I-001"]);
  assert.match(territorialFear?.expectedAnswer ?? "", /invasion.*annexion.*États-Unis/iu);
  const dateAssociation = questions.find(({ id }) => id === "question:acte-de-l-amerique-du-nord-britannique:interactive-association-001");
  assert.equal(dateAssociation?.operationId, "time_and_space");
  assert.deepEqual(dateAssociation?.historicalDocumentIds, ["AANB-M-003", "AANB-M-001", "AANB-M-002", "AANB-M-004"]);
  assert.deepEqual(dateAssociation?.associationInteraction?.items.map(({ label }) => label), ["Carte A", "Carte B", "Carte C", "Carte D"]);
  assert.ok(dateAssociation?.associationInteraction?.items.every(({ imageUrl }) => imageUrl?.endsWith(".png")));
  assert.deepEqual(dateAssociation?.associationInteraction?.targets.map(({ label }) => label), ["1849", "1867", "1873", "1949"]);
  assert.deepEqual(dateAssociation?.associationInteraction?.targets.map(({ correctItemId }) => correctItemId), ["map-b", "map-d", "map-a", "map-c"]);
  const provincesExpansionAssociation = questions.find(({ id }) => id === "question:acte-de-l-amerique-du-nord-britannique:interactive-association-002");
  assert.equal(provincesExpansionAssociation?.operationId, "time_and_space");
  assert.deepEqual(provincesExpansionAssociation?.historicalDocumentIds, []);
  assert.equal(provincesExpansionAssociation?.associationInteraction?.items.length, 6);
  assert.deepEqual(provincesExpansionAssociation?.associationInteraction?.targets.map(({ label }) => label), ["1867", "1870", "1871", "1873", "1905", "1949"]);
  assert.deepEqual(provincesExpansionAssociation?.associationInteraction?.targets.map(({ correctItemId }) => correctItemId), ["provinces-1867", "province-1870", "province-1871", "province-1873", "provinces-1905", "province-1949"]);
  const mapAdhesionDates = questions.find(({ id }) => id === "question:acte-de-l-amerique-du-nord-britannique:interactive-association-004");
  assert.equal(mapAdhesionDates?.operationId, "time_and_space");
  assert.equal(mapAdhesionDates?.associationInteraction?.map?.imageUrl, "/historical-documents/carte-politique-canada-interactive.svg");
  assert.equal(mapAdhesionDates?.associationInteraction?.targets.length, 8);
  assert.equal(mapAdhesionDates?.associationInteraction?.items.length, 8);
  assert.deepEqual(mapAdhesionDates?.associationInteraction?.targets.find(({ id }) => id === "map-zone-ab-sk")?.label, "Alberta et Saskatchewan");
  assert.deepEqual(mapAdhesionDates?.associationInteraction?.targets.find(({ id }) => id === "map-zone-mb-nwt")?.label, "Manitoba et Territoires du Nord-Ouest");
  const conferencesAssociation = questions.find(({ id }) => id === "question:acte-de-l-amerique-du-nord-britannique:interactive-association-003");
  assert.equal(conferencesAssociation?.operationId, "differences_and_similarities");
  assert.deepEqual(conferencesAssociation?.historicalDocumentIds, []);
  assert.deepEqual(conferencesAssociation?.associationInteraction?.items.map(({ label }) => label), ["Conférence de Québec", "Conférence de Londres", "Conférence de Charlottetown"]);
  assert.deepEqual(conferencesAssociation?.associationInteraction?.targets.map(({ label, correctItemId }) => [label, correctItemId]), [[undefined, "conference-charlottetown"], [undefined, "conference-quebec"], [undefined, "conference-london"]]);
  const competenciesAssociation = questions.find(({ id }) => id === "question:acte-de-l-amerique-du-nord-britannique:interactive-association-005");
  assert.equal(competenciesAssociation?.operationId, "relationships_between_facts");
  assert.deepEqual(competenciesAssociation?.associationInteraction?.categories?.map(({ articleLabel }) => articleLabel), ["Article 91", "Articles 92 et 93", "Article 95"]);
  assert.deepEqual(competenciesAssociation?.associationInteraction?.categories?.find(({ id }) => id === "aanb-shared")?.correctItemIds, ["aanb-agriculture", "aanb-immigration"]);
  const conferenceParticipation = questions.find(({ id }) => id === "question:acte-de-l-amerique-du-nord-britannique:short-answer-001");
  assert.equal(conferenceParticipation?.operationId, "relationships_between_facts");
  assert.deepEqual(conferenceParticipation?.historicalDocumentIds, ["AANB-T-011"]);
  assert.match(conferenceParticipation?.expectedAnswer ?? "", /Île-du-Prince-Édouard rejette.*Terre-Neuve.*n’adhèrent.*1867/iu);
  assert.equal(BRITISH_NORTH_AMERICA_ACT_TERRITORIAL_MAPS.length, 4);
  assert.ok(BRITISH_NORTH_AMERICA_ACT_TERRITORIAL_MAPS.every(({ status, assetUrl }) => status === "ready-for-review" && assetUrl.endsWith(".png")));
  assert.deepEqual(validateHistoricalRecord(record), {});
  assert.deepEqual(validateHistoricalRecord({ ...record, status: "ready-for-review" }), {});
  const route = readFileSync(new URL("../app/admin/pedagogical-reference/notions/[notionId]/page.tsx", import.meta.url), "utf8");
  assert.match(route, /notionId === "acte-de-l-amerique-du-nord-britannique".*record=\{BRITISH_NORTH_AMERICA_ACT_HISTORICAL_RECORD\}/);
});

test("documente la monographie des affaires indiennes sans l’approuver", () => {
  const record = INDIAN_AFFAIRS_HISTORICAL_RECORD;
  assert.equal(record.id, "historical-record:affaires-indiennes");
  assert.equal(record.status, "draft");
  assert.deepEqual(record.knowledgePrecisions.map(({ officialLabel }) => officialLabel), [
    "Création des réserves indiennes au Bas-Canada",
    "Missions catholiques et protestantes",
    "Loi sur les Indiens",
  ]);
  assert.ok(record.knowledgePrecisions.every(({ coverageStatus, linkedStatementIds }) => coverageStatus === "complete" && linkedStatementIds.length >= 6));
  assert.deepEqual(record.manual.sections.map(({ id }) => id), [
    "ai-mono-framing",
    "ai-mono-policy",
    "ai-mono-reserves",
    "ai-mono-responses",
    "ai-mono-missions",
    "ai-mono-transition",
    "ai-mono-indian-act",
    "ai-mono-legacy",
  ]);
  const paragraphs = record.manual.sections.flatMap(({ paragraphs }) => paragraphs);
  const tables = record.manual.sections.flatMap(({ tables = [] }) => tables);
  assert.ok(paragraphs.length >= 35);
  assert.ok(paragraphs.every(({ sourceIds }) => sourceIds.length > 0));
  assert.equal(tables.length, 3);
  assert.ok(tables.flatMap(({ rows }) => rows).every(({ sourceIds, cells }) => sourceIds.length > 0 && cells.length > 0));
  assert.deepEqual(record.chronologicalMarkers.map(({ sortYear }) => sortYear), [1840, 1841, 1844, 1850, 1851, 1853, 1857, 1867, 1869, 1876, 1880]);
  assert.ok(record.misconceptions.some(({ misconception }) => /pensionnat/.test(misconception)));
  assert.ok(record.misconceptions.some(({ misconception }) => /passivement/.test(misconception)));
  assert.deepEqual(new Set(record.expectedLearning.flatMap(({ operationIds }) => operationIds)), new Set([
    "time_and_space",
    "establish_facts",
    "differences_and_similarities",
    "causes_and_consequences",
    "changes_and_continuities",
    "relationships_between_facts",
    "causal_connections",
  ]));
  assert.ok(record.sourceCatalog.every(({ verificationStatus }) => verificationStatus === "verified"));
  assert.deepEqual(validateHistoricalRecord(record), {});
});

test("documente la monographie du gouvernement responsable sans l’approuver", () => {
  const record = RESPONSIBLE_GOVERNMENT_HISTORICAL_RECORD;
  assert.equal(record.id, "historical-record:gouvernement-responsable");
  assert.equal(record.status, "draft");
  assert.ok(record.manual.sections.length >= 7);
  assert.ok(record.manual.sections.flatMap(({ paragraphs }) => paragraphs).length >= 20);
  assert.deepEqual(record.chronologicalMarkers.map(({ sortYear }) => sortYear), [1841, 1842, 1843, 1848, 1849, 1864]);
  assert.ok(record.knowledgePrecisions.every(({ coverageStatus, linkedStatementIds }) => coverageStatus === "complete" && linkedStatementIds.length > 0));
  assert.ok(record.misconceptions.some(({ misconception }) => /indépendant/.test(misconception)));
  assert.ok(record.expectedLearning.some(({ text }) => /La Fontaine-Baldwin/.test(text)));
  assert.deepEqual(record.knowledgePrecisions.map(({ officialLabel }) => officialLabel), [
    "Alliance des Réformistes",
    "Fonctionnement du gouvernement responsable",
    "Instabilité ministérielle",
  ]);
  assert.ok(record.manual.sections.some(({ id }) => id === "gr-mono-instability"));
  assert.deepEqual(record.manual.sections.map(({ id }) => id), [
    "gr-mono-definition",
    "gr-mono-union",
    "gr-mono-alliance",
    "gr-mono-crises",
    "gr-mono-1848",
    "gr-mono-effects",
    "gr-mono-instability",
    "gr-mono-limits",
  ]);
  assert.deepEqual(validateHistoricalRecord(record), {});
});

test("sépare formellement le dossier, la fiche et la question", () => {
  const record = createEmptyHistoricalRecord("acte-union");
  const question = createEmptyApprovedQuestion("acte-union", 1);
  assert.equal(record.id, "historical-record:acte-union");
  assert.equal(question.historicalRecordId, record.id);
  assert.equal(question.referenceCardId, "reference-card:acte-union");
  assert.equal(question.scope, "notional");
  assert.deepEqual(question.relatedKnowledgeHeadingIds, ["acte-union"]);
});

test("relie explicitement les acquis de 3e secondaire au début de la 4e secondaire", () => {
  const bridge = ACTE_UNION_HISTORICAL_RECORD.manual.sections.find(({ id }) => id === "mono-secondary-three-bridge");
  assert.ok(bridge);
  assert.equal(bridge.paragraphs.length, 10);
  assert.deepEqual(ACTE_UNION_HISTORICAL_RECORD.manual.sections.map(({ id }) => id), [
    "mono-before-union",
    "mono-secondary-three-bridge",
    "mono-durham",
    "mono-adoption",
    "mono-introduction",
    "mono-reactions",
    "mono-structure",
    "mono-representation",
    "mono-administration",
    "mono-language-territory",
    "mono-consequences",
  ]);
  assert.match(bridge.paragraphs.at(-1)?.text ?? "", /92 Résolutions.*résolutions Russell.*Rébellions.*Durham.*Acte d’Union/);
  assert.ok(ACTE_UNION_HISTORICAL_RECORD.sourceCatalog.some(({ id }) => id === "anq-chronology-1837-1838"));
  assert.ok(ACTE_UNION_HISTORICAL_RECORD.sourceCatalog.some(({ id }) => id === "canada-discover-rebellions-1837-1838"));
});

test("répertorie aussi les sources de la banque de documents dans le catalogue de l’Acte d’Union", () => {
  const catalogUrls = new Set(ACTE_UNION_HISTORICAL_RECORD.sourceCatalog.map(({ url }) => url).filter(Boolean));
  assert.ok(ACTE_UNION_DOCUMENT_SOURCE_CATALOG.length > 20);
  for (const source of ACTE_UNION_DOCUMENT_SOURCE_CATALOG) assert.ok(catalogUrls.has(source.url), source.url);
  assert.equal(catalogUrls.size, ACTE_UNION_HISTORICAL_RECORD.sourceCatalog.filter(({ url }) => url).length);
});

test("ajoute une seule dérivation non redondante sur les 92 Résolutions et la réponse Russell", () => {
  const objectives = ACTE_UNION_HISTORICAL_RECORD.expectedLearning;
  const comparison = objectives.find(({ id }) => id === "e-demands-response");
  const chain = objectives.find(({ id }) => id === "e-chain");
  assert.ok(comparison);
  assert.deepEqual(comparison.operationIds, ["differences_and_similarities", "relationships_between_facts"]);
  assert.match(chain?.text ?? "", /92 Résolutions.*résolutions Russell.*Rébellions.*rapport Durham.*Acte d’Union/);
  assert.equal(objectives.filter(({ text }) => /Comparer les principales demandes des 92 Résolutions/.test(text)).length, 1);
  assert.equal(new Set(objectives.map(({ id }) => id)).size, objectives.length);
  assert.ok(ACTE_UNION_HISTORICAL_RECORD.chronologicalMarkers.some(({ id }) => id === "c-ninety-two-resolutions"));
  assert.ok(ACTE_UNION_HISTORICAL_RECORD.chronologicalMarkers.some(({ id }) => id === "c-russell-resolutions"));
});

test("complète les faits essentiels sans répéter ceux déjà présents", () => {
  const facts = ACTE_UNION_HISTORICAL_RECORD.narrative;
  assert.deepEqual(facts.slice(0, 3).map(({ id }) => id), ["ninety-two-resolutions", "russell-resolutions", "context"]);
  assert.match(facts[0]?.text ?? "", /Conseil législatif électif.*exécutif.*revenus publics/);
  assert.match(facts[1]?.text ?? "", /refusent.*Conseil législatif électif.*exécutif responsable.*revenus/);
  assert.match(facts[2]?.text ?? "", /morts.*arrestations.*pendaisons.*déportations.*exils.*Conseil spécial/);
  assert.equal(new Set(facts.map(({ id }) => id)).size, facts.length);
  assert.equal(facts.filter(({ text }) => /92 Résolutions/.test(text)).length, 1);
  assert.equal(facts.filter(({ text }) => /résolutions Russell/.test(text)).length, 1);
});

test("empêche l’approbation d’un dossier ou d’une question non documentés", () => {
  const record = { ...createEmptyHistoricalRecord("acte-union"), status: "approved" as const };
  const question = { ...createEmptyApprovedQuestion("acte-union", 1), status: "approved" as const };
  assert.ok(Object.keys(validateHistoricalRecord(record)).length > 0);
  assert.ok(Object.keys(validateApprovedQuestion(question)).length > 0);
});

test("prépare les dossiers pilotes, les questions approuvées et les questions à valider", () => {
  assert.deepEqual(PEDAGOGICAL_REFERENCE_PILOTS.map(({ knowledgeHeadingId }) => knowledgeHeadingId), [
    "acte-union",
    "premiere-phase-d-industrialisation",
    "revolution-tranquille",
  ]);
  assert.ok(PEDAGOGICAL_REFERENCE_PILOTS.every(({ questionDraft }) => questionDraft.status === "not-started" && !questionDraft.prompt));
  const ids = PEDAGOGICAL_QUESTION_CATALOG.map(question => question.id);
  assert.equal(new Set(ids).size, ids.length, "Un identifiant par question");
  assert.ok(!ids.includes(ACTE_UNION_TIMELINE_PROTOTYPE_QUESTION.id));
  assert.ok(ids.length >= 198, "Le catalogue conserve les autres questions après le retrait de la chronologie de section C");
  assert.ok(!ids.includes(ACTE_UNION_TIMELINE_CAUSAL_DEVELOPMENT_QUESTION.id));
  assert.equal(PEDAGOGICAL_QUESTION_CATALOG.filter(({ status }) => status === "approved").length, 32);
  assert.ok(PEDAGOGICAL_QUESTION_CATALOG.every((question) => Object.keys(validateApprovedQuestion(question)).length === 0));
  assert.equal(getQuestionsForKnowledgeHeading("acte-union").length, 32);
  assert.equal(getQuestionsForKnowledgeHeading("gouvernement-responsable").length, 14);
  const indianAffairsQuestions = getQuestionsForKnowledgeHeading("affaires-indiennes");
  assert.equal(indianAffairsQuestions.length, 11);
  assert.equal(indianAffairsQuestions[0]?.id, "question:affaires-indiennes:document-interpretation-001");
  assert.equal(indianAffairsQuestions[0]?.operationId, "causal_connections");
  assert.deepEqual(indianAffairsQuestions[0]?.historicalDocumentIds, ["AI-T-005", "AI-T-006"]);
  assert.match(indianAffairsQuestions[0]?.expectedAnswer ?? "", /Bagot.*écoles industrielles.*Ryerson.*enseignement en anglais/iu);
  assert.equal(indianAffairsQuestions[1]?.id, "question:affaires-indiennes:document-interpretation-002");
  assert.equal(indianAffairsQuestions[1]?.operationId, "changes_and_continuities");
  assert.deepEqual(indianAffairsQuestions[1]?.historicalDocumentIds, ["AI-I-001", "AI-I-002"]);
  assert.match(indianAffairsQuestions[1]?.expectedAnswer ?? "", /assimilation culturelle/);
  assert.equal(indianAffairsQuestions[2]?.id, "question:affaires-indiennes:document-interpretation-003");
  assert.equal(indianAffairsQuestions[2]?.operationId, "causes_and_consequences");
  assert.deepEqual(indianAffairsQuestions[2]?.historicalDocumentIds, ["AI-I-003"]);
  assert.match(indianAffairsQuestions[2]?.expectedAnswer ?? "", /séparation/);
  assert.equal(indianAffairsQuestions[3]?.id, "question:affaires-indiennes:document-interpretation-004");
  assert.equal(indianAffairsQuestions[3]?.operationId, "causes_and_consequences");
  assert.deepEqual(indianAffairsQuestions[3]?.historicalDocumentIds, ["AI-I-004", "AI-I-005"]);
  assert.match(indianAffairsQuestions[3]?.expectedAnswer ?? "", /christianisation/);
  assert.equal(indianAffairsQuestions[4]?.id, "question:affaires-indiennes:document-interpretation-005");
  assert.equal(indianAffairsQuestions[4]?.operationId, "causes_and_consequences");
  assert.deepEqual(indianAffairsQuestions[4]?.historicalDocumentIds, ["AI-T-004", "AI-T-007"]);
  assert.match(indianAffairsQuestions[4]?.expectedAnswer ?? "", /autonomie de gestion.*statut juridique.*émancipée.*plus considérée/iu);
  assert.equal(indianAffairsQuestions[5]?.id, "question:affaires-indiennes:document-interpretation-006");
  assert.equal(indianAffairsQuestions[5]?.operationId, "relationships_between_facts");
  assert.deepEqual(indianAffairsQuestions[5]?.historicalDocumentIds, ["AI-T-008", "AI-I-006"]);
  assert.match(indianAffairsQuestions[5]?.expectedAnswer ?? "", /arpentage.*mise à part.*terres/iu);
  assert.equal(indianAffairsQuestions[6]?.id, "question:affaires-indiennes:document-interpretation-007");
  assert.equal(indianAffairsQuestions[6]?.operationId, "causes_and_consequences");
  assert.deepEqual(indianAffairsQuestions[6]?.historicalDocumentIds, ["AI-T-011", "AI-S-001"]);
  assert.match(indianAffairsQuestions[6]?.prompt ?? "", /conséquence.*intervention du gouvernement fédéral.*1890 et 1897/);
  assert.match(indianAffairsQuestions[6]?.expectedAnswer ?? "", /fréquentation scolaire.*6 671.*9 628/);
  assert.equal(indianAffairsQuestions[7]?.id, "question:affaires-indiennes:document-interpretation-008");
  assert.equal(indianAffairsQuestions[7]?.operationId, "differences_and_similarities");
  assert.deepEqual(indianAffairsQuestions[7]?.historicalDocumentIds, ["AI-T-009", "AI-T-010"]);
  assert.match(indianAffairsQuestions[7]?.expectedAnswer ?? "", /tutelle.*alliés.*anciennes lois/iu);
  assert.equal(indianAffairsQuestions[8]?.id, "question:affaires-indiennes:document-interpretation-009");
  assert.equal(indianAffairsQuestions[8]?.operationId, "changes_and_continuities");
  assert.deepEqual(indianAffairsQuestions[8]?.historicalDocumentIds, ["AI-I-007"]);
  assert.match(indianAffairsQuestions[8]?.expectedAnswer ?? "", /loi de 1851.*création.*nouvelles réserves/);
  const federalProvincialQuestions = getQuestionsForKnowledgeHeading("relations-federales-provinciales");
  assert.equal(federalProvincialQuestions.length, 23);
  assert.ok(federalProvincialQuestions.every(({ status }) => status === "ready-for-review"));
  assert.deepEqual(federalProvincialQuestions[0]?.historicalDocumentIds, ["RFP-T-001", "RFP-T-002"]);
  assert.match(federalProvincialQuestions[0]?.expectedAnswer ?? "", /cause commune/);
  assert.doesNotMatch(federalProvincialQuestions[0]?.expectedAnswer ?? "", /Batoche/);
  assert.equal(federalProvincialQuestions[1]?.format, "interactive-association");
  assert.equal(federalProvincialQuestions[1]?.associationInteraction?.categories?.length, 3);
  const colonialEconomyQuestions = getQuestionsForKnowledgeHeading("economie-coloniale");
  assert.equal(colonialEconomyQuestions.length, 9);
  assert.ok(colonialEconomyQuestions.every(({ status }) => status === "ready-for-review"));
  const colonialEconomyInterpretation = colonialEconomyQuestions.find(({ format }) => format === "document-interpretation");
  assert.equal(colonialEconomyInterpretation?.operationId, "changes_and_continuities");
  assert.deepEqual(colonialEconomyInterpretation?.historicalDocumentIds, ["EC-T-008", "EC-T-009"]);
  const colonialEconomyMultipleChoice = colonialEconomyQuestions.filter(({ format }) => format === "multiple-choice");
  assert.equal(colonialEconomyMultipleChoice.length, 2);
  assert.deepEqual(colonialEconomyMultipleChoice.map(({ id }) => id), ["question:economie-coloniale:multiple-choice-001", "question:economie-coloniale:multiple-choice-002"]);
  assert.ok(colonialEconomyMultipleChoice.every(({ answerOptions }) => answerOptions?.length === 4 && answerOptions.filter(({ correct }) => correct).length === 1));
  const colonialEconomyConceptAssociation = colonialEconomyQuestions.find(({ id }) => id === "question:economie-coloniale:interactive-association-001");
  assert.equal(colonialEconomyConceptAssociation?.operationId, "establish_facts");
  assert.deepEqual(colonialEconomyConceptAssociation?.associationInteraction?.targets.map(({ label, correctItemId }) => [label, correctItemId]), [["A", "protectionism"], ["B", "reciprocity-treaty"], ["C", "free-trade"], ["D", "corn-laws"]]);
  assert.deepEqual(colonialEconomyConceptAssociation?.historicalDocumentIds, []);
  const colonialEconomyCornLawsConsequence = colonialEconomyQuestions.find(({ id }) => id === "question:economie-coloniale:document-interpretation-002");
  assert.equal(colonialEconomyCornLawsConsequence?.operationId, "causal_connections");
  assert.deepEqual(colonialEconomyCornLawsConsequence?.historicalDocumentIds, ["EC-T-003", "EC-T-004"]);
  assert.match(colonialEconomyCornLawsConsequence?.expectedAnswer ?? "", /avantage tarifaire.*débouchés.*États-Unis/iu);
  const colonialEconomyCivilWarConsequence = colonialEconomyQuestions.find(({ id }) => id === "question:economie-coloniale:document-interpretation-003");
  assert.equal(colonialEconomyCivilWarConsequence?.operationId, "causal_connections");
  assert.deepEqual(colonialEconomyCivilWarConsequence?.historicalDocumentIds, ["EC-T-005"]);
  assert.match(colonialEconomyCivilWarConsequence?.expectedAnswer ?? "", /tensions.*réciprocité.*contribuent.*fin/iu);
  const colonialEconomyExportsChartQuestion = colonialEconomyQuestions.find(({ id }) => id === "question:economie-coloniale:document-interpretation-004");
  assert.equal(colonialEconomyExportsChartQuestion?.operationId, "changes_and_continuities");
  assert.deepEqual(colonialEconomyExportsChartQuestion?.historicalDocumentIds, ["EC-G-001"]);
  assert.match(colonialEconomyExportsChartQuestion?.instruction ?? "", /1853-1854.*1855-1856/);
  assert.match(colonialEconomyExportsChartQuestion?.expectedAnswer ?? "", /2,08 millions.*4,17 millions.*double/iu);
  const colonialEconomyCornLawsViewpoints = colonialEconomyQuestions.find(({ id }) => id === "question:economie-coloniale:document-interpretation-005");
  assert.equal(colonialEconomyCornLawsViewpoints?.operationId, "differences_and_similarities");
  assert.deepEqual(colonialEconomyCornLawsViewpoints?.historicalDocumentIds, ["EC-T-006", "EC-T-007"]);
  assert.match(colonialEconomyCornLawsViewpoints?.expectedAnswer ?? "", /Cobden appuie.*Bureau de commerce de Québec.*inquiétude/iu);
  const colonialEconomyReciprocityMap = colonialEconomyQuestions.find(({ id }) => id === "question:economie-coloniale:document-interpretation-006");
  assert.equal(colonialEconomyReciprocityMap?.operationId, "changes_and_continuities");
  assert.deepEqual(colonialEconomyReciprocityMap?.historicalDocumentIds, ["EC-M-001"]);
  assert.match(colonialEconomyReciprocityMap?.expectedAnswer ?? "", /produits naturels et agricoles.*États-Unis.*sans droits de douane.*blé.*bois.*charbon/iu);
  const fire = getQuestionsForKnowledgeHeading("gouvernement-responsable").find(q => q.id === "question:gouvernement-responsable:document-interpretation-001");
  assert.equal(fire?.prompt, "Quelle décision de lord Elgin provoque les événements illustrés dans le document 1 en 1849?");
  assert.equal(fire?.historicalDocumentIds[0], "GR-I-002");
  assert.equal(fire?.operationId, "causes_and_consequences");
  const responsibleTimeline = getQuestionsForKnowledgeHeading("gouvernement-responsable").find(({ format }) => format === "interactive-timeline");
  assert.ok(responsibleTimeline?.timelineInteraction);
  assert.deepEqual(responsibleTimeline.timelineInteraction.dates, ["1841", "1841-1842", "1848", "1849", "1854-1864", "1864"]);
  assert.equal(responsibleTimeline.timelineInteraction.entries.length, 6);
  const responsibleDevelopment = getQuestionsForKnowledgeHeading("gouvernement-responsable").find(({ format }) => format === "development-150");
  assert.equal(responsibleDevelopment?.operationId, "causal_connections");
  assert.deepEqual(responsibleDevelopment?.historicalDocumentIds, ["GR-D-001"]);
  assert.match(responsibleDevelopment?.prompt ?? "", /Grande Coalition en 1864 \(150 mots\)/);
  assert.deepEqual(validateApprovedQuestion(responsibleDevelopment!), {});
  const elginRole = getQuestionsForKnowledgeHeading("gouvernement-responsable").find(({ id }) => id === "question:gouvernement-responsable:short-answer-008");
  assert.equal(elginRole?.prompt, "Comment le principe du gouvernement responsable influence-t-il les décisions de lord Elgin? Appuie ta réponse sur un fait précis tiré du dossier documentaire.");
  assert.equal(elginRole?.format, "short-answer");
  assert.equal(elginRole?.operationId, "causal_connections");
  const elginLetterInterpretation = getQuestionsForKnowledgeHeading("gouvernement-responsable").find(({ id }) => id === "question:gouvernement-responsable:document-interpretation-004");
  assert.equal(elginLetterInterpretation?.operationId, "relationships_between_facts");
  assert.deepEqual(elginLetterInterpretation?.historicalDocumentIds, ["GR-T-006"]);
  const causalChain = getQuestionsForKnowledgeHeading("gouvernement-responsable").find(({ causalChainInteraction }) => causalChainInteraction);
  assert.equal(causalChain?.format, "short-answer");
  assert.deepEqual(causalChain?.historicalDocumentIds, []);
  assert.equal(causalChain?.causalChainInteraction?.steps.length, 6);
  assert.ok(causalChain?.causalChainInteraction?.steps.find(({ id }) => id === "gr-chain-1848")?.acceptedAnswers.includes("responsabilité ministérielle"));
  assert.ok(causalChain?.causalChainInteraction?.steps.find(({ id }) => id === "gr-chain-cause")?.acceptedAnswers.includes("les coalitions sont fragiles"));
  assert.ok(causalChain?.causalChainInteraction?.steps.find(({ id }) => id === "gr-chain-cause")?.acceptedAnswers.includes("appui des deux sections"));
  assert.equal(causalChain?.causalChainInteraction?.steps.at(-1)?.expectedAnswer, "La Grande Coalition");
  const functioning = getQuestionsForKnowledgeHeading("gouvernement-responsable").find(({ id }) => id === "question:gouvernement-responsable:short-answer-003");
  assert.deepEqual(functioning?.historicalDocumentIds, ["GR-D-002"]);
  const instability = getQuestionsForKnowledgeHeading("gouvernement-responsable").find(({ id }) => id === "question:gouvernement-responsable:short-answer-005");
  assert.deepEqual(instability?.historicalDocumentIds, ["GR-T-011", "GR-T-012", "GR-T-007"]);
  assert.equal(instability?.sourceCatalog.length, 3);
  const limitedParticipation = getQuestionsForKnowledgeHeading("gouvernement-responsable").find(({ prompt }) => /toute la population ne participe pas/.test(prompt));
  assert.deepEqual(limitedParticipation?.historicalDocumentIds, ["GR-T-001-P1"]);
  assert.match(limitedParticipation?.expectedAnswer ?? "", /pas le suffrage universel.*femmes sont exclues/iu);
  assert.ok(responsibleTimeline.timelineInteraction.entries.some(({ date, title }) => date === "1848" && /gouvernement responsable/i.test(title)));
  assert.ok(responsibleTimeline.sourceCatalog.every(({ verificationStatus }) => verificationStatus === "verified"));
  assert.equal(ACTE_UNION_CAUSAL_PILOT_QUESTION.status, "approved");
  assert.deepEqual(ACTE_UNION_CAUSAL_PILOT_QUESTION.historicalDocumentIds, ["PAT-T-002", "PAT-T-003", "PAT-T-007"]);
  assert.deepEqual(validateApprovedQuestion(ACTE_UNION_CAUSAL_PILOT_QUESTION), {});
  assert.equal(ACTE_UNION_TIMELINE_PROTOTYPE_QUESTION.status, "approved");
  assert.deepEqual(validateApprovedQuestion(ACTE_UNION_TIMELINE_PROTOTYPE_QUESTION), {});
  assert.equal(ACTE_UNION_TIMELINE_PROTOTYPE_QUESTION.timelineInteraction.entries.length, 6);
  assert.equal(ACTE_UNION_TIMELINE_CAUSAL_DEVELOPMENT_QUESTION.format, "development-150");
  assert.deepEqual(validateApprovedQuestion(ACTE_UNION_TIMELINE_CAUSAL_DEVELOPMENT_QUESTION), {});
  assert.deepEqual(validateApprovedQuestion(ACTE_UNION_DEFINITION_MULTIPLE_CHOICE_QUESTION), {});
  assert.deepEqual(validateApprovedQuestion(ACTE_UNION_DURHAM_DEFINITION_MULTIPLE_CHOICE_QUESTION), {});
  assert.deepEqual(validateApprovedQuestion(ACTE_UNION_EQUAL_REPRESENTATION_MULTIPLE_CHOICE_QUESTION), {});
  assert.deepEqual(validateApprovedQuestion(ACTE_UNION_LANGUAGE_MULTIPLE_CHOICE_QUESTION), {});
  assert.deepEqual(validateApprovedQuestion(ACTE_UNION_PROVINCE_SECTIONS_SHORT_ANSWER_QUESTION), {});
  assert.deepEqual(validateApprovedQuestion(ACTE_UNION_RESPONSIBLE_GOVERNMENT_SHORT_ANSWER_QUESTION), {});
  assert.deepEqual(validateApprovedQuestion(ACTE_UNION_SHARED_DEBT_SHORT_ANSWER_QUESTION), {});
  assert.deepEqual(validateApprovedQuestion(ACTE_UNION_LAFONTAINE_OPPOSITION_SHORT_ANSWER_QUESTION), {});
});

test("raccorde la question 3 de l’Acte d’Union au document de La Fontaine", () => {
  assert.deepEqual(ACTE_UNION_LAFONTAINE_OPPOSITION_SHORT_ANSWER_QUESTION.historicalDocumentIds, ["historical-document:acte-union:lafontaine-terrebonne-1840"]);
  assert.match(ACTE_UNION_LAFONTAINE_OPPOSITION_SHORT_ANSWER_QUESTION.instruction, /À l’aide du document/);
});

test("nomme les Rébellions des Patriotes dans la question 1 de l’Acte d’Union", () => {
  assert.equal(ACTE_UNION_TIMELINE_PROTOTYPE_QUESTION.timelineInteraction.entries[0]?.title, "Rébellions des Patriotes");
  assert.match(ACTE_UNION_TIMELINE_PROTOTYPE_QUESTION.expectedAnswer, /1837-1838 — Rébellions des Patriotes/);
});

test("documente le dossier pilote de l’Acte d’Union sans l’approuver", () => {
  assert.equal(ACTE_UNION_HISTORICAL_RECORD.status, "draft");
  assert.equal(ACTE_UNION_HISTORICAL_RECORD.manual.audience, "internal-pedagogical-reference");
  assert.ok(ACTE_UNION_HISTORICAL_RECORD.manual.sections.length >= 10);
  assert.match(ACTE_UNION_HISTORICAL_RECORD.manual.editorialMethod ?? "", /Synthèse originale/);
  assert.match(ACTE_UNION_HISTORICAL_RECORD.manual.scopeBoundary ?? "", /prochaine notion/);
  assert.deepEqual(ACTE_UNION_HISTORICAL_RECORD.knowledgePrecisions.map(({ officialLabel }) => officialLabel), [
    "Contexte sociopolitique et économique",
    "Structure politique",
    "Dispositions administratives",
    "Territoire de la Province du Canada",
  ]);
  assert.ok(ACTE_UNION_HISTORICAL_RECORD.knowledgePrecisions.every(({ coverageStatus, linkedStatementIds }) => coverageStatus === "complete" && linkedStatementIds.length > 0));
  const manualParagraphs = ACTE_UNION_HISTORICAL_RECORD.manual.sections.flatMap(({ paragraphs }) => paragraphs);
  assert.ok(manualParagraphs.length >= 50);
  assert.ok(manualParagraphs.every(({ sourceIds }) => sourceIds.length > 0));
  const manualTables = ACTE_UNION_HISTORICAL_RECORD.manual.sections.flatMap(({ tables = [] }) => tables);
  const manualTableRows = manualTables.flatMap(({ rows }) => rows);
  assert.ok(manualTables.length >= 3);
  assert.ok(manualTableRows.length >= 10);
  assert.ok(manualTableRows.every(({ sourceIds, cells }) => sourceIds.length > 0 && cells.length > 0));
  const populationEstimate = manualTableRows.find(({ id }) => id === "table-pop-lower-1841-estimate");
  assert.match(populationEstimate?.text ?? "", /650 000/);
  assert.match(populationEstimate?.cells.join(" ") ?? "", /1841 \(estimation\)/);
  assert.match(manualParagraphs.find(({ id }) => id === "mono-population-1")?.text ?? "", /Il ne s’agit pas d’un recensement réalisé en 1841/);
  const verifiedSourceIds = new Set(ACTE_UNION_HISTORICAL_RECORD.sourceCatalog.filter(({ verificationStatus }) => verificationStatus === "verified").map(({ id }) => id));
  assert.ok([...manualParagraphs, ...manualTableRows].every(({ sourceIds }) => sourceIds.every((sourceId) => verifiedSourceIds.has(sourceId))));
  assert.ok(ACTE_UNION_HISTORICAL_RECORD.narrative.length >= 10);
  assert.ok(ACTE_UNION_HISTORICAL_RECORD.chronologicalMarkers.length >= 8);
  assert.ok(ACTE_UNION_HISTORICAL_RECORD.sourceCatalog.length >= 8);
  assert.ok(ACTE_UNION_HISTORICAL_RECORD.vocabulary.length >= 5);
  assert.ok(ACTE_UNION_HISTORICAL_RECORD.misconceptions.length >= 5);
  assert.match(ACTE_UNION_HISTORICAL_RECORD.expectedLearning[0]?.text ?? "", /Expliquer ce qu’est l’Acte d’Union/);
  assert.ok(ACTE_UNION_HISTORICAL_RECORD.expectedLearning.every(({ origin, programBasis, knowledgeFocus, operationIds }) => origin === "socrato-editorial-derivation" && programBasis.length > 0 && knowledgeFocus.length > 0 && operationIds.length > 0));
  assert.ok(ACTE_UNION_HISTORICAL_RECORD.sourceCatalog.every(({ verificationStatus }) => verificationStatus === "verified"));
  assert.deepEqual(validateHistoricalRecord(ACTE_UNION_HISTORICAL_RECORD), {});
});

test("approuve sans refaire une liste de contrôle lorsque tout le contenu est validé", () => {
  const review = createHistoricalRecordReviewDraft(ACTE_UNION_HISTORICAL_RECORD);
  const items = getHistoricalRecordReviewItems(ACTE_UNION_HISTORICAL_RECORD);
  assert.equal(canApproveHistoricalRecord(ACTE_UNION_HISTORICAL_RECORD, review), false);
  assert.deepEqual(review.corrections, {});
  assert.ok(items.length >= 150);
  assert.deepEqual(countHistoricalRecordReview(ACTE_UNION_HISTORICAL_RECORD, review), { accepted: 0, changesRequested: 0, pending: items.length, total: items.length });
  for (const { id } of items) review.decisions[id] = "accepted";
  review.reviewerName = "Responsable du référentiel";
  assert.equal(canApproveHistoricalRecord(ACTE_UNION_HISTORICAL_RECORD, review), true);
});

test("valide un groupe sans effacer les corrections déjà signalées", () => {
  const review = createHistoricalRecordReviewDraft(ACTE_UNION_HISTORICAL_RECORD);
  const chapterIds = ACTE_UNION_HISTORICAL_RECORD.manual.sections[0]!.paragraphs.map(({ id }) => id);
  review.decisions[chapterIds[0]!] = "changes-requested";
  review.corrections[chapterIds[0]!] = { itemId: chapterIds[0]!, comment: "À revoir", status: "open", requestedAt: "2026-07-31T00:00:00.000Z", resolvedAt: null };
  const updated = acceptHistoricalRecordReviewItems(review, chapterIds);
  assert.equal(updated.decisions[chapterIds[0]!], "changes-requested");
  assert.ok(chapterIds.slice(1).every((id) => updated.decisions[id] === "accepted"));
  assert.equal(updated.status, "draft");
  assert.equal(updated.approvedAt, null);
  const approvalAttempt = { ...updated, decisions: { ...updated.decisions }, reviewerName: "Responsable" };
  for (const id of Object.keys(approvalAttempt.decisions)) approvalAttempt.decisions[id] = "accepted";
  assert.equal(canApproveHistoricalRecord(ACTE_UNION_HISTORICAL_RECORD, approvalAttempt), false);
  approvalAttempt.corrections[chapterIds[0]!] = { ...approvalAttempt.corrections[chapterIds[0]!]!, status: "resolved", resolvedAt: "2026-07-31T01:00:00.000Z" };
  approvalAttempt.corrections["ancien-identifiant"] = { itemId: "ancien-identifiant", comment: "Historique conservé", status: "open", requestedAt: "2026-07-30T00:00:00.000Z", resolvedAt: null };
  assert.equal(canApproveHistoricalRecord(ACTE_UNION_HISTORICAL_RECORD, approvalAttempt), true);
});

test("expose le module local Administration → Référentiel pédagogique", () => {
  const source = readFileSync("app/admin/pedagogical-reference/page.tsx", "utf8");
  assert.match(source, /Administration/);
  assert.match(source, /Banque de questions/);
  const view = readFileSync("app/admin/pedagogical-reference/reference-validation-view.tsx", "utf8");
  assert.match(view, /Référentiel pédagogique/);
  const styles = readFileSync("app/admin/pedagogical-reference/pedagogical-reference.css", "utf8");
  assert.match(styles, /\.reference-period-grid\{align-items:start\}/);
  assert.match(view, /Monographie/);
  assert.match(view, />Documents historiques<\/Link>/);
  assert.doesNotMatch(view, />Banque de documents historiques<\/Link>/);
  assert.match(view, /Structure pédagogique/);
  assert.match(view, /\["appropriation", "Approbation"\]/);
  assert.match(view, />Questions<\/Link>/);
  assert.doesNotMatch(view, /\["appropriation", "Appropriation"\]/);
  assert.doesNotMatch(view, /\["sources", "Sources"\]/);
  assert.doesNotMatch(view, /activeSection === "sources"/);
  assert.match(view, /aucune source manquante/);
  assert.match(view, /Valider la vérification des sources/);
  const notionTabs = readFileSync("app/admin/pedagogical-reference/notion-tabs.tsx", "utf8");
  assert.match(notionTabs, /\["questions", "Questions"\]/);
  assert.match(notionTabs, /questions\?notion=/);
  const questionBankPage = readFileSync("app/admin/pedagogical-reference/questions/page.tsx", "utf8");
  assert.match(questionBankPage, /Un seul catalogue, organisé selon les quatre périodes/);
  assert.match(questionBankPage, /PEDAGOGICAL_QUESTION_CATALOG/);
  assert.match(questionBankPage, /SECONDARY_FOUR_PERIODS\.map/);
  assert.match(questionBankPage, /Questions transversales/);
  assert.match(questionBankPage, /searchParams: Promise<QuestionBankQuery>/);
  assert.match(styles, /\.review-tabs\{gap:6px\}/);
  assert.match(view, /\["operations", "Opérations intellectuelles"\]/);
  assert.match(view, /record\.manual\.sections\.map/);
  assert.match(view, /Monographie soumise à révision/);
  assert.doesNotMatch(view, /reading-section--new-bridge/);
  assert.doesNotMatch(view, /reading-paragraph--new-bridge/);
  assert.match(view, /Méthode éditoriale/);
  assert.match(view, /Comment lire les références/);
  assert.match(view, /Sources du passage/);
  assert.match(view, /source-note-/);
  assert.match(view, /Source \{number\}/);
  assert.match(view, /Annexe A — Chronologie essentielle/);
  assert.match(view, /Précisions des connaissances/);
  assert.match(view, /Couverture ministérielle obligatoire/);
  assert.doesNotMatch(view, /Audit du manuel/);
  assert.match(view, /Affirmations essentielles/);
  assert.match(view, /Repères structurés/);
  assert.match(view, /Objectifs de maîtrise proposés/);
  assert.match(view, /Opérations intellectuelles officielles/);
  assert.match(view, /Comportements attendus/);
  assert.match(view, /Dérivation éditoriale de Socrato/);
  assert.match(view, /validateGroup/);
  assert.match(view, /pageValidation/);
  assert.match(view, /Valider cette monographie/);
  assert.match(view, /Retour en haut/);
  assert.match(view, /href="#reference-top"/);
  assert.match(view, /Valider la structure pédagogique/);
  assert.match(view, /Valider les opérations intellectuelles/);
  assert.ok(view.indexOf("Objectifs de maîtrise proposés") < view.indexOf("Opérations intellectuelles officielles"));
  assert.ok(view.indexOf("Objectifs de maîtrise proposés") < view.indexOf("Relations historiques"));
  assert.ok(view.indexOf("Relations historiques") < view.indexOf("Opérations intellectuelles officielles"));
  assert.match(view, /Valider la vérification des sources/);
  assert.doesNotMatch(view, /Signaler une correction/);
  assert.doesNotMatch(view, /Source vérifiée/);
  assert.match(view, /StatementReferences/);
  assert.match(view, /Approuver le dossier/);
  assert.match(view, /Approbation finale/);
  assert.doesNotMatch(view, /Liste de contrôle finale/);
  assert.doesNotMatch(view, /approval-checklist/);
  assert.doesNotMatch(view, /Cadre institutionnel à confirmer/);
  assert.doesNotMatch(view, /Décrire la correction/);
  assert.match(view, /Historique des révisions/);
  assert.match(view, /EDITORIAL_REVISION_LOG/);
  assert.match(view, /Réorganisation complète du texte en ordre chronologique/);
  assert.match(view, /Anciennes corrections enregistrées/);
  assert.match(styles, /\.correction-history>summary/);
  assert.match(view, /Dossier d’approbation/);
  assert.match(view, /review\.status === "approved" \? "Documenté" : "En validation"/);
  assert.match(view, /ont été validées/);
  assert.doesNotMatch(view, /Confirmer les corrections demandées/);
  assert.doesNotMatch(view, /submitChanges/);
  assert.match(view, /localStorage/);
});
