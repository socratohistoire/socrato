import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "exploitations-agricoles";
const operationId = "causes_and_consequences";
const documentTags = {
  historicalKnowledgeIds: [knowledgeHeadingId],
  intellectualOperationIds: [operationId],
};

const engraving = {
  id: "document-source:AGR-I-001",
  kind: "museum-or-archive",
  title: "Steam threshing, Portage La Prairie, MB, 1887",
  creator: "William McFarlane Notman",
  publisher: "Musée McCord Stewart — Archives photographiques Notman",
  publicationYear: 1887,
  url: "https://www.flickr.com/photos/museemccordmuseum/2918689285/",
  locator: "William McFarlane Notman, Battage à vapeur, Portage La Prairie, Manitoba, 1887. Musée McCord Stewart, VIEW-1621. Reproduction diffusée par le musée sur Flickr Commons.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

const advertisement = {
  id: "document-source:AGR-I-002",
  kind: "museum-or-archive",
  title: "Wheat stacks and wagon load of grain, Portage La Prairie, MB, 1887",
  creator: "William McFarlane Notman",
  publisher: "Musée McCord Stewart — Archives photographiques Notman",
  publicationYear: 1887,
  url: "https://www.flickr.com/photos/museemccordmuseum/2919534950/",
  locator: "William McFarlane Notman, Meules de blé et charrette chargée de céréales, Portage La Prairie, Manitoba, 1887. Musée McCord Stewart, VIEW-1623. Reproduction diffusée par le musée sur Flickr Commons.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

const sources = [engraving, advertisement];

export const AGRICULTURAL_MACHINES_WORK_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...documentTags,
    id: "AGR-I-001",
    title: "Le battage à vapeur au Manitoba (1887)",
    typeLabel: "Photographie d’époque",
    dateLabel: "1887",
    authorLabel: engraving.creator,
    institutionLabel: "Musée McCord Stewart",
    sourceLabel: engraving.locator,
    sourceUrls: [engraving.url],
    rightsLabel: "Musée McCord Stewart, VIEW-1621. Diffusion sur Flickr Commons : aucune restriction de droit d’auteur connue.",
    content: {
      kind: "historical_image",
      localSrc: "/historical-documents/agriculture-mo-battage-vapeur-manitoba-1887.jpg",
      alt: "Des travailleurs alimentent une batteuse au milieu d’un champ. À droite, une machine à vapeur lui transmet la force par une longue courroie. Des chevaux et des charrettes se trouvent à gauche.",
      description: "Photographie de William McFarlane Notman prise à Portage La Prairie, au Manitoba, en 1887. Une machine à vapeur actionne une batteuse qui sépare les grains des épis.",
    },
  },
  {
    ...documentTags,
    id: "AGR-I-002",
    title: "Les meules de blé et le transport des céréales (1887)",
    typeLabel: "Photographie d’époque",
    dateLabel: "1887",
    authorLabel: advertisement.creator,
    institutionLabel: "Musée McCord Stewart",
    sourceLabel: advertisement.locator,
    sourceUrls: [advertisement.url],
    rightsLabel: "Musée McCord Stewart, VIEW-1623. Diffusion sur Flickr Commons : aucune restriction de droit d’auteur connue.",
    content: {
      kind: "historical_image",
      localSrc: "/historical-documents/agriculture-mo-meules-manitoba-1887.jpg",
      alt: "Deux grandes meules de blé se dressent dans un champ. À gauche, deux chevaux tirent une charrette chargée de sacs, sur laquelle se trouve un cultivateur.",
      description: "Photographie de William McFarlane Notman prise à Portage La Prairie, au Manitoba, en 1887, montrant des meules de blé et une charrette chargée de céréales.",
    },
  },
];

export const AGRICULTURAL_MACHINES_WORK_QUESTION = {
  schemaVersion: 1,
  id: "question:exploitations-agricoles:machines-travail-cultivateurs",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: "reference-card:exploitations-agricoles",
  historicalRecordId: "historical-record:exploitations-agricoles",
  status: "ready-for-review",
  format: "document-interpretation",
  prompt: "Explique une conséquence de l’utilisation de machines agricoles sur le travail des cultivateurs.",
  instruction: "Situe ta réponse dans la période 1840–1896.",
  expectedAnswer: "L’utilisation de machines agricoles permet aux cultivateurs d’effectuer certaines tâches plus rapidement. Par exemple, une batteuse actionnée par une machine à vapeur sépare les grains des épis plus rapidement que le battage manuel au fléau. Les cultivateurs peuvent donc traiter davantage de céréales dans un même temps. Accepter aussi une conséquence expliquée liée à la diminution de l’effort physique ou du besoin de main-d’œuvre pour une même tâche. Une seule conséquence expliquée suffit. La mécanisation est progressive et ne supprime pas le travail manuel, comme le chargement et la manutention. Les deux photographies datent de 1887 : elles ne constituent pas un avant et un après. Le document 2 présente la récolte et son transport et ne démontre pas, à lui seul, une hausse chiffrée de la productivité. Une réponse courte reliant une opération de la batteuse à un effet sur le travail suffit; ne pas exiger les deux photos, le fléau ou un chiffre.",
  historicalDocumentIds: AGRICULTURAL_MACHINES_WORK_DOCUMENTS.map(({ id }) => id),
  commonErrors: [
    "Nommer une machine sans expliquer son effet sur le travail.",
    "Attribuer à un tracteur le fonctionnement des machines représentées dans ces documents du XIXe siècle.",
    "Affirmer que les machines remplacent immédiatement tous les travailleurs ou équipent toutes les fermes.",
  ],
  distractors: [],
  operationId,
  sourceIds: sources.map(({ id }) => id),
  sourceCatalog: sources,
  rationale: "Deux photographies canadiennes datées de 1887, conservées au Musée McCord Stewart, remplacent des gravures de presse peu lisibles. Le premier document montre le battage mécanisé et le second la récolte et son transport. Le lien entre mécanisation et travail s’appuie sur la batteuse et les connaissances de la notion. Le second document ne doit pas être traité comme une preuve autonome de gain de productivité ni comme une situation antérieure à la mécanisation.",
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
