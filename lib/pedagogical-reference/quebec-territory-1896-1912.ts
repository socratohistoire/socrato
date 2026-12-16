import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";
import { REGULATION_17_COMPARISON_DOCUMENTS, REGULATION_17_COMPARISON_QUESTION } from "./regulation-17-comparison.ts";

const knowledgeHeadingId = "politique-interieure-canadienne";
const operationId = "changes_and_continuities";
const boundarySource = {
  id: "source:quebec-boundaries-1912",
  kind: "government",
  title: "Loi de l’extension des frontières de Québec, 1912",
  creator: "Parlement du Canada",
  publisher: "Statuts du Canada, 1912, chapitre 45; transcription Wikisource",
  publicationYear: 1912,
  url: "https://en.wikisource.org/wiki/Qu%C3%A9bec_Boundaries_Extension_Act,_1912",
  locator: "Article 2, première disposition et description territoriale. Quatre phrases traduites et adaptées : agrandissement, embouchure de la rivière Eastmain liée à la limite de 1898, côtes de la baie et du détroit d’Hudson et de la baie d’Ungava, incorporation du territoire. […] signale l’omission de la suite du parcours frontalier et des conditions. Les frontières avec le Labrador seront précisées en 1927; ne pas présenter le tracé de 1912 comme identique à celui d’aujourd’hui.",
  rightsNote: "Texte législatif canadien de 1912 du domaine public. Traduction et adaptation pédagogique non officielles.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;
const sources = [REGULATION_17_COMPARISON_QUESTION.sourceCatalog[0], boundarySource];
const tags = { historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId] };

export const QUEBEC_TERRITORY_1896_1912_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...REGULATION_17_COMPARISON_DOCUMENTS[0],
    ...tags,
    id: "PIC-TERRITOIRE-ENSEIGNEMENT-1912",
    title: "La langue d’enseignement dans les écoles de l’Ontario",
    dateLabel: "1912",
  },
  {
    ...tags,
    id: "PIC-TERRITOIRE-EXTENSION-1912",
    title: "Les limites de la province de Québec",
    typeLabel: "Loi — extrait traduit et adapté",
    dateLabel: "1912",
    authorLabel: boundarySource.creator,
    sourceLabel: boundarySource.locator,
    sourceUrls: [boundarySource.url],
    rightsLabel: boundarySource.rightsNote,
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "Les limites de la province de Québec sont agrandies pour inclure un territoire supplémentaire. La description de ce territoire commence à l’embouchure de la rivière Eastmain, dans la baie James, où se terminait à l’ouest la frontière nord établie en 1898. Elle se poursuit vers le nord et l’est, le long des côtes de la baie d’Hudson, du détroit d’Hudson et de la baie d’Ungava. […] Tout le territoire compris dans cette description est ajouté au Québec et fait partie de la province.",
    },
  },
];

export const QUEBEC_TERRITORY_1896_1912_QUESTION = {
  schemaVersion: 1,
  id: "question:politique-interieure-canadienne:territoire-quebec-1896-1912",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: `reference-card:${knowledgeHeadingId}`,
  historicalRecordId: `historical-record:${knowledgeHeadingId}`,
  status: "ready-for-review",
  format: "document-interpretation",
  prompt: "Comment le territoire du Québec change-t-il entre 1896 et 1912? Précise la direction du changement et appuie ta réponse sur un repère géographique du document pertinent.",
  instruction: "Décris le changement, sa direction et un repère géographique qui le situe.",
  expectedAnswer: "Le Québec s’agrandit vers le nord jusqu’au détroit d’Hudson. Une seule phrase suffit. Accepter aussi une extension vers le nord qui longe la baie d’Hudson ou atteint la baie d’Ungava. La rivière Eastmain ou la baie James sont recevables si elles servent à situer le point de départ de l’ancienne limite, par exemple « le Québec s’étend au nord de la rivière Eastmain ». Ne pas les présenter comme la nouvelle limite septentrionale. Accepter une direction implicite si le trajet de l’ancienne à la nouvelle limite la rend claire. Une extension aussi vers l’est peut être précisée. Ne pas exiger deux repères, les dates des deux agrandissements, une citation ou la justification du rejet du texte sur les écoles ontariennes. Le changement concerne une frontière provinciale à l’intérieur du Canada.",
  historicalDocumentIds: QUEBEC_TERRITORY_1896_1912_DOCUMENTS.map(({ id }) => id),
  commonErrors: [
    "Prendre la rivière Eastmain pour l’extrémité nord de la nouvelle limite.",
    "Situer l’agrandissement uniquement vers le sud ou vers l’ouest.",
    "Décrire une modification des écoles en Ontario.",
    "Confondre l’agrandissement du Québec avec celui du Canada ou le début du peuplement de ces terres.",
  ],
  distractors: [],
  operationId,
  sourceIds: sources.map(({ id }) => id),
  sourceCatalog: sources,
  rationale: "Section A, territoire canadien. L’élève distingue le texte pertinent et utilise la description de la frontière pour situer l’agrandissement. Un seul repère géographique appuyant le déplacement suffit.",
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true, approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;
