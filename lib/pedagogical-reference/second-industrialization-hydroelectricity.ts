import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "deuxieme-phase-d-industrialisation";
const operationId = "causes_and_consequences";
const sources = [
  {
    id: "document-source:IND2-HYDRO-ADAMS",
    kind: "other",
    title: "Quebec",
    creator: "Frank Dawson Adams",
    publisher: "Encyclopædia Britannica",
    publicationYear: 1911,
    url: "https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Quebec",
    locator: "Encyclopædia Britannica, 11ᵉ édition, « Quebec », partie géographique signée F. D. A., passage sur le plateau des Laurentides (« The Laurentian Highlands »).",
    verificationStatus: "verified",
  },
  {
    id: "document-source:IND2-HYDRO-LIVERNOIS",
    kind: "museum-or-archive",
    title: "Chutes de Shawinigan",
    creator: "Studio Livernois",
    publisher: "Bibliothèque et Archives nationales du Québec",
    url: "https://commons.wikimedia.org/wiki/File:Chutes_de_Shawinigan_BAnQ_P560S1P822-2.jpg",
    locator: "BAnQ Québec, fonds J. E. Livernois Ltée, Chutes de Shawinigan, vers 1900, cote P560,S1,P822-2.",
    verificationStatus: "verified",
  },
] as const satisfies readonly ReferenceSource[];

const tags = { historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId] };
export const HYDROELECTRICITY_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...tags,
    id: "IND2-HYDRO-ADAMS",
    title: "Les cours d’eau du Québec",
    typeLabel: "Extrait d’encyclopédie",
    dateLabel: "1911",
    authorLabel: sources[0].creator,
    institutionLabel: sources[0].publisher,
    sourceLabel: sources[0].locator,
    sourceUrls: [sources[0].url],
    rightsLabel: "Texte original de 1911 du domaine public au Canada. Traduction et adaptation de Socrato. Les crochets signalent une coupure.",
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "Le plateau des Laurentides est couvert de forêts et parsemé de lacs de toutes tailles. De ces lacs partent de nombreux ruisseaux qui alimentent de plus grandes rivières. […] Ces cours d’eau descendent en cascades depuis les hauteurs du plateau jusqu’au niveau de la mer. Ils offrent ainsi une force hydraulique considérable.",
    },
  },
  {
    ...tags,
    id: "IND2-HYDRO-LIVERNOIS",
    title: "La rivière Saint-Maurice à Shawinigan, en Mauricie",
    typeLabel: "Photographie",
    dateLabel: "Vers 1900",
    authorLabel: sources[1].creator,
    sourceLabel: sources[1].locator,
    sourceUrls: [sources[1].url],
    rightsLabel: "Photographie du domaine public au Canada, reproduite sans modification. BAnQ Québec, via Wikimedia Commons.",
    content: {
      kind: "historical_image",
      localSrc: "/historical-documents/shawinigan-chutes-livernois.jpg",
      alt: "À Shawinigan, l’eau descend en cascade sur les rochers entre deux rives boisées.",
      description: "Le Studio Livernois photographie la rivière Saint-Maurice à Shawinigan, en Mauricie, vers 1900.",
    },
  },
];

export const HYDROELECTRICITY_QUESTION = {
  schemaVersion: 1,
  id: "question:deuxieme-phase-d-industrialisation:facteurs-naturels-hydroelectricite",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: "reference-card:deuxieme-phase-d-industrialisation",
  historicalRecordId: "historical-record:deuxieme-phase-d-industrialisation",
  status: "ready-for-review",
  format: "document-interpretation",
  operationId,
  prompt: "Quels sont les deux facteurs naturels qui favorisent le développement de l’hydroélectricité au Québec au début du XXᵉ siècle?",
  instruction: "Nomme deux facteurs naturels distincts.",
  expectedAnswer: "Le Québec compte de nombreuses rivières bien alimentées en eau. Le relief crée des différences de hauteur qui forment des chutes ou des rapides. Accepter une réponse brève comme « beaucoup de rivières et des chutes d’eau ».",
  historicalDocumentIds: HYDROELECTRICITY_DOCUMENTS.map(document => document.id),
  commonErrors: [
    "Compter les lacs et les rivières comme deux facteurs, ou les chutes et les rapides comme deux facteurs.",
    "Présenter les barrages, les turbines ou les investissements comme des facteurs naturels.",
    "Décrire uniquement le résultat, comme la production d’électricité.",
  ],
  distractors: [],
  sourceIds: sources.map(source => source.id),
  sourceCatalog: sources,
  rationale: "L’extrait décrit le réseau qui alimente les rivières et leur descente depuis le plateau des Laurentides. La photographie illustre le dénivelé sur le Saint-Maurice.",
  review: {
    documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true,
    approvedBy: null, approvedVersion: null, approvedAt: null,
  },
} as const satisfies ApprovedQuestion;
