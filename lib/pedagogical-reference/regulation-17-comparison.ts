import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "politique-interieure-canadienne";
const operationId = "differences_and_similarities";
const sources = [
  {
    id: "document-source:PIC-R17-REGLEMENT-1912",
    kind: "government",
    title: "Règlement 17, article 3 (1), version de 1912",
    creator: "Ministère de l’Éducation de l’Ontario",
    publisher: "Texte reproduit dans les Débats de la Chambre des communes, mai 1916; transcription LiPaD",
    publicationYear: 1912,
    url: "https://www.lipad.ca/full/1916/05/10/5/",
    locator: "Reproduction du texte original de 1912, article 3 (1), sous le titre The use of French for Instruction and Communication. Traduction adaptée en quatre phrases. Form I est explicité comme les deux premières années du primaire. L’exception temporaire de l’année scolaire 1912-1913 est conservée. Seule la disposition citée est adaptée, sans les commentaires du député.",
    rightsNote: "Disposition réglementaire de 1912 du domaine public, reproduite au Parlement en 1916. Traduction adaptée pour le secondaire 4.",
    verificationStatus: "verified",
  },
  {
    id: "document-source:PIC-R17-BELCOURT-1916",
    kind: "museum-or-archive",
    title: "Bilingualism : discours au Quebec Canadian Club",
    creator: "Napoléon-Antoine Belcourt",
    publisher: "The Telegraph Printing Co., Québec, 1916; numérisation Project Gutenberg",
    publicationYear: 1916,
    url: "https://www.gutenberg.org/files/25040/25040-h/25040-h.htm",
    locator: "Discours du 28 mars 1916, p. 3 et 10 : jugement sur la suppression progressive du français, langue comme droit naturel et comparaison avec la minorité anglophone du Québec. Extrait traduit et adapté; passage intermédiaire omis avec […]. L’intention attribuée au Règlement 17 est l’interprétation de Belcourt, non une déclaration du gouvernement.",
    rightsNote: "Discours de 1916 du domaine public. Extrait abrégé, traduit et adapté pour le secondaire 4.",
    verificationStatus: "verified",
  },
] as const satisfies readonly ReferenceSource[];

const tags = { historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId] };

export const REGULATION_17_COMPARISON_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...tags,
    id: "PIC-R17-REGLEMENT-1912",
    title: "Les limites imposées par le gouvernement ontarien",
    typeLabel: "Règlement de 1912 — extrait traduit et adapté",
    dateLabel: "1912 · texte reproduit en 1916",
    authorLabel: "Ministère de l’Éducation de l’Ontario",
    sourceLabel: sources[0].locator,
    sourceUrls: [sources[0].url],
    rightsLabel: sources[0].rightsNote,
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "Lorsque c’est nécessaire pour les élèves francophones, le français peut servir de langue d’enseignement et de communication. Cet usage ne doit toutefois pas se poursuivre après les deux premières années du primaire. Une exception est prévue pour l’année scolaire 1912-1913. Elle concerne les élèves plus avancés qui ne comprennent et ne parlent pas encore suffisamment l’anglais.",
    },
  },
  {
    ...tags,
    id: "PIC-R17-BELCOURT-1916",
    title: "La défense du français par Napoléon-Antoine Belcourt",
    typeLabel: "Discours — extrait abrégé, traduit et adapté",
    dateLabel: "28 mars 1916",
    authorLabel: "Napoléon-Antoine Belcourt",
    institutionLabel: "Discours au Quebec Canadian Club",
    sourceLabel: sources[1].locator,
    sourceUrls: [sources[1].url],
    rightsLabel: sources[1].rightsNote,
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "Le Règlement 17 vise à faire disparaître progressivement le français des écoles primaires de l’Ontario. […] La langue est un droit naturel qui appartient à chaque personne. Si l’on peut nous enlever le droit d’utiliser le français dans nos écoles en Ontario, rien n’empêcherait le Québec d’interdire l’anglais dans ses écoles. Une telle situation serait inconcevable au Québec.",
    },
  },
];

export const REGULATION_17_COMPARISON_QUESTION = {
  schemaVersion: 1,
  id: "question:politique-interieure-canadienne:reglement-17-positions",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: `reference-card:${knowledgeHeadingId}`,
  historicalRecordId: `historical-record:${knowledgeHeadingId}`,
  status: "ready-for-review",
  format: "document-interpretation",
  prompt: "Compare les positions des défenseurs de l’enseignement en français et du gouvernement ontarien concernant le Règlement 17.",
  instruction: "Présente la position de chacun et fais ressortir ce qui les oppose.",
  expectedAnswer: "Le gouvernement ontarien limite l’usage du français comme langue d’enseignement, alors que ses défenseurs veulent conserver le droit d’étudier en français. Une comparaison courte qui attribue les deux positions suffit. Le Règlement 17 restreint normalement cet usage aux deux premières années du primaire. La limite précise, l’exception de 1912-1913, le nom de Belcourt et son argument du droit naturel sont facultatifs. Une seule position ou la simple mention d’un désaccord reste incomplète. Ne pas confondre une restriction de la langue d’enseignement avec une interdiction générale de parler ou d’étudier le français. Belcourt dénonce un risque de disparition progressive. Il ne rejette pas l’apprentissage de l’anglais et son exemple au Québec est hypothétique.",
  historicalDocumentIds: REGULATION_17_COMPARISON_DOCUMENTS.map(({ id }) => id),
  commonErrors: [
    "Décrire une seule position sans la comparer à celle de l’autre acteur.",
    "Dire seulement que les deux groupes ne sont pas d’accord, sans préciser sur quoi.",
    "Affirmer que les défenseurs du français rejettent l’apprentissage de l’anglais.",
    "Présenter le règlement comme une interdiction absolue de parler français partout et à tous les niveaux.",
    "Présenter le jugement de Belcourt sur l’élimination du français comme une déclaration explicite du gouvernement.",
    "Affirmer que le Québec interdit réellement l’anglais dans ses écoles, alors que Belcourt formule une comparaison hypothétique.",
  ],
  distractors: [],
  operationId,
  sourceIds: sources.map(({ id }) => id),
  sourceCatalog: sources,
  rationale: "Section A, période 1896-1945, notion Politique intérieure canadienne, précision Minorité franco-catholique. Deux textes primaires de quatre phrases présentent les positions à comparer : l’article 3 (1) du Règlement 17 dans sa version de 1912 et le discours de Belcourt du 28 mars 1916. Le premier fixe les restrictions et leur exception temporaire; le second défend la langue comme droit naturel et critique ces restrictions. La traduction et les adaptations sont signalées, et le jugement de l’opposant est distingué du contenu réglementaire.",
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true, approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;
