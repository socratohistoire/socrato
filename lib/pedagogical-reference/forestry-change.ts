import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "industrie-forestiere";
const operationId = "changes_and_continuities";

const sources = [
  {
    id: "document-source:FOR-I-001",
    kind: "museum-or-archive",
    title: "Aboutement de bois équarri à Québec",
    creator: "William Notman",
    publisher: "Musée McCord Stewart",
    publicationYear: 1872,
    url: "https://commons.wikimedia.org/wiki/File:Aboutement_de_bois_equarri_Quebec_1872.jpg",
    locator: "William Notman, Aboutement de bois équarri, Québec, 1872, Musée McCord Stewart, I-76312; reproduction du domaine public diffusée sur Wikimedia Commons.",
    verificationStatus: "verified",
  },
  {
    id: "document-source:FOR-T-002",
    kind: "other",
    title: "Le bois de sciage vendu aux États-Unis",
    creator: "The Monetary Times",
    publisher: "The Record and Guide",
    publicationYear: 1888,
    url: "https://rerecord.library.columbia.edu/pdf_files/ldpd_7031148_001_14.pdf",
    locator: "The Monetary Times, extrait reproduit dans The Record and Guide, 7 avril 1888, rubrique « Canada ».",
    verificationStatus: "verified",
  },
] as const satisfies readonly ReferenceSource[];

const documentTags = {
  historicalKnowledgeIds: [knowledgeHeadingId],
  intellectualOperationIds: [operationId],
};

export const FORESTRY_CHANGE_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...documentTags,
    id: "FOR-I-001",
    title: sources[0].title,
    typeLabel: "Photographie d’époque",
    dateLabel: "1872",
    authorLabel: sources[0].creator,
    institutionLabel: sources[0].publisher,
    sourceLabel: sources[0].locator,
    sourceUrls: [sources[0].url],
    rightsLabel: "Photographie de William Notman (1826-1891), 1872, domaine public au Canada et dans les pays appliquant une durée maximale de vie plus 100 ans; reproduction libre identifiée sur Wikimedia Commons, d’après le Musée McCord Stewart, I-76312.",
    content: {
      kind: "historical_image",
      localSrc: "/historical-documents/bois-equarri-notman-1872.jpg",
      alt: "De longues pièces de bois équarri sont alignées sur la rive du Saint-Laurent à Québec.",
      description: "Le bois équarri est formé de troncs taillés sur quatre faces. Dans les années 1840, le Royaume-Uni est un important débouché pour ce bois. La photographie de 1872 montre que ce commerce existe encore dans la seconde moitié du siècle.",
      visibleCaption: "Le bois équarri est formé de troncs taillés sur quatre faces. Dans les années 1840, le Royaume-Uni est un important débouché pour ce bois. La photographie de 1872 montre que cette activité se poursuit dans la seconde moitié du siècle.",
    },
  },
  {
    ...documentTags,
    id: "FOR-T-002",
    title: sources[1].title,
    typeLabel: "Article de presse",
    dateLabel: "7 avril 1888",
    authorLabel: sources[1].creator,
    institutionLabel: "Bibliothèques de l’Université Columbia",
    sourceLabel: sources[1].locator,
    sourceUrls: [sources[1].url],
    rightsLabel: "Extrait traduit et adapté d’un article de presse d’époque.",
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "Albany, dans l’État de New York, est un grand marché pour le bois de sciage canadien. Cinq provinces canadiennes ont expédié vers des ports américains pour environ 6,2 millions de dollars en planches et en madriers. La plus grande partie de ces expéditions provenait de l’Ontario, surtout de la région d’Ottawa. Le reste venait du Québec et des provinces maritimes.",
    },
  },
];

export const FORESTRY_CHANGE_QUESTION = {
  schemaVersion: 1,
  id: "question:industrie-forestiere:bois-equarri-bois-de-sciage",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: "reference-card:industrie-forestiere",
  historicalRecordId: "historical-record:industrie-forestiere",
  status: "ready-for-review",
  format: "short-answer",
  prompt: "Décrivez une transformation de l’industrie forestière au Québec entre 1840 et 1896.",
  instruction: "Utilisez les deux documents pour décrire ce qui change au cours de la période.",
  initialGuidance: "Compare les produits du bois qui sont préparés ou vendus au début et plus tard dans la période.",
  expectedAnswer: "Une seule transformation comparant les deux moments suffit : au début, le bois équarri occupe une place importante; plus tard, le bois de sciage, dont les planches et les madriers, se développe davantage. Le passage du bois équarri au bois de sciage est recevable sans exiger que l’élève précise spontanément leur coexistence, à condition de ne pas affirmer une disparition totale du bois équarri. Accepter aussi une comparaison étayée des débouchés caractéristiques : importance du Royaume-Uni pour le bois équarri, puis développement du marché américain pour le bois scié. Ne pas exiger les deux transformations, les noms de ports, les montants, les dates exactes ou une citation. Les chiffres des cinq provinces ne décrivent pas le Québec seul; la photographie de 1872 ne constitue pas une photographie de 1840.",
  historicalDocumentIds: FORESTRY_CHANGE_DOCUMENTS.map(({ id }) => id),
  commonErrors: [
    "Nommer un seul produit du bois sans décrire la transformation.",
    "Affirmer que le bois équarri a complètement disparu.",
    "Attribuer au Québec la valeur totale des exportations des cinq provinces.",
  ],
  distractors: [],
  operationId,
  sourceIds: sources.map(({ id }) => id),
  sourceCatalog: sources,
  rationale: "La photographie illustre le bois équarri. L’article montre que le Québec participe ensuite au commerce de planches et de madriers avec les États-Unis.",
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
