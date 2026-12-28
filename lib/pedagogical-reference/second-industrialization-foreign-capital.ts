import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "deuxieme-phase-d-industrialisation";
const operationId = "changes_and_continuities";
const sources = [
  {
    id: "document-source:IND2-CAPITAUX-RAPPORT",
    kind: "government",
    title: "Board of Inquiry into Cost of Living in Canada, vol. II",
    publisher: "Ministère du Travail du Canada",
    publicationYear: 1915,
    url: "https://publications.gc.ca/collections/collection_2014/bcp-pco/CP32-98-1915-7-eng.pdf#page=6",
    locator: "Rapport de la commission d’enquête sur le coût de la vie au Canada, vol. II, partie II, section 2, chapitre I, « Deductions From Exports », 1 a) et b), p. 6 du fichier.",
    verificationStatus: "verified",
  },
  {
    id: "document-source:IND2-CAPITAUX-1900",
    kind: "government",
    title: "Statistiques historiques du Canada, section G",
    publisher: "Statistique Canada",
    url: "https://www150.statcan.gc.ca/n1/pub/11-516-x/pdf/5226638-fra.pdf#page=49",
    locator: "Statistique Canada, Statistiques historiques du Canada, séries G196 et G199, année 1900, estimations de Jacob Viner, p. 49 du PDF.",
    verificationStatus: "verified",
  },
  {
    id: "document-source:IND2-CAPITAUX-1929",
    kind: "government",
    title: "Canada 1934",
    publisher: "Bureau fédéral de la statistique",
    publicationYear: 1934,
    url: "https://publications.gc.ca/collections/collection_2017/statcan/11-203/CS11-203-1934-eng.pdf#page=52",
    locator: "Bureau fédéral de la statistique, Canada 1934, p. 49, « Capital Investments by Other Countries in Canada », années 1914, 1919 et 1929.",
    verificationStatus: "verified",
  },
] as const satisfies readonly ReferenceSource[];

const tags = { historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId] };
export const FOREIGN_CAPITAL_DOCUMENTS = [
  {
    ...tags,
    id: "IND2-CAPITAUX-RAPPORT",
    title: "Les investissements au Canada au début du XXᵉ siècle",
    typeLabel: "Rapport d’enquête",
    dateLabel: "1915",
    institutionLabel: sources[0].publisher,
    sourceLabel: sources[0].locator,
    sourceUrls: [sources[0].url],
    rightsLabel: "Publication fédérale du domaine public au Canada. Traduction et adaptation de Socrato. Les deux premières phrases sont présentées dans l’ordre chronologique. […] indique une coupure.",
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "De 1900 à 1907, les investissements du Royaume-Uni au Canada ne dépassent probablement pas 40 millions de dollars par an en moyenne. De 1907 à 1914, cette moyenne atteint environ 200 millions par année. […] En 1914, F. W. Field estime que les investissements des États-Unis au Canada ont augmenté de 127 % depuis 1909.",
    },
  },
  {
    ...tags,
    id: "IND2-CAPITAUX-TABLEAU",
    title: "Les investissements étrangers au Canada de 1900 à 1929",
    typeLabel: "Tableau statistique",
    dateLabel: "1900 à 1929",
    institutionLabel: "Statistique Canada et Bureau fédéral de la statistique",
    sourceLabel: sources[1].locator + " " + sources[2].locator,
    sourceUrls: [sources[1].url, sources[2].url],
    rightsLabel: "Tableau réalisé par Socrato à partir de données publiques canadiennes. Les estimations sont arrondies au million de dollars près. Seuls les deux principaux pays d’origine sont présentés.",
    content: {
      kind: "comparison_table",
      caption: "Valeur totale des investissements au Canada par pays d’origine (en millions de dollars)",
      headers: ["Année", "Royaume-Uni", "États-Unis"],
      rows: [
        { label: "1900", value: "1 050", secondValue: "168" },
        { label: "1914", value: "2 712", secondValue: "904" },
        { label: "1919", value: "2 607", secondValue: "1 800" },
        { label: "1929", value: "2 128", secondValue: "3 609" },
      ],
    },
  },
] satisfies LearningSessionDocument[];

export const FOREIGN_CAPITAL_QUESTION = {
  schemaVersion: 1,
  id: "question:deuxieme-phase-d-industrialisation:provenance-investissements-etrangers",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: `reference-card:${knowledgeHeadingId}`,
  historicalRecordId: `historical-record:${knowledgeHeadingId}`,
  status: "ready-for-review",
  format: "document-interpretation",
  operationId,
  prompt: "Quel changement observe-t-on dans la provenance des investissements étrangers au Canada entre 1900 et 1929?",
  instruction: "Compare l’origine des capitaux étrangers investis au Canada au début et à la fin de la période.",
  expectedAnswer: "En 1900, les investissements étrangers au Canada proviennent surtout du Royaume-Uni. En 1929, ils proviennent surtout des États-Unis. Accepter une seule comparaison qui exprime le renversement des rangs, comme « Les États-Unis dépassent le Royaume-Uni ». Une baisse du rang britannique ne signifie pas que le montant investi diminue. Aucun calcul ni montant exact n’est demandé.",
  historicalDocumentIds: FOREIGN_CAPITAL_DOCUMENTS.map(doc => doc.id),
  commonErrors: [
    "Nommer un seul pays sans décrire le changement.",
    "Comparer uniquement les montants investis sans préciser le changement de provenance.",
    "Confondre les pays qui investissent au Canada avec les pays qui achètent des produits canadiens.",
    "Affirmer que les Britanniques cessent d’investir au Canada ou que la valeur de leurs investissements diminue entre 1900 et 1929.",
  ],
  distractors: [],
  sourceIds: sources.map(source => source.id),
  sourceCatalog: sources,
  rationale: "Le rapport situe les investissements du début du siècle. Le tableau permet de comparer les deux pays pour chaque année et de distinguer la perte du premier rang d’une baisse en valeur absolue sur toute la période.",
  review: {
    documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true,
    approvedBy: null, approvedVersion: null, approvedAt: null,
  },
} as const satisfies ApprovedQuestion;
