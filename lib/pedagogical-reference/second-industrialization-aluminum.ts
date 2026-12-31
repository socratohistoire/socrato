import { causalInstruction } from "./section-a/causal-instruction.ts";
import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "deuxieme-phase-d-industrialisation";
const operationId = "causal_connections";
const sources = [
  {
    id: "document-source:IND2-ALU-CHUTES",
    kind: "museum-or-archive",
    title: "Chutes de Shawinigan",
    creator: "Studio Livernois",
    publisher: "Bibliothèque et Archives nationales du Québec",
    url: "https://commons.wikimedia.org/wiki/File:Chutes_de_Shawinigan_BAnQ_P560S1P822-1.jpg",
    locator: "BAnQ Québec, fonds J. E. Livernois Ltée, Chutes de Shawinigan, vers 1900, cote P560,S1,P822-1.",
    verificationStatus: "verified",
  },
  {
    id: "document-source:IND2-ALU-MAURICIE",
    kind: "other",
    title: "Quebec",
    creator: "Frank Dawson Adams",
    publisher: "Encyclopædia Britannica",
    publicationYear: 1911,
    url: "https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Quebec",
    locator: "Encyclopædia Britannica, 11ᵉ édition, « Quebec », partie géographique signée F. D. A., passage sur le Saint-Maurice et les chutes de Shawinigan.",
    verificationStatus: "verified",
  },
  {
    id: "document-source:IND2-ALU-USINE",
    kind: "other",
    title: "The Shawinigan Water and Power Company: Its Property and Plant",
    publisher: "Shawinigan Water and Power Company",
    publicationYear: 1907,
    url: "https://archive.org/download/TheShawiniganWaterAndPowerCompanyItsPropertyAndPlant/Cca50162TheShawiniganWaterAndPowerCo._text.pdf#page=17",
    locator: "Shawinigan Water and Power Company, Its Property and Plant, p. 9, passage sur la Northern Aluminum Company. Centre Canadien d’Architecture.",
    verificationStatus: "verified",
  },
] as const satisfies readonly ReferenceSource[];

const tags = { historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId] };
export const ALUMINUM_CAUSALITY_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...tags,
    id: "IND2-ALU-CHUTES",
    title: "Les chutes de Shawinigan, sur la rivière Saint-Maurice",
    typeLabel: "Photographie",
    dateLabel: "Vers 1900",
    authorLabel: sources[0].creator,
    sourceLabel: sources[0].locator,
    sourceUrls: [sources[0].url],
    rightsLabel: "Photographie du domaine public au Canada. Reproduction intégrale de BAnQ, via Wikimedia Commons.",
    content: {
      kind: "historical_image",
      localSrc: "/historical-documents/shawinigan-livernois-p822-1.jpg",
      alt: "Une large nappe d’eau descend en cascade sur les rochers du Saint-Maurice entre deux rives boisées.",
      description: "Vue des chutes de Shawinigan depuis la rive du Saint-Maurice, en Mauricie, vers 1900.",
    },
  },
  {
    ...tags,
    id: "IND2-ALU-MAURICIE",
    title: "Le Saint-Maurice",
    typeLabel: "Extrait d’encyclopédie",
    dateLabel: "1911",
    authorLabel: sources[1].creator,
    institutionLabel: sources[1].publisher,
    sourceLabel: sources[1].locator,
    sourceUrls: [sources[1].url],
    rightsLabel: "Texte du domaine public au Canada, traduit et adapté par Socrato. Les crochets indiquent une coupure. Les mesures sont converties et arrondies.",
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "Le Saint-Maurice parcourt plus de 640 kilomètres avant de se jeter dans le Saint-Laurent à Trois-Rivières. De nombreuses rivières l’alimentent. […] À une quarantaine de kilomètres en amont de Trois-Rivières, les chutes de Shawinigan ont une hauteur d’environ 46 mètres.",
    },
  },
  {
    ...tags,
    id: "IND2-ALU-USINE",
    title: "La Northern Aluminum Company à Shawinigan",
    typeLabel: "Brochure d’entreprise",
    dateLabel: "1907",
    institutionLabel: sources[2].publisher,
    sourceLabel: sources[2].locator,
    sourceUrls: [sources[2].url],
    rightsLabel: "Brochure du domaine public au Canada, traduite et adaptée par Socrato. Les crochets signalent les coupures. La distance est convertie en mètres et arrondie.",
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "À Shawinigan, la Northern Aluminum Company possède sa propre centrale électrique. […] Elle y produit déjà une grande quantité d’électricité. […] Des câbles transportent le courant jusqu’à l’aluminerie, située à environ 300 mètres de la centrale. […] Depuis octobre 1901, la production d’aluminium ne s’est pas arrêtée une seule heure.",
    },
  },
];

export const ALUMINUM_CAUSALITY_QUESTION = {
  schemaVersion: 1,
  id: "question:deuxieme-phase-d-industrialisation:causalite-hydroelectricite-aluminium",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: "reference-card:deuxieme-phase-d-industrialisation",
  historicalRecordId: "historical-record:deuxieme-phase-d-industrialisation",
  status: "ready-for-review",
  format: "document-interpretation",
  operationId,
  prompt: "Explique comment les ressources hydrauliques du Québec favorisent l’implantation d’alumineries au début du XXᵉ siècle.",
  instruction: causalInstruction(
    "Une caractéristique des cours d’eau",
    "La production d’électricité",
    "Les besoins des alumineries",
  ),
  expectedAnswer: "Au Québec, les nombreuses rivières et leurs chutes permettent aux centrales de produire beaucoup d’électricité grâce à la force de l’eau. Comme la fabrication de l’aluminium exige beaucoup de courant, cette électricité abondante favorise l’installation et le développement d’alumineries, notamment à Shawinigan.",
  historicalDocumentIds: ALUMINUM_CAUSALITY_DOCUMENTS.map(doc => doc.id),
  commonErrors: [
    "Énumérer les trois éléments sans expliquer leurs liens.",
    "Confondre l’eau qui fournit de l’énergie avec le minerai dont on tire l’aluminium.",
    "Expliquer la production d’électricité sans dire pourquoi les alumineries en profitent.",
    "Mentionner la proximité de la centrale sans expliquer pourquoi elle est avantageuse pour l’aluminerie.",
  ],
  distractors: [],
  sourceIds: sources.map(source => source.id),
  sourceCatalog: sources,
  rationale: "La photographie et la description du Saint-Maurice permettent de déduire le rôle de la force de l’eau. La proximité de la centrale et le fonctionnement continu de l’aluminerie permettent d’expliquer le choix du site.",
  review: {
    documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true,
    approvedBy: null, approvedVersion: null, approvedAt: null,
  },
} as const satisfies ApprovedQuestion;
