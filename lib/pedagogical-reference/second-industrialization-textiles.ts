import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "deuxieme-phase-d-industrialisation";
const operationId = "differences_and_similarities";
const publisher = "Bibliothèque et Archives Canada";
const license = "https://creativecommons.org/licenses/by/4.0/";
const rightsLabel = "Photographie reproduite intégralement sous licence CC BY 4.0. Légende de Socrato.";
const sources = [
  {
    id: "document-source:IND2-FILAGE-CAP",
    kind: "museum-or-archive",
    title: "Femme filant au rouet, Cap-à-l’Aigle (Québec)",
    creator: "Edith M. Small",
    publisher,
    url: "https://www.flickr.com/photos/lac-bac/55178498587/",
    locator: "Edith M. Small, collection Ralph Greenhill, Bibliothèque et Archives Canada, PA-043386, pièce 3370544, entre 1900 et 1910.",
    verificationStatus: "verified",
  },
  {
    id: "document-source:IND2-FILAGE-SHAWINIGAN",
    kind: "museum-or-archive",
    title: "Femmes travaillant dans une filature à anneaux, Shawinigan (Québec)",
    creator: "Photographe inconnu",
    publisher,
    url: "https://www.flickr.com/photos/lac-bac/55178498667/",
    locator: "Fonds Hayward Studios, Bibliothèque et Archives Canada, PA-068819, pièce 3553200, sans date.",
    verificationStatus: "verified",
  },
] as const satisfies readonly ReferenceSource[];

const photos = [
  {
    id: "IND2-FILAGE-CAP",
    dateLabel: "Entre 1900 et 1910",
    localSrc: "/historical-documents/filage-cap-aigle-pa043386.jpg",
    alt: "Dans la cour d’une maison, une femme assise tire un fil à côté de la grande roue d’un rouet. Un enfant se tient près d’elle.",
    caption: "À Cap-à-l’Aigle, dans Charlevoix, une femme transforme des fibres en fil.",
  },
  {
    id: "IND2-FILAGE-SHAWINIGAN",
    dateLabel: "Date inconnue",
    localSrc: "/historical-documents/filature-shawinigan-pa068819.jpg",
    alt: "Trois ouvrières travaillent entre de longues rangées de machines garnies de bobines. Des courroies relient les machines à des poulies au plafond.",
    caption: "À Shawinigan, des ouvrières participent à la fabrication du fil.",
  },
];

export const TEXTILE_PRODUCTION_DOCUMENTS = photos.map((photo, index): LearningSessionDocument => {
  const source = sources[index];
  return {
    id: photo.id,
    historicalKnowledgeIds: [knowledgeHeadingId],
    intellectualOperationIds: [operationId],
    title: source.title,
    typeLabel: "Photographie",
    dateLabel: photo.dateLabel,
    authorLabel: source.creator,
    institutionLabel: publisher,
    sourceLabel: source.locator,
    sourceUrls: [source.url, license],
    rightsLabel,
    content: {
      kind: "historical_image",
      localSrc: photo.localSrc,
      alt: photo.alt,
      description: photo.caption,
      visibleCaption: photo.caption,
    },
  };
});

export const TEXTILE_PRODUCTION_QUESTION = {
  schemaVersion: 1,
  id: "question:deuxieme-phase-d-industrialisation:production-domestique-manufacturiere",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: `reference-card:${knowledgeHeadingId}`,
  historicalRecordId: `historical-record:${knowledgeHeadingId}`,
  status: "ready-for-review",
  format: "document-interpretation",
  operationId,
  prompt: "Compare les moyens de production utilisés dans les foyers et dans les manufactures du Québec au début du XXᵉ siècle.",
  instruction: "Observe les deux photos. Quelle différence remarques-tu dans la manière de fabriquer le fil ?",
  expectedAnswer: "Dans les foyers, on file à la main à l’aide d’un rouet, tandis que dans les manufactures, on utilise des machines à filer qui permettent de produire davantage de fil.",
  historicalDocumentIds: TEXTILE_PRODUCTION_DOCUMENTS.map(doc => doc.id),
  commonErrors: [
    "Comparer seulement les lieux, le nombre de personnes ou les quantités produites sans préciser comment le fil est fabriqué.",
    "Décrire uniquement le moyen de production utilisé dans l’un des deux milieux.",
    "Dire que le travail domestique se fait sans aucun outil ou que les machines remplacent toutes les ouvrières.",
    "Confondre la fabrication de biens à la maison avec le travail d’une personne employée comme domestique.",
  ],
  distractors: [],
  sourceIds: sources.map(source => source.id),
  sourceCatalog: sources,
  rationale: "Les deux scènes montrent la fabrication du fil. L’élève compare les outils ou le degré de mécanisation pour une même tâche. La photo de Shawinigan est non datée. Elle illustre le procédé sans établir la chronologie des deux scènes.",
  review: {
    documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true,
    approvedBy: null, approvedVersion: null, approvedAt: null,
  },
} as const satisfies ApprovedQuestion;
