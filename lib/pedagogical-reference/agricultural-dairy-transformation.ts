import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "exploitations-agricoles";
const operationId = "causes_and_consequences";
const sources = [
  {
    id: "document-source:AGR-DAIRY-CONSERVATION",
    kind: "other",
    title: "Maison rustique du XIXe siècle, tome III",
    creator: "Ouvrage collectif sous la direction de Jacques Alexandre Bixio",
    publisher: "La Librairie agricole, Paris",
    publicationYear: 1844,
    url: "https://fr.wikisource.org/wiki/Maison_rustique_du_XIXe_siècle/éd._1844/Livre_4/ch._1",
    locator: "Livre IV, chapitre premier, « Du lait et de ses emplois », introduction, p. 1. Adaptation des paragraphes sur l’éloignement des centres de consommation et les produits « de garde ». Manuel français, et non témoignage d’une ferme québécoise.",
    verificationStatus: "verified",
  },
  {
    id: "document-source:AGR-DAIRY-LABELLE",
    kind: "other",
    title: "Considérations générales sur l’agriculture, la colonisation, le rapatriement et l’immigration",
    creator: "Antoine Labelle",
    publisher: "Département de l’agriculture et de la colonisation, Québec",
    publicationYear: 1888,
    url: "https://fr.wikisource.org/wiki/Considérations_générales_sur_l’agriculture,_la_colonisation,_le_rapatriement_et_l’immigration",
    locator: "Section I, « Agriculture », passages sur les 672 beurreries et fromageries, les exportations européennes et les marchés anglais et belges. Extrait abrégé et adapté, coupure indiquée par […]. Les montants et jugements sont ceux de Labelle en 1888.",
    verificationStatus: "verified",
  },
] as const satisfies readonly ReferenceSource[];

const documentTags = {
  historicalKnowledgeIds: [knowledgeHeadingId],
  intellectualOperationIds: [operationId],
};

export const AGRICULTURAL_DAIRY_TRANSFORMATION_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...documentTags,
    id: "AGR-DAIRY-CONSERVATION",
    title: "Les produits laitiers et l’éloignement des marchés",
    typeLabel: "Manuel agricole — extrait adapté",
    dateLabel: "1844",
    authorLabel: "Maison rustique du XIXe siècle, sous la direction de J. A. Bixio",
    sourceLabel: sources[0].locator,
    sourceUrls: [sources[0].url],
    rightsLabel: "Source primaire du domaine public. Manuel publié en France, adapté en français actuel pour le secondaire 4.",
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "Les cultivateurs installés près des villes ont avantage à y vendre leur lait frais. Ceux qui habitent plus loin ne peuvent pas se rendre aussi souvent aux marchés. Les mauvaises routes et les difficultés de transport les poussent à transformer leur lait en produits qui se conservent et peuvent voyager sur de longues distances. C’est le cas du beurre salé et de certains fromages.",
    },
  },
  {
    ...documentTags,
    id: "AGR-DAIRY-LABELLE",
    title: "Les débouchés pour les produits laitiers québécois",
    typeLabel: "Rapport — extrait abrégé et adapté",
    dateLabel: "1888",
    authorLabel: "Antoine Labelle",
    institutionLabel: "Département de l’agriculture et de la colonisation du Québec",
    sourceLabel: sources[1].locator,
    sourceUrls: [sources[1].url],
    rightsLabel: "Source primaire du domaine public. Extrait adapté en français actuel pour le secondaire 4, avec omission signalée par […].",
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "À mon avis, l’établissement des beurreries et des fromageries est l’amélioration agricole la plus importante réalisée dans la province de Québec. On en compte environ 672. […] Nous exportons vers l’Europe du beurre et du fromage pour une valeur de 8 millions de dollars. Nos fromages obtiennent des prix élevés sur les marchés anglais et belges.",
    },
  },
];

export const AGRICULTURAL_DAIRY_TRANSFORMATION_QUESTION = {
  schemaVersion: 1,
  id: "question:exploitations-agricoles:transformation-lait-beurre-fromage",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: "reference-card:exploitations-agricoles",
  historicalRecordId: "historical-record:exploitations-agricoles",
  status: "ready-for-review",
  format: "document-interpretation",
  prompt: "Pourquoi les agriculteurs font-ils transformer leur lait en beurre ou en fromage? Explique ta réponse à l’aide de deux éléments.",
  instruction: "Situe ta réponse au Québec durant la période 1840–1896.",
  expectedAnswer: "Deux éléments expliqués sont attendus. 1. Le lait frais se conserve peu de temps. Sa transformation, notamment en beurre salé ou en fromage de garde, permet de conserver les produits plus longtemps et facilite leur transport sur de plus longues distances. 2. Les agriculteurs peuvent ainsi vendre leur production sur des marchés plus éloignés, notamment européens et britanniques, où existe une demande pour le beurre et le fromage, ce qui leur procure des revenus. Accepter des formulations équivalentes. La conservation et le transport constituent ici un même élément matériel, tandis que les débouchés et les revenus constituent l’élément économique : ne pas compter deux fois une seule idée reformulée. Ne pas exiger les chiffres de Labelle, les destinations belges, ni un procédé de fabrication. Ne pas affirmer que tout fromage ou tout beurre se conserve indéfiniment, que tout le beurre est exporté, ou que la vente du lait frais disparaît. Les fabriques peuvent aussi recevoir le lait de plusieurs fermes. Les appréciations de rentabilité du rapport restent le point de vue de Labelle. Une formulation courte combinant une conservation plus longue et la vente sur un marché demandeur suffit : les faits peuvent être intégrés aux deux raisons sans citations séparées.",
  historicalDocumentIds: AGRICULTURAL_DAIRY_TRANSFORMATION_DOCUMENTS.map(({ id }) => id),
  commonErrors: [
    "Nommer le beurre et le fromage sans expliquer l’intérêt de transformer le lait.",
    "Donner deux formulations du même élément sans évoquer un second motif distinct.",
    "Affirmer que la transformation évite toute détérioration ou rend toute réfrigération inutile.",
    "Présenter le manuel français de 1844 comme une observation directe d’une ferme québécoise.",
  ],
  distractors: [],
  operationId,
  sourceIds: sources.map(({ id }) => id),
  sourceCatalog: sources,
  rationale: "La précision historique Production laitière est abordée par deux sources contemporaines complémentaires. Le manuel français expose l’intérêt de conserver et transporter certains produits transformés. Le rapport québécois de Labelle documente les débouchés économiques en 1888. Les extraits sont identifiés comme adaptés et le pays d’origine du manuel est précisé. Deux explications distinctes sont évaluées sans imposer une réponse de développement.",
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
