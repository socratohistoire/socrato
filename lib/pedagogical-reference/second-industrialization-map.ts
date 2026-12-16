import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "deuxieme-phase-d-industrialisation";
const sources = [
  ...[
    ["horne", "Horne, Edmund Henry", "26754", "pge", "Gisement de cuivre et d’or près du lac Osisko et développement de Noranda dans les années 1920."],
    ["arvida", "Complexe d’aluminium d’Arvida", "191124", "bien", "Production d’aluminium au Saguenay à partir de 1926."],
    ["wayagamack", "Usine de pâtes et papiers Kruger-Wayagamack", "191117", "bien", "Papeterie au confluent du Saint-Maurice et du Saint-Laurent, à Trois-Rivières."],
    ["bell", "Mine Bell", "201285", "bien", "Exploitation de l’amiante à Thetford Mines, notamment au début du XXᵉ siècle."],
  ].map(([key, title, id, type, locator]) => ({
    id: `source:regions-industrielles:${key}`, kind: "government" as const,
    publisher: "Répertoire du patrimoine culturel du Québec", title, locator,
    url: `https://www.patrimoine-culturel.gouv.qc.ca/detail.do?id=${id}&methode=consulter&type=${type}`,
    verificationStatus: "verified" as const,
  })),
  {
    id: "source:regions-industrielles:natural-earth", kind: "other",
    title: "Natural Earth à l’échelle 1:10 000 000", publisher: "Natural Earth",
    url: "https://www.naturalearthdata.com/downloads/10m-cultural-vectors/",
    locator: "Admin 1, Lakes, Rivers and Lake Centerlines. Carte de localisation du sud du Québec réalisée pour Socrato.",
    rightsNote: "Données géographiques du domaine public.", verificationStatus: "verified",
  },
] as const satisfies readonly ReferenceSource[];

const correction = "En Abitibi, la mine Horne fournit du cuivre et de l’or. Au Saguenay–Lac-Saint-Jean, Arvida produit de l’aluminium. En Mauricie, les usines de Trois-Rivières fabriquent de la pâte et du papier. Dans la région de Thetford Mines, on extrait de l’amiante.";

export const INDUSTRIAL_REGIONS_MAP = {
  schemaVersion: 1,
  id: "question:deuxieme-phase-d-industrialisation:carte-regions-industrielles",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: `reference-card:${knowledgeHeadingId}`,
  historicalRecordId: `historical-record:${knowledgeHeadingId}`,
  status: "ready-for-review",
  format: "interactive-association",
  prompt: "Associe chaque région du Québec à une industrie qui contribue à son développement durant la deuxième phase d’industrialisation.",
  instruction: "Sélectionne une industrie, puis sa région sur la carte. Utilise chaque étiquette une seule fois.",
  initialGuidance: "Repère les villes sur la carte. Distingue les régions minières des centres où on transforme des matières premières.",
  expectedAnswer: correction,
  historicalDocumentIds: [],
  commonErrors: [
    "Inverser les minerais extraits à Noranda et à Thetford Mines.",
    "Confondre l’aluminerie d’Arvida et les papeteries de Trois-Rivières.",
  ],
  distractors: [],
  operationId: "time_and_space",
  sourceIds: sources.map(source => source.id),
  sourceCatalog: sources,
  rationale: "Localiser quatre activités industrielles au Québec entre 1896 et 1945. Les villes indiquées précisent les exemples visés, car les régions ont accueilli plusieurs industries. L’exploitation de l’amiante à Thetford Mines est antérieure à 1896 et se poursuit pendant cette période.",
  associationInteraction: {
    map: {
      imageUrl: "/historical-documents/regions-industrielles-quebec.svg",
      imageAlt: "Sud du Québec. Noranda est à l’ouest, Arvida près du lac Saint-Jean, Trois-Rivières sur la rive nord du Saint-Laurent et Thetford Mines au sud du fleuve.",
      dropLabel: "Industrie",
    },
    items: [
      { id: "papier", label: "Industrie des pâtes et papiers" },
      { id: "amiante", label: "Extraction de l’amiante" },
      { id: "cuivre-or", label: "Extraction du cuivre et de l’or" },
      { id: "aluminium", label: "Production d’aluminium" },
    ],
    targets: [
      { id: "abitibi", label: "Abitibi", description: "Abitibi, Noranda", correctItemId: "cuivre-or", zone: { x: 3, y: 4, width: 32, height: 20 } },
      { id: "saguenay", label: "Saguenay–Lac-Saint-Jean", description: "Saguenay–Lac-Saint-Jean, Arvida", correctItemId: "aluminium", zone: { x: 64, y: 4, width: 33, height: 20 } },
      { id: "mauricie", label: "Mauricie", description: "Mauricie, Trois-Rivières", correctItemId: "papier", zone: { x: 9, y: 56, width: 32, height: 20 } },
      { id: "thetford", label: "Région de Thetford Mines", description: "Région de Thetford Mines", correctItemId: "amiante", zone: { x: 65, y: 76, width: 32, height: 20 } },
    ],
    correction,
  },
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true, approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;
