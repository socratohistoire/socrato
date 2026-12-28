import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "deuxieme-phase-d-industrialisation";
const operationId = "changes_and_continuities";
const sources = [
  {
    id: "document-source:IND2-LIEUX-RECENSEMENT",
    kind: "government",
    title: "Recensement du Canada, 1891. Manufactures dans les cités, les villes et les villages",
    creator: "George Johnson",
    publisher: "Département de l’Agriculture du Canada",
    publicationYear: 1892,
    url: "https://publications.gc.ca/collections/collection_2016/statcan/CS98-1891P-12.pdf#page=18",
    locator: "George Johnson, Recensement du Canada de 1891, Manufactures dans les cités, les villes et les villages, Ottawa, juillet 1892, p. 18-19, point 8 et comparaison des recensements de 1881 et de 1891.",
    verificationStatus: "verified",
  },
  {
    id: "document-source:IND2-LIEUX-METAUX",
    kind: "government",
    title: "Manufactures of the Non-Ferrous Metals in Canada, 1927",
    publisher: "Bureau fédéral de la statistique",
    publicationYear: 1929,
    url: "https://publications.gc.ca/collections/collection_2017/statcan/41-D-22/CS41-D-22-1927-eng.pdf#page=13",
    locator: "Bureau fédéral de la statistique, Manufactures of the Non-Ferrous Metals in Canada, 1927, Ottawa, 1929, p. 11, paragraphe « Quebec ».",
    verificationStatus: "verified",
  },
] as const satisfies readonly ReferenceSource[];

const tags = { historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId] };
export const INDUSTRIAL_GEOGRAPHY_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...tags,
    id: "IND2-LIEUX-RECENSEMENT",
    title: "Les manufactures au recensement de 1891",
    typeLabel: "Recensement",
    dateLabel: "1892",
    authorLabel: sources[0].creator,
    institutionLabel: sources[0].publisher,
    sourceLabel: sources[0].locator,
    sourceUrls: [sources[0].url],
    rightsLabel: "Publication fédérale du domaine public au Canada. Texte adapté en français actuel par Socrato. […] signale une coupure.",
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "En 1891, Montréal devance de loin les autres villes du Canada pour la valeur des produits fabriqués dans ses usines. À elle seule, la ville représente environ 15 % de la valeur de toute la production industrielle du pays. […] En 1881, Montréal occupait déjà le premier rang.",
    },
  },
  {
    ...tags,
    id: "IND2-LIEUX-METAUX",
    title: "Les établissements qui transforment les métaux au Québec en 1927",
    typeLabel: "Rapport industriel",
    dateLabel: "1929",
    institutionLabel: sources[1].publisher,
    sourceLabel: sources[1].locator,
    sourceUrls: [sources[1].url],
    rightsLabel: "Publication fédérale du domaine public au Canada. Traduction et adaptation par Socrato. […] signale une coupure. Les noms de régions entre crochets sont des repères ajoutés par Socrato.",
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "En 1927, au Québec, 78 usines fabriquent des produits à partir de métaux autres que le fer. […] L’Aluminium Company of Canada exploite des usines à Shawinigan Falls [en Mauricie] et à Arvida [au Saguenay]. À Noranda [en Abitibi], une nouvelle fonderie produit du cuivre.",
    },
  },
];

export const INDUSTRIAL_GEOGRAPHY_QUESTION = {
  schemaVersion: 1,
  id: "question:deuxieme-phase-d-industrialisation:localisation-industries",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: `reference-card:${knowledgeHeadingId}`,
  historicalRecordId: `historical-record:${knowledgeHeadingId}`,
  status: "ready-for-review",
  format: "document-interpretation",
  operationId,
  prompt: "Quel changement observe-t-on dans la localisation des industries au Québec entre la première et la deuxième phase d’industrialisation?",
  instruction: "Compare les endroits où les industries se développent durant chacune des deux phases.",
  expectedAnswer: "Durant la première phase, les industries se concentrent surtout dans les grands centres urbains, notamment à Montréal. Durant la deuxième phase, de nouveaux centres industriels se développent aussi en région, par exemple en Mauricie, au Saguenay ou en Abitibi. Accepter une comparaison claire entre la concentration initiale dans les grandes villes et le développement de centres en région, sans exiger de nom de ville ni conclure à la disparition des usines urbaines.",
  historicalDocumentIds: INDUSTRIAL_GEOGRAPHY_DOCUMENTS.map(doc => doc.id),
  commonErrors: [
    "Décrire seulement une des deux phases.",
    "Comparer les produits ou les sources d’énergie sans situer les industries.",
    "Affirmer que toutes les usines quittent Montréal ou qu’aucune industrie n’existait en région durant la première phase.",
  ],
  distractors: [],
  sourceIds: sources.map(source => source.id),
  sourceCatalog: sources,
  rationale: "Le recensement situe un grand centre manufacturier de la première phase. Le rapport permet de repérer plusieurs centres régionaux de la seconde. Ces exemples illustrent une diversification géographique sans mesurer un recul de Montréal.",
  review: {
    documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true,
    approvedBy: null, approvedVersion: null, approvedAt: null,
  },
} as const satisfies ApprovedQuestion;
