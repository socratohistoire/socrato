import type { HistoricalDocumentRecord } from "./historical-document.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";
import {
  GOVERNMENT_REVENUE_DOCUMENTS,
  MANITOBA_SCHOOLS_DOCUMENT,
  NEW_BRUNSWICK_SCHOOLS_DOCUMENT,
} from "./federal-provincial-relations-primary-documents.ts";
import {
  INTERPROVINCIAL_CONFERENCE_INVITATION_DOCUMENT,
  INTERPROVINCIAL_CONFERENCE_RESOLUTIONS_DOCUMENT,
  MACDONALD_CENTRAL_GOVERNMENT_DOCUMENT,
} from "./federal-provincial-relations-coverage-documents.ts";

function sourceFromDocument(document: HistoricalDocumentRecord, publicationYear: number): ReferenceSource {
  return {
    id: `document-source:${document.id}`,
    kind: "museum-or-archive",
    title: document.title,
    creator: document.creator,
    publisher: document.holdingInstitution,
    publicationYear,
    url: document.sourceUrl,
    locator: document.sourceLocator,
    rightsNote: document.rightsStatement,
    verificationStatus: "verified",
  };
}

const conferenceQuestionDocuments = [
  INTERPROVINCIAL_CONFERENCE_INVITATION_DOCUMENT,
  INTERPROVINCIAL_CONFERENCE_RESOLUTIONS_DOCUMENT,
] as const;

const federalismViewpointDocuments = [
  MACDONALD_CENTRAL_GOVERNMENT_DOCUMENT,
  INTERPROVINCIAL_CONFERENCE_RESOLUTIONS_DOCUMENT,
] as const;

const schoolCrisisDocuments = [
  NEW_BRUNSWICK_SCHOOLS_DOCUMENT,
  MANITOBA_SCHOOLS_DOCUMENT,
] as const;

export const INTERPROVINCIAL_CONFERENCE_CAUSES_CLAIMS_QUESTION = {
  schemaVersion: 1,
  id: "question:relations-federales-provinciales:document-interpretation-019",
  scope: "notional",
  knowledgeHeadingId: "relations-federales-provinciales",
  relatedKnowledgeHeadingIds: ["relations-federales-provinciales"],
  referenceCardId: "reference-card:relations-federales-provinciales",
  historicalRecordId: "historical-record:relations-federales-provinciales",
  status: "ready-for-review",
  format: "document-interpretation",
  prompt: "Quel est le motif qui amène Honoré Mercier, premier ministre du Québec, à convoquer la conférence interprovinciale de 1887? Présente également deux revendications défendues par les provinces.",
  instruction: "Dans le document 1, relève le conflit que Mercier veut éviter et le pouvoir fédéral qu’il remet en question. Dans le document 2, nomme deux changements réclamés par les délégués.",
  expectedAnswer: "Mercier convoque principalement la conférence pour que les provinces défendent ensemble leur autonomie face aux interventions du gouvernement fédéral, notamment son pouvoir de désavouer les lois provinciales. Deux revendications clairement appuyées par les documents sont de supprimer ce pouvoir de désaveu et d’augmenter les subventions annuelles versées aux provinces. Accepter toute réponse équivalente qui explique ce motif principal et nomme deux revendications présentes dans les extraits. Ne pas exiger que l’élève explique séparément le lien entre chaque revendication et un problème provincial.",
  historicalDocumentIds: conferenceQuestionDocuments.map(({ id }) => id),
  commonErrors: ["Nommer deux thèmes sans expliquer pourquoi ils conduisent à la conférence.", "Présenter les résolutions comme des lois déjà adoptées par le Parlement fédéral.", "Affirmer que Mercier cherche à séparer le Québec du Canada.", "Confondre suppression du désaveu et abolition du partage constitutionnel des compétences."],
  distractors: [],
  operationId: "causal_connections",
  sourceIds: conferenceQuestionDocuments.map(({ id }) => `document-source:${id}`),
  sourceCatalog: conferenceQuestionDocuments.map((document) => sourceFromDocument(document, 1887)),
  rationale: "La question fait relier les motifs annoncés par Mercier aux revendications constitutionnelle et financière adoptées par la conférence, deux précisions historiques qui n’étaient pas encore évaluées directement.",
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true, approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;

export const MACDONALD_MOWAT_FEDERALISM_COMPARISON_QUESTION = {
  schemaVersion: 1,
  id: "question:relations-federales-provinciales:document-interpretation-020",
  scope: "notional",
  knowledgeHeadingId: "relations-federales-provinciales",
  relatedKnowledgeHeadingIds: ["relations-federales-provinciales"],
  referenceCardId: "reference-card:relations-federales-provinciales",
  historicalRecordId: "historical-record:relations-federales-provinciales",
  status: "ready-for-review",
  format: "document-interpretation",
  prompt: "Compare les conceptions du fédéralisme défendues par John A. Macdonald et par les délégués de la conférence interprovinciale présidée par Oliver Mowat.",
  instruction: "Formule une différence centrale entre les deux conceptions. Appuie-la sur un élément du discours de Macdonald et un élément des résolutions collectives adoptées sous la présidence de Mowat.",
  expectedAnswer: "Opposer un centre fédéral fort chez Macdonald à une plus grande autonomie provinciale chez les délégués suffit, avec un élément de chaque texte : par exemple droits de souveraineté du centre sauf pouvoirs locaux versus refus du désaveu dans les domaines provinciaux. Ne pas exiger toutes les nuances, une conclusion répétitive ou la mention spontanée de l’identité locale si l’élève ne prétend pas que Macdonald supprime les provinces. La résolution de 1887 est collective, même si Mowat préside la conférence; ni lui ni les délégués ne réclament la disparition du fédéral.",
  historicalDocumentIds: federalismViewpointDocuments.map(({ id }) => id),
  commonErrors: ["Dire que Macdonald veut supprimer les provinces.", "Dire que Mowat refuse tout gouvernement fédéral.", "Comparer seulement les auteurs sans citer un indice de chaque texte.", "Présenter les résolutions collectives de la conférence comme les paroles personnelles exactes de Mowat."],
  distractors: [],
  operationId: "differences_and_similarities",
  sourceIds: federalismViewpointDocuments.map(({ id }) => `document-source:${id}`),
  sourceCatalog: [
    sourceFromDocument(MACDONALD_CENTRAL_GOVERNMENT_DOCUMENT, 1864),
    sourceFromDocument(INTERPROVINCIAL_CONFERENCE_RESOLUTIONS_DOCUMENT, 1887),
  ],
  rationale: "La comparaison oppose deux interprétations structurantes du fédéralisme canadien tout en conservant une nuance : Macdonald reconnaît des identités provinciales et le document 2 exprime la position collective des délégués réunis sous la présidence de Mowat.",
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true, approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;

export const REVENUE_PROVINCIAL_AUTONOMY_QUESTION = {
  schemaVersion: 1,
  id: "question:relations-federales-provinciales:document-interpretation-021",
  scope: "notional",
  knowledgeHeadingId: "relations-federales-provinciales",
  relatedKnowledgeHeadingIds: ["relations-federales-provinciales"],
  referenceCardId: "reference-card:relations-federales-provinciales",
  historicalRecordId: "historical-record:relations-federales-provinciales",
  status: "ready-for-review",
  format: "document-interpretation",
  prompt: "Explique comment la répartition des revenus entre Ottawa et les provinces peut limiter l’autonomie provinciale après 1867. Appuie ta réponse sur une recette fédérale et une ressource provinciale présentes dans les documents.",
  instruction: "Appuie ton explication sur les deux documents : utilise au moins une recette effectivement perçue par le gouvernement fédéral et un passage qui décrit les ressources des provinces.",
  expectedAnswer: "Relier les ressources fédérales, les ressources provinciales et une possible dépendance aux transferts suffit. Par exemple, Ottawa perçoit des douanes ou de l’accise; les provinces ont notamment la taxation directe, leurs ressources ou des subventions fédérales. Si leurs revenus propres ne suffisent pas à leurs responsabilités, elles ont besoin d’une aide d’Ottawa, ce qui peut limiter leur autonomie financière. Une recette fédérale réellement perçue et une ressource provinciale doivent être nommées; les montants précis sont facultatifs, et des arrondis fidèles sont acceptés. Les documents ne prouvent pas que toutes les provinces dépendent entièrement d’Ottawa ni qu’elles n’ont aucun pouvoir fiscal. Les recettes d’avril 1868 ne représentent pas le total annuel.",
  historicalDocumentIds: GOVERNMENT_REVENUE_DOCUMENTS.map(({ id }) => id),
  commonErrors: ["Comparer seulement les montants sans expliquer leur effet sur l’autonomie.", "Affirmer que les provinces ne possèdent aucune source de revenus.", "Présenter la taxation directe comme interdite au gouvernement fédéral.", "Traiter les trois recettes d’avril 1868 comme le budget annuel complet du Canada."],
  distractors: [],
  operationId: "relationships_between_facts",
  sourceIds: GOVERNMENT_REVENUE_DOCUMENTS.map(({ id }) => `document-source:${id}`),
  sourceCatalog: [
    sourceFromDocument(GOVERNMENT_REVENUE_DOCUMENTS[0], 1868),
    sourceFromDocument(GOVERNMENT_REVENUE_DOCUMENTS[1], 1867),
  ],
  rationale: "La question dépasse le simple classement des revenus : elle exige d’établir le lien entre capacité fiscale, transferts fédéraux et marge de manœuvre provinciale.",
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true, approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;

export const SCHOOL_CRISIS_COMPARISON_QUESTION = {
  schemaVersion: 1,
  id: "question:relations-federales-provinciales:document-interpretation-022",
  scope: "notional",
  knowledgeHeadingId: "relations-federales-provinciales",
  relatedKnowledgeHeadingIds: ["relations-federales-provinciales"],
  referenceCardId: "reference-card:relations-federales-provinciales",
  historicalRecordId: "historical-record:relations-federales-provinciales",
  status: "ready-for-review",
  format: "document-interpretation",
  prompt: "Compare la question des écoles catholiques au Nouveau-Brunswick et celle du Manitoba. Relève une ressemblance et une différence.",
  instruction: "Dégage une ressemblance et une différence pertinentes à partir des deux extraits; ne confonds pas le cadre juridique de 1870 et les mesures manitobaines ultérieures.",
  expectedAnswer: "Une ressemblance et une différence justes appuyées sur les documents suffisent. Ressemblance : les deux situations concernent les écoles catholiques, leur financement ou la tension entre décision provinciale et protection religieuse. Différence possible : au Nouveau-Brunswick, le texte décrit le retrait du financement public des écoles catholiques en 1871; au Manitoba, la loi de 1870 protège des droits scolaires confessionnels et prévoit un recours fédéral sous conditions. La date, le territoire ou le cadre légal différents constituent également une différence recevable; ne pas imposer la seule comparaison juridique détaillée. Le texte de 1870 n’expose pas lui-même la réforme manitobaine de 1890. La compétence provinciale et les droits confessionnels ne sont pas une garantie linguistique générale.",
  historicalDocumentIds: schoolCrisisDocuments.map(({ id }) => id),
  commonErrors: ["Confondre école non confessionnelle et interdiction totale de toute école catholique privée.", "Présenter les deux crises comme un seul événement survenu en 1890.", "Affirmer que l’éducation devient une compétence fédérale.", "Confondre droits religieux et droits linguistiques."],
  distractors: [],
  operationId: "differences_and_similarities",
  sourceIds: schoolCrisisDocuments.map(({ id }) => `document-source:${id}`),
  sourceCatalog: [
    sourceFromDocument(NEW_BRUNSWICK_SCHOOLS_DOCUMENT, 1873),
    sourceFromDocument(MANITOBA_SCHOOLS_DOCUMENT, 1870),
  ],
  rationale: "La comparaison met en relation deux crises scolaires au lieu de les traiter isolément et fait distinguer une ressemblance de fond d’une différence de cadre constitutionnel.",
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true, approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;

export const FEDERAL_PROVINCIAL_RELATIONS_COVERAGE_QUESTIONS = [
  INTERPROVINCIAL_CONFERENCE_CAUSES_CLAIMS_QUESTION,
  MACDONALD_MOWAT_FEDERALISM_COMPARISON_QUESTION,
  REVENUE_PROVINCIAL_AUTONOMY_QUESTION,
  SCHOOL_CRISIS_COMPARISON_QUESTION,
] as const satisfies readonly ApprovedQuestion[];
