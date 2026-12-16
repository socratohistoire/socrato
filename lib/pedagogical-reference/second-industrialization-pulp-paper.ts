import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "deuxieme-phase-d-industrialisation";
const operationId = "causes_and_consequences";
const tags = { historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId] };
const photo = {
  id: "document-source:IND2-PAPIER-BILLOTS",
  kind: "museum-or-archive",
  title: "Hoisting logs from river for pulp and paper industry, Trois-Rivières(?), QC, ca. 1914",
  creator: "Harry Sutcliffe",
  publisher: "Musée McCord Stewart",
  url: "https://collections.musee-mccord-stewart.ca/en/objects/352026/hoisting-logs-from-river-for-pulp-and-paper-industry-trois",
  locator: "Harry Sutcliffe, vers 1914. Musée McCord Stewart, M2011.64.2.2.199.1. Don de Peter, Paul, Robert et Carolyn Sutcliffe. Le musée indique Trois-Rivières comme lieu possible.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;
const report = {
  id: "document-source:IND2-PAPIER-ENERGIE",
  kind: "government",
  title: "Canada 1931",
  creator: "Bureau fédéral de la statistique",
  publisher: "Gouvernement du Canada",
  publicationYear: 1931,
  url: "https://publications.gc.ca/collections/collection_2017/statcan/11-203/CS11-203-1931-eng.pdf#page=83",
  locator: "Bureau fédéral de la statistique, Canada 1931, p. 74, deuxième, troisième et quatrième paragraphes. Traduction et adaptation pédagogique de Socrato.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

export const PULP_PAPER_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...tags,
    id: "IND2-PAPIER-BILLOTS",
    title: "Des billots à l’entrée d’une usine de pâtes et papiers au Québec",
    typeLabel: "Photographie",
    dateLabel: "Vers 1914",
    authorLabel: photo.creator,
    institutionLabel: photo.publisher,
    sourceLabel: photo.locator,
    sourceUrls: [photo.url],
    rightsLabel: "Domaine public selon le Musée McCord Stewart. Reproduction intégrale.",
    content: {
      kind: "historical_image",
      localSrc: "/historical-documents/pates-papiers-sutcliffe-1914.jpg",
      alt: "Des billots flottent au premier plan. Un convoyeur incliné monte de la rivière jusqu’aux bâtiments de l’usine.",
      description: "Des billots sont retirés de la rivière pour alimenter une usine de pâtes et papiers au Québec.",
      visibleCaption: "Des billots sont retirés de la rivière pour alimenter une usine de pâtes et papiers au Québec.",
    },
  },
  {
    ...tags,
    id: "IND2-PAPIER-ENERGIE",
    title: "L’énergie dans les usines canadiennes",
    typeLabel: "Rapport gouvernemental",
    dateLabel: "1931",
    institutionLabel: report.creator,
    sourceLabel: report.locator,
    sourceUrls: [report.url],
    rightsLabel: "Publication fédérale du domaine public au Canada. Traduction et adaptation pédagogique de Socrato. […] indique une coupure.",
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "L’industrie des pâtes et papiers possède ses propres installations hydrauliques. Toutefois, celles-ci ne suffisent pas à répondre à tous ses besoins. Elle achète donc de grandes quantités d’électricité à prix abordable auprès des centrales hydroélectriques. […] Cette énergie est utilisée pour actionner les machines et produire de la vapeur.",
    },
  },
];

export const PULP_PAPER_QUESTION = {
  schemaVersion: 1,
  id: "question:deuxieme-phase-d-industrialisation:essor-pates-papiers",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: `reference-card:${knowledgeHeadingId}`,
  historicalRecordId: `historical-record:${knowledgeHeadingId}`,
  status: "ready-for-review",
  format: "document-interpretation",
  operationId,
  prompt: "Quels facteurs favorisent le développement de l’industrie des pâtes et papiers dans certaines régions du Québec au début du XXᵉ siècle? Explique ta réponse à l’aide de deux éléments.",
  instruction: "Explique comment chacun des deux facteurs favorise le développement de cette industrie.",
  expectedAnswer: "Les forêts abondantes fournissent aux usines le bois nécessaire à la fabrication de la pâte et du papier. L’accès à de grandes quantités d’hydroélectricité permet aux papeteries de faire fonctionner leurs machines et de produire de la vapeur. On accepte aussi le faible coût de l’électricité qui réduit les dépenses de production ou le flottage qui facilite le transport des billots jusqu’aux usines.",
  historicalDocumentIds: PULP_PAPER_DOCUMENTS.map(document => document.id),
  commonErrors: [
    "Nommer deux ressources sans expliquer à quoi elles servent.",
    "Présenter deux fois le même facteur, par exemple les arbres et le bois.",
    "Confondre le transport des billots sur l’eau et la production d’électricité.",
  ],
  distractors: [],
  sourceIds: [photo.id, report.id],
  sourceCatalog: [photo, report],
  rationale: "Interpréter la photographie pour comprendre l’approvisionnement en bois et le rapport pour relier les besoins énergétiques des papeteries aux avantages de leur implantation régionale.",
  review: {
    documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true,
    approvedBy: null, approvedVersion: null, approvedAt: null,
  },
} as const satisfies ApprovedQuestion;
