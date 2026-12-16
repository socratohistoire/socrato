import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "politique-interieure-canadienne";
const operationId = "changes_and_continuities";
const sources = [
  {
    id: "document-source:PIC-FIN-WHITE-1917",
    kind: "government",
    title: "Présentation du projet d’impôt sur le revenu, 25 juillet 1917",
    creator: "William Thomas White, ministre des Finances du Canada",
    publisher: "Chambre des communes; discours reproduit par Radio Canada International",
    publicationYear: 1917,
    url: "https://www.rcinet.ca/en/2017/07/25/canada-history-july-25-100-years-of-temporary-tax/",
    locator: "Thomas White, Chambre des communes, 25 juillet 1917, ouverture du discours reproduite dans l’article de Radio Canada International du 25 juillet 2017. Seules les paroles de 1917 sont adaptées, sans reprendre le commentaire journalistique. Traduction en français actuel; omission sur l’immigration signalée par […].",
    rightsNote: "Discours parlementaire de 1917 du domaine public, reproduit dans une publication ultérieure. Traduction adaptée pour le secondaire 4.",
    verificationStatus: "verified",
  },
  {
    id: "document-source:PIC-FIN-1917",
    kind: "government",
    title: "Income War Tax Act, 1917",
    creator: "Parlement du Canada",
    publisher: "Texte de loi reproduit par Vancouver Island University",
    publicationYear: 1917,
    url: "https://web.viu.ca/davies/H355.Cda.%20at%20War/IncomeTaxAct.1917.htm",
    locator: "7-8 George V, chapitre 28, sanction du 20 septembre 1917, article 4 (1), alinéas a à d. Traduction et adaptation de la loi elle-même, sans reprendre l’introduction rétrospective du site. Extrait limité aux particuliers et à une partie du barème, coupure finale signalée.",
    rightsNote: "Texte législatif de 1917 du domaine public; traduction adaptée pour le secondaire 4.",
    verificationStatus: "verified",
  },
] as const satisfies readonly ReferenceSource[];

const tags = { historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId] };

export const FEDERAL_WAR_FINANCING_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...tags,
    id: "PIC-FIN-WHITE-1917",
    title: "Le besoin de nouvelles ressources pour la guerre",
    typeLabel: "Discours parlementaire — extrait traduit et adapté",
    dateLabel: "25 juillet 1917",
    authorLabel: sources[0].creator,
    sourceLabel: sources[0].locator,
    sourceUrls: [sources[0].url],
    rightsLabel: sources[0].rightsNote,
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "Je présente aujourd’hui un projet national d’impôt sur le revenu. Jusqu’ici, nous avons compté sur les droits de douane, les droits d’accise, les frais postaux et d’autres sources de revenus. […] Cependant, la guerre nous place devant de graves difficultés. Le moment est venu de recourir à un impôt direct. Je suis convaincu que les Canadiens accepteront le fardeau et le sacrifice de cet impôt supplémentaire, rendus nécessaires par la situation actuelle.",
    },
  },
  {
    ...tags,
    id: "PIC-FIN-1917",
    title: "Une loi fiscale adoptée pendant la guerre",
    typeLabel: "Loi de 1917 — extrait traduit et adapté",
    dateLabel: "20 septembre 1917",
    authorLabel: sources[1].creator,
    sourceLabel: sources[1].locator,
    sourceUrls: [sources[1].url],
    rightsLabel: sources[1].rightsNote,
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "Un impôt doit être calculé et perçu sur le revenu de l’année précédente des personnes qui résident habituellement au Canada ou qui y exercent une activité commerciale. Pour les personnes non mariées et les personnes veuves sans enfant à charge, le taux de base est de 4 % sur la partie du revenu qui dépasse 1 500 $. Pour les autres personnes, ce taux s’applique à la partie du revenu qui dépasse 3 000 $. Des taux supplémentaires s’appliquent aux portions du revenu qui dépassent 6 000 $. […]",
    },
  },
];

export const FEDERAL_WAR_FINANCING_QUESTION = {
  schemaVersion: 1,
  id: "question:politique-interieure-canadienne:financement-federal-guerre",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: `reference-card:${knowledgeHeadingId}`,
  historicalRecordId: `historical-record:${knowledgeHeadingId}`,
  status: "ready-for-review",
  format: "document-interpretation",
  prompt: "Quel changement et quelle continuité observe-t-on dans les sources de revenus du gouvernement fédéral en 1917?",
  instruction: "Nomme une nouvelle source de revenus et une source déjà utilisée qui demeure en place.",
  expectedAnswer: "En 1917, Ottawa instaure un impôt sur le revenu des particuliers et continue notamment à percevoir les droits de douane. Accepter comme continuité les droits d’accise ou les frais postaux. Une seule source maintenue suffit. Une formulation comme « l’impôt sur le revenu s’ajoute aux droits de douane » montre les deux éléments. Accepter un lien implicite si la distinction est claire. L’expression « impôt supplémentaire » dans le discours indique que la nouvelle recette s’ajoute aux anciennes. Aucun taux, seuil, calcul, motif de guerre ou second exemple de continuité n’est exigé. Éviter de présenter la loi comme imposant tous les contribuables sans seuil.",
  historicalDocumentIds: FEDERAL_WAR_FINANCING_DOCUMENTS.map(({ id }) => id),
  commonErrors: [
    "Affirmer que le nouvel impôt remplace les droits de douane.",
    "Présenter les droits d’accise comme une nouveauté de 1917.",
    "Donner seulement la raison de la mesure sans identifier ce qui change et ce qui demeure.",
    "Confondre les recettes de l’État avec ses dépenses.",
  ],
  distractors: [],
  operationId,
  sourceIds: sources.map(({ id }) => id),
  sourceCatalog: sources,
  rationale: "Section A, pouvoirs fiscaux. Croiser les recettes mentionnées dans le discours de White et le changement inscrit dans la loi. Le mot « supplémentaire » permet d’inférer une continuité. L’explication de la cause de cet impôt relève d’une autre question.",
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true, approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;
