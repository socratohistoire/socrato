import { INDIAN_AFFAIRS_FORT_GEORGE_CLASSROOM_DOCUMENT as classroom } from "./indian-affairs-iconography.ts";
import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "politique-interieure-canadienne";
const operationId = "relationships_between_facts";
const sources = [
  {
    id: "source:residential-schools-scott-1920",
    kind: "government",
    title: "Déclaration de Duncan Campbell Scott devant un comité parlementaire, 1920",
    creator: "Duncan Campbell Scott, responsable fédéral des Affaires indiennes",
    publisher: "Déclaration reproduite par la Bibliothèque du Parlement",
    publicationYear: 1920,
    url: "https://publications.gc.ca/collections/collection_2011/bdp-lop/bp/2011-76-fra.pdf",
    locator: "Shauna Troniak, Remédier aux séquelles laissées par les pensionnats indiens, publication 2011-76-F, p. 1 (page 4 du PDF), citation de Scott et note 10. Seules les paroles de 1920 sont reprises, en trois phrases abrégées et adaptées en français actuel; les omissions sont signalées par […]. Le terme société dominante explicite le sens de l’absorption recherchée.",
    rightsNote: "Déclaration parlementaire de 1920 du domaine public; adaptation signalée. Le commentaire de 2011 ne fait pas partie de l’extrait.",
    verificationStatus: "verified",
  },
  {
    id: "source:residential-schools-fort-george-1939",
    kind: "museum-or-archive",
    title: classroom.title,
    creator: classroom.creator,
    publisher: classroom.holdingInstitution,
    url: classroom.sourceUrl,
    locator: classroom.sourceLocator,
    rightsNote: classroom.rightsStatement,
    verificationStatus: "verified",
  },
  {
    id: "source:residential-schools-nctr-history",
    kind: "museum-or-archive",
    title: "Residential School History",
    publisher: "Centre national pour la vérité et la réconciliation",
    url: "https://nctr.ca/education/residential-school-history/",
    locator: "Historique du système : séparation des enfants de leurs familles et cultures; objectif d’assimilation et de destruction des langues et cultures. Source de contextualisation et de vérification de la réponse attendue, non présentée comme un texte d’époque.",
    verificationStatus: "verified",
  },
] as const satisfies readonly ReferenceSource[];

export const RESIDENTIAL_SCHOOLS_ASSIMILATION_DOCUMENTS: LearningSessionDocument[] = [{
  id: "PIC-PENSIONNATS-SCOTT-1920",
  title: "L’objectif déclaré par un responsable des Affaires indiennes",
  typeLabel: "Déclaration de 1920 — extrait abrégé et adapté",
  dateLabel: "1920",
  authorLabel: sources[0].creator,
  institutionLabel: "Comité parlementaire sur la Loi sur les Indiens",
  sourceLabel: sources[0].locator,
  sourceUrls: [sources[0].url],
  rightsLabel: sources[0].rightsNote,
  editorialNote: "L’expression problème indien reflète la politique discriminatoire de l’auteur. Ce texte présente l’objectif des autorités, et non le point de vue des Premières Nations.",
  content: {
    kind: "historical_excerpt",
    adapted: true,
    excerpt: "Je veux faire disparaître le problème indien. […] Cela a toujours été l’objectif de l’éducation des Indiens. […] Notre objectif est de continuer jusqu’à ce qu’il ne reste plus un seul membre des Premières Nations qui n’ait été absorbé dans la société dominante.",
  },
  historicalKnowledgeIds: [knowledgeHeadingId],
  intellectualOperationIds: [operationId],
}];

export const RESIDENTIAL_SCHOOLS_ASSIMILATION_QUESTION = {
  schemaVersion: 1,
  id: "question:politique-interieure-canadienne:pensionnats-assimilation-1896-1945",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: `reference-card:${knowledgeHeadingId}`,
  historicalRecordId: `historical-record:${knowledgeHeadingId}`,
  status: "ready-for-review",
  format: "document-interpretation",
  prompt: "Explique comment une pratique des pensionnats vise à transformer le mode de vie des enfants des Premières Nations entre 1896 et 1945.",
  instruction: "Relie une pratique à l’objectif poursuivi par les autorités.",
  expectedAnswer: "Les autorités cherchent à assimiler les enfants des Premières Nations. Par exemple, elles les éloignent de leur famille pour affaiblir la transmission des traditions. Accepter aussi l’imposition de la religion chrétienne pour remplacer les croyances des enfants, ou l’usage imposé de l’anglais ou du français pour remplacer leur langue. Un seul lien compréhensible, même implicite, suffit. Ne pas exiger le terme assimilation, un deuxième exemple ou deux références. Scott expose l’objectif des autorités. À Fort George, au Québec, la présence d’une religieuse portant une croix illustre la place du christianisme dans la classe. Les mains jointes ne suffisent pas à prouver qu’une prière est en cours. L’image ne prouve à elle seule ni l’interdiction d’une langue ni les sentiments des enfants. Distinguer la volonté des autorités des effets réels. Éviter toute suggestion d’adhésion volontaire ou de disparition des cultures des Premières Nations.",
  historicalDocumentIds: ["PIC-PENSIONNATS-SCOTT-1920", classroom.id],
  commonErrors: ["Décrire la classe sans expliquer l’objectif de transformation culturelle.", "Présenter l’assimilation comme un choix volontaire des enfants ou des familles.", "Affirmer que les cultures des Premières Nations ont disparu.", "Déduire de la seule posture des enfants qu’ils récitent une prière.", "Déduire les sentiments des enfants ou l’ensemble des pratiques du système à partir de la seule photo."],
  distractors: [],
  operationId,
  sourceIds: sources.map(({ id }) => id),
  sourceCatalog: sources,
  rationale: "Section A, période 1896–1945. Relier la politique fédérale d’assimilation aux pratiques scolaires à partir d’une déclaration officielle de 1920 et d’une photographie du pensionnat catholique de Fort George en 1939. Le vocabulaire discriminatoire est contextualisé, la parole des autorités est distinguée de celle des enfants, et l’objectif est distingué des effets réels. La notion de politique intérieure canadienne permet de conserver le rattachement à la période demandée; cette question ne déplace pas la notion officielle Pensionnats indiens au Québec de la période 1945–1980.",
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true, approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;
