import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "deuxieme-phase-d-industrialisation";
const operationId = "establish_facts";
const sources = [
  {
    id: "document-source:IND2-ETAT-BOIS",
    kind: "government",
    title: "Forest Products of Canada, 1913 — Pulpwood",
    creator: "Service forestier",
    publisher: "Ministère de l’Intérieur du Canada",
    publicationYear: 1914,
    url: "https://publications.gc.ca/collections/collection_2018/statcan/36-204/CS36-204-1913-eng.pdf#page=14",
    locator: "Service forestier, bulletin nº 46, Ottawa, 1914, p. 13, commentaire du tableau 5.",
    verificationStatus: "verified",
  },
  {
    id: "document-source:IND2-ETAT-ECOLE",
    kind: "museum-or-archive",
    title: "Interior, Montreal Technical School, Montreal, QC, 1917",
    creator: "Wm. Notman & Son",
    publisher: "Musée McCord Stewart",
    publicationYear: 1917,
    url: "https://commons.wikimedia.org/wiki/File:Interior,_Montreal_Technical_School,_Montreal,_QC,_1917.jpg",
    locator: "Musée McCord Stewart, VIEW-17116, 1917. Pour la légende, voir le rapport de la Commission royale sur l’enseignement industriel et technique, 1913, p. 2001 à 2003.",
    verificationStatus: "verified",
  },
] as const satisfies readonly ReferenceSource[];

const tags = { historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId] };
const schoolCaption = "Le gouvernement du Québec finance en partie l’École technique de Montréal. Pour se préparer au travail en usine, les élèves y suivent des cours de mécanique et d’électricité. En atelier, ils apprennent à faire fonctionner des machines et à prendre des mesures électriques.";

export const INDUSTRIAL_POLICY_DOCUMENTS = [
  {
    ...tags,
    id: "IND2-ETAT-BOIS",
    title: "Le commerce du bois à pâte au Québec",
    typeLabel: "Bulletin forestier",
    dateLabel: "1914",
    authorLabel: sources[0].creator,
    institutionLabel: sources[0].publisher,
    sourceLabel: sources[0].locator,
    sourceUrls: [sources[0].url],
    rightsLabel: "Publication fédérale du domaine public au Canada. Passage traduit et adapté par Socrato.",
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "En 1910, le Québec interdit d’exporter le bois à pâte coupé sur les terres publiques sans d’abord le transformer au Canada. Cette année-là, le Québec exporte à l’état brut 69,4 % de toute sa production de bois à pâte. En 1913, cette proportion est tombée à 56 %.",
    },
  },
  {
    ...tags,
    id: "IND2-ETAT-ECOLE",
    title: "Un atelier de l’École technique de Montréal",
    typeLabel: "Photographie",
    dateLabel: "1917",
    authorLabel: sources[1].creator,
    institutionLabel: sources[1].publisher,
    sourceLabel: sources[1].locator,
    sourceUrls: [sources[1].url, "https://publications.gc.ca/collections/collection_2016/bcp-pco/Z1-1910-4-2-fra.pdf#page=133"],
    rightsLabel: "Photographie du domaine public au Canada, reproduite sans modification. Légende de Socrato.",
    content: {
      kind: "historical_image",
      localSrc: "/historical-documents/industrie-ecole-technique-montreal-1917.jpg",
      alt: "Deux élèves manipulent des machines sur des établis. Au fond, d’autres élèves travaillent devant un panneau couvert de cadrans.",
      description: schoolCaption,
      visibleCaption: schoolCaption,
    },
  },
] satisfies LearningSessionDocument[];

export const INDUSTRIAL_POLICY_QUESTION = {
  schemaVersion: 1,
  id: "question:deuxieme-phase-d-industrialisation:role-etat-industries",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: `reference-card:${knowledgeHeadingId}`,
  historicalRecordId: `historical-record:${knowledgeHeadingId}`,
  status: "ready-for-review",
  format: "document-interpretation",
  operationId,
  prompt: "Par quels moyens le gouvernement du Québec favorise-t-il le développement industriel au début du XXᵉ siècle? Donne deux moyens.",
  instruction: "Nomme deux actions distinctes du gouvernement québécois.",
  expectedAnswer: "Le Québec oblige les entreprises à transformer au Canada le bois à pâte des terres publiques avant de l’exporter. Il finance aussi des écoles techniques qui préparent les élèves à travailler dans les usines. Accepter ces deux mesures dans tout ordre et dans les mots de l’élève. Le financement des écoles et le soutien à la formation technique désignent ici la même intervention. Si une intervention est juste, guider uniquement vers l’autre.",
  historicalDocumentIds: INDUSTRIAL_POLICY_DOCUMENTS.map(doc => doc.id),
  commonErrors: [
    "Compter la restriction des exportations et la transformation locale du même bois comme deux mesures.",
    "Affirmer que le Québec interdit toute exportation de bois.",
    "Nommer deux matières enseignées sans préciser comment le gouvernement soutient la formation.",
  ],
  distractors: [],
  sourceIds: sources.map(source => source.id),
  sourceCatalog: sources,
  rationale: "Le bulletin décrit une règle qui favorise la transformation au pays. La photographie et sa légende permettent de reconnaître une autre intervention du Québec dans la formation de la main-d’œuvre.",
  review: {
    documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true,
    approvedBy: null, approvedVersion: null, approvedAt: null,
  },
} as const satisfies ApprovedQuestion;
