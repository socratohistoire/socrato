import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const sources = [
  {
    id: "document-source:FOR-MARKETS-RECIT",
    kind: "reference-work",
    title: "L’industrie forestière",
    publisher: "Service national du RÉCIT, domaine de l’univers social",
    url: "https://histoire.recitus.qc.ca/periode/explorer/1840-1896/page/lindustrie-forestiere",
    locator: "Bois équarri exporté au Royaume-Uni et développement des planches et madriers pour le marché américain au XIXe siècle.",
    verificationStatus: "verified",
  },
  {
    id: "document-source:FOR-MARKETS-QUEBEC",
    kind: "government",
    title: "La pulperie des chutes Wilson",
    publisher: "Ministère de la Culture et des Communications du Québec, document d’archives diffusé en 2024",
    url: "https://cdn-contenu.quebec.ca/cdn-contenu/adm/min/culture-communications/publications-adm/acces-information/demandes-acces/2024/2411037-320-document.pdf",
    locator: "Partie « L’exploitation de la forêt québécoise au XIXe siècle », p. 13–14. Construction navale britannique et demande américaine en planches et madriers.",
    verificationStatus: "verified",
  },
] as const satisfies readonly ReferenceSource[];

export const FORESTRY_MARKETS_ASSOCIATION_QUESTION = {
  schemaVersion: 1,
  id: "question:industrie-forestiere:association-bois-marches",
  scope: "notional",
  knowledgeHeadingId: "industrie-forestiere",
  relatedKnowledgeHeadingIds: ["industrie-forestiere"],
  referenceCardId: "reference-card:industrie-forestiere",
  historicalRecordId: "historical-record:industrie-forestiere",
  status: "ready-for-review",
  format: "interactive-association",
  prompt: "Associe chaque type de bois au marché et à l’usage qui lui correspondent entre 1840 et 1896.",
  instruction: "Sélectionne une étiquette, puis place-la dans la bonne case. Tu peux aussi la faire glisser. Vérifie ensuite tes associations.",
  initialGuidance: "Place les deux types de bois dans les cases correspondantes.",
  expectedAnswer: "Bois équarri → Royaume-Uni, construction navale. Bois de sciage → États-Unis, construction d’habitations stimulée par l’urbanisation. Ces associations portent sur les débouchés caractéristiques de la période. Les deux produits et leurs marchés coexistent au XIXe siècle.",
  historicalDocumentIds: [],
  commonErrors: [
    "Associer le bois équarri à la construction d’habitations dans les villes américaines.",
    "Associer le bois de sciage à la construction navale britannique.",
  ],
  distractors: [],
  operationId: "relationships_between_facts",
  sourceIds: sources.map(({ id }) => id),
  sourceCatalog: sources,
  rationale: "L’association relie les deux produits forestiers à un marché extérieur et à un besoin économique, la construction navale britannique ou la construction d’habitations liée à l’urbanisation américaine.",
  associationInteraction: {
    correction: "Le bois équarri alimente notamment la construction navale du Royaume-Uni. Le bois de sciage, transformé en planches et en madriers, répond à la demande de construction d’habitations dans les villes américaines en croissance.",
    items: [
      { id: "bois-sciage", label: "Bois de sciage" },
      { id: "bois-equarri", label: "Bois équarri" },
    ],
    targets: [
      {
        id: "marche-britannique",
        label: "Royaume-Uni",
        description: "Construction navale — les chantiers ont besoin de bois pour construire des navires.",
        correctItemId: "bois-equarri",
      },
      {
        id: "marche-americain",
        label: "États-Unis",
        description: "Construction d’habitations — l’urbanisation et la croissance des villes augmentent les besoins en matériaux de construction.",
        correctItemId: "bois-sciage",
      },
    ],
  },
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
