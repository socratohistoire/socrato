import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "deuxieme-phase-d-industrialisation";
const operationId = "causes_and_consequences";
const sources = [
  {
    id: "document-source:IND2-MONOPOLE-LAPOINTE",
    kind: "government",
    title: "Rapport de la Commission de l’électricité de la province de Québec au premier ministre de la province",
    creator: "Commission Lapointe",
    publisher: "Gouvernement du Québec",
    publicationYear: 1935,
    url: "https://csem.qc.ca/wp-content/uploads/2024/05/Rapport-Commission-Lapointe-1935.pdf#page=13",
    locator: "Commission de l’électricité de la province de Québec (commission Lapointe), rapport du 21 janvier 1935, p. 11, passage sur le service électrique dans chaque localité.",
    verificationStatus: "verified",
  },
  {
    id: "document-source:IND2-MONOPOLE-FACTURES",
    kind: "government",
    title: "Index Numbers of Rates for Electricity for Residence Lighting and Tables of Monthly Bills for Domestic Service, Commercial Light and Small Power",
    publisher: "Bureau fédéral de la statistique",
    publicationYear: 1931,
    url: "https://publications.gc.ca/collections/collection_2016/statcan/57-203/CS57-203-1931-eng.pdf#page=15",
    locator: "Bureau fédéral de la statistique, Ottawa, 1931, Electricity for Residence Lighting, Québec, consommation mensuelle de 40 kWh, colonne de 1930, p. 15 du PDF.",
    verificationStatus: "verified",
  },
] as const satisfies readonly ReferenceSource[];

const tags = { historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId] };
export const MONOPOLY_DOCUMENTS = [
  {
    ...tags,
    id: "IND2-MONOPOLE-LAPOINTE",
    title: "La distribution de l’électricité au Québec",
    typeLabel: "Rapport d’enquête",
    dateLabel: "1935",
    authorLabel: sources[0].creator,
    institutionLabel: sources[0].publisher,
    sourceLabel: sources[0].locator,
    sourceUrls: [sources[0].url],
    rightsLabel: "Rapport du gouvernement du Québec du domaine public au Canada. Passage adapté en français actuel par Socrato.",
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "Pour réduire les coûts et assurer un service efficace, il paraît préférable qu’une seule entreprise distribue l’électricité dans chaque localité. On évite ainsi une concurrence coûteuse et inutile. Pour protéger les consommateurs, le gouvernement doit donner à un organisme le pouvoir de surveiller ce monopole. Encore faut-il que cet organisme exerce ce pouvoir.",
    },
  },
  {
    ...tags,
    id: "IND2-MONOPOLE-FACTURES",
    title: "Le coût de l’éclairage résidentiel au Québec",
    typeLabel: "Tableau statistique",
    dateLabel: "1930",
    institutionLabel: sources[1].publisher,
    sourceLabel: "Bureau fédéral de la statistique, Electricity for Residence Lighting, 1931, p. 15 du PDF",
    sourceUrls: [sources[1].url],
    rightsLabel: "Publication fédérale du domaine public au Canada. Socrato a traduit les intitulés et retenu cinq villes du Québec pour la même consommation mensuelle. Les montants sont en dollars de 1930.",
    content: {
      kind: "comparison_table",
      caption: "Coût mensuel de l’éclairage d’un logement pour 40 kWh en 1930",
      headers: ["Ville", "Facture mensuelle"],
      rows: [
        { label: "Hull", value: "1,15 $" },
        { label: "Joliette", value: "2,80 $" },
        { label: "Montréal", value: "1,35 $" },
        { label: "Québec", value: "2,00 $" },
        { label: "Sherbrooke", value: "2,16 $" },
      ],
    },
  },
] satisfies LearningSessionDocument[];

export const MONOPOLY_QUESTION = {
  schemaVersion: 1,
  id: "question:deuxieme-phase-d-industrialisation:monopoles-consommateurs",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: `reference-card:${knowledgeHeadingId}`,
  historicalRecordId: `historical-record:${knowledgeHeadingId}`,
  status: "ready-for-review",
  format: "document-interpretation",
  operationId,
  prompt: "Explique une conséquence de la formation de monopoles sur les consommateurs québécois.",
  instruction: "Explique ce que la présence d’un seul fournisseur change pour les consommateurs.",
  expectedAnswer: "Quand une seule entreprise distribue l’électricité dans leur ville, les consommateurs ne peuvent pas changer de fournisseur pour obtenir un meilleur prix. Ils risquent donc de payer plus cher. On accepte aussi que les monopoles locaux peuvent entraîner des différences de tarifs entre les villes.",
  historicalDocumentIds: MONOPOLY_DOCUMENTS.map(doc => doc.id),
  commonErrors: [
    "Définir le monopole sans expliquer de conséquence pour les clients.",
    "Présenter comme inévitable un tarif identique dans toutes les villes du seul fait des monopoles locaux.",
    "Confondre les différences de prix entre villes avec une hausse dans le temps ou conclure que le monopole fait toujours augmenter les prix.",
  ],
  distractors: [],
  sourceIds: sources.map(source => source.id),
  sourceCatalog: sources,
  rationale: "La commission défend un fournisseur unique sous surveillance. Les factures illustrent les écarts entre villes à consommation égale. L’élève peut en déduire ce qu’implique l’absence de choix sans attribuer tous les écarts au monopole.",
  review: {
    documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true,
    approvedBy: null, approvedVersion: null, approvedAt: null,
  },
} as const satisfies ApprovedQuestion;
