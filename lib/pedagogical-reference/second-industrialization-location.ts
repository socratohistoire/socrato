import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "deuxieme-phase-d-industrialisation";
const operationId = "causes_and_consequences";
const sources = [
  {
    id: "document-source:IND2-IMPLANTATION-CENTRALE",
    kind: "museum-or-archive",
    title: "Centrales électriques de Shawinigan",
    creator: "Ed. Thibaudeau",
    publisher: "Bibliothèque et Archives nationales du Québec",
    publicationYear: 1910,
    url: "https://commons.wikimedia.org/wiki/File:Centrale_%C3%A9lectrique_de_Shawinigan_BAnQ_P748S1P2827.jpg",
    locator: "Ed. Thibaudeau, Centrales électriques de Shawinigan, [1910]. BAnQ Vieux-Montréal, collection Félix Barrière, cote P748,S1,P2827.",
    verificationStatus: "verified",
  },
  {
    id: "document-source:IND2-IMPLANTATION-CARBURE",
    kind: "other",
    title: "The Shawinigan Water and Power Company: Its Property and Plant",
    publisher: "Shawinigan Water and Power Company",
    publicationYear: 1907,
    url: "https://archive.org/download/TheShawiniganWaterAndPowerCompanyItsPropertyAndPlant/Cca50162TheShawiniganWaterAndPowerCo._text.pdf#page=18",
    locator: "Shawinigan Water and Power Company, Its Property and Plant, p. 10–11, passages sur la Shawinigan Carbide Company. Collection du Centre Canadien d’Architecture.",
    verificationStatus: "verified",
  },
] as const satisfies readonly ReferenceSource[];

const tags = { historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId] };
export const INDUSTRIAL_LOCATION_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...tags,
    id: "IND2-IMPLANTATION-CENTRALE",
    title: "Les centrales hydroélectriques de Shawinigan, sur la rivière Saint-Maurice",
    typeLabel: "Photographie",
    dateLabel: "Vers 1910",
    authorLabel: sources[0].creator,
    sourceLabel: sources[0].locator,
    sourceUrls: [sources[0].url],
    rightsLabel: "Photographie du domaine public au Canada. BAnQ, via Wikimedia Commons. Vignette recadrée, photographie complète à l’agrandissement.",
    content: {
      kind: "historical_image",
      localSrc: "/historical-documents/shawinigan-thibaudeau-P748S1P2827.jpg",
      alt: "Deux groupes de grosses conduites descendent la pente vers les bâtiments des centrales, au bord du Saint-Maurice.",
      description: "Les installations hydroélectriques de Shawinigan, en Mauricie, vers 1910. Les conduites acheminent l’eau vers les centrales au bas de la pente.",
    },
  },
  {
    ...tags,
    id: "IND2-IMPLANTATION-CARBURE",
    title: "Une usine de Shawinigan",
    typeLabel: "Brochure d’entreprise",
    dateLabel: "1907",
    institutionLabel: sources[1].publisher,
    sourceLabel: sources[1].locator,
    sourceUrls: [sources[1].url],
    rightsLabel: "Brochure du domaine public au Canada. Traduction et adaptation de Socrato. Les coupures sont signalées par […]. La distance est arrondie en kilomètres.",
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "L’usine de la Shawinigan Carbide Company se trouve à environ trois kilomètres de la centrale. Une ligne électrique construite spécialement pour l’usine lui fournit le courant. […] Douze gros transformateurs alimentent les fours en électricité. […] Pour fabriquer du carbure [un produit chimique], le plus important est peut-être de disposer de beaucoup d’électricité à bas prix.",
    },
  },
];

export const INDUSTRIAL_LOCATION_QUESTION = {
  schemaVersion: 1,
  id: "question:deuxieme-phase-d-industrialisation:hydroelectricite-implantation-industries",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: "reference-card:deuxieme-phase-d-industrialisation",
  historicalRecordId: "historical-record:deuxieme-phase-d-industrialisation",
  status: "ready-for-review",
  format: "document-interpretation",
  operationId,
  prompt: "Pourquoi le développement de l’hydroélectricité attire-t-il de nouvelles industries dans certaines régions du Québec au début du XXᵉ siècle?",
  instruction: "Relie les besoins d’une usine au choix de son emplacement.",
  expectedAnswer: "Les centrales fournissent beaucoup d’électricité à faible coût. Les entreprises qui ont besoin de grandes quantités d’énergie, par exemple pour alimenter leurs fours, choisissent de s’installer dans les régions desservies par ces centrales pour réduire leurs coûts de production.",
  historicalDocumentIds: INDUSTRIAL_LOCATION_DOCUMENTS.map(document => document.id),
  commonErrors: [
    "Décrire seulement la production d’électricité ou les caractéristiques du relief.",
    "Nommer une industrie sans expliquer pourquoi l’accès à l’électricité attire les entreprises.",
    "Confondre le courant qui alimente les fours avec le transport des marchandises sur la rivière.",
    "Affirmer que l’électricité est gratuite ou que chaque usine doit être construite au pied d’une chute.",
  ],
  distractors: [],
  sourceIds: sources.map(source => source.id),
  sourceCatalog: sources,
  rationale: "La photo situe les installations hydroélectriques de Shawinigan. La brochure précise les besoins d’une usine de la ville. L’élève en déduit l’avantage du site pour une entreprise.",
  review: {
    documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true,
    approvedBy: null, approvedVersion: null, approvedAt: null,
  },
} as const satisfies ApprovedQuestion;
