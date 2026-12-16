import { POLITIQUE_NATIONALE_CPR_CONTRACT_DOCUMENT, POLITIQUE_NATIONALE_CPR_SETTLEMENT_BROCHURE_DOCUMENT } from "./politique-nationale-causal-links.ts";
import { POLITIQUE_NATIONALE_BUSINESS_FAILURES_DOCUMENT } from "./politique-nationale-crisis-manifestations.ts";
import { POLITIQUE_NATIONALE_MANUFACTURER_TARIFF_DOCUMENT } from "./politique-nationale-tariff-comparison.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

export const POLITIQUE_NATIONALE_ECONOMIC_TERRITORIAL_PROJECT_DOCUMENTS = [
  POLITIQUE_NATIONALE_BUSINESS_FAILURES_DOCUMENT,
  POLITIQUE_NATIONALE_MANUFACTURER_TARIFF_DOCUMENT,
  POLITIQUE_NATIONALE_CPR_CONTRACT_DOCUMENT,
  POLITIQUE_NATIONALE_CPR_SETTLEMENT_BROCHURE_DOCUMENT,
] as const;

const POLITIQUE_NATIONALE_ECONOMIC_TERRITORIAL_PROJECT_SOURCES: ReferenceSource[] =
  POLITIQUE_NATIONALE_ECONOMIC_TERRITORIAL_PROJECT_DOCUMENTS.map((document) => ({
    id: `document-source:${document.id}`,
    kind: document.id === POLITIQUE_NATIONALE_BUSINESS_FAILURES_DOCUMENT.id || document.id === POLITIQUE_NATIONALE_MANUFACTURER_TARIFF_DOCUMENT.id
      ? "government" as const
      : "museum-or-archive" as const,
    title: document.title,
    creator: document.creator,
    publisher: document.holdingInstitution,
    publicationYear: document.id === POLITIQUE_NATIONALE_BUSINESS_FAILURES_DOCUMENT.id
      ? 1887
      : document.id === POLITIQUE_NATIONALE_MANUFACTURER_TARIFF_DOCUMENT.id || document.id === POLITIQUE_NATIONALE_CPR_CONTRACT_DOCUMENT.id
        ? 1881
        : 1892,
    url: document.sourceUrl,
    locator: document.sourceLocator,
    rightsNote: document.rightsStatement,
    verificationStatus: "verified" as const,
  }));

export const POLITIQUE_NATIONALE_ECONOMIC_TERRITORIAL_PROJECT_QUESTION = {
  schemaVersion: 1,
  id: "question:politique-nationale:document-interpretation-008",
  scope: "notional",
  knowledgeHeadingId: "politique-nationale",
  relatedKnowledgeHeadingIds: ["politique-nationale"],
  referenceCardId: "reference-card:politique-nationale",
  historicalRecordId: "historical-record:politique-nationale",
  status: "ready-for-review",
  format: "document-interpretation",
  prompt: "Explique comment la crise de 1873, le tarif protecteur, le Canadien Pacifique et la colonisation de l’Ouest forment un même projet économique et territorial.",
  instruction: "À l’aide des quatre documents, construis une explication qui relie les quatre éléments. Montre comment les mesures économiques répondent à la crise et comment le chemin de fer ainsi que la colonisation contribuent à intégrer l’Ouest au reste du Canada.",
  initialGuidance: "Je suis prêt à t’aider…",
  expectedAnswer: "Relier les quatre composantes suffit : les difficultés économiques de la crise rendent attrayante une protection du marché; le tarif favorise les fabricants canadiens; le soutien au Canadien Pacifique rend possible une liaison facilitant la colonisation et le transport; les colons produisent ou achètent des biens et élargissent le marché intérieur relié à l’Est. Un élément fidèle de chacun des quatre documents doit soutenir l’explication : hausse des montants associés aux faillites, marché protégé décrit par Tilley, aide publique ferroviaire et avantage des terres proches du rail. Les sommes précises, le nombre d’acres, toutes les distances, le transport de toutes les marchandises et un calcul statistique ne sont pas exigés. La crise ne crée pas à elle seule les projets ferroviaires et fonciers déjà engagés auparavant; les composantes se renforcent plutôt qu’elles ne proviennent toutes d’une loi unique de 1879.",
  historicalDocumentIds: POLITIQUE_NATIONALE_ECONOMIC_TERRITORIAL_PROJECT_DOCUMENTS.map(({ id }) => id),
  commonErrors: [
    "Énumérer les quatre éléments sans expliquer les liens qui les unissent.",
    "Présenter le tarif protecteur comme une interdiction complète des produits étrangers.",
    "Oublier que le gouvernement soutient la construction du Canadien Pacifique par de l’argent et des terres.",
    "Présenter le chemin de fer uniquement comme un moyen de transport sans le relier au marché intérieur et à la colonisation.",
    "Affirmer que l’Ouest est inhabité avant l’arrivée des colons encouragés par le gouvernement et la compagnie ferroviaire.",
  ],
  distractors: [],
  operationId: "causal_connections",
  sourceIds: POLITIQUE_NATIONALE_ECONOMIC_TERRITORIAL_PROJECT_SOURCES.map(({ id }) => id),
  sourceCatalog: POLITIQUE_NATIONALE_ECONOMIC_TERRITORIAL_PROJECT_SOURCES,
  rationale: "Les quatre documents permettent de reconstruire la logique d’ensemble de la Politique nationale : les difficultés économiques justifient l’intervention; le tarif protège la production canadienne; l’aide publique rend possible le chemin de fer; le rail et les terres favorisent la colonisation, l’intégration territoriale et l’agrandissement du marché intérieur.",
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
