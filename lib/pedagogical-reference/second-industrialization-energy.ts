import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "deuxieme-phase-d-industrialisation";
const operationId = "changes_and_continuities";
const sources = [
  {
    id: "document-source:IND2-ENERGIE-GRAVEL",
    kind: "other",
    title: "Deux voyages sur le Saint-Maurice",
    creator: "Napoléon Caron",
    publisher: "P. V. Ayotte",
    publicationYear: 1889,
    url: "https://fr.wikisource.org/wiki/Deux_voyages_sur_le_Saint-Maurice/02/14",
    locator: "Napoléon Caron, Deux voyages sur le Saint-Maurice, Trois-Rivières, P. V. Ayotte, 1889. Deuxième voyage, description de la manufacture de boîtes d’A. Gravel près de la scierie Hall, Neilson et Cie.",
    verificationStatus: "verified",
  },
  {
    id: "document-source:IND2-ENERGIE-ALUMINERIE",
    kind: "other",
    title: "The Shawinigan Water and Power Company: Its Property and Plant",
    publisher: "Shawinigan Water and Power Company",
    publicationYear: 1907,
    url: "https://archive.org/download/TheShawiniganWaterAndPowerCompanyItsPropertyAndPlant/Cca50162TheShawiniganWaterAndPowerCo._text.pdf#page=17",
    locator: "Shawinigan Water and Power Company, Its Property and Plant, p. 9, passage sur la Northern Aluminum Company. Collection du Centre Canadien d’Architecture.",
    verificationStatus: "verified",
  },
] as const satisfies readonly ReferenceSource[];

const tags = { historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId] };
export const INDUSTRIAL_ENERGY_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...tags,
    id: "IND2-ENERGIE-GRAVEL",
    title: "La fabrication de boîtes en bois chez A. Gravel",
    typeLabel: "Récit de voyage",
    dateLabel: "1889",
    authorLabel: sources[0].creator,
    sourceLabel: sources[0].locator,
    sourceUrls: [sources[0].url],
    rightsLabel: "Texte du domaine public au Canada, adapté en français actuel par Socrato. Les crochets signalent une coupure.",
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "À côté de la scierie se trouve la manufacture de M. Gravel. On y prépare toutes les pièces de bois nécessaires pour assembler des boîtes. Au lieu de clouer les pièces ensemble, M. Gravel regroupe celles de chaque boîte en un paquet qu’il expédie à ses clients aux États-Unis. […] Dans le bâtiment principal, la machine à vapeur a une puissance de cent chevaux.",
    },
  },
  {
    ...tags,
    id: "IND2-ENERGIE-ALUMINERIE",
    title: "L’aluminerie de Shawinigan",
    typeLabel: "Brochure d’entreprise",
    dateLabel: "1907",
    institutionLabel: sources[1].publisher,
    sourceLabel: sources[1].locator,
    sourceUrls: [sources[1].url],
    rightsLabel: "Brochure du domaine public au Canada, traduite et adaptée par Socrato. Les crochets signalent les coupures. La distance est arrondie en mètres.",
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "À Shawinigan, deux conduites d’eau sont réservées à la Northern Aluminum Company. […] L’entreprise utilise l’une des conduites pour faire tourner trois paires de turbines reliées à des génératrices. Des câbles transportent le courant électrique ainsi produit jusqu’à la salle des cuves, située à environ 300 mètres de la centrale. […] On y transforme l’oxyde d’aluminium en métal.",
    },
  },
];

export const INDUSTRIAL_ENERGY_QUESTION = {
  schemaVersion: 1,
  id: "question:deuxieme-phase-d-industrialisation:changement-sources-energie",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: "reference-card:deuxieme-phase-d-industrialisation",
  historicalRecordId: "historical-record:deuxieme-phase-d-industrialisation",
  status: "ready-for-review",
  format: "document-interpretation",
  operationId,
  prompt: "Quel changement observe-t-on dans les principales sources d’énergie utilisées entre la première et la deuxième phase d’industrialisation?",
  instruction: "Indique ce qui change dans la façon d’alimenter les usines en énergie d’une phase à l’autre.",
  expectedAnswer: "Durant la première phase, les usines utilisent notamment la vapeur pour faire fonctionner leurs machines. Durant la deuxième, l’électricité produite grâce à la force de l’eau prend une place croissante dans l’industrie. Une comparaison entre vapeur et hydroélectricité suffit. Ne pas exiger d’exemple d’usine ni affirmer que la vapeur disparaît entièrement.",
  historicalDocumentIds: INDUSTRIAL_ENERGY_DOCUMENTS.map(document => document.id),
  commonErrors: [
    "Inverser les deux phases ou affirmer que la vapeur disparaît complètement.",
    "Confondre l’eau qui actionne directement une machine avec l’eau qui entraîne une turbine reliée à une génératrice.",
    "Comparer les produits fabriqués plutôt que l’énergie utilisée.",
  ],
  distractors: [],
  sourceIds: sources.map(source => source.id),
  sourceCatalog: sources,
  rationale: "Deux établissements de la Mauricie illustrent une évolution de l’énergie utilisée en usine. Ces exemples ne mesurent pas les parts respectives des sources d’énergie dans toute l’économie.",
  review: {
    documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true,
    approvedBy: null, approvedVersion: null, approvedAt: null,
  },
} as const satisfies ApprovedQuestion;
