import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "politique-interieure-canadienne";
const sources = [
  {
    id: "source:canada-expansion-order-constitution",
    kind: "government",
    title: "Provinces et territoires",
    creator: "Affaires intergouvernementales",
    publisher: "Gouvernement du Canada",
    url: "https://www.canada.ca/fr/affaires-intergouvernementales/services/provinces-territoires.html",
    locator: "Rubriques 1870 : Loi sur le Manitoba; 1898 : Acte du Territoire du Yukon; 1905 : Actes de l’Alberta et de la Saskatchewan; 1949 : Loi sur l’Amérique du Nord britannique. Distinguer création de provinces ou d’un territoire et adhésion de Terre-Neuve.",
    verificationStatus: "verified",
  },
  {
    id: "source:canada-expansion-order-boundaries",
    kind: "government",
    title: "Frontières historiques du Canada",
    creator: "Patrimoine canadien",
    publisher: "Gouvernement du Canada",
    url: "https://www.canada.ca/fr/patrimoine-canadien/services/frontieres-historiques-canada.html",
    locator: "Repères 1870, 1898, 1905 et 1949. Le Yukon est créé à partir des Territoires du Nord-Ouest; l’Alberta et la Saskatchewan sont créées simultanément. Le fond de carte contemporain sert uniquement au repérage spatial.",
    verificationStatus: "verified",
  },
] as const satisfies readonly ReferenceSource[];

export const CANADA_EXPANSION_MAP_ORDER_QUESTION = {
  schemaVersion: 1,
  id: "question:politique-interieure-canadienne:carte-ordre-provinces-territoire",
  scope: "transversal",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: ["acte-de-l-amerique-du-nord-britannique", knowledgeHeadingId, "federation-canadienne"],
  referenceCardId: `reference-card:${knowledgeHeadingId}`,
  historicalRecordId: `historical-record:${knowledgeHeadingId}`,
  status: "ready-for-review",
  format: "interactive-association",
  prompt: "Place sur la carte les dates de création ou d’adhésion au Canada de ces provinces et de ce territoire.",
  instruction: "Sélectionne une date, puis place-la dans la case correspondante. L’Alberta et la Saskatchewan partagent la même date. Le Yukon est un territoire. Le fond de carte montre les limites actuelles, et non les frontières à chaque date.",
  initialGuidance: "Place chaque date dans sa case. Le Yukon est un territoire; l’Alberta et la Saskatchewan sont regroupées. La carte sert à localiser les régions avec leurs limites actuelles.",
  expectedAnswer: "1870 — Manitoba : création de la province en 1870. 1898 — Territoire du Yukon : création en 1898 à partir des Territoires du Nord-Ouest. 1905 — Alberta et Saskatchewan : création simultanée des deux provinces en 1905. 1949 — Terre-Neuve, aujourd’hui Terre-Neuve-et-Labrador : adhésion au Canada en 1949. Associer uniquement les quatre dates proposées aux régions indiquées. Le Yukon n’entre pas pour la première fois dans le territoire canadien en 1898 : il est constitué comme territoire distinct. Le fond de carte actuel n’est pas une représentation des frontières historiques de 1870 à 1949.",
  historicalDocumentIds: [],
  commonErrors: ["Confondre la création du territoire du Yukon en 1898 avec sa première intégration au Canada.", "Attribuer deux dates différentes à l’Alberta et à la Saskatchewan.", "Placer Terre-Neuve avant les provinces de l’Ouest.", "Confondre une date de création avec une date d’adhésion."],
  distractors: [],
  operationId: "time_and_space",
  sourceIds: sources.map(({ id }) => id),
  sourceCatalog: sources,
  rationale: "Nouvelle question distincte réutilisant sans modification le fond de carte politique de la question d’association des dates d’adhésion. L’élève place quatre dates dans les zones spatiales correspondantes. Les événements de 1870 à 1949 traversent trois périodes du programme : la création du Manitoba, celle du Yukon, celle des deux provinces des Prairies et l’adhésion de Terre-Neuve. L’Alberta et la Saskatchewan partagent une seule cible, évitant deux placements de la même date. Correction déterministe sans IA; la question existante d’association des dates est conservée.",
  associationInteraction: {
    map: { imageUrl: "/historical-documents/carte-politique-canada-interactive.svg", imageAlt: "Carte politique actuelle du Canada servant à localiser le Manitoba, le Yukon, l’Alberta et la Saskatchewan, et Terre-Neuve-et-Labrador.", dropLabel: "?" },
    items: [
      { id: "rank-1", label: "1870" },
      { id: "rank-2", label: "1898" },
      { id: "rank-3", label: "1905" },
      { id: "rank-4", label: "1949" },
    ],
    targets: [
      { id: "map-zone-yukon", label: "Territoire du Yukon", description: "Territoire du Yukon", correctItemId: "rank-2", zone: { x: 5.5, y: 43.5, width: 8, height: 5 } },
      { id: "map-zone-ab-sk", label: "Alberta et Saskatchewan", description: "Alberta et Saskatchewan", correctItemId: "rank-3", zone: { x: 17, y: 56, width: 8.5, height: 5 } },
      { id: "map-zone-manitoba", label: "Manitoba", description: "Manitoba", correctItemId: "rank-1", zone: { x: 36, y: 59, width: 12, height: 5 } },
      { id: "map-zone-nl", label: "Terre-Neuve-et-Labrador", description: "Terre-Neuve-et-Labrador", correctItemId: "rank-4", zone: { x: 85, y: 66, width: 9, height: 5 } },
    ],
    correction: "1870 — Création du Manitoba. 1898 — Création du territoire du Yukon. 1905 — Création de l’Alberta et de la Saskatchewan. 1949 — Entrée de Terre-Neuve dans la fédération canadienne.",
  },
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true, approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;
