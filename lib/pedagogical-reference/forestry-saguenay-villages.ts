import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "industrie-forestiere";
const operationId = "causal_connections";
const sources = [
  {
    id: "document-source:FOR-VILLAGES-PAPINEAU",
    kind: "government",
    title: "Rapport d’un voyage au Saguenay en 1845",
    creator: "Denis-Benjamin Papineau, commissaire des Terres publiques",
    publisher: "Rapport reproduit par Arthur Buies, Imprimerie de A. Côté et Cie",
    publicationYear: 1845,
    url: "https://fr.wikisource.org/wiki/Le_Saguenay_et_la_vall%C3%A9e_du_lac_St._Jean/Chapitre_6",
    locator: "Rapport de 1845 cité dans Arthur Buies, Le Saguenay et la vallée du lac St-Jean, 1880, chapitre VI, section I. Passages sur l’arpentage, les moulins et l’arrivée des cultivateurs et des journaliers.",
    verificationStatus: "verified",
  },
  {
    id: "document-source:FOR-VILLAGES-PILOTE",
    kind: "other",
    title: "Le Saguenay en 1851",
    creator: "François Pilote",
    publisher: "Imprimerie d’Augustin Côté et Cie",
    publicationYear: 1852,
    url: "https://classiques.uqam.ca/collection_histoire_SLSJ/pilote_francois/Saguenay_en_1851/Saguenay_en_1851.pdf",
    locator: "Section VI, « Paroisse de Chicoutimi », paragraphes 62 et 65, p. 67–70 de l’original, p. 61–62 de l’édition numérique.",
    verificationStatus: "verified",
  },
  {
    id: "document-source:FOR-VILLAGES-MAP",
    kind: "other",
    title: "Le peuplement du Saguenay–Lac-Saint-Jean, 1880",
    creator: "Auteur non indiqué",
    publisher: "Carte pédagogique fournie par l’enseignant",
    url: "/historical-documents/carte-peuplement-saguenay-lac-saint-jean-1880.pdf",
    locator: "Carte fournie en PDF. Fond de carte annoncé comme tiré d’une carte régionale de la province de Québec, Département des terres de la Couronne, 1880. Les repères de scieries portent leurs propres dates.",
    rightsNote: "Document fourni par l’enseignant. Droits de la composition pédagogique non indiqués.",
    verificationStatus: "to-verify",
  },
] as const satisfies readonly ReferenceSource[];

const tags = {
  historicalKnowledgeIds: [knowledgeHeadingId],
  intellectualOperationIds: [operationId],
};

export const FORESTRY_SAGUENAY_VILLAGES_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...tags,
    id: "FOR-VILLAGES-PAPINEAU",
    title: "Des familles attirées par le travail du bois",
    typeLabel: "Rapport gouvernemental",
    dateLabel: "1845",
    authorLabel: "Denis-Benjamin Papineau",
    sourceLabel: sources[0].locator,
    sourceUrls: [sources[0].url],
    rightsLabel: "Source primaire du domaine public. Extrait abrégé et légèrement adapté. […] signale une coupure et les autres crochets une clarification.",
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "En 1843, des ordres furent donnés […] d’arpenter plusieurs townships [cantons]. Quelques individus avaient déjà formé une société pour y bâtir des moulins à scies et y former des établissements. […] Un grand nombre de cultivateurs […] ont été résider en ce lieu afin de se procurer pour eux et leurs familles les moyens de subsistance, en travaillant soit aux moulins ou aux bâtisses qu’on y érigeait, soit dans les forêts à couper et tirer le bois propre à être scié. […] [Des journaliers agricoles] furent également forcés par la nécessité de recourir au Saguenay.",
    },
  },
  {
    ...tags,
    id: "FOR-VILLAGES-PILOTE",
    title: "Des emplois et de nouvelles maisons à Chicoutimi",
    typeLabel: "Témoignage d’époque",
    dateLabel: "1852",
    authorLabel: "François Pilote",
    sourceLabel: sources[1].locator,
    sourceUrls: [sources[1].url],
    rightsLabel: "Source primaire du domaine public. Extraits des paragraphes 62 et 65, avec orthographe et ponctuation modernisées. […] signale les passages retirés.",
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "Le moulin le plus considérable du Saguenay est au bassin de la rivière Chicoutimi […]. Il faut 120 hommes pour mettre à la fois tout son mécanisme en jeu. […] À un peu plus d’une demi-lieue en bas du bassin, à la rivière du Moulin, M. McLeod a un grand établissement de commerce, consistant en moulins, hangars et maisons […]. Il y a un bon hôtel. […] Tout l’espace entre la rivière du Moulin et le bassin se garnit tous les ans de nouvelles maisons.",
    },
  },
  {
    ...tags,
    id: "FOR-VILLAGES-MAP",
    title: "Le peuplement du Saguenay–Lac-Saint-Jean",
    typeLabel: "Le peuplement du Saguenay–Lac-Saint-Jean en 1880",
    dateLabel: "Territoire représenté en 1880",
    sourceLabel: sources[2].locator,
    sourceUrls: [sources[2].url],
    rightsLabel: sources[2].rightsNote,
    content: {
      kind: "historical_image",
      localSrc: "/historical-documents/carte-peuplement-saguenay-lac-saint-jean-1880.png",
      alt: "Carte du Saguenay–Lac-Saint-Jean montrant les localités, les lots de colonisation, les cours d’eau et trois repères de scieries. La scierie McLeod et Price est indiquée à la rivière du Moulin dès 1842, celle de Thomas Jamme à la rivière Ouiatchouan vers 1855 et celle de Baie-Sainte-Catherine de 1843 à environ 1855.",
      description: "Les localités et les lots de colonisation sont situés par rapport aux scieries. Les dates associées aux repères désignent des établissements historiques et ne prouvent pas leur activité en 1880.",
    },
  },
];

export const FORESTRY_SAGUENAY_VILLAGES_QUESTION = {
  schemaVersion: 1,
  id: "question:industrie-forestiere:scieries-villages-saguenay",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: "reference-card:industrie-forestiere",
  historicalRecordId: "historical-record:industrie-forestiere",
  status: "ready-for-review",
  format: "document-interpretation",
  prompt: "Explique comment l’industrie forestière favorise le peuplement du Saguenay–Lac-Saint-Jean au XIXᵉ siècle.",
  instruction: "Établis un lien entre les emplois forestiers, l’installation des familles et le développement des localités.",
  expectedAnswer: "L’industrie forestière crée des emplois dans les scieries, les chantiers et les activités associées. Ces emplois attirent au Saguenay–Lac-Saint-Jean des travailleurs et leurs familles, qui s’installent près des établissements forestiers et sur les terres voisines. La construction de maisons, l’occupation de lots et le développement de commerces et de services contribuent ainsi à la formation et à la croissance des localités. Papineau décrit des familles venues chercher du travail, Pilote mentionne 120 travailleurs et de nouvelles maisons à Chicoutimi, et la carte permet de situer les scieries par rapport aux localités et aux lots de colonisation. Accepter une explication équivalente qui relie les emplois à l’installation des familles et à la croissance du peuplement avec un appui documentaire pertinent. Ne pas exiger les trois noms de scieries ni les chiffres précis. La carte situe des établissements portant des dates différentes et ne démontre ni que toutes les scieries fonctionnent en 1880, ni que toute la colonisation dépend uniquement de l’industrie forestière. Le peuplement colonial se développe sur le territoire ancestral des Innus, déjà habité avant ces établissements.",

  historicalDocumentIds: FORESTRY_SAGUENAY_VILLAGES_DOCUMENTS.map(({ id }) => id),
  commonErrors: [
    "Décrire seulement la fabrication des planches sans expliquer la croissance des villages.",
    "Nommer les emplois et les maisons sans établir de lien entre les deux.",
    "Affirmer que la région était inhabitée avant l’établissement des scieries.",
    "Affirmer que toutes les scieries repérées sur la carte fonctionnent encore en 1880.",
  ],
  distractors: [],
  operationId,
  sourceIds: sources.filter(({ verificationStatus }) => verificationStatus === "verified").map(({ id }) => id),
  sourceCatalog: sources,
  rationale: "Le rapport de Papineau relie les emplois forestiers à la migration des familles. Le témoignage de Pilote fournit des indices d’emploi, d’habitation et de services autour des établissements de Chicoutimi. La carte pédagogique fournie complète ces sources écrites en situant les localités, les lots de colonisation et les repères de scieries.",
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
