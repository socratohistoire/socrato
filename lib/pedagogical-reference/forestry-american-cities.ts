import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "industrie-forestiere";
const operationId = "relationships_between_facts";
const sources = [
  {
    id: "document-source:FOR-CITIES-RECORD",
    kind: "other",
    title: "Le marché du bois à New York",
    creator: "The Record and Guide",
    publisher: "The Record and Guide",
    publicationYear: 1888,
    url: "https://rerecord.library.columbia.edu/pdf_files/ldpd_7031148_001_9.pdf",
    locator: "3 mars 1888, rubrique « Lumber », paragraphe sur les commandes des marchands du nord de New York et de Harlem.",
    verificationStatus: "verified",
  },
  {
    id: "document-source:FOR-CITIES-GERIN",
    kind: "other",
    title: "Le commerce du bois sur le Saint-Maurice",
    creator: "Elzéar Gérin, cité par Napoléon Caron",
    publisher: "Revue canadienne, reproduite chez P. V. Ayotte",
    publicationYear: 1872,
    url: "https://fr.wikisource.org/wiki/Deux_voyages_sur_le_Saint-Maurice/Texte_entier",
    locator: "Revue canadienne, 1872, p. 52–53, passage reproduit par Napoléon Caron dans Deux voyages sur le Saint-Maurice, 1889, p. 172.",
    verificationStatus: "verified",
  },
] as const satisfies readonly ReferenceSource[];

const tags = {
  historicalKnowledgeIds: [knowledgeHeadingId],
  intellectualOperationIds: [operationId],
};

export const FORESTRY_AMERICAN_CITIES_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...tags,
    id: "FOR-CITIES-RECORD",
    title: "Des commandes pour la construction à New York",
    typeLabel: "Article de presse traduit et adapté",
    dateLabel: "3 mars 1888",
    authorLabel: "The Record and Guide",
    institutionLabel: "Bibliothèques de l’Université Columbia",
    sourceLabel: sources[0].locator,
    sourceUrls: [sources[0].url],
    rightsLabel: "Source primaire du domaine public. Traduction française adaptée et abrégée. […] indique un passage retiré.",
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "Pour la première moitié de la saison, les perspectives du commerce du bois s’améliorent. Certains marchands, surtout dans les quartiers du nord de New York et au-delà de Harlem, ont déjà enregistré une série de commandes importantes. Ces commandes assurent la vente d’une quantité considérable de bois pour les travaux de construction, y compris les boiseries. […] La poursuite et la croissance de cette activité devraient aussi se répercuter sur les approvisionnements des négociants.",
    },
  },
  {
    ...tags,
    id: "FOR-CITIES-GERIN",
    title: "L’expansion des coupes en Mauricie",
    typeLabel: "Texte d’époque abrégé",
    dateLabel: "1872, reproduit en 1889",
    authorLabel: "Elzéar Gérin, cité par Napoléon Caron",
    sourceLabel: sources[1].locator,
    sourceUrls: [sources[1].url],
    rightsLabel: "Source primaire du domaine public. Extrait abrégé, orthographe modernisée. […] indique une coupure et les autres crochets une clarification.",
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "Le commerce de bois tend toujours à prendre des proportions de plus en plus prodigieuses. Ainsi, nos marchands de bois vont aujourd’hui chercher des billots [troncs destinés au sciage] jusqu’au fond de la rivière Manouane. Et comme le bois de construction devient de plus en plus rare aux États-Unis, il est probable qu’on finira par aller chercher […] les pins rabougris qui se trouvent dans le voisinage de Weymontachaigne [Wemotaci]. Autrefois on ne prenait que le beau pin, parfaitement clair [sans défaut]. Aujourd’hui on prend l’épinette.",
    },
  },
];

export const FORESTRY_AMERICAN_CITIES_QUESTION = {
  schemaVersion: 1,
  id: "question:industrie-forestiere:villes-americaines-bois-sciage",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: "reference-card:industrie-forestiere",
  historicalRecordId: "historical-record:industrie-forestiere",
  status: "ready-for-review",
  format: "document-interpretation",
  prompt: "Quel lien peut-on établir entre la croissance des villes américaines et le développement de l’industrie du bois de sciage au Québec?",
  instruction: "Explique le lien entre les besoins des villes américaines et la production de bois au Québec.",
  expectedAnswer: "La croissance des villes américaines accroît les besoins de bois pour construire des bâtiments et des boiseries. Cette demande offre un débouché aux scieries du Québec et encourage la production de planches ou de madriers, ou l’expansion des coupes vers des forêts plus éloignées. Un lien clair entre besoin de construction américain et essor québécois, avec un fait documentaire paraphrasé intégré, suffit. Ne pas exiger à la fois hausse de production et expansion géographique, tous les lieux, les essences, des chiffres, une citation ou un traité commercial. Les commandes de New York et la recherche de billots plus loin illustrent ce mécanisme; les extraits ne donnent pas de statistiques sur la population des villes ni sur toutes les exportations québécoises. Ne pas inverser le sens des échanges ni confondre bois de construction et pâte à papier.",
  historicalDocumentIds: FORESTRY_AMERICAN_CITIES_DOCUMENTS.map(({ id }) => id),
  commonErrors: [
    "Nommer la croissance des villes et celle de l’industrie forestière sans expliquer la demande en bois de construction.",
    "Affirmer que les villes américaines fournissent la matière première aux scieries du Québec.",
    "Confondre le bois de sciage destiné à la construction avec la pâte à papier.",
  ],
  distractors: [],
  operationId,
  sourceIds: sources.map(({ id }) => id),
  sourceCatalog: sources,
  rationale: "Deux documents distincts mettent en relation les commandes de bois pour la construction à New York et les besoins américains qui stimulent l’expansion des coupes en Mauricie.",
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
