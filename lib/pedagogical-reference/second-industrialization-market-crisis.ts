import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "deuxieme-phase-d-industrialisation";
const operationId = "causes_and_consequences";
const sources = [
  {
    id: "document-source:IND2-CRISE-PAPIER",
    kind: "government",
    title: "Rapport de la Commission royale des relations entre le Dominion et les provinces, volume I, Canada, 1867-1939",
    creator: "Commission Rowell-Sirois",
    publisher: "Gouvernement du Canada",
    publicationYear: 1940,
    url: "https://publications.gc.ca/collections/collection_2016/bcp-pco/Z1-1937-2-1-2-fra.pdf#page=64",
    locator: "Commission Rowell-Sirois, 1940, volume I, chapitre VI, « La crise économique », passage sur le papier à journal, p. 64 du deuxième fichier.",
    verificationStatus: "verified",
  },
  {
    id: "document-source:IND2-CRISE-MEURLING",
    kind: "museum-or-archive",
    title: "Crise économique – Refuge Meurling",
    publisher: "Archives de la Ville de Montréal",
    publicationYear: 1933,
    url: "https://ville.montreal.qc.ca/memoiresdesmontrealais/files/crise-economique-refuge-meurling-2",
    locator: "Archives de la Ville de Montréal, CA M001 VM094-Y-1-17-D0034. Refuge Meurling, 435, rue du Champ-de-Mars, Montréal, 1933. Reproduction diffusée par l’Encyclopédie du MEM.",
    verificationStatus: "verified",
  },
] as const satisfies readonly ReferenceSource[];

const tags = { historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId] };
const caption = "À Montréal, en 1933, des hommes font la file devant le refuge Meurling. On y offre des repas et un lit pour la nuit.";

export const MARKET_CRISIS_DOCUMENTS = [
  {
    ...tags,
    id: "IND2-CRISE-PAPIER",
    title: "Le marché du papier journal de 1929 à 1933",
    typeLabel: "Rapport d’enquête",
    dateLabel: "1940",
    authorLabel: sources[0].creator,
    institutionLabel: sources[0].publisher,
    sourceLabel: sources[0].locator,
    sourceUrls: [sources[0].url],
    rightsLabel: "Rapport fédéral du domaine public au Canada. Passage adapté par Socrato. Les crochets indiquent une coupure.",
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "Les États-Unis, durement touchés par la crise, représentaient 85 % du marché du papier journal canadien. Entre 1929 et 1933, la consommation de papier journal dans ce pays a diminué de 30 %. […] Les fabricants canadiens avaient de lourdes dettes à rembourser.",
    },
  },
  {
    ...tags,
    id: "IND2-CRISE-MEURLING",
    title: "Devant le refuge Meurling à Montréal",
    typeLabel: "Photographie",
    dateLabel: "1933",
    institutionLabel: sources[1].publisher,
    sourceLabel: sources[1].locator,
    sourceUrls: [sources[1].url, "https://dejouerfatalite.uqam.ca/chomage/"],
    rightsLabel: "Photographie de 1933 du domaine public au Canada, reproduite intégralement. Légende de Socrato.",
    content: {
      kind: "historical_image",
      localSrc: "/historical-documents/crise-refuge-meurling-montreal-1933.jpg",
      alt: "Une longue file d’hommes en manteau s’étend le long des immeubles. Deux policiers se tiennent près de l’entrée du refuge.",
      description: caption,
      visibleCaption: caption,
    },
  },
] satisfies LearningSessionDocument[];

export const MARKET_CRISIS_QUESTION = {
  schemaVersion: 1,
  id: "question:deuxieme-phase-d-industrialisation:crise-1929-marche-americain",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: `reference-card:${knowledgeHeadingId}`,
  historicalRecordId: `historical-record:${knowledgeHeadingId}`,
  status: "ready-for-review",
  format: "document-interpretation",
  operationId,
  prompt: "Explique une conséquence de la dépendance de l’économie québécoise envers le marché américain lors de la crise économique de 1929.",
  instruction: "Explique comment ce qui se passe sur le marché américain a une conséquence au Québec.",
  expectedAnswer: "Quand les commandes américaines diminuent, les papetières québécoises qui vendent surtout aux États-Unis ont moins de papier à fabriquer. Certaines mettent alors des ouvriers à pied, ce qui fait augmenter le chômage au Québec.",
  historicalDocumentIds: MARKET_CRISIS_DOCUMENTS.map(doc => doc.id),
  commonErrors: [
    "Nommer le chômage sans expliquer son lien avec la baisse des commandes américaines.",
    "Décrire la situation aux États-Unis sans montrer une conséquence au Québec.",
    "Confondre la part du marché du papier journal canadien avec le taux de chômage au Québec.",
  ],
  distractors: [],
  sourceIds: sources.map(source => source.id),
  sourceCatalog: sources,
  rationale: "Le rapport montre la place des États-Unis dans le marché du papier journal et la baisse de la demande. La file devant le refuge permet d’aborder les difficultés des ménages. L’élève doit relier la baisse de la demande américaine à une conséquence au Québec, sans présumer de la situation individuelle des hommes photographiés.",
  review: {
    documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true,
    approvedBy: null, approvedVersion: null, approvedAt: null,
  },
} as const satisfies ApprovedQuestion;
