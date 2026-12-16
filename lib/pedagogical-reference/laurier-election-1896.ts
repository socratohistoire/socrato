import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "politique-interieure-canadienne";
const sources = [
  {
    id: "source:PIC-LAURIER-MINISTERES",
    kind: "government",
    title: "Les ministères et premiers ministres du Canada depuis 1867",
    creator: "Chambre des communes du Canada",
    publisher: "Chambre des communes du Canada",
    publicationYear: 2025,
    url: "https://www.noscommunes.ca/procedure-et-les-usages-4/app06-f.html",
    locator: "Annexe 6, troisième à huitième ministères : gouvernements conservateurs de 1878 à 1896, défaite de Tupper à l’élection du 23 juin 1896 et ministère libéral de Laurier du 11 juillet 1896 au 6 octobre 1911.",
    verificationStatus: "verified",
  },
  {
    id: "source:PIC-LAURIER-ELECTION",
    kind: "reference-work",
    title: "Élections fédérales de 1896",
    creator: "Dictionnaire biographique du Canada",
    publisher: "Université Laval et University of Toronto",
    url: "https://www.biographi.ca/fr/topics/topic-match-list.php?id=1801",
    locator: "Dossier thématique sur les élections de juin 1896 : opposition entre les conservateurs de Charles Tupper et les libéraux de Wilfrid Laurier; accession du premier Canadien français à la fonction de premier ministre du Canada.",
    verificationStatus: "verified",
  },
  {
    id: "document-source:PIC-LAURIER-PREMIER-1900",
    kind: "museum-or-archive",
    title: "A Man of To-day — Sir Wilfrid Laurier",
    creator: "Auteur non identifié",
    publisher: "South Canterbury Times; exemplaire numérisé par la Bibliothèque nationale de Nouvelle-Zélande",
    publicationYear: 1900,
    url: "https://paperspast.natlib.govt.nz/newspapers/SCANT19000602.2.32.5",
    locator: "South Canterbury Times, 2 juin 1900, article A Man of To-day, début du portrait de Laurier : premier Canadien français à accéder à la fonction de premier ministre en 1896 et naissance à Saint-Lin. Extrait abrégé, traduit et adapté. La coupure omet le jugement impérialiste du journaliste. L’article contient ailleurs des erreurs biographiques qui ne sont pas reprises.",
    rightsNote: "Article de presse de 1900 du domaine public, conservé dans Papers Past. Traduction adaptée pour le secondaire 4; coupure signalée par […].",
    verificationStatus: "verified",
  },
  {
    id: "document-source:PIC-LAURIER-PORTRAIT-1906",
    kind: "museum-or-archive",
    title: "The Honourable Sir Wilfrid Laurier. Photo C",
    creator: "William James Topley",
    publisher: "British Library, Canadian Copyright Collection; Wikimedia Commons",
    publicationYear: 1906,
    url: "https://commons.wikimedia.org/wiki/File:The_Honourable_Sir_Wilfrid_Laurier_Photo_C_(HS85-10-16873)_-_medium_crop.jpg",
    locator: "British Library, HS85/10/16873, photographie de 1906, version recadrée medium crop, 1 662 × 2 374 pixels. Fiche Commons : domaine public au Canada et aux États-Unis.",
    rightsNote: "Domaine public au Canada et aux États-Unis. William James Topley / British Library, HS85/10/16873, via Wikimedia Commons.",
    verificationStatus: "verified",
  },
] as const satisfies readonly ReferenceSource[];

const documentTags = {
  historicalKnowledgeIds: [knowledgeHeadingId],
  intellectualOperationIds: ["changes_and_continuities"],
};

export const LAURIER_ELECTION_1896_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...documentTags,
    id: "PIC-LAURIER-PREMIER-1900",
    title: "Une première dans l’histoire politique du Canada",
    typeLabel: "Journal de 1900 — extrait traduit et adapté",
    dateLabel: "2 juin 1900",
    authorLabel: "South Canterbury Times, auteur non identifié",
    sourceLabel: sources[2].locator,
    sourceUrls: [sources[2].url],
    rightsLabel: sources[2].rightsNote,
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "Sir Wilfrid Laurier est un Canadien français. Il est le premier Canadien français à atteindre le poste de premier ministre du pays. Il a accédé à cette fonction en 1896, après la démission de Charles Tupper. […] Il est né à Saint-Lin, au Québec, le 20 novembre 1841.",
    },
  },
  {
    ...documentTags,
    id: "PIC-LAURIER-PORTRAIT-1906",
    title: "Portrait de Wilfrid Laurier",
    typeLabel: "Photographie d’époque",
    dateLabel: "1906",
    authorLabel: "William James Topley",
    institutionLabel: "British Library, HS85/10/16873",
    sourceLabel: "William James Topley, Portrait de Wilfrid Laurier, 1906. British Library, HS85/10/16873. Domaine public; via Wikimedia Commons.",
    sourceUrls: [sources[3].url],
    rightsLabel: sources[3].rightsNote,
    content: {
      kind: "historical_image",
      localSrc: "/historical-documents/laurier-topley-1906.jpg",
      alt: "Portrait photographique en noir et blanc de Wilfrid Laurier, les cheveux blancs, vêtu d’un costume sombre et d’un col blanc.",
      description: "Wilfrid Laurier photographié en 1906, durant son mandat de premier ministre. Ce portrait est postérieur à son arrivée au pouvoir en 1896.",
      visibleCaption: "Wilfrid Laurier, photographié en 1906 par William James Topley.",
    },
  },
];

export const LAURIER_ELECTION_1896_QUESTION = {
  schemaVersion: 1,
  id: "question:politique-interieure-canadienne:election-laurier-1896",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: `reference-card:${knowledgeHeadingId}`,
  historicalRecordId: `historical-record:${knowledgeHeadingId}`,
  status: "ready-for-review",
  format: "document-interpretation",
  prompt: "En quoi l’arrivée de Wilfrid Laurier à la tête du gouvernement canadien en 1896 constitue-t-elle une première?",
  instruction: "Indique ce qui distingue Laurier des premiers ministres qui l’ont précédé.",
  expectedAnswer: "Wilfrid Laurier est le premier Canadien français à devenir premier ministre du Canada. Accepter aussi « C’est la première fois qu’un francophone dirige le gouvernement canadien » ou toute formulation équivalente, même très courte si la fonction est claire dans le contexte. Une seule idée suffit. Ne pas exiger les partis politiques, le nom du prédécesseur, une date, une citation ou une description de la photographie. Si l’élève indique seulement que Laurier devient premier ministre, l’amener à préciser ce qui est inédit.",
  historicalDocumentIds: LAURIER_ELECTION_1896_DOCUMENTS.map(({ id }) => id),
  commonErrors: [
    "Confondre le premier Canadien français à occuper ce poste avec le tout premier ministre du Canada.",
    "Présenter la victoire de 1896 comme la première victoire libérale au Canada.",
    "Mentionner seulement le changement de gouvernement sans préciser la première historique.",
  ],
  distractors: [],
  operationId: "changes_and_continuities",
  sourceIds: sources.map(({ id }) => id),
  sourceCatalog: sources,
  rationale: "Section A, ère libérale. Le journal de 1900 permet de relever ce qui distingue Laurier de ses prédécesseurs à partir de 1896. Le portrait de 1906 illustre le personnage.",
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true, approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;
