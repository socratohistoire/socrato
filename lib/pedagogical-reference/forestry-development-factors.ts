import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "industrie-forestiere";
const operationId = "causes_and_consequences";
const documentTags = {
  historicalKnowledgeIds: [knowledgeHeadingId],
  intellectualOperationIds: [operationId],
};

const mapSource = {
  id: "document-source:FOR-I-003",
  kind: "museum-or-archive",
  title: "Les installations forestières d’E. B. Eddy à Hull",
  creator: "Charles E. Goad",
  publisher: "Bibliothèque et Archives Canada",
  publicationYear: 1884,
  url: "https://central.bac-lac.gc.ca/.redirect?app=fonandcol&ecopy=e010757257-v8&id=3855183&lang=eng",
  locator: "Charles E. Goad, plan d’assurance des installations d’E. B. Eddy, Hull, mars 1884, détail, Bibliothèque et Archives Canada.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

const textSource = {
  id: "document-source:FOR-T-004",
  kind: "other",
  title: "Le flottage et le commerce du bois dans la vallée du Saint-Maurice",
  creator: "Napoléon Caron",
  publisher: "P. V. Ayotte",
  publicationYear: 1889,
  url: "https://fr.wikisource.org/wiki/Deux_voyages_sur_le_Saint-Maurice/Texte_entier",
  locator: "Napoléon Caron, Deux voyages sur le Saint-Maurice, 1889, deuxième partie. Texte adapté de deux passages, dont un extrait de la Revue canadienne (1872, p. 52-53) cité par Caron.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

const sources = [mapSource, textSource];

export const FORESTRY_DEVELOPMENT_FACTORS_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...documentTags,
    id: "FOR-I-003",
    title: mapSource.title,
    typeLabel: "Plan d’époque",
    dateLabel: "1884",
    authorLabel: mapSource.creator,
    institutionLabel: mapSource.publisher,
    sourceLabel: mapSource.locator,
    sourceUrls: [mapSource.url],
    rightsLabel: "Plan original du domaine public au Canada. Détail avec titre et légende ajoutés.",
    content: {
      kind: "historical_image",
      localSrc: "/historical-documents/industrie-forestiere-eddy-hull-1884.jpg",
      alt: "Détail du plan des installations forestières d’E. B. Eddy à Hull en 1884. Le canal de la glissoire à bois apparaît au bas du plan.",
      description: "Le plan situe les bâtiments de la compagnie E. B. Eddy et le canal aménagé pour le flottage du bois à Hull.",
    },
  },
  {
    ...documentTags,
    id: "FOR-T-004",
    title: textSource.title,
    typeLabel: "Récit de voyage adapté",
    dateLabel: "1889",
    authorLabel: textSource.creator,
    sourceLabel: textSource.locator,
    sourceUrls: [textSource.url],
    rightsLabel: "Reconstitution à partir de deux passages du récit d’époque, dont un texte de 1872 cité par l’auteur. […] indique le passage d’un extrait à l’autre.",
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "À Shawinigan, le gouvernement a fait construire une glissoire pour que les billots [troncs coupés] puissent contourner la chute. Les travailleurs y font passer le bois, qui poursuit ensuite sa descente sur le Saint-Maurice. […] Les marchands vont chercher des billots jusque dans la rivière Manouane. Comme le bois de construction se fait plus rare aux États-Unis, on prévoit que les marchands iront chercher du bois encore plus loin.",
    },
  },
];

export const FORESTRY_DEVELOPMENT_FACTORS_QUESTION = {
  schemaVersion: 1,
  id: "question:industrie-forestiere:facteurs-regions-exploitation",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: "reference-card:industrie-forestiere",
  historicalRecordId: "historical-record:industrie-forestiere",
  status: "ready-for-review",
  format: "short-answer",
  prompt: "Quels sont les deux facteurs qui favorisent l’expansion de l’exploitation forestière au Québec entre 1840 et 1896?",
  instruction: "Appuyez votre réponse sur les deux documents.",
  expectedAnswer: "Deux facteurs distincts suffisent : les aménagements des cours d’eau, comme la glissoire ou le canal visible sur le plan, facilitent le transport des billots; la demande américaine en bois de construction encourage les marchands à étendre les coupes vers des forêts plus éloignées. Une réponse concise intégrant un indice de chaque document est recevable, dans n’importe quel ordre. Ne pas exiger toutes les rivières, les noms des marchands, une citation ou une longue explication. Flottage et glissoires appartiennent au même facteur de transport. La rareté évoquée dans le texte concerne les États-Unis, pas une pénurie générale de bois au Québec.",
  historicalDocumentIds: FORESTRY_DEVELOPMENT_FACTORS_DOCUMENTS.map(({ id }) => id),
  commonErrors: [
    "Nommer uniquement des lieux sans identifier de facteur.",
    "Présenter le flottage et les glissoires comme deux facteurs distincts.",
    "Présenter la pénurie de bois de construction aux États-Unis comme une pénurie de bois au Québec.",
  ],
  distractors: [],
  operationId,
  sourceIds: sources.map(({ id }) => id),
  sourceCatalog: sources,
  rationale: "Le plan de Hull illustre un aménagement qui facilite le flottage. Le récit sur le Saint-Maurice relie aussi l’expansion des coupes aux besoins américains en bois de construction.",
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
