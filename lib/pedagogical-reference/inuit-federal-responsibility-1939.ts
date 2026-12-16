import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "politique-interieure-canadienne";
const operationId = "causes_and_consequences";
const sources = [
  {
    id: "source:inuit-judgment-1939",
    kind: "government",
    title: "Reference as to whether the term Indians includes Eskimo inhabitants of the Province of Quebec",
    creator: "Cour suprême du Canada",
    publisher: "Recueil des arrêts de la Cour suprême du Canada; copie conservée par le Centre for Indigenous Accountability",
    publicationYear: 1939,
    url: "https://caid.ca/EskDec1939.pdf",
    locator: "[1939] R.C.S. 104, 1939 CanLII 22 (CSC), 5 avril 1939. Page 119 (page 16 du PDF), premier paragraphe des motifs du juge Patrick Kerwin : réponse affirmative, autorité du Parlement fédéral sur tous les peuples autochtones des territoires de la Confédération et absence des Inuit dans les provinces fondatrices. Quatre phrases traduites et adaptées en français actuel. La première explicite la réponse affirmative en reprenant la question du renvoi; la troisième explicite son application aux Inuit. Le terme Indiens est conservé uniquement comme catégorie juridique historique.",
    rightsNote: "Jugement de 1939; reproduction permise conformément au Décret sur la reproduction de la législation fédérale. Traduction pédagogique non officielle, adaptée et abrégée.",
    verificationStatus: "verified",
  },
  {
    id: "source:inuit-fort-ross-1938",
    kind: "museum-or-archive",
    title: "Patsy Klengenberg and family at Fort Ross, Nunavut",
    creator: "D. L. McKeand",
    publisher: "Bibliothèque et Archives Canada; reproduction Wikimedia Commons",
    publicationYear: 1938,
    url: "https://commons.wikimedia.org/wiki/File:Patsy_Klengenberg_and_family_at_Fort_Ross,_Nunavut.jpg",
    locator: "Photographie du 31 août 1938, Fort Ross, île Somerset, alors Territoires du Nord-Ouest, aujourd’hui Nunavut. Publication BAC sur Flickr, identifiant 34252942181. La date de 2006 dans les métadonnées correspond à la numérisation, non à la prise de vue.",
    rightsNote: "D. L. McKeand / Bibliothèque et Archives Canada. CC BY 2.0 : https://creativecommons.org/licenses/by/2.0/ . Image reproduite sans recadrage ni retouche.",
    verificationStatus: "verified",
  },
] as const satisfies readonly ReferenceSource[];
const tags = { historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId] };

export const INUIT_FEDERAL_RESPONSIBILITY_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...tags,
    id: "PIC-INUIT-JUGEMENT-1939",
    title: "La reconnaissance de la responsabilité fédérale envers les Inuit",
    typeLabel: "Jugement — extrait traduit et adapté",
    dateLabel: "5 avril 1939",
    authorLabel: "Patrick Kerwin, juge de la Cour suprême du Canada",
    sourceLabel: sources[0].locator,
    sourceUrls: [sources[0].url],
    rightsLabel: sources[0].rightsNote,
    editorialNote: "Le mot Indiens est ici un terme juridique de la Constitution de 1867. Son emploi dans ce jugement ne confond pas l’identité des Inuit avec celle des Premières Nations.",
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "Les Inuit sont compris dans le terme « Indiens » utilisé dans la Constitution. Le Parlement du Canada a reçu le pouvoir de faire des lois sur les « Indiens et les terres réservées pour les Indiens ». Ce pouvoir devait s’étendre à tous les peuples autochtones des territoires de la Confédération, y compris les Inuit. Le fait que les Inuit ne vivaient pas dans les provinces qui formaient d’abord le Canada ne change rien à cette conclusion.",
    },
  },
  {
    ...tags,
    id: "PIC-INUIT-FORT-ROSS-1938",
    title: "Une famille inuite à Fort Ross",
    typeLabel: "Photographie historique",
    dateLabel: "31 août 1938",
    authorLabel: sources[1].creator,
    institutionLabel: "Bibliothèque et Archives Canada",
    sourceLabel: sources[1].locator,
    sourceUrls: [sources[1].url, "https://www.flickr.com/photos/lac-bac/34252942181/", "https://creativecommons.org/licenses/by/2.0/"],
    rightsLabel: sources[1].rightsNote,
    content: {
      kind: "historical_image",
      localSrc: "/historical-documents/inuit-fort-ross-1938.jpg",
      alt: "Patsy Klengenberg et deux membres de sa famille se tiennent sur le rivage de Fort Ross, devant de la glace, le 31 août 1938.",
      description: "Photographie de Patsy Klengenberg et de sa famille à Fort Ross, dans l’Arctique canadien, peu avant le jugement de 1939. Elle situe les populations concernées dans leur contexte historique; elle ne montre pas une conséquence du jugement.",
      visibleCaption: "Patsy Klengenberg et sa famille à Fort Ross, dans les Territoires du Nord-Ouest (aujourd’hui le Nunavut), le 31 août 1938. D. L. McKeand / Bibliothèque et Archives Canada · CC BY 2.0.",
    },
  },
];

export const INUIT_FEDERAL_RESPONSIBILITY_QUESTION = {
  schemaVersion: 1,
  id: "question:politique-interieure-canadienne:inuit-responsabilite-federale-1939",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: `reference-card:${knowledgeHeadingId}`,
  historicalRecordId: `historical-record:${knowledgeHeadingId}`,
  status: "ready-for-review",
  format: "document-interpretation",
  prompt: "Quelle conséquence la décision de la Cour suprême de 1939 a-t-elle sur le partage des responsabilités envers les Inuit au Canada?",
  instruction: "Indique ce que la décision confirme au sujet de la responsabilité envers les Inuit.",
  expectedAnswer: "La Cour suprême confirme que le Parlement fédéral a le pouvoir de faire des lois concernant les Inuit. Accepter « Ottawa est responsable des Inuit » ou une formulation équivalente. Même si l’élève écrit « devient responsable », reconnaître le sens juste. La décision clarifie une compétence constitutionnelle déjà prévue au paragraphe 91(24). Elle ne transfère pas un pouvoir jusque-là attribué au Québec. Elle ne change pas l’identité des Inuit, ne leur applique pas automatiquement toute la Loi sur les Indiens et ne garantit pas immédiatement des services précis. La photo de Fort Ross date de 1938 et illustre le contexte. Seul le jugement renseigne sur la compétence confirmée.",
  historicalDocumentIds: INUIT_FEDERAL_RESPONSIBILITY_DOCUMENTS.map(({ id }) => id),
  commonErrors: ["Attribuer la responsabilité au gouvernement du Québec plutôt qu’au fédéral.", "Affirmer que la décision transforme l’identité des Inuit en celle des Premières Nations.", "Affirmer que toute la Loi sur les Indiens s’applique automatiquement aux Inuit.", "Déduire de la décision la création immédiate de services précis, sans autre preuve."],
  distractors: [],
  operationId,
  sourceIds: sources.map(({ id }) => id),
  sourceCatalog: sources,
  rationale: "Question de section A pour la période 1896–1945 : déterminer une conséquence de l’arrêt de 1939 sur la compétence fédérale envers les Inuit. Un extrait du jugement sert de preuve, accompagné d’une photographie de 1938 pour le contexte. Distinguer la clarification constitutionnelle des politiques concrètes ultérieures et ne pas confondre les identités inuit et des Premières Nations.",
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true, approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;
