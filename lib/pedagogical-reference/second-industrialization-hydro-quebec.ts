import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "deuxieme-phase-d-industrialisation";
const operationId = "changes_and_continuities";
const sources = [
  {
    id: "document-source:IND2-HQ-JOURNAL",
    kind: "other",
    title: "Législation bienfaisante pour notre province",
    publisher: "Le Travail",
    publicationYear: 1944,
    url: "https://www.csn.qc.ca/wp-content/uploads/archives/Travail_194404_Vol20No04.pdf#page=13",
    locator: "Le Travail, Montréal, avril 1944, vol. 20, nº 4, p. 13. Texte sans auteur nommé, portant la mention « Comm. ».",
    verificationStatus: "verified",
  },
  {
    id: "document-source:IND2-HQ-LOI",
    kind: "government",
    title: "Loi établissant la Commission hydroélectrique de Québec",
    publisher: "Gouvernement du Québec",
    publicationYear: 1944,
    url: "https://bibliotheque.assnat.qc.ca/DepotNumeriqueAPI/FichierStreaming?idFichier=118862",
    locator: "Statuts de la province de Québec, 1944, chapitre 22, sanctionné le 14 avril. Article 1 (chapitre 98A, articles 4, 5, 22 et 29), p. 102, 104 et 106.",
    verificationStatus: "verified",
  },
  {
    id: "document-source:IND2-HQ-BEAUHARNOIS",
    kind: "museum-or-archive",
    title: "La centrale hydroélectrique de Beauharnois en 1941",
    creator: "M. Deguise",
    publisher: "Bibliothèque et Archives nationales du Québec",
    publicationYear: 1941,
    url: "https://commons.wikimedia.org/wiki/File:Centrale_de_Beauharnois_-_1941.jpg",
    locator: "M. Deguise, 1941. BAnQ, E6, S7, SS1, P4934. Pour la légende, voir l’historique de la centrale publié par Hydro-Québec.",
    verificationStatus: "verified",
  },
] as const satisfies readonly ReferenceSource[];

const tags = { historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId] };
const caption = "En 1941, la centrale de Beauharnois alimente la région de Montréal en électricité. Elle est alors sous le contrôle d’une compagnie privée, la Montreal Light, Heat and Power.";

export const HYDRO_1944_DOCUMENTS = [
  {
    ...tags,
    id: "IND2-HQ-JOURNAL",
    title: "Le projet de loi sur l’électricité",
    typeLabel: "Article de journal",
    dateLabel: "Avril 1944",
    institutionLabel: sources[0].publisher,
    sourceLabel: sources[0].locator,
    sourceUrls: [sources[0].url],
    rightsLabel: "Article anonyme de 1944 du domaine public au Canada. Adaptation de Socrato. Les crochets signalent une coupure.",
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "Tout indique que le Québec aura bientôt sa propre commission d’électricité, comme l’Ontario. […] Jusqu’ici, l’exploitation de nos cours d’eau a profité à une grande entreprise qui détenait un monopole. Le projet de loi devrait permettre à la population de profiter de cette richesse.",
    },
  },
  {
    ...tags,
    id: "IND2-HQ-LOI",
    title: sources[1].title,
    typeLabel: "Loi du Québec",
    dateLabel: "14 avril 1944",
    institutionLabel: sources[1].publisher,
    sourceLabel: sources[1].locator,
    sourceUrls: [sources[1].url],
    rightsLabel: "Loi québécoise de 1944 du domaine public au Canada. Passages adaptés par Socrato. Les crochets signalent les coupures.",
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "Une commission appelée Hydro-Québec est créée. Ses dirigeants sont nommés par le gouvernement du Québec. […] Elle doit fournir de l’énergie aux municipalités, aux entreprises et aux citoyens aux tarifs les plus bas possibles, tout en assurant une saine gestion financière. […] Elle peut construire, acheter ou louer les installations nécessaires à ses activités.",
    },
  },
  {
    ...tags,
    id: "IND2-HQ-BEAUHARNOIS",
    title: "La centrale de Beauharnois",
    typeLabel: "Photographie",
    dateLabel: "1941",
    authorLabel: sources[2].creator,
    institutionLabel: sources[2].publisher,
    sourceLabel: sources[2].locator,
    sourceUrls: [sources[2].url, "https://www.hydroquebec.com/visites-installations/visites-grand-public/beauharnois-monteregie.html"],
    rightsLabel: "Photographie du domaine public au Canada, reproduite intégralement. Légende de Socrato.",
    content: {
      kind: "historical_image",
      localSrc: "/historical-documents/centrale-beauharnois-1941.jpg",
      alt: "De nombreuses lignes électriques partent du toit de la centrale. L’eau ressort par une série d’arches au pied du bâtiment.",
      description: caption,
      visibleCaption: caption,
    },
  },
] satisfies LearningSessionDocument[];

export const HYDRO_1944_QUESTION = {
  schemaVersion: 1,
  id: "question:deuxieme-phase-d-industrialisation:hydro-quebec-1944",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: `reference-card:${knowledgeHeadingId}`,
  historicalRecordId: `historical-record:${knowledgeHeadingId}`,
  status: "ready-for-review",
  format: "document-interpretation",
  operationId,
  prompt: "Quel changement la création d’Hydro-Québec en 1944 apporte-t-elle au rôle de l’État dans l’économie québécoise?",
  instruction: "Compare le rôle du gouvernement québécois avant et après la création d’Hydro-Québec.",
  expectedAnswer: "Grâce à Hydro-Québec, l’État québécois devient lui-même producteur et distributeur d’électricité. Il prend ainsi en charge une partie des activités qu’assuraient auparavant des entreprises privées.",
  historicalDocumentIds: HYDRO_1944_DOCUMENTS.map(doc => doc.id),
  commonErrors: [
    "Répéter qu’Hydro-Québec est créée sans préciser ce que le gouvernement prend en charge.",
    "Donner seulement un avantage espéré pour les clients, comme une baisse des tarifs.",
    "Affirmer qu’en 1944 le gouvernement prend possession de toutes les compagnies d’électricité du Québec.",
  ],
  distractors: [],
  sourceIds: sources.map(source => source.id),
  sourceCatalog: sources,
  rationale: "L’article présente le point de vue d’un partisan de la réforme. La photo situe une installation sous contrôle privé en 1941. L’élève relie la nomination des dirigeants et le mandat de la commission à la situation antérieure pour déduire le nouveau rôle de l’État.",
  review: {
    documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true,
    approvedBy: null, approvedVersion: null, approvedAt: null,
  },
} as const satisfies ApprovedQuestion;
