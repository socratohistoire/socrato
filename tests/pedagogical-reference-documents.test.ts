import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  ACTE_UNION_AUSTRALIA_DEPORTATION_DOCUMENT,
  ACTE_UNION_BERMUDA_EXILE_DOCUMENT,
  ACTE_UNION_DURHAM_DOCUMENT,
  ACTE_UNION_DURHAM_PRESENTATIONS,
  ACTE_UNION_DEBT_COMPARISON_CHART,
  ACTE_UNION_HISTORICAL_DOCUMENT_NEEDS,
  ACTE_UNION_LAFONTAINE_DOCUMENT_DRAFT,
  ACTE_UNION_LANGUAGE_REPEAL_DOCUMENT,
  ACTE_UNION_OFFICIAL_EXCERPT_DOCUMENT,
  ACTE_UNION_POPULATION_COMPARISON_CHART,
  ACTE_UNION_REBELLION_CONSEQUENCE_DOCUMENT,
  ACTE_UNION_RUSSELL_POINT_OF_VIEW_DOCUMENT,
  ACTE_UNION_SPECIAL_COUNCIL_RESOLUTIONS_DOCUMENT,
  ACTE_UNION_UPPER_CANADA_ASSEMBLY_DOCUMENT,
  ACTE_UNION_MAP_ADAPTATION_DRAFT,
  ACTE_UNION_MAP_CANDIDATES,
  RESPONSIBLE_GOVERNMENT_ICONOGRAPHIC_DOCUMENTS,
  RESPONSIBLE_GOVERNMENT_ELECTORAL_LAW_DOCUMENT,
  RESPONSIBLE_GOVERNMENT_ELECTORAL_LAW_PRESENTATION,
  PATRIOTES_ICONOGRAPHIC_DOCUMENTS,
  PATRIOTES_MERCURY_MILITARY_MOVEMENTS_DOCUMENT,
  PATRIOTES_MINERVE_INDEPENDENCE_DOCUMENT,
  PATRIOTES_MINERVE_BRITISH_REFUSAL_RESISTANCE_DOCUMENT,
  PATRIOTES_MINERVE_POLITICAL_REPRESSION_DOCUMENT,
  PATRIOTES_MINERVE_RESIGNATION_DOCUMENT,
  PATRIOTES_NINETY_TWO_RESOLUTIONS_DOCUMENT,
  PATRIOTES_RUSSELL_RESOLUTIONS_DOCUMENT,
  ACTE_UNION_POLITICAL_STRUCTURE_DIAGRAM,
  ACTE_UNION_STUDENT_TIMELINE,
  COLONIAL_ECONOMY_PRIMARY_DOCUMENTS,
  FEDERAL_PROVINCIAL_RELATIONS_CONSTITUTION_COMPETENCIES_DOCUMENT,
  FEDERAL_PROVINCIAL_RELATIONS_METIS_PRIMARY_DOCUMENTS,
  INDIAN_AFFAIRS_BAGOT_EDUCATION_DOCUMENT,
  INDIAN_AFFAIRS_PRIMARY_DOCUMENTS,
  INDIAN_AFFAIRS_SCHOOL_ENROLMENT_TABLE_DOCUMENT,
  INDIAN_AFFAIRS_RYERSON_INDUSTRIAL_SCHOOLS_DOCUMENT,
  INDIAN_AFFAIRS_ICONOGRAPHIC_DOCUMENTS,
  INDIAN_AFFAIRS_QUAPPELLE_FAMILIES_DOCUMENT,
  INDIAN_AFFAIRS_THOMAS_MOORE_DOCUMENTS,
  COLONIAL_ECONOMY_RECIPROCITY_EXPORTS_CHART,
  INDUSTRIALIZATION_ICONOGRAPHIC_DOCUMENTS,
  BRITISH_NORTH_AMERICA_CONFEDERATION_DOCUMENTS,
  validateHistoricalDocument,
  validateHistoricalDocumentPresentation,
  type HistoricalDocumentRecord,
} from "../lib/pedagogical-reference/index.ts";

test("prépare deux sources primaires comparables sur les résistances métisses", () => {
  assert.deepEqual(FEDERAL_PROVINCIAL_RELATIONS_METIS_PRIMARY_DOCUMENTS.map(({ id }) => id), ["RFP-T-001", "RFP-T-002"]);
  assert.ok(FEDERAL_PROVINCIAL_RELATIONS_METIS_PRIMARY_DOCUMENTS.every(({ status }) => status === "ready-for-review"));
  assert.ok(FEDERAL_PROVINCIAL_RELATIONS_METIS_PRIMARY_DOCUMENTS.every((document) => Object.keys(validateHistoricalDocument(document)).length === 0));
  assert.ok(FEDERAL_PROVINCIAL_RELATIONS_METIS_PRIMARY_DOCUMENTS.every(({ knowledgeHeadingIds }) => knowledgeHeadingIds.includes("relations-federales-provinciales")));
  assert.ok(FEDERAL_PROVINCIAL_RELATIONS_METIS_PRIMARY_DOCUMENTS.every(({ transcription }) => transcription.split("[…] ").length === 4));
  assert.match(FEDERAL_PROVINCIAL_RELATIONS_METIS_PRIMARY_DOCUMENTS[0].transcription, /gouvernement provisoire/);
  assert.match(FEDERAL_PROVINCIAL_RELATIONS_METIS_PRIMARY_DOCUMENTS[1].transcription, /pétitions/);
});

test("prépare les documents sur la création du Dominion et l’Intercolonial", () => {
  assert.deepEqual(BRITISH_NORTH_AMERICA_CONFEDERATION_DOCUMENTS.map(({ id }) => id), ["AANB-T-001", "AANB-T-002", "AANB-T-003", "AANB-T-004", "AANB-T-005", "AANB-T-006", "AANB-T-007", "AANB-T-008", "AANB-M-005", "AANB-S-001", "AANB-T-017", "AANB-I-001", "AANB-T-009", "AANB-T-010", "AANB-T-011", "AANB-T-014", "AANB-S-002", "AANB-T-015", "AANB-T-016", "AANB-I-002", "AANB-D-001", "AANB-D-002", "AANB-T-012", "AANB-T-013"]);
  assert.ok(BRITISH_NORTH_AMERICA_CONFEDERATION_DOCUMENTS.every((document) => Object.keys(validateHistoricalDocument(document)).length === 0));
  assert.match(BRITISH_NORTH_AMERICA_CONFEDERATION_DOCUMENTS[0]?.transcription ?? "", /renforcerons ainsi le Parlement central/);
  assert.match(BRITISH_NORTH_AMERICA_CONFEDERATION_DOCUMENTS[1]?.transcription ?? "", /intérêts particuliers et locaux.*système fédéral.*droits civils et religieux/iu);
  assert.match(BRITISH_NORTH_AMERICA_CONFEDERATION_DOCUMENTS[2]?.transcription ?? "", /minorité de représentants/);
  assert.match(BRITISH_NORTH_AMERICA_CONFEDERATION_DOCUMENTS[3]?.transcription ?? "", /chemin de fer doit précéder l’union/);
  assert.match(BRITISH_NORTH_AMERICA_CONFEDERATION_DOCUMENTS[4]?.transcription ?? "", /chemin de fer Intercolonial/);
  assert.match(BRITISH_NORTH_AMERICA_CONFEDERATION_DOCUMENTS[5]?.transcription ?? "", /\[la Grande Coalition\]/);
  assert.match(BRITISH_NORTH_AMERICA_CONFEDERATION_DOCUMENTS[6]?.transcription ?? "", /projet d’union fédérale/);
  assert.match(BRITISH_NORTH_AMERICA_CONFEDERATION_DOCUMENTS[7]?.transcription ?? "", /\[les Résolutions de Québec\]/);
  assert.ok(readFileSync(`public${BRITISH_NORTH_AMERICA_CONFEDERATION_DOCUMENTS[8]?.assetUrl}`).length > 1_000_000);
  assert.match(BRITISH_NORTH_AMERICA_CONFEDERATION_DOCUMENTS[9]?.transcription ?? "", /342 196.*522 710/);
  const byId = (id: string) => BRITISH_NORTH_AMERICA_CONFEDERATION_DOCUMENTS.find(document => document.id === id);
  assert.match(byId("AANB-T-017")?.transcription ?? "", /construction du chemin de fer/i);
  assert.ok(readFileSync(`public${byId("AANB-I-001")?.assetUrl}`).length > 1_000_000);
  assert.match(byId("AANB-T-009")?.transcription ?? "", /ne pourraient pas se défendre seules/);
  assert.match(byId("AANB-T-010")?.transcription ?? "", /transporter rapidement leurs troupes/);
  assert.match(byId("AANB-T-011")?.transcription ?? "", /Île-du-Prince-Édouard rejette expressément/);
});

test("prépare le texte constitutionnel qui alimente le classement des compétences", () => {
  const document = FEDERAL_PROVINCIAL_RELATIONS_CONSTITUTION_COMPETENCIES_DOCUMENT;
  assert.equal(document.id, "RFP-T-003");
  assert.equal(document.status, "ready-for-review");
  assert.deepEqual(validateHistoricalDocument(document), {});
  assert.match(document.transcription, /article 91/);
  assert.match(document.transcription, /article 92/);
  assert.match(document.transcription, /éducation/);
  assert.match(document.transcription, /désaveu/);
});

test("prépare onze textes et un tableau statistique pour les affaires indiennes", () => {
  assert.deepEqual(INDIAN_AFFAIRS_PRIMARY_DOCUMENTS.map(({ id }) => id), ["AI-T-001", "AI-T-002", "AI-T-003", "AI-T-004", "AI-T-005", "AI-T-006", "AI-T-007", "AI-T-008", "AI-S-001", "AI-T-011", "AI-T-009", "AI-T-010"]);
  assert.ok(INDIAN_AFFAIRS_PRIMARY_DOCUMENTS.every((document) => document.status === "ready-for-review"));
  assert.ok(INDIAN_AFFAIRS_PRIMARY_DOCUMENTS.every((document) => Object.keys(validateHistoricalDocument(document)).length === 0));
  assert.ok(INDIAN_AFFAIRS_PRIMARY_DOCUMENTS.every(({ knowledgeHeadingIds }) => knowledgeHeadingIds.includes("affaires-indiennes")));
  assert.match(INDIAN_AFFAIRS_PRIMARY_DOCUMENTS.find(({ id }) => id === "AI-T-004")?.transcription ?? "", /réserves, des terres, des sommes et des biens/);
  assert.match(INDIAN_AFFAIRS_PRIMARY_DOCUMENTS.find(({ id }) => id === "AI-T-007")?.transcription ?? "", /émancipée.*ne sont plus considérées.*au sens des lois.*sauf pour certains droits/iu);
  assert.match(INDIAN_AFFAIRS_PRIMARY_DOCUMENTS.find(({ id }) => id === "AI-T-011")?.transcription ?? "", /fréquentation obligatoire/);
  assert.equal(INDIAN_AFFAIRS_SCHOOL_ENROLMENT_TABLE_DOCUMENT.kind, "statistics");
  assert.match(INDIAN_AFFAIRS_SCHOOL_ENROLMENT_TABLE_DOCUMENT.transcription, /1890 : 6 671/);
  assert.match(INDIAN_AFFAIRS_SCHOOL_ENROLMENT_TABLE_DOCUMENT.transcription, /1897 : 9 628/);
  assert.match(INDIAN_AFFAIRS_SCHOOL_ENROLMENT_TABLE_DOCUMENT.interpretationCautions.join(" "), /inscriptions.*fréquentation quotidienne/i);
  assert.match(INDIAN_AFFAIRS_PRIMARY_DOCUMENTS.find(({ id }) => id === "AI-T-009")?.transcription ?? "", /tutelle.*pleine citoyenneté/);
  assert.match(INDIAN_AFFAIRS_PRIMARY_DOCUMENTS.find(({ id }) => id === "AI-T-010")?.transcription ?? "", /pas des sujets, mais des alliés/);
});

test("relie la recommandation scolaire de Bagot au projet industriel de Ryerson", () => {
  assert.match(INDIAN_AFFAIRS_BAGOT_EDUCATION_DOCUMENT.transcription, /écoles industrielles/);
  assert.match(INDIAN_AFFAIRS_BAGOT_EDUCATION_DOCUMENT.transcription, /organisations religieuses/);
  assert.match(INDIAN_AFFAIRS_RYERSON_INDUSTRIAL_SCHOOLS_DOCUMENT.transcription, /résident ensemble/);
  assert.match(INDIAN_AFFAIRS_RYERSON_INDUSTRIAL_SCHOOLS_DOCUMENT.transcription, /éducation anglaise/);
  assert.match(INDIAN_AFFAIRS_RYERSON_INDUSTRIAL_SCHOOLS_DOCUMENT.interpretationCautions.join(" "), /réseau fédéral plus tardif/);
});

test("prépare les deux portraits de Thomas Moore comme sources critiques sur l’assimilation", () => {
  assert.deepEqual(INDIAN_AFFAIRS_THOMAS_MOORE_DOCUMENTS.map(({ id }) => id), ["AI-I-001", "AI-I-002"]);
  assert.ok(INDIAN_AFFAIRS_THOMAS_MOORE_DOCUMENTS.every((document) => document.status === "ready-for-review"));
  assert.ok(INDIAN_AFFAIRS_THOMAS_MOORE_DOCUMENTS.every((document) => Object.keys(validateHistoricalDocument(document)).length === 0));
  assert.ok(INDIAN_AFFAIRS_THOMAS_MOORE_DOCUMENTS.every(({ assetUrl }) => readFileSync(`public${assetUrl}`).length > 100_000));
  assert.match(INDIAN_AFFAIRS_THOMAS_MOORE_DOCUMENTS[0].transcription, /WHEN ADMITTED/);
  assert.match(INDIAN_AFFAIRS_THOMAS_MOORE_DOCUMENTS[1].transcription, /AFTER TUITION/);
  assert.ok(INDIAN_AFFAIRS_THOMAS_MOORE_DOCUMENTS.every(({ interpretationCautions }) => /mise en scène|construction visuelle/.test(interpretationCautions.join(" "))));
});

test("présente la photographie de Qu’Appelle avec une description traduite prudente", () => {
  assert.deepEqual(INDIAN_AFFAIRS_ICONOGRAPHIC_DOCUMENTS.map(({ id }) => id), ["AI-I-001", "AI-I-002", "AI-I-003", "AI-I-004", "AI-I-005", "AI-I-006", "AI-I-007"]);
  assert.deepEqual(validateHistoricalDocument(INDIAN_AFFAIRS_QUAPPELLE_FAMILIES_DOCUMENT), {});
  assert.ok(readFileSync(`public${INDIAN_AFFAIRS_QUAPPELLE_FAMILIES_DOCUMENT.assetUrl}`).length > 50_000);
  assert.match(INDIAN_AFFAIRS_QUAPPELLE_FAMILIES_DOCUMENT.studentVisibleCaption ?? "", /hors de la clôture.*pourraient appartenir.*familles métisses et des Premières Nations/iu);
  assert.doesNotMatch(INDIAN_AFFAIRS_QUAPPELLE_FAMILIES_DOCUMENT.studentVisibleCaption ?? "", /loi|interdi/iu);
  assert.equal(INDIAN_AFFAIRS_QUAPPELLE_FAMILIES_DOCUMENT.studentVisibleCaptionNote, undefined);
  assert.doesNotMatch(
    [INDIAN_AFFAIRS_QUAPPELLE_FAMILIES_DOCUMENT.transcription, ...INDIAN_AFFAIRS_QUAPPELLE_FAMILIES_DOCUMENT.interpretationCautions].join(" "),
    /interdiction légale|forbidden by law|adoptées en 1894/iu,
  );
  assert.match(INDIAN_AFFAIRS_QUAPPELLE_FAMILIES_DOCUMENT.rightsStatement, /PA-182246/);
});

test("réunit deux photographies nettes sur la christianisation dans les pensionnats", () => {
  const documents = INDIAN_AFFAIRS_ICONOGRAPHIC_DOCUMENTS.filter(({ id }) => id === "AI-I-004" || id === "AI-I-005");
  assert.equal(documents.length, 2);
  assert.ok(documents.every((document) => Object.keys(validateHistoricalDocument(document)).length === 0));
  assert.ok(documents.every(({ assetUrl }) => readFileSync(`public${assetUrl}`).length > 45_000));
  assert.equal(documents[0]?.historicalDate, "1939");
  assert.match(documents[0]?.sourceLocator ?? "", /Archives Deschâtelets.*Fort George/);
  assert.match(documents[0]?.rightsStatement ?? "", /domaine public au Canada/);
  assert.match(documents[0]?.accessibleDescription ?? "", /religieuse.*croix/);
  assert.match(documents[1]?.sourceLocator ?? "", /T-127/);
  assert.match(documents[1]?.historicalDate ?? "", /1964/);
});

test("présente un plan cadastral de Maniwaki pour étudier la gestion des réserves", () => {
  const document = INDIAN_AFFAIRS_ICONOGRAPHIC_DOCUMENTS.find(({ id }) => id === "AI-I-006");
  assert.ok(document);
  assert.deepEqual(validateHistoricalDocument(document), {});
  assert.ok(readFileSync(`public${document.assetUrl}`).length > 1_000_000);
  assert.match(document.studentVisibleCaption ?? "", /Kitigan Zibi/);
  assert.match(document.observationGuide.join(" "), /rangs|lots|superficies/);
});

test("prépare neuf extraits primaires et une carte pour étudier les marchés de l’économie coloniale", () => {
  assert.deepEqual(COLONIAL_ECONOMY_PRIMARY_DOCUMENTS.map(({ id }) => id), ["EC-T-001", "EC-T-008", "EC-T-009", "EC-T-002", "EC-M-001", "EC-T-003", "EC-T-004", "EC-T-005", "EC-T-006", "EC-T-007"]);
  assert.ok(COLONIAL_ECONOMY_PRIMARY_DOCUMENTS.every((document) => document.status === "ready-for-review"));
  assert.ok(COLONIAL_ECONOMY_PRIMARY_DOCUMENTS.every((document) => Object.keys(validateHistoricalDocument(document)).length === 0));
  assert.ok(COLONIAL_ECONOMY_PRIMARY_DOCUMENTS.filter(({ id }) => ["EC-T-001", "EC-T-002", "EC-T-003", "EC-T-004", "EC-T-005"].includes(id)).every(({ transcription }) => transcription.split("[…] ").length === 4));
  assert.ok(readFileSync("public/historical-documents/economie-coloniale-traite-reciprocite-1854.jpg").length > 100_000);
  assert.match(COLONIAL_ECONOMY_PRIMARY_DOCUMENTS.find(({ id }) => id === "EC-T-006")?.transcription ?? "", /abolition immédiate/);
  assert.match(COLONIAL_ECONOMY_PRIMARY_DOCUMENTS.find(({ id }) => id === "EC-T-007")?.transcription ?? "", /inquiétude et alarme/);
});

test("prépare un graphique révisable sur la hausse des exportations sous le traité de réciprocité", () => {
  assert.equal(COLONIAL_ECONOMY_RECIPROCITY_EXPORTS_CHART.status, "ready-for-review");
  assert.deepEqual(COLONIAL_ECONOMY_RECIPROCITY_EXPORTS_CHART.items.map(({ value }) => value), [2189731, 2082936, 4167977, 4418885]);
  assert.match(COLONIAL_ECONOMY_RECIPROCITY_EXPORTS_CHART.sourceLabel, /Board of Trade/);
  assert.match(COLONIAL_ECONOMY_RECIPROCITY_EXPORTS_CHART.methodology, /environ 100 %/);
  assert.equal(COLONIAL_ECONOMY_RECIPROCITY_EXPORTS_CHART.approvedAt, null);
});

test("conserve un seul rapport Durham et sept présentations élèves retenues", () => {
  assert.equal(ACTE_UNION_DURHAM_DOCUMENT.status, "approved");
  assert.equal(ACTE_UNION_DURHAM_DOCUMENT.creator, "John George Lambton, comte de Durham");
  assert.match(ACTE_UNION_DURHAM_DOCUMENT.rightsStatement, /domaine public/);
  assert.equal(ACTE_UNION_DURHAM_PRESENTATIONS.length, 7);
  assert.ok(ACTE_UNION_DURHAM_PRESENTATIONS.every(({ documentId }) => documentId === ACTE_UNION_DURHAM_DOCUMENT.id));
  assert.ok(ACTE_UNION_DURHAM_PRESENTATIONS.every(({ status, contentSelectionStatus }) => status === "approved" && contentSelectionStatus === "retained"));
  assert.ok(ACTE_UNION_DURHAM_PRESENTATIONS.every(({ sourceSegmentLocators, sourceUrls, observationGuide, interpretationCautions }) => sourceSegmentLocators.length > 0 && sourceUrls.length === 3 && observationGuide.length > 0 && interpretationCautions.length > 0));
  assert.deepEqual(ACTE_UNION_DURHAM_PRESENTATIONS.map(({ title }) => title), [
    "Le diagnostic de Durham",
    "Le projet d’anglicisation",
    "Pourquoi Durham propose l’Union",
    "Revenus, dette et travaux publics",
    "La responsabilité ministérielle",
    "Les continuités après l’Union",
    "L’anglais et l’avancement politique",
  ]);
  assert.ok(ACTE_UNION_DURHAM_PRESENTATIONS.filter(({ studentText }) => studentText.includes("[…]")).length >= 5);
  assert.ok(ACTE_UNION_DURHAM_PRESENTATIONS.every(({ title }) => !/majorité anglaise recherchée/i.test(title)));
  const anglicizationExcerpt = ACTE_UNION_DURHAM_PRESENTATIONS.find(({ id }) => id === "historical-presentation:acte-union:durham-anglicisation");
  assert.ok(anglicizationExcerpt);
  assert.match(anglicizationExcerpt.studentText, /union des deux provinces donnerait une nette majorité anglaise/);
  assert.match(anglicizationExcerpt.studentText, /immigration anglaise/);
  const advancementExcerpt = ACTE_UNION_DURHAM_PRESENTATIONS.find(({ id }) => id === "historical-presentation:acte-union:durham-anglicisation-avancement");
  assert.ok(advancementExcerpt);
  assert.match(advancementExcerpt.studentText, /abandonner leur identité française et à adopter une identité américaine/);
  assert.match(advancementExcerpt.studentText, /Les Français apprenaient donc l’anglais pour accéder à ces postes/);
  assert.match(advancementExcerpt.studentText, /une majorité anglaise domine de façon permanente/);
  assert.match(advancementExcerpt.editorialNote, /traduction française abrégée et fidèle/i);
});

test("valide séparément la source Durham et ses présentations élèves", () => {
  assert.deepEqual(validateHistoricalDocument(ACTE_UNION_DURHAM_DOCUMENT), {});
  assert.ok(ACTE_UNION_DURHAM_PRESENTATIONS.every((presentation) => Object.keys(validateHistoricalDocumentPresentation(presentation, ACTE_UNION_DURHAM_DOCUMENT)).length === 0));

  const unapprovedSource = {
    ...ACTE_UNION_DURHAM_DOCUMENT,
    status: "ready-for-review" as const,
    approvedAt: null,
  };
  assert.deepEqual(validateHistoricalDocumentPresentation(ACTE_UNION_DURHAM_PRESENTATIONS[0], unapprovedSource), {
    approval: "Une présentation ne peut être approuvée qu’après son document source; elle doit aussi être complète, versionnée et datée.",
  });
});

test("prépare cinq besoins documentaires sans inventer de document approuvé", () => {
  assert.equal(ACTE_UNION_HISTORICAL_DOCUMENT_NEEDS.length, 5);
  assert.ok(ACTE_UNION_HISTORICAL_DOCUMENT_NEEDS.every((document) => document.status === "research-needed"));
  assert.ok(ACTE_UNION_HISTORICAL_DOCUMENT_NEEDS.every((document) => document.periodIds.includes("1840-1896") && document.knowledgeHeadingIds.includes("acte-union")));
  assert.ok(ACTE_UNION_HISTORICAL_DOCUMENT_NEEDS.every((document) => !document.assetUrl && !document.sourceUrl && !document.rightsStatement && !document.approvedAt));
});

test("conserve trois cartes candidates avec provenance, droits, forces et limites", () => {
  assert.equal(ACTE_UNION_MAP_CANDIDATES.length, 3);
  assert.equal(ACTE_UNION_MAP_CANDIDATES.filter(({ recommendation }) => recommendation === "preferred").length, 1);
  assert.ok(ACTE_UNION_MAP_CANDIDATES.every((candidate) => candidate.needId === "document-need:acte-union:territory-map"));
  assert.ok(ACTE_UNION_MAP_CANDIDATES.every((candidate) => candidate.sourceUrl && candidate.sourceLocator && candidate.rightsAssessment && candidate.strengths.length > 0 && candidate.limitations.length > 0));
});

test("conserve séparément la carte originale et sa version pédagogique officielle", () => {
  assert.equal(ACTE_UNION_MAP_ADAPTATION_DRAFT.status, "approved");
  assert.match(ACTE_UNION_MAP_ADAPTATION_DRAFT.originalAssetUrl, /original\.jpg$/);
  assert.match(ACTE_UNION_MAP_ADAPTATION_DRAFT.previewUrl, /province-canada-1842-utilisateur\.jpg$/);
  assert.match(ACTE_UNION_MAP_ADAPTATION_DRAFT.editableAssetUrl, /socrato\.svg$/);
  assert.ok(ACTE_UNION_MAP_ADAPTATION_DRAFT.modifications.some((item) => item.includes("Canada-Ouest")));
  assert.ok(ACTE_UNION_MAP_ADAPTATION_DRAFT.modifications.some((item) => item.includes("États-Unis")));
  assert.ok(ACTE_UNION_MAP_ADAPTATION_DRAFT.modifications.some((item) => item.includes("frontières sont approximatives")));
  assert.match(ACTE_UNION_MAP_ADAPTATION_DRAFT.cartographicReferenceUrl, /canada\.ca/);
  assert.match(ACTE_UNION_MAP_ADAPTATION_DRAFT.attribution, /James Wyld/);
  assert.match(ACTE_UNION_MAP_ADAPTATION_DRAFT.attribution, /carte modifiée/);
  assert.equal(ACTE_UNION_MAP_ADAPTATION_DRAFT.version, "1.0");
  assert.ok(ACTE_UNION_MAP_ADAPTATION_DRAFT.approvedAt);
});

test("approuve l’adresse de La Fontaine avec sa provenance complète", () => {
  assert.equal(ACTE_UNION_LAFONTAINE_DOCUMENT_DRAFT.status, "approved");
  assert.equal(ACTE_UNION_LAFONTAINE_DOCUMENT_DRAFT.creator, "Louis-Hippolyte La Fontaine");
  assert.deepEqual(ACTE_UNION_LAFONTAINE_DOCUMENT_DRAFT.periodIds, ["1840-1896"]);
  assert.deepEqual(ACTE_UNION_LAFONTAINE_DOCUMENT_DRAFT.knowledgeHeadingIds, ["acte-union"]);
  assert.equal(ACTE_UNION_LAFONTAINE_DOCUMENT_DRAFT.operationIds.length, 4);
  assert.match(ACTE_UNION_LAFONTAINE_DOCUMENT_DRAFT.transcription, /usage de notre langue/);
  assert.match(ACTE_UNION_LAFONTAINE_DOCUMENT_DRAFT.transcription, /dette que nous n’avons pas contractée/);
  assert.match(ACTE_UNION_LAFONTAINE_DOCUMENT_DRAFT.sourceUrl, /banq\.qc\.ca/);
  assert.match(ACTE_UNION_LAFONTAINE_DOCUMENT_DRAFT.assetUrl, /openedition\.org/);
  assert.deepEqual(validateHistoricalDocument(ACTE_UNION_LAFONTAINE_DOCUMENT_DRAFT), {});
});

test("approuve les points de vue favorables de Russell et du Conseil spécial", () => {
  assert.equal(ACTE_UNION_RUSSELL_POINT_OF_VIEW_DOCUMENT.status, "approved");
  assert.equal(ACTE_UNION_SPECIAL_COUNCIL_RESOLUTIONS_DOCUMENT.id, "AU-T-003");
  assert.equal(ACTE_UNION_SPECIAL_COUNCIL_RESOLUTIONS_DOCUMENT.status, "approved");
  assert.match(ACTE_UNION_SPECIAL_COUNCIL_RESOLUTIONS_DOCUMENT.transcription, /urgent et nécessaire/);
  assert.match(ACTE_UNION_SPECIAL_COUNCIL_RESOLUTIONS_DOCUMENT.sourceUrl, /canadiana\.ca/);
  assert.deepEqual(validateHistoricalDocument(ACTE_UNION_RUSSELL_POINT_OF_VIEW_DOCUMENT), {});
  assert.deepEqual(validateHistoricalDocument(ACTE_UNION_SPECIAL_COUNCIL_RESOLUTIONS_DOCUMENT), {});
});

test("approuve un extrait reliant explicitement les Rébellions au Conseil spécial", () => {
  assert.equal(ACTE_UNION_REBELLION_CONSEQUENCE_DOCUMENT.status, "approved");
  assert.match(ACTE_UNION_REBELLION_CONSEQUENCE_DOCUMENT.transcription, /insurrection/);
  assert.match(ACTE_UNION_REBELLION_CONSEQUENCE_DOCUMENT.transcription, /Conseil spécial/);
  assert.ok(ACTE_UNION_REBELLION_CONSEQUENCE_DOCUMENT.operationIds.includes("causes_and_consequences"));
  assert.deepEqual(validateHistoricalDocument(ACTE_UNION_REBELLION_CONSEQUENCE_DOCUMENT), {});
});

test("approuve le supplément du Mercury comme source textuelle indépendante", () => {
  assert.equal(PATRIOTES_MERCURY_MILITARY_MOVEMENTS_DOCUMENT.id, "PAT-T-001");
  assert.equal(PATRIOTES_MERCURY_MILITARY_MOVEMENTS_DOCUMENT.kind, "newspaper");
  assert.equal(PATRIOTES_MERCURY_MILITARY_MOVEMENTS_DOCUMENT.status, "approved");
  assert.match(PATRIOTES_MERCURY_MILITARY_MOVEMENTS_DOCUMENT.transcription, /\[…\]/);
  assert.match(PATRIOTES_MERCURY_MILITARY_MOVEMENTS_DOCUMENT.transcription, /six canons/);
  assert.match(PATRIOTES_MERCURY_MILITARY_MOVEMENTS_DOCUMENT.transcription, /complètement encerclées/);
  assert.ok(PATRIOTES_MERCURY_MILITARY_MOVEMENTS_DOCUMENT.knowledgeHeadingIds.includes("acte-union"));
  assert.deepEqual(validateHistoricalDocument(PATRIOTES_MERCURY_MILITARY_MOVEMENTS_DOCUMENT), {});
});

test("approuve les résolutions 14 et 28 comme source sur une cause politique", () => {
  assert.equal(PATRIOTES_NINETY_TWO_RESOLUTIONS_DOCUMENT.id, "PAT-T-002");
  assert.equal(PATRIOTES_NINETY_TWO_RESOLUTIONS_DOCUMENT.status, "approved");
  assert.match(PATRIOTES_NINETY_TWO_RESOLUTIONS_DOCUMENT.sourceLocator, /résolutions 14 et 28/);
  assert.match(PATRIOTES_NINETY_TWO_RESOLUTIONS_DOCUMENT.transcription, /Conseil législatif/);
  assert.match(PATRIOTES_NINETY_TWO_RESOLUTIONS_DOCUMENT.transcription, /\[…\]/);
  assert.match(PATRIOTES_NINETY_TWO_RESOLUTIONS_DOCUMENT.transcription, /pouvoir exécutif/);
  assert.deepEqual(validateHistoricalDocument(PATRIOTES_NINETY_TWO_RESOLUTIONS_DOCUMENT), {});
});

test("approuve les résolutions Russell comme réponse aux revendications", () => {
  assert.equal(PATRIOTES_RUSSELL_RESOLUTIONS_DOCUMENT.id, "PAT-T-003");
  assert.equal(PATRIOTES_RUSSELL_RESOLUTIONS_DOCUMENT.status, "approved");
  assert.match(PATRIOTES_RUSSELL_RESOLUTIONS_DOCUMENT.sourceLocator, /résolutions 4, 5 et 8/);
  assert.match(PATRIOTES_RUSSELL_RESOLUTIONS_DOCUMENT.transcription, /membres du Conseil législatif soient élus/);
  assert.match(PATRIOTES_RUSSELL_RESOLUTIONS_DOCUMENT.transcription, /Conseil exécutif/);
  assert.match(PATRIOTES_RUSSELL_RESOLUTIONS_DOCUMENT.transcription, /revenus de la province/);
  assert.equal((PATRIOTES_RUSSELL_RESOLUTIONS_DOCUMENT.transcription.match(/\[…\]/g) ?? []).length, 2);
  assert.deepEqual(validateHistoricalDocument(PATRIOTES_RUSSELL_RESOLUTIONS_DOCUMENT), {});
});

test("approuve un premier extrait indépendant de La Minerve sur la répression politique", () => {
  assert.equal(PATRIOTES_MINERVE_POLITICAL_REPRESSION_DOCUMENT.id, "PAT-T-004");
  assert.equal(PATRIOTES_MINERVE_POLITICAL_REPRESSION_DOCUMENT.kind, "newspaper");
  assert.equal(PATRIOTES_MINERVE_POLITICAL_REPRESSION_DOCUMENT.status, "approved");
  assert.match(PATRIOTES_MINERVE_POLITICAL_REPRESSION_DOCUMENT.transcription, /assemblées politiques/);
  assert.match(PATRIOTES_MINERVE_POLITICAL_REPRESSION_DOCUMENT.transcription, /système d’oppression/);
  assert.match(PATRIOTES_MINERVE_POLITICAL_REPRESSION_DOCUMENT.transcription, /\[…\]/);
  assert.deepEqual(validateHistoricalDocument(PATRIOTES_MINERVE_POLITICAL_REPRESSION_DOCUMENT), {});
});

test("approuve un deuxième extrait indépendant de La Minerve sur une démission politique", () => {
  assert.equal(PATRIOTES_MINERVE_RESIGNATION_DOCUMENT.id, "PAT-T-005");
  assert.equal(PATRIOTES_MINERVE_RESIGNATION_DOCUMENT.kind, "newspaper");
  assert.equal(PATRIOTES_MINERVE_RESIGNATION_DOCUMENT.status, "approved");
  assert.match(PATRIOTES_MINERVE_RESIGNATION_DOCUMENT.transcription, /commission comme juge de paix/);
  assert.match(PATRIOTES_MINERVE_RESIGNATION_DOCUMENT.transcription, /administration/);
  assert.deepEqual(validateHistoricalDocument(PATRIOTES_MINERVE_RESIGNATION_DOCUMENT), {});
});

test("approuve un troisième extrait indépendant de La Minerve sur l’idée d’indépendance", () => {
  assert.equal(PATRIOTES_MINERVE_INDEPENDENCE_DOCUMENT.id, "PAT-T-006");
  assert.equal(PATRIOTES_MINERVE_INDEPENDENCE_DOCUMENT.kind, "newspaper");
  assert.equal(PATRIOTES_MINERVE_INDEPENDENCE_DOCUMENT.status, "approved");
  assert.match(PATRIOTES_MINERVE_INDEPENDENCE_DOCUMENT.transcription, /joug de l’Angleterre/);
  assert.match(PATRIOTES_MINERVE_INDEPENDENCE_DOCUMENT.transcription, /indépendant/);
  assert.ok(PATRIOTES_MINERVE_INDEPENDENCE_DOCUMENT.interpretationCautions.some((item) => /adaptation pédagogique assemblée/.test(item)));
  assert.deepEqual(validateHistoricalDocument(PATRIOTES_MINERVE_INDEPENDENCE_DOCUMENT), {});
});

test("approuve un extrait de La Minerve reliant le refus britannique à la résistance", () => {
  assert.equal(PATRIOTES_MINERVE_BRITISH_REFUSAL_RESISTANCE_DOCUMENT.id, "PAT-T-007");
  assert.equal(PATRIOTES_MINERVE_BRITISH_REFUSAL_RESISTANCE_DOCUMENT.kind, "newspaper");
  assert.match(PATRIOTES_MINERVE_BRITISH_REFUSAL_RESISTANCE_DOCUMENT.transcription, /rejette toutes les réformes/);
  assert.match(PATRIOTES_MINERVE_BRITISH_REFUSAL_RESISTANCE_DOCUMENT.transcription, /répondons par la résistance/);
  assert.deepEqual(validateHistoricalDocument(PATRIOTES_MINERVE_BRITISH_REFUSAL_RESISTANCE_DOCUMENT), {});
});

test("approuve l’extrait sur l’exil de chefs patriotes aux Bermudes", () => {
  assert.equal(ACTE_UNION_BERMUDA_EXILE_DOCUMENT.status, "approved");
  assert.match(ACTE_UNION_BERMUDA_EXILE_DOCUMENT.transcription, /Wolfred Nelson/);
  assert.match(ACTE_UNION_BERMUDA_EXILE_DOCUMENT.transcription, /Bermudes/);
  assert.match(ACTE_UNION_BERMUDA_EXILE_DOCUMENT.historicalContext, /Rébellion de 1837/);
  assert.ok(ACTE_UNION_BERMUDA_EXILE_DOCUMENT.interpretationCautions.some((item) => /légalement aux Bermudes/.test(item)));
  assert.deepEqual(validateHistoricalDocument(ACTE_UNION_BERMUDA_EXILE_DOCUMENT), {});
});

test("approuve le document sur les 58 Patriotes déportés en Australie", () => {
  assert.equal(ACTE_UNION_AUSTRALIA_DEPORTATION_DOCUMENT.status, "approved");
  assert.match(ACTE_UNION_AUSTRALIA_DEPORTATION_DOCUMENT.transcription, /58 prisonniers/);
  assert.match(ACTE_UNION_AUSTRALIA_DEPORTATION_DOCUMENT.transcription, /Nouvelle-Galles du Sud/);
  assert.deepEqual(validateHistoricalDocument(ACTE_UNION_AUSTRALIA_DEPORTATION_DOCUMENT), {});
});

test("approuve le point de vue favorable de l’Assemblée du Haut-Canada", () => {
  assert.equal(ACTE_UNION_UPPER_CANADA_ASSEMBLY_DOCUMENT.id, "AU-T-005");
  assert.equal(ACTE_UNION_UPPER_CANADA_ASSEMBLY_DOCUMENT.status, "approved");
  assert.match(ACTE_UNION_UPPER_CANADA_ASSEMBLY_DOCUMENT.transcription, /législature unie/);
  assert.match(ACTE_UNION_UPPER_CANADA_ASSEMBLY_DOCUMENT.sourceUrl, /canadiana\.ca/);
  assert.deepEqual(validateHistoricalDocument(ACTE_UNION_UPPER_CANADA_ASSEMBLY_DOCUMENT), {});
});

test("approuve l’abrogation de la restriction linguistique de 1848", () => {
  assert.equal(ACTE_UNION_LANGUAGE_REPEAL_DOCUMENT.id, "AU-T-004");
  assert.equal(ACTE_UNION_LANGUAGE_REPEAL_DOCUMENT.status, "approved");
  assert.equal(ACTE_UNION_LANGUAGE_REPEAL_DOCUMENT.historicalDate, "14 août 1848");
  assert.match(ACTE_UNION_LANGUAGE_REPEAL_DOCUMENT.transcription, /uniquement en anglais est abrogée/);
  assert.match(ACTE_UNION_LANGUAGE_REPEAL_DOCUMENT.assetUrl, /UnionActAmendmentAct1848\.pdf$/);
  assert.deepEqual(validateHistoricalDocument(ACTE_UNION_LANGUAGE_REPEAL_DOCUMENT), {});
});

test("prépare deux graphiques approuvés et réutilisables dans les cartes élèves", () => {
  assert.equal(ACTE_UNION_DEBT_COMPARISON_CHART.id, "AU-G-001");
  assert.deepEqual(ACTE_UNION_DEBT_COMPARISON_CHART.items.map(({ value }) => value), [133000, 1537142]);
  assert.equal(ACTE_UNION_POPULATION_COMPARISON_CHART.id, "AU-G-002");
  assert.deepEqual(ACTE_UNION_POPULATION_COMPARISON_CHART.items.map(({ value }) => value), [650000, 450000]);
  assert.ok([ACTE_UNION_DEBT_COMPARISON_CHART, ACTE_UNION_POPULATION_COMPARISON_CHART].every(({ sourceUrl, methodology, observationGuide }) => sourceUrl && methodology && observationGuide.length > 0));
});

test("ne conserve que les documents du gouvernement responsable réutilisables sans permission écrite", () => {
  assert.equal(RESPONSIBLE_GOVERNMENT_ICONOGRAPHIC_DOCUMENTS.length, 4);
  assert.deepEqual(RESPONSIBLE_GOVERNMENT_ICONOGRAPHIC_DOCUMENTS.map(({ id }) => id), ["GR-I-002", "GR-I-005", "GR-I-006", "GR-I-007"]);
  assert.ok(RESPONSIBLE_GOVERNMENT_ICONOGRAPHIC_DOCUMENTS.every((document) => document.knowledgeHeadingIds.includes("gouvernement-responsable")));
  assert.ok(RESPONSIBLE_GOVERNMENT_ICONOGRAPHIC_DOCUMENTS.every((document) => document.previewAssetUrls.length > 0));
  assert.ok(RESPONSIBLE_GOVERNMENT_ICONOGRAPHIC_DOCUMENTS.every((document) => Object.keys(validateHistoricalDocument(document)).length === 0));
});

test("classe quatre documents iconographiques vérifiés dans la première phase d’industrialisation", () => {
  assert.deepEqual(INDUSTRIALIZATION_ICONOGRAPHIC_DOCUMENTS.map(({ id }) => id), ["IND-I-001", "IND-M-001", "IND-I-002", "IND-I-003"]);
  assert.ok(INDUSTRIALIZATION_ICONOGRAPHIC_DOCUMENTS.every(({ knowledgeHeadingIds }) => knowledgeHeadingIds.includes("premiere-phase-d-industrialisation")));
  assert.ok(INDUSTRIALIZATION_ICONOGRAPHIC_DOCUMENTS.every(({ rightsStatement }) => /UTILISATION AUTORISÉE/.test(rightsStatement)));
  assert.ok(INDUSTRIALIZATION_ICONOGRAPHIC_DOCUMENTS.every((document) => Object.keys(validateHistoricalDocument(document)).length === 0));
  const page = readFileSync("app/admin/pedagogical-reference/documents/page.tsx", "utf8");
  assert.match(page, /notionId === "premiere-phase-d-industrialisation"/);
  assert.match(page, /INDUSTRIALIZATION_ICONOGRAPHIC_DOCUMENTS\.map/);
});

test("prépare la loi électorale de 1849 comme extrait élève vérifiable", () => {
  assert.equal(RESPONSIBLE_GOVERNMENT_ELECTORAL_LAW_DOCUMENT.id, "GR-T-001");
  assert.match(RESPONSIBLE_GOVERNMENT_ELECTORAL_LAW_PRESENTATION.studentText, /aucune femme ne peut voter/);
  assert.deepEqual(RESPONSIBLE_GOVERNMENT_ELECTORAL_LAW_PRESENTATION.sourceSegmentLocators, ["Article XLII", "Article XLIV", "Article XLVI"]);
  assert.deepEqual(validateHistoricalDocument(RESPONSIBLE_GOVERNMENT_ELECTORAL_LAW_DOCUMENT), {});
});

test("prépare trois images libres sur les Patriotes et un schéma original", () => {
  assert.deepEqual(PATRIOTES_ICONOGRAPHIC_DOCUMENTS.map(({ id }) => id), ["PAT-I-001", "PAT-I-002", "PAT-I-003"]);
  assert.ok(PATRIOTES_ICONOGRAPHIC_DOCUMENTS.every(({ rightsStatement }) => /UTILISATION AUTORIS/.test(rightsStatement)));
  assert.ok(PATRIOTES_ICONOGRAPHIC_DOCUMENTS.every(({ knowledgeHeadingIds }) => knowledgeHeadingIds.includes("rebellions-1837-1838") && knowledgeHeadingIds.includes("acte-union")));
  assert.equal(ACTE_UNION_POLITICAL_STRUCTURE_DIAGRAM.id, "AU-D-001");
  assert.match(ACTE_UNION_POLITICAL_STRUCTURE_DIAGRAM.rightsStatement, /Schéma original de Socrato/);
});

test("présente les trois images des Patriotes comme documents indépendants", () => {
  const page = readFileSync("app/admin/pedagogical-reference/documents/page.tsx", "utf8");
  assert.match(page, /Document iconographique indépendant/);
  assert.match(page, /PATRIOTES_ICONOGRAPHIC_DOCUMENTS\.map\(\(document\) => <section/);
  assert.doesNotMatch(page, /Trois images intégrées au contexte politique/);
  assert.doesNotMatch(page, /Trois images réutilisables sans permission écrite/);
});

test("crée une ligne du temps illustrée de 1837 au gouvernement responsable", () => {
  assert.equal(ACTE_UNION_STUDENT_TIMELINE.id, "AU-D-002");
  assert.deepEqual(ACTE_UNION_STUDENT_TIMELINE.entries.map(({ date }) => date), ["1837-1838", "1839", "1840", "1841", "1841-1842", "1848"]);
  const reformAlliance = ACTE_UNION_STUDENT_TIMELINE.entries.find(({ date }) => date === "1841-1842");
  assert.ok(reformAlliance);
  assert.match(reformAlliance.description, /s’allient/);
  assert.match(reformAlliance.imageUrl, /lafontaine-baldwin-portraits\.svg/);
  assert.match(reformAlliance.credit, /domaine public/);
  assert.ok(ACTE_UNION_STUDENT_TIMELINE.entries.every(({ imageUrl, sourceUrl }) => imageUrl && sourceUrl));
  assert.doesNotMatch(JSON.stringify(ACTE_UNION_STUDENT_TIMELINE.entries), /1849/);
});

test("approuve AU-T-001 avec sa provenance et ses usages pédagogiques", () => {
  assert.equal(ACTE_UNION_OFFICIAL_EXCERPT_DOCUMENT.id, "AU-T-001");
  assert.equal(ACTE_UNION_OFFICIAL_EXCERPT_DOCUMENT.status, "approved");
  assert.equal(ACTE_UNION_OFFICIAL_EXCERPT_DOCUMENT.kind, "law-or-official-text");
  assert.deepEqual(ACTE_UNION_OFFICIAL_EXCERPT_DOCUMENT.periodIds, ["1840-1896"]);
  assert.deepEqual(ACTE_UNION_OFFICIAL_EXCERPT_DOCUMENT.knowledgeHeadingIds, ["acte-union"]);
  assert.equal(ACTE_UNION_OFFICIAL_EXCERPT_DOCUMENT.operationIds.length, 4);
  assert.match(ACTE_UNION_OFFICIAL_EXCERPT_DOCUMENT.sourceUrl, /primarydocuments\.ca\/acte-dunion-1840-r-u/);
  assert.match(ACTE_UNION_OFFICIAL_EXCERPT_DOCUMENT.assetUrl, /Act-of-Union-1840\.pdf$/);
  assert.deepEqual(validateHistoricalDocument(ACTE_UNION_OFFICIAL_EXCERPT_DOCUMENT), {});
});

test("exige provenance, droits, accessibilité et contexte avant la validation", () => {
  const draft = { ...ACTE_UNION_HISTORICAL_DOCUMENT_NEEDS[0], status: "ready-for-review" as const };
  assert.deepEqual(validateHistoricalDocument(draft), {
    provenance: "Un document prêt à valider exige une provenance précise, le fichier consulté et des droits documentés.",
    accessibility: "Une description accessible est obligatoire avant la validation.",
    pedagogy: "Le contexte, les éléments à observer et les usages pédagogiques doivent être documentés.",
  });
  const complete: HistoricalDocumentRecord = {
    ...draft,
    status: "approved",
    historicalDate: "1841",
    creator: "Auteur vérifié",
    holdingInstitution: "Institution de conservation",
    sourceUrl: "https://example.org/notice",
    sourceLocator: "Notice et cote vérifiées",
    assetUrl: "https://example.org/document.jpg",
    rightsStatement: "Droits vérifiés avant utilisation",
    accessibleDescription: "Description complète du contenu visuel.",
    historicalContext: "Contexte historique documenté.",
    observationGuide: ["Élément à observer"],
    interpretationCautions: ["Précaution d’interprétation"],
    version: "1.0",
    approvedAt: "2026-08-01T00:00:00.000Z",
  };
  assert.deepEqual(validateHistoricalDocument(complete), {});
});

test("expose la banque par période, notion et fiche documentaire", () => {
  const page = readFileSync("app/admin/pedagogical-reference/documents/page.tsx", "utf8");
  const referenceView = readFileSync("app/admin/pedagogical-reference/reference-validation-view.tsx", "utf8");
  assert.match(page, /Banque de documents historiques/);
  assert.match(page, /Par période et par notion/);
  assert.match(page, /HistoricalDocumentsNotionPage/);
  assert.match(page, /documents\/\$\{heading\.id\}/);
  assert.doesNotMatch(page, /ACTE_UNION_MAP_CANDIDATES/);
  assert.match(page, /ACTE_UNION_LAFONTAINE_DOCUMENT_DRAFT/);
  assert.match(page, /ACTE_UNION_DURHAM_DOCUMENT/);
  assert.match(page, /ACTE_UNION_DURHAM_PRESENTATIONS/);
  assert.match(page, /Aperçu exact du contenu de la carte élève/);
  assert.match(page, /lord-durham-portrait\.jpg/);
  assert.match(page, /Portrait de John George Lambton, lord Durham/);
  assert.match(page, /Approuvé · v\{presentation.version\}/);
  assert.doesNotMatch(page, /Décision consignée/);
  assert.doesNotMatch(page, /Les extraits 1, 2, 3, 5, 6 et 7 ont été retenus/);
  assert.match(page, /ACTE_UNION_SPECIAL_COUNCIL_RESOLUTIONS_DOCUMENT/);
  assert.match(page, /ACTE_UNION_REBELLION_CONSEQUENCE_DOCUMENT/);
  assert.match(page, /PATRIOTES_MERCURY_MILITARY_MOVEMENTS_DOCUMENT/);
  assert.match(page, /PATRIOTES_NINETY_TWO_RESOLUTIONS_DOCUMENT/);
  assert.match(page, /PATRIOTES_RUSSELL_RESOLUTIONS_DOCUMENT/);
  assert.match(page, /function HistoricalExcerpt/);
  assert.match(page, /<blockquote>« \{text\} »<\/blockquote>/);
  assert.match(page, /<cite>— \{attribution\}<\/cite>/);
  assert.match(page, /attribution=\{ACTE_UNION_SPECIAL_COUNCIL_RESOLUTIONS_DOCUMENT\.creator\}/);
  assert.match(page, /attribution=\{ACTE_UNION_RUSSELL_POINT_OF_VIEW_DOCUMENT\.creator\}/);
  assert.match(page, /Aucun fac-similé modifié/);
  assert.match(page, /ACTE_UNION_BERMUDA_EXILE_DOCUMENT/);
  assert.match(page, /ACTE_UNION_AUSTRALIA_DEPORTATION_DOCUMENT/);
  assert.match(page, /ACTE_UNION_LANGUAGE_REPEAL_DOCUMENT/);
  assert.match(page, /ACTE_UNION_UPPER_CANADA_ASSEMBLY_DOCUMENT/);
  assert.match(page, /ACTE_UNION_DEBT_COMPARISON_CHART/);
  assert.match(page, /ACTE_UNION_POPULATION_COMPARISON_CHART/);
  assert.match(page, /HistoricalComparisonChart/);
  assert.match(page, /ComparisonChartDocument chart=\{ACTE_UNION_DEBT_COMPARISON_CHART\}/);
  assert.match(page, /ComparisonChartDocument chart=\{ACTE_UNION_POPULATION_COMPARISON_CHART\}/);
  assert.doesNotMatch(page, /Deux comparaisons au moment de l’Union/);
  assert.match(page, /RESPONSIBLE_GOVERNMENT_ICONOGRAPHIC_DOCUMENTS/);
  assert.match(page, /Notion · Gouvernement responsable/);
  assert.match(page, /Notions · Rébellions de 1837-1838 · Acte d’Union/);
  assert.match(page, /notionId === "rebellions-1837-1838" \|\| notionId === "acte-union"/);
  assert.match(page, /ACTE_UNION_POLITICAL_STRUCTURE_DIAGRAM/);
  assert.match(page, /ACTE_UNION_STUDENT_TIMELINE/);
  assert.match(page, /student-timeline__rail/);
  assert.match(page, /Ligne du temps horizontale de 1837 à 1848/);
  assert.match(page, /Détails de vérification/);
  assert.match(page, /ACTE_UNION_OFFICIAL_EXCERPT_DOCUMENT/);
  assert.match(page, /ACTE_UNION_EXECUTIVE_COUNCIL_DOCUMENT/);
  assert.match(page, /executive-council-act-title/);
  assert.match(page, /Code documentaire/);
  assert.match(page, /Approuvé/);
  assert.doesNotMatch(page, /Cartes candidates pour le territoire/);
  assert.doesNotMatch(page, /Recherche en cours · Besoin 1/);
  assert.doesNotMatch(page, /Prototype documentaire · Besoin 1/);
  assert.doesNotMatch(page, /Carte adaptée pour la lecture des frontières/);
  assert.match(page, /ACTE_UNION_MAP_ADAPTATION_DRAFT/);
  assert.match(page, /les frontières représentées sont approximatives/);
  assert.doesNotMatch(page, /ACTE_UNION_HISTORICAL_DOCUMENT_NEEDS/);
  assert.match(referenceView, /Documents historiques/);
  assert.match(referenceView, /\/admin\/pedagogical-reference\/documents\/\$\{record\.knowledgeHeadingId\}/);
  const notionPage = readFileSync("app/admin/pedagogical-reference/documents/[notionId]/page.tsx", "utf8");
  assert.match(notionPage, /HistoricalDocumentsNotionPage/);
});
