import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "industrie-forestiere";
const operationId = "causes_and_consequences";
const sources = [
  {
    id: "document-source:FOR-WATER-CARON",
    kind: "other",
    title: "Deux voyages sur le Saint-Maurice",
    creator: "Napoléon Caron",
    publisher: "P. V. Ayotte",
    publicationYear: 1889,
    url: "https://fr.wikisource.org/wiki/Deux_voyages_sur_le_Saint-Maurice/Texte_entier",
    locator: "Deuxième voyage, passage sur la scierie Hall et Neilson, construite en 1886. Adaptation du paragraphe commençant par « On retire les bûches de la rivière » et du suivant.",
    verificationStatus: "verified",
  },
  {
    id: "document-source:FOR-WATER-EDDY",
    kind: "other",
    title: "Guide to the city of Ottawa and Dominion Exhibition, 1879",
    creator: "Auteur non identifié",
    publisher: "Guide de la ville d’Ottawa et de l’Exposition de 1879",
    publicationYear: 1879,
    url: "https://archive.org/details/cihm_06658",
    locator: "p. 33, rubrique « Eddy’s Mills and Match Factory », installations de Hull sur la rive nord de l’Outaouais.",
    verificationStatus: "verified",
  },
] as const satisfies readonly ReferenceSource[];

const documentTags = {
  historicalKnowledgeIds: [knowledgeHeadingId],
  intellectualOperationIds: [operationId],
};

export const FORESTRY_WATERWAYS_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...documentTags,
    id: "FOR-WATER-CARON",
    title: "L’arrivée des billots à la scierie",
    typeLabel: "Récit de voyage adapté",
    dateLabel: "1889",
    authorLabel: sources[0].creator,
    sourceLabel: sources[0].locator,
    sourceUrls: [sources[0].url],
    rightsLabel: "Source primaire du domaine public, adaptée en français actuel.",
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "On retire les billots de la rivière au moyen de deux chaînes munies de pointes, qui montent sur un plan incliné. Un ouvrier place les billots pour que les pointes puissent les saisir et les faire monter vers la scierie. On en voit continuellement quatre ou cinq en chemin. Ces billots viennent peut-être de la rivière du Vermillon et ont franchi les chutes de Grand-Mère et de Shawinigan avant d’arriver à la scierie.",
    },
  },
  {
    ...documentTags,
    id: "FOR-WATER-EDDY",
    title: "Les scieries d’E. B. Eddy à Hull",
    typeLabel: "Guide d’époque traduit et adapté",
    dateLabel: "1879",
    authorLabel: "Guide de la ville d’Ottawa",
    sourceLabel: sources[1].locator,
    sourceUrls: [sources[1].url],
    rightsLabel: "Source primaire du domaine public, traduite de l’anglais et adaptée.",
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "Les moulins et les terrains où l’on empile le bois d’E. B. Eddy occupent un vaste espace sur la rive nord de l’Outaouais, près des chutes de la Chaudière. L’établissement comprend quatre grandes scieries et plusieurs autres bâtiments. Les scieries possèdent des scies circulaires et des ensembles de plusieurs scies de différentes dimensions. La force qui fait fonctionner les moulins provient de l’eau de l’Outaouais et représente une puissance d’environ 600 chevaux.",
    },
  },
];

export const FORESTRY_WATERWAYS_QUESTION = {
  schemaVersion: 1,
  id: "question:industrie-forestiere:scieries-cours-eau",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: "reference-card:industrie-forestiere",
  historicalRecordId: "historical-record:industrie-forestiere",
  status: "ready-for-review",
  format: "document-interpretation",
  prompt: "Pourquoi les scieries s’installent-elles à proximité des cours d’eau au XIXᵉ siècle? Explique ta réponse à l’aide de deux éléments.",
  instruction: "Explique les deux rôles des cours d’eau présentés dans les documents.",
  expectedAnswer: "Deux rôles distincts expliqués suffisent : l’eau permet de faire flotter les billots jusqu’aux scieries, et sa force mécanique actionne les scies ou les moulins des installations hydrauliques. Les faits des deux extraits peuvent être intégrés dans une seule phrase. Ne pas exiger les noms des entreprises, les lieux, le détail des chaînes, la puissance en chevaux ni une citation. Flottage et arrivée des billots désignent le même rôle. La force hydraulique présentée n’est pas la production d’électricité. Certaines scieries utilisent la vapeur, comme celle décrite par Caron, mais cette précision n’est pas à réclamer si l’élève ne généralise pas à toutes les scieries.",
  historicalDocumentIds: FORESTRY_WATERWAYS_DOCUMENTS.map(({ id }) => id),
  commonErrors: [
    "Présenter le flottage et l’arrivée des billots comme deux rôles distincts.",
    "Confondre la force mécanique de l’eau avec la production d’électricité.",
    "Affirmer que toutes les scieries du XIXe siècle fonctionnent exclusivement grâce à l’eau.",
  ],
  distractors: [],
  operationId,
  sourceIds: sources.map(({ id }) => id),
  sourceCatalog: sources,
  rationale: "Deux sources contemporaines documentent séparément le transport fluvial des billots et la force hydraulique utilisée dans les installations d’Eddy à Hull.",
  review: {
    documented: true,
    historicallyVerified: true,
    pedagogicallyVerified: false,
    biasAndLanguageReviewed: true,
    approvedBy: null,
    approvedVersion: null,
    approvedAt: null,
  },
} as const satisfies ApprovedQuestion;
