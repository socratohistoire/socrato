import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "exploitations-agricoles";
const operationId = "changes_and_continuities";
const sources = [
  {
    id: "document-source:AGR-SEIGNEURIAL-1854",
    kind: "government",
    title: "Acte pour l’abolition des droits et devoirs féodaux dans le Bas-Canada",
    creator: "Parlement de la Province du Canada",
    publisher: "Province du Canada, reproduction British North American Legislative Database, Université du Nouveau-Brunswick",
    publicationYear: 1854,
    url: "https://bnald.lib.unb.ca/sites/default/files/UnC.1854.ch_.3_0.pdf",
    locator: "18 Victoria, chapitre 3, sanctionné le 18 décembre 1854. Document 1 : art. VI, par. 1, p. 12–13 (PDF p. 3–4). Document 2 : art. XIV et VI, par. 5, p. 19 et 14 (PDF p. 10 et 5). Deux extraits de la même loi, traduits de la version anglaise et adaptés. Coupure signalée par […] et définition des corvées ajoutée entre crochets. Vocabulaire simplifié pour le secondaire 4.",
    verificationStatus: "verified",
  },
] as const satisfies readonly ReferenceSource[];
const documentTags = {
  historicalKnowledgeIds: [knowledgeHeadingId],
  intellectualOperationIds: [operationId],
};

export const AGRICULTURAL_SEIGNEURIAL_OBLIGATIONS_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...documentTags,
    id: "AGR-SEIGNEURIAL-CHARGES",
    title: "Les paiements et le travail dus au seigneur",
    typeLabel: "Loi — extrait traduit et adapté",
    dateLabel: "1854",
    authorLabel: "Parlement de la Province du Canada · article VI, paragraphe 1",
    sourceLabel: "Acte pour l’abolition des droits et devoirs féodaux dans le Bas-Canada, 18 Vict., chap. 3, art. VI, par. 1, p. 12–13. Ce passage évalue les charges existant avant leur remplacement par la rente constituée. Les précisions entre crochets, sur la période décrite et sur les corvées, sont des ajouts pédagogiques. Le texte est tiré de la loi de 1854 et décrit les obligations antérieures à leur remplacement.",
    sourceUrls: [sources[0].url],
    rightsLabel: "Source primaire du domaine public. Traduction et adaptation en français actuel pour le secondaire 4.",
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "[Avant l’abolition des droits seigneuriaux,] les censitaires doivent des paiements annuels au seigneur. Certains paiements se font avec du grain, des volailles ou d’autres produits de la ferme. Pour calculer leur valeur en argent, on utilise le prix moyen de ces produits. On calcule aussi la valeur des corvées [des journées de travail dues au seigneur].",
    },
  },
  {
    ...documentTags,
    id: "AGR-SEIGNEURIAL-TENURE",
    title: "Les obligations après la réforme",
    typeLabel: "Loi — extrait abrégé, traduit et adapté",
    dateLabel: "1854",
    authorLabel: "Parlement de la Province du Canada · articles XIV et VI, paragraphe 5",
    sourceLabel: "Même loi, art. XIV, p. 19, puis art. VI, par. 5, p. 14. Passages rapprochés pour la lecture, omission signalée par […]. Le vocabulaire juridique est simplifié : les démarches désignent le dépôt du cadastre et la publication de l’avis, les droits de vente désignent les lods et ventes et le moulin renvoie au droit de banalité.",
    sourceUrls: [sources[0].url],
    rightsLabel: "Source primaire du domaine public. Extraits traduits et adaptés pour le secondaire 4. L’application dépend du dépôt du cadastre et de la publication de l’avis dans chaque seigneurie.",
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "Après les démarches prévues par la loi, les censitaires sont libérés de leurs obligations féodales. Ils n’ont plus à payer les anciens cens ni les droits exigés lors de la vente de leur terre, ni à utiliser le moulin du seigneur. […] Ils doivent toutefois verser chaque année une somme appelée rente constituée. Ce paiement est fait au seigneur, aux mêmes dates et au même endroit que les anciens paiements.",
    },
  },
];

export const AGRICULTURAL_SEIGNEURIAL_OBLIGATIONS_QUESTION = {
  schemaVersion: 1,
  id: "question:exploitations-agricoles:abolition-seigneuriale-changement-continuite",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: "reference-card:exploitations-agricoles",
  historicalRecordId: "historical-record:exploitations-agricoles",
  status: "ready-for-review",
  format: "document-interpretation",
  prompt: "Après l’abolition des droits seigneuriaux en 1854, quel changement et quelle continuité observe-t-on dans les obligations des anciens censitaires?",
  instruction: "Compare les obligations avant et après la réforme.",
  expectedAnswer: "Changement : les anciens censitaires sont libérés des obligations féodales ou seigneuriales, par exemple les corvées, les lods et ventes ou l’obligation d’utiliser le moulin banal. Ils tiennent désormais leur terre en franc-aleu roturier. Continuité : ils doivent encore effectuer un paiement annuel au seigneur, sous la forme d’une rente constituée, tant qu’elle n’est pas rachetée. Accepter des formulations équivalentes qui distinguent la disparition des obligations féodales du maintien d’une charge financière. Un exemple pertinent suffit pour le changement, sans exiger tout le vocabulaire juridique. La nature juridique du paiement change : les cens et rentes ne restent pas simplement identiques. La loi est sanctionnée en 1854, mais la conversion de chaque terre intervient selon les formalités du cadastre et de l’avis public, et non partout le même jour. Ne pas présenter les anciens censitaires comme n’ayant possédé aucun droit sur leur terre auparavant. Ne pas assimiler la rente à un loyer d’habitation, à la dîme ou à une taxe versée à l’État. Le terme rente constituée et les formalités ne sont pas obligatoires si le maintien du paiement annuel au seigneur est clairement exprimé. Conserver un changement juste et demander seulement la continuité manquante, ou inversement.",
  historicalDocumentIds: AGRICULTURAL_SEIGNEURIAL_OBLIGATIONS_DOCUMENTS.map(({ id }) => id),
  commonErrors: [
    "Affirmer que tous les paiements disparaissent en 1854.",
    "Dire que les obligations seigneuriales restent toutes inchangées.",
    "Confondre la rente constituée avec la dîme ou un impôt gouvernemental.",
    "Donner seulement un changement ou seulement une continuité.",
  ],
  distractors: [],
  operationId,
  sourceIds: sources.map(({ id }) => id),
  sourceCatalog: sources,
  rationale: "La précision historique Droits seigneuriaux est évaluée par l’opération Déterminer des changements et des continuités. Deux extraits complémentaires de la loi de 1854 permettent de comparer les anciennes charges à la nouvelle tenure et à la rente annuelle. La correction distingue le changement juridique et la continuité financière sans supposer une mise en œuvre instantanée dans toutes les seigneuries. Les adaptations sont explicitement identifiées.",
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
