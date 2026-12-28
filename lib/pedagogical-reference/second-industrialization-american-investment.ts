import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";
import { INDUSTRIAL_LOCATION_DOCUMENTS, INDUSTRIAL_LOCATION_QUESTION } from "./second-industrialization-location.ts";

const knowledgeHeadingId = "deuxieme-phase-d-industrialisation";
const operationId = "causes_and_consequences";
const [powerStation] = INDUSTRIAL_LOCATION_DOCUMENTS;
const [powerStationSource] = INDUSTRIAL_LOCATION_QUESTION.sourceCatalog;
const report = {
  id: "document-source:IND2-ALCOA-SAGUENAY",
  kind: "government",
  title: "Manufactures of the Non-Ferrous Metals in Canada, 1925",
  creator: "Bureau fédéral de la statistique",
  publisher: "Gouvernement du Canada",
  url: "https://publications.gc.ca/collections/collection_2017/statcan/41-D-22/CS41-D-22-1925-eng.pdf#page=35",
  locator: "Bureau fédéral de la statistique, Manufactures of the Non-Ferrous Metals in Canada, rapport sur 1925, chap. II, « Aluminium and Aluminiumware », p. 35, paragraphe sur l’Aluminium Company of America.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

export const ALCOA_SAGUENAY_DOCUMENT: LearningSessionDocument = {
  id: "IND2-ALCOA-SAGUENAY",
  historicalKnowledgeIds: [knowledgeHeadingId],
  intellectualOperationIds: [operationId],
  title: "Une nouvelle aluminerie sur le Saguenay",
  typeLabel: "Rapport du gouvernement canadien",
  dateLabel: "Rapport sur 1925",
  institutionLabel: report.creator,
  sourceLabel: report.locator,
  sourceUrls: [report.url, "https://publications.gc.ca/site/fra/9.829499/publication.html"],
  rightsLabel: "Rapport fédéral du domaine public au Canada. Traduction et adaptation de Socrato. […] signale une coupure et les autres crochets, une précision.",
  content: {
    kind: "historical_excerpt",
    adapted: true,
    excerpt: "En 1925, seule l’usine de Shawinigan produit de l’aluminium à partir du minerai au Canada. Cette année-là, la filiale canadienne de l’entreprise américaine Alcoa commence à construire une autre aluminerie au bord du Saguenay. […] À cet endroit, on peut produire de l’électricité à peu de frais. Les navires de haute mer peuvent aussi remonter le Saguenay pendant sept ou huit mois par année. Ils pourront ainsi transporter la bauxite [le minerai dont on tire l’aluminium] de l’Amérique du Sud jusqu’à l’usine.",
  },
};

export const AMERICAN_ALUMINUM_INVESTMENT_QUESTION = {
  schemaVersion: 1,
  id: "question:deuxieme-phase-d-industrialisation:aluminium-entreprises-americaines",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: `reference-card:${knowledgeHeadingId}`,
  historicalRecordId: `historical-record:${knowledgeHeadingId}`,
  status: "ready-for-review",
  format: "document-interpretation",
  operationId,
  prompt: "Pourquoi les entreprises américaines choisissent-elles le Québec pour produire de l’aluminium?",
  instruction: "Explique un avantage que le Québec offre à ces entreprises durant la deuxième phase d’industrialisation.",
  expectedAnswer: "La production d’aluminium exige beaucoup d’électricité. Au Québec, les entreprises ont accès à de l’hydroélectricité à faible coût, ce qui réduit leurs dépenses de production. Autre explication possible pour le Saguenay : les navires peuvent remonter la rivière et acheminer la bauxite importée jusqu’au site industriel, ce qui facilite l’approvisionnement de l’usine. Une seule de ces explications suffit. Si l’élève évoque le transport, faire préciser ce que les bateaux apportent à l’usine. Ne pas lui réclamer ensuite un argument sur le coût de l’électricité. La bauxite est importée.",
  historicalDocumentIds: [powerStation.id, ALCOA_SAGUENAY_DOCUMENT.id],
  commonErrors: [
    "Confondre l’énergie fournie par les cours d’eau avec la matière première importée.",
    "Affirmer que les entreprises s’installent au Québec pour y extraire la bauxite.",
    "Situer les centrales de Shawinigan sur le Saguenay.",
  ],
  distractors: [],
  sourceIds: [powerStationSource.id, report.id],
  sourceCatalog: [powerStationSource, report],
  rationale: "Déterminer une cause du choix d’un lieu de production par une entreprise américaine. La photographie illustre l’équipement hydroélectrique en Mauricie. Le rapport explique le choix d’un autre site, au Saguenay, et permet de distinguer approvisionnement en énergie et importation du minerai.",
  review: {
    documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true,
    approvedBy: null, approvedVersion: null, approvedAt: null,
  },
} as const satisfies ApprovedQuestion;
