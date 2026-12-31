import { causalInstruction } from "./section-a/causal-instruction.ts";
import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "deuxieme-phase-d-industrialisation";
const operationId = "causal_connections";
const tags = { historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId] };
const bureau = "Bureau fédéral de la statistique";

export const WAR_INDUSTRY_DOCUMENTS = [
  {
    ...tags,
    id: "IND2-GUERRE-ALLIES",
    title: "Les priorités du Canada pendant la guerre",
    typeLabel: "Publication fédérale",
    dateLabel: "1945",
    institutionLabel: bureau,
    sourceLabel: "Bureau fédéral de la statistique, Canada 1945, The Organization of the Industrial Effort through the Department of Munitions and Supply, page 24 du PDF.",
    sourceUrls: ["https://publications.gc.ca/collections/collection_2017/statcan/11-203/CS11-203-1945-eng.pdf#page=24"],
    rightsLabel: "Publication fédérale du domaine public au Canada. Traduction et adaptation pédagogique de Socrato. Les crochets indiquent une coupure.",
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "Il fallait d’abord équiper les forces canadiennes. En 1940, il était tout aussi urgent de venir en aide au Royaume-Uni. Il fallait aussi fournir du matériel militaire aux autres Alliés. […] En 1941, on a construit, transformé et agrandi des usines.",
    },
  },
  {
    ...tags,
    id: "IND2-GUERRE-PRODUCTION",
    title: "La production de guerre au Canada",
    typeLabel: "Tableau statistique",
    dateLabel: "1945",
    institutionLabel: "Commission d’information en temps de guerre",
    sourceLabel: "Canada at War, nº 45, tableau 53, p. 79",
    sourceUrls: ["https://wartimecanada.ca/sites/default/files/documents/CanadaAtWar.No45.1945_1.pdf#page=40"],
    rightsLabel: "Données fédérales du domaine public au Canada. Adaptation du tableau 53, ligne « Grand Totals ». Les montants couvrent les contrats du ministère des Munitions et des Approvisionnements, y compris les travaux de défense et les agrandissements d’usines financés par l’État. Les commandes passées à l’étranger sont exclues.",
    content: {
      kind: "comparison_table",
      caption: "Production de guerre au Canada, construction comprise",
      headers: ["Année", "Valeur estimée (millions de $)"],
      rows: [
        { label: "1941", value: "1 171" },
        { label: "1942", value: "2 464" },
        { label: "1943", value: "3 115" },
        { label: "1944", value: "2 749" },
      ],
    },
  },
  {
    ...tags,
    id: "IND2-GUERRE-EMPLOI-FEMMES",
    title: "Les femmes dans les industries de guerre au Canada",
    typeLabel: "Tableau statistique",
    dateLabel: "1945",
    institutionLabel: "Commission d’information en temps de guerre",
    sourceLabel: "Canada at War, nº 45, tableau 1, p. 10-11",
    sourceUrls: ["https://wartimecanada.ca/sites/default/files/documents/CanadaAtWar.No45.1945_1.pdf#page=6"],
    rightsLabel: "Données fédérales du domaine public au Canada. Estimations du ministère du Travail au 1ᵉʳ octobre pour les salariées de 14 ans et plus. La catégorie inclut les emplois directs et indirects liés à la production et à la construction de guerre. Les milliers ont été convertis en personnes. Le tableau original ne donne pas de chiffre pour 1942.",
    content: {
      kind: "comparison_table",
      caption: "Les femmes dans les industries de guerre au Canada",
      headers: ["Année", "Nombre estimé de salariées au 1ᵉʳ octobre"],
      rows: [
        { label: "1939", value: "6 000" },
        { label: "1941", value: "78 000" },
        { label: "1943", value: "261 000" },
        { label: "1944", value: "229 000" },
      ],
    },
  },
] satisfies LearningSessionDocument[];

const sources = WAR_INDUSTRY_DOCUMENTS.map((doc): ReferenceSource => ({
  id: "document-source:" + doc.id,
  kind: "government",
  title: doc.title,
  publisher: doc.institutionLabel,
  url: doc.sourceUrls[0],
  locator: doc.sourceLabel,
  verificationStatus: "verified",
}));

export const WAR_INDUSTRY_QUESTION = {
  schemaVersion: 1,
  id: "question:deuxieme-phase-d-industrialisation:causalite-industrie-guerre",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: `reference-card:${knowledgeHeadingId}`,
  historicalRecordId: `historical-record:${knowledgeHeadingId}`,
  status: "ready-for-review",
  format: "document-interpretation",
  operationId,
  prompt: "Explique comment les besoins militaires des Alliés influencent le travail des femmes au Canada pendant la Deuxième Guerre mondiale.",
  instruction: causalInstruction(
    "Une demande des Alliés",
    "La production des usines canadiennes",
    "La participation des femmes au marché du travail",
  ),
  expectedAnswer: "Les Alliés ont besoin de grandes quantités de matériel militaire. Pour répondre à leurs commandes, des usines canadiennes se reconvertissent ou augmentent leur production de matériel de guerre, comme les munitions. Cette production exige davantage de main-d’œuvre, ce qui amène les usines à embaucher plus de femmes.",
  historicalDocumentIds: WAR_INDUSTRY_DOCUMENTS.map(doc => doc.id),
  commonErrors: [
    "Énumérer les trois éléments sans expliquer les deux liens.",
    "Relier le départ des hommes au travail des femmes sans expliquer ce qui change dans les usines.",
    "Affirmer que les femmes ne travaillaient pas avant la guerre.",
  ],
  distractors: [],
  sourceIds: sources.map(source => source.id),
  sourceCatalog: sources,
  rationale: "Section A, deuxième phase d’industrialisation, industrie de guerre. Relier les commandes alliées à la transformation des usines, puis les besoins de main-d’œuvre à la progression de l’emploi industriel féminin.",
  review: {
    documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true,
    approvedBy: null, approvedVersion: null, approvedAt: null,
  },
} as const satisfies ApprovedQuestion;
