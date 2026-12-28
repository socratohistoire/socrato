import type { ApprovedQuestion } from "./types.ts";
import { MANITOBA_1870_DOCUMENT, RIEL_EXECUTION_DOCUMENTS } from "./federal-provincial-relations-primary-documents.ts";

const documents = [MANITOBA_1870_DOCUMENT, RIEL_EXECUTION_DOCUMENTS[1]] as const;

export const METIS_POLITICAL_OUTCOMES_QUESTION = {
  schemaVersion: 1, id: "question:relations-federales-provinciales:document-interpretation-012",
  scope: "notional", knowledgeHeadingId: "relations-federales-provinciales", relatedKnowledgeHeadingIds: ["relations-federales-provinciales"],
  referenceCardId: "reference-card:relations-federales-provinciales", historicalRecordId: "historical-record:relations-federales-provinciales",
  status: "ready-for-review", format: "document-interpretation",
  prompt: "Dégage une différence entre les conséquences politiques de la résistance de 1869-1870 et celles de la résistance de 1885.",
  instruction: "Formule une comparaison en t’appuyant sur un indice de chacun des deux documents.",
  expectedAnswer: "En 1869-1870, la résistance et les négociations conduisent à la création du Manitoba avec des institutions provinciales ou une représentation au Parlement canadien. Après 1885, l’exécution de Riel alimente au contraire une opposition ou une mobilisation politique contre le gouvernement fédéral chez une partie des Canadiens français : Mercier accuse Macdonald de fanatisme ou dénonce une trahison. Une conséquence de chaque situation et leur différence expliquée suffisent, avec un détail fidèle de chaque texte pertinent. La mort de Riel seule est partielle si aucune portée politique n’est dégagée. Ne pas exiger l’appel à rompre une alliance, absent de l’extrait affiché, ni toutes les institutions du Manitoba.",
  historicalDocumentIds: documents.map(({id}) => id),
  commonErrors: ["Comparer les causes au lieu des conséquences.", "Énumérer deux faits sans formuler de différence.", "Attribuer la création du Manitoba à 1885 ou l’exécution de Riel à 1870.", "Mentionner seulement la mort de Riel sans en dégager la portée politique.", "Présenter les accusations de Mercier comme des faits neutres ou comme l’opinion unanime des Canadiens français."],
  distractors: [], operationId: "differences_and_similarities",
  sourceIds: documents.map(({id}) => `document-source:${id}`),
  sourceCatalog: documents.map(document => ({id: `document-source:${document.id}`, kind: "museum-or-archive" as const, title: document.title, creator: document.creator, publisher: document.holdingInstitution, publicationYear: document.id === "RFP-T-005" ? 1870 : 1890, url: document.sourceUrl, locator: document.sourceLocator, rightsNote: document.rightsStatement, verificationStatus: "verified" as const})),
  rationale: "Comparer la portée politique de deux résistances à partir de la loi et du discours de Mercier.",
  review: {documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true, approvedBy: null, approvedVersion: null, approvedAt: null},
} as const satisfies ApprovedQuestion;
