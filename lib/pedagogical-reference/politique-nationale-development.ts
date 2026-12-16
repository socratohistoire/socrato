import {
  POLITIQUE_NATIONALE_CPR_CONTRACT_DOCUMENT,
  POLITIQUE_NATIONALE_CPR_SETTLEMENT_BROCHURE_DOCUMENT,
} from "./politique-nationale-causal-links.ts";
import { POLITIQUE_NATIONALE_FREE_FARMS_GOVERNMENT_POSTER_DOCUMENT } from "./politique-nationale-government-settlement-poster.ts";
import {
  POLITIQUE_NATIONALE_MANUFACTURER_TARIFF_DOCUMENT,
  POLITIQUE_NATIONALE_PRAIRIE_FARMER_TARIFF_DOCUMENT,
} from "./politique-nationale-tariff-comparison.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "politique-nationale";
const documents = [
  POLITIQUE_NATIONALE_MANUFACTURER_TARIFF_DOCUMENT,
  POLITIQUE_NATIONALE_PRAIRIE_FARMER_TARIFF_DOCUMENT,
  POLITIQUE_NATIONALE_CPR_CONTRACT_DOCUMENT,
  POLITIQUE_NATIONALE_CPR_SETTLEMENT_BROCHURE_DOCUMENT,
  POLITIQUE_NATIONALE_FREE_FARMS_GOVERNMENT_POSTER_DOCUMENT,
];

const sources: ReferenceSource[] = documents.map((document) => ({
  id: `document-source:${document.id}`,
  kind: document.kind === "image" ? "museum-or-archive" : document.kind === "law-or-official-text" ? "government" : "other",
  title: document.title,
  creator: document.creator,
  publisher: document.holdingInstitution,
  url: document.sourceUrl,
  locator: document.sourceLocator,
  rightsNote: document.rightsStatement,
  verificationStatus: "verified",
}));

export const POLITIQUE_NATIONALE_DEVELOPMENT_QUESTION = {
  schemaVersion: 1,
  id: "question:politique-nationale:developpement-manufactures-peuplement",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: "reference-card:politique-nationale",
  historicalRecordId: "historical-record:politique-nationale",
  status: "ready-for-review",
  format: "development-150",
  developmentContext: "En 1879, le gouvernement fédéral de John A. Macdonald adopte la Politique nationale. Cette politique vise à développer l’économie canadienne et à favoriser le peuplement de l’Ouest.",
  prompt: "Explique comment la Politique nationale favorise le développement des manufactures canadiennes et le peuplement de l’Ouest entre 1879 et 1896.",
  instruction: [
    "Dans un texte d’environ 150 mots, appuie ton explication sur le dossier documentaire.",
    "Indique une mesure de la Politique nationale qui concerne les produits importés et explique comment elle favorise les manufactures canadiennes.",
    "Indique une mesure de la Politique nationale qui concerne le transport et explique comment elle facilite l’installation de familles dans l’Ouest canadien.",
  ].join("\n"),
  initialGuidance: "Pour chaque volet, repère une mesure fédérale et explique son effet.",
  expectedAnswer: "Développer les deux volets de la consigne selon ARP : une affirmation sur une mesure, une raison expliquant son effet et une preuve précise du dossier. Pour les manufactures, le tarif sur les produits importés réduit leur concurrence en renchérissant des produits étrangers et facilite les ventes canadiennes. Tilley cite l’augmentation de la production de machines agricoles ou les achats de marchandises canadiennes au Manitoba : un de ces faits précis suffit comme preuve, sans citation ni chiffre. Pour le peuplement, l’appui public au Canadien Pacifique favorise une liaison qui facilite l’arrivée, le transport du matériel ou la commercialisation des récoltes, rendant l’établissement agricole plus viable. Un fait précis du contrat, par exemple l’aide en argent ou en terres liée aux travaux, ou de la brochure, par exemple les économies de transport près des gares, peut appuyer ce mécanisme. Les montants exacts, les distances, toutes les formes d’aide et tous les documents ne sont pas obligatoires. Les terres gratuites peuvent enrichir l’explication, mais ne remplacent pas le lien entre le transport et l’installation demandé par la consigne. Une répétition de la raison sans fait précis n’est pas une preuve. Les fonctions ARP peuvent se chevaucher dans une phrase; les citations littérales, numéros de documents, étiquettes ARP et le compte exact de 150 mots ne sont pas exigés. Conserver les éléments justes lors des corrections locales et demander seulement la composante ou le lien erroné, sans recopier tout le texte.",
  historicalDocumentIds: documents.map(({ id }) => id),
  commonErrors: [
    "Confondre les droits sur les importations avec une taxe sur les produits fabriqués au Canada.",
    "Indiquer une mesure sans expliquer son effet sur les manufactures ou sur l’installation des familles.",
    "Expliquer le peuplement uniquement par les concessions de terres, sans établir le rôle du chemin de fer.",
    "Présenter l’Ouest comme un territoire inhabité avant l’arrivée des colons.",
  ],
  distractors: [],
  operationId: "causal_connections",
  sourceIds: sources.map(({ id }) => id),
  sourceCatalog: sources,
  rationale: "Le discours de Tilley et la critique de Laurier éclairent les effets du tarif selon les groupes concernés. Le contrat ferroviaire, la brochure et l’affiche documentent le soutien public au rail et son rôle dans l’établissement agricole.",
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
