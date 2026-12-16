import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "deuxieme-phase-d-industrialisation";
const operationId = "causes_and_consequences";
const sources = [
  {
    id: "document-source:IND2-JOURNAUX-USA",
    kind: "government",
    title: "Newsprint Paper Industry",
    creator: "Federal Trade Commission",
    publisher: "United States Government Printing Office",
    publicationYear: 1930,
    url: "https://www.govinfo.gov/content/pkg/SERIALSET-09320_00_00-003-0214-0000/pdf/SERIALSET-09320_00_00-003-0214-0000.pdf#page=71",
    locator: "Rapport au Sénat des États-Unis, document nº 214, chapitre IV, section 1, p. 61. Les estimations de consommation sont arrondies.",
    verificationStatus: "verified",
  },
  {
    id: "document-source:IND2-PAPETIERES-QC",
    kind: "government",
    title: "The Pulp and Paper Industry, 1928–1929",
    creator: "Bureau fédéral de la statistique",
    publisher: "Ministère du Commerce du Canada",
    publicationYear: 1931,
    url: "https://publications.gc.ca/collections/collection_2018/statcan/36-204/CS36-204-1929.pdf#page=98",
    locator: "Recensement industriel, Ottawa, 1931, partie française, p. 97 (production et tableau II) et p. 110 (exportations de papier).",
    verificationStatus: "verified",
  },
] as const satisfies readonly ReferenceSource[];

const tags = { historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId] };
export const NEWSPRINT_DOCUMENTS = [
  {
    ...tags,
    id: "IND2-JOURNAUX-USA",
    title: "Les journaux aux États-Unis",
    typeLabel: "Rapport au Sénat américain",
    dateLabel: "1930",
    authorLabel: sources[0].creator,
    institutionLabel: sources[0].publisher,
    sourceLabel: sources[0].locator,
    sourceUrls: [sources[0].url],
    rightsLabel: "Rapport du gouvernement fédéral américain du domaine public. Traduction et adaptation de Socrato. Les crochets indiquent une coupure.",
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "Les entreprises demandent de plus en plus de place dans les journaux pour leurs annonces. […] On estime que les Américains utilisent deux millions de tonnes de papier journal en 1921 et près de quatre millions en 1929. Les journaux quotidiens et hebdomadaires en utilisent la plus grande partie.",
    },
  },
  {
    ...tags,
    id: "IND2-PAPETIERES-QC",
    title: "Les papetières du Québec et les ventes à l’étranger",
    typeLabel: "Recensement industriel",
    dateLabel: "1931",
    authorLabel: sources[1].creator,
    institutionLabel: sources[1].publisher,
    sourceLabel: sources[1].locator,
    sourceUrls: [sources[1].url, sources[1].url.replace("#page=98", "#page=111")],
    rightsLabel: "Publication fédérale du domaine public au Canada. Adaptation de Socrato. Le taux de croissance provient du tableau II. Les crochets indiquent une coupure.",
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "En 1929, les papetières du Québec fabriquent plus de papier journal que celles de toute autre province canadienne. De 1928 à 1929, leur production de papier journal augmente de 10,2 %. […] En 1929, les États-Unis achètent environ 87 % du papier journal que le Canada vend à l’étranger.",
    },
  },
] satisfies LearningSessionDocument[];

export const NEWSPRINT_QUESTION = {
  schemaVersion: 1,
  id: "question:deuxieme-phase-d-industrialisation:demande-americaine-papier-journal",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: `reference-card:${knowledgeHeadingId}`,
  historicalRecordId: `historical-record:${knowledgeHeadingId}`,
  status: "ready-for-review",
  format: "document-interpretation",
  operationId,
  prompt: "Explique comment l’évolution de la presse américaine contribue au développement de l’industrie des pâtes et papiers au Québec dans les années 1920.",
  instruction: "Explique le lien entre ce qui change dans la presse américaine et l’activité des papetières québécoises.",
  expectedAnswer: "Les journaux américains ont besoin de plus de papier pour imprimer leurs annonces. Ils passent donc plus de commandes aux papetières québécoises. Pour répondre à cette demande, les papetières augmentent leur production et agrandissent leurs installations.",
  historicalDocumentIds: NEWSPRINT_DOCUMENTS.map(doc => doc.id),
  commonErrors: [
    "Expliquer seulement pourquoi les journaux américains utilisent davantage de papier.",
    "Citer deux chiffres sans expliquer comment les commandes influencent la production.",
    "Confondre la part des exportations canadiennes avec la part de la production québécoise.",
  ],
  distractors: [],
  sourceIds: sources.map(source => source.id),
  sourceCatalog: sources,
  rationale: "L’élève rapproche la consommation américaine, la destination des exportations canadiennes et l’évolution de la production québécoise pour expliquer comment un marché extérieur stimule une industrie.",
  review: {
    documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true,
    approvedBy: null, approvedVersion: null, approvedAt: null,
  },
} as const satisfies ApprovedQuestion;
