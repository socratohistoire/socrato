import { SECOND_INDUSTRIALIZATION_QUESTION } from "./second-industrialization-development.ts";
import { INDUSTRIAL_ENERGY_QUESTION } from "./second-industrialization-energy.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";
import type { LearningSessionDocument } from "../student-learning-session/types.ts";

const first = "premiere-phase-d-industrialisation";
const second = "deuxieme-phase-d-industrialisation";
const operationId = "time_and_space";
const sawmill = {
  ...INDUSTRIAL_ENERGY_QUESTION.sourceCatalog[0],
  id: "document-source:IND-COMP-SCIERIE",
  locator: "Napoléon Caron, Deux voyages sur le Saint-Maurice, 1889, deuxième voyage, chapitre XIV, arrivée à Trois-Rivières et visite de la scierie Hall et Neilson.",
} as const;
const aluminum = INDUSTRIAL_ENERGY_QUESTION.sourceCatalog[1];
const foundry = {
  id: "document-source:IND-COMP-MOULAGE",
  kind: "museum-or-archive",
  title: "Messrs Clendinning’s Foundry – The Moulding Shop",
  publisher: "Canadian Illustrated News",
  publicationYear: 1872,
  url: "https://commons.wikimedia.org/wiki/File:1872-05-04,_Clendinning_Foundry,_The_Moulding_Shop_(MM-2545).jpg",
  locator: "Canadian Illustrated News, vol. 5, no 18, 4 mai 1872, p. 277. Musée McCord Stewart, M986.89.76.2.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;
const sources: ReferenceSource[] = [
  ...SECOND_INDUSTRIALIZATION_QUESTION.sourceCatalog.filter(source => source.id === "document-source:IND2-C-PAPETERIE"),
  sawmill,
  foundry,
  aluminum,
];

// La photographie de la papetière fait déjà partie du catalogue.
export const PHASE_COMPARISON_DOCUMENTS: LearningSessionDocument[] = [
  {
    id: "IND-COMP-SCIERIE", title: "La scierie Hall et Neilson à Trois-Rivières",
    typeLabel: "Récit de voyage", dateLabel: "1889", authorLabel: sawmill.creator,
    sourceLabel: sawmill.locator, sourceUrls: [sawmill.url],
    rightsLabel: "Texte du domaine public, adapté en français actuel. Les crochets signalent une coupure.",
    historicalKnowledgeIds: [first], intellectualOperationIds: [operationId],
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "Entendez le bruit des scies […] Nous arrivons à la scierie de Hall et Neilson. […] Dans un bâtiment à part se trouvent deux machines à vapeur.",
    },
  },
  {
    id: "IND-COMP-MOULAGE",
    title: "Quelques années après la Confédération, des ouvriers préparent à la main les moules de la fonderie Clendinning, à Montréal.",
    typeLabel: "Gravure de presse", dateLabel: "4 mai 1872", institutionLabel: foundry.publisher,
    sourceLabel: foundry.locator,
    sourceUrls: [foundry.url, "https://ville.montreal.qc.ca/memoiresdesmontrealais/files/ouvriers-mouleurs-fonderie"],
    rightsLabel: "Gravure du domaine public. Reproduction du Musée McCord Stewart diffusée sous CC0 1.0 sur Wikimedia Commons.",
    historicalKnowledgeIds: [first], intellectualOperationIds: [operationId],
    content: {
      kind: "historical_image", localSrc: "/historical-documents/clendinning-moulage-1872.jpg",
      alt: "Dans un grand atelier, des ouvriers se penchent sur des rangées de moules. Certains transportent du matériel à la brouette.",
      description: "Atelier de moulage de la fonderie Clendinning à Montréal. Les ouvriers travaillent autour de moules disposés au sol.",
    },
  },
  {
    id: "IND-COMP-ALUMINIUM", title: "L’aluminerie de Shawinigan",
    typeLabel: "Brochure d’entreprise", dateLabel: "1907", institutionLabel: aluminum.publisher,
    sourceLabel: aluminum.locator, sourceUrls: [aluminum.url],
    rightsLabel: "Brochure du domaine public, traduite et adaptée par Socrato. Les crochets signalent une coupure.",
    historicalKnowledgeIds: [second], intellectualOperationIds: [operationId],
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "L’eau fait tourner des turbines reliées à des génératrices. Des câbles transportent le courant jusqu’à l’usine. […] On y fabrique de l’aluminium.",
    },
  },
];

const documentIds = ["IND2-C-PAPETERIE", ...PHASE_COMPARISON_DOCUMENTS.map(doc => doc.id)];
const correction = "La scierie à vapeur et la fonderie des débuts de la Confédération illustrent la première phase. La papetière de Shawinigan et l’aluminerie alimentée par l’hydroélectricité illustrent la deuxième.";

export const INDUSTRIALIZATION_PHASE_COMPARISON = {
  schemaVersion: 1,
  id: "question:transversal:industrialisation:comparaison-deux-phases",
  scope: "transversal",
  knowledgeHeadingId: second,
  relatedKnowledgeHeadingIds: [second, first],
  referenceCardId: "reference-card:" + second,
  historicalRecordId: "historical-record:" + second,
  status: "ready-for-review",
  format: "interactive-association",
  operationId,
  prompt: "Associe chaque document à la phase d’industrialisation du Québec qu’il illustre.",
  instruction: "Repère les sources d’énergie, les produits fabriqués et l’événement historique mentionné dans la légende.",
  expectedAnswer: "Première phase : documents 2 et 3. Deuxième phase : documents 1 et 4. " + correction,
  historicalDocumentIds: documentIds,
  commonErrors: ["Confondre le sciage du bois et la fabrication de pâte à papier.", "Dater une fonderie d’après le seul travail manuel sans tenir compte de la Confédération de 1867."],
  distractors: [],
  sourceIds: sources.map(source => source.id),
  sourceCatalog: sources,
  rationale: "Situer quatre documents dans le temps en croisant les indices sur l’énergie et les secteurs industriels. Les phases indiquent des tendances et les activités peuvent se poursuivre d’une phase à l’autre.",
  associationInteraction: {
    items: documentIds.map((documentId, index) => ({ id: documentId, documentId, label: "Document " + (index + 1) })),
    targets: [],
    categories: [
      { id: "phase-1", label: "Première phase", articleLabel: "1840–1896", description: "", correctItemIds: ["IND-COMP-SCIERIE", "IND-COMP-MOULAGE"] },
      { id: "phase-2", label: "Deuxième phase", articleLabel: "1896–1945", description: "", correctItemIds: ["IND2-C-PAPETERIE", "IND-COMP-ALUMINIUM"] },
    ],
    correction,
  },
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true, approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;
