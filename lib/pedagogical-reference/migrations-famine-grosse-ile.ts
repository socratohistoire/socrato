import { causalInstruction } from "./section-a/causal-instruction.ts";
import { SOCRATO_INITIAL_RESPONSE_PROMPT } from "../student-learning-session/initial-message.ts";
import type { HistoricalDocumentRecord } from "./historical-document.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

export const MIGRATIONS_CLONAKILTY_FAMINE_IMAGE_DOCUMENT = {
  schemaVersion: 1,
  id: "MIG-I-002",
  title: "Une femme demandant l’aumône à Clonakilty",
  kind: "image",
  status: "ready-for-review",
  periodIds: ["1840-1896"],
  knowledgeHeadingIds: ["migrations"],
  operationIds: ["causal_connections", "establish_facts"],
  historicalDate: "13 février 1847",
  creator: "James Mahony (dessin attribué); graveur non identifié de l’Illustrated London News",
  holdingInstitution: "The Illustrated London News · reproduction Wikimedia Commons",
  sourceUrl: "https://commons.wikimedia.org/wiki/File:Woman_begging_at_Clonakilty,_Ireland_1847.jpg",
  sourceLocator: "The Illustrated London News, 13 février 1847, « Woman Begging at Clonakilty », série Sketches in the West of Ireland",
  assetUrl: "/historical-documents/migrations-clonakilty-famine-1847.jpg",
  rightsStatement: "Gravure publiée en 1847 et appartenant au domaine public; reproduction numérique diffusée sous la marque du domaine public sur Wikimedia Commons.",
  transcription: "Woman Begging at Clonakilty.",
  accessibleDescription: "Gravure de presse montrant une femme irlandaise vêtue d’un manteau déchiré, tenant un nourrisson d’un bras et tendant de l’autre main un petit récipient pour demander de la nourriture pendant la Grande Famine.",
  historicalContext: "Publiée au plus fort de la Grande Famine, cette gravure de presse représente la détresse et la faim qui touchent une partie de la population irlandaise en 1847.",
  observationGuide: [
    "Observer les vêtements, le récipient tendu et le nourrisson porté par la femme.",
    "Relever les signes de pauvreté et de manque de nourriture.",
    "Relier cette crise à la décision de nombreuses personnes de quitter l’Irlande.",
  ],
  interpretationCautions: [
    "Il s’agit d’une gravure de presse destinée au public britannique, et non d’une photographie prise sur le vif.",
    "L’image montre la détresse causée par la famine, mais ne représente pas directement le départ transatlantique.",
  ],
  pedagogicalUses: [
    "Identifier la Grande Famine comme facteur de départ de l’Irlande.",
    "Utiliser une source iconographique pour amorcer une chaîne causale migratoire.",
  ],
  version: "0.1.0",
  approvedAt: null,
} as const satisfies HistoricalDocumentRecord;

export const MIGRATIONS_GROSSE_ILE_1847_STATISTICS_DOCUMENT = {
  schemaVersion: 1,
  id: "MIG-S-002",
  title: "Arrivées et hospitalisations à Grosse-Île en 1847",
  kind: "statistics",
  status: "ready-for-review",
  periodIds: ["1840-1896"],
  knowledgeHeadingIds: ["migrations"],
  operationIds: ["causal_connections", "causes_and_consequences"],
  historicalDate: "1847",
  creator: "Dr George Mellis Douglas; données reproduites par le médecin Thomas Stratton",
  holdingInstitution: "Edinburgh Medical and Surgical Journal · PubMed Central",
  sourceUrl: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5792797/",
  sourceLocator: "Thomas Stratton, « Additional Notes on the Sickness and Mortality among the Emigrants to Canada in 1847 », Edinburgh Medical and Surgical Journal, vol. 71, no 178, 1er janvier 1849, p. 94-95, tableau 4 tiré du rapport du Dr Douglas",
  assetUrl: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5792797/pdf/edinbmedsurgj73276-0098.pdf",
  rightsStatement: "Article médical publié en 1849 et appartenant au domaine public; données du rapport de 1847 transcrites et mises en tableau par Socrato.",
  transcription: "Immigrants arrivés en 1847 : 98 106. Personnes admises à l’hôpital de quarantaine : 8 691. Personnes décédées parmi les patients admis : 3 238.",
  accessibleDescription: "Tableau présentant 98 106 immigrants arrivés en 1847, 8 691 admissions à l’hôpital de quarantaine de Grosse-Île et 3 238 décès parmi les patients admis.",
  historicalContext: "Les données du rapport du surintendant médical George Mellis Douglas montrent l’ampleur exceptionnelle des arrivées et la pression exercée sur les installations hospitalières de Grosse-Île en 1847.",
  observationGuide: [
    "Comparer le nombre total d’arrivées au nombre de personnes admises à l’hôpital.",
    "Repérer le nombre élevé de décès parmi les patients admis.",
    "Relier l’ampleur des arrivées et la maladie au rôle sanitaire de Grosse-Île.",
  ],
  interpretationCautions: [
    "Les sources de 1847 ne comptent pas toutes exactement les mêmes personnes; Parks Canada évoque ainsi plus de 100 000 arrivées à Québec et à Grosse-Île pendant la saison.",
    "Les 3 238 décès correspondent aux patients de l’hôpital et n’incluent pas tous les décès survenus en mer, à bord des navires en quarantaine ou avant l’inscription hospitalière.",
  ],
  pedagogicalUses: [
    "Mesurer l’ampleur de l’immigration transatlantique et de la crise sanitaire de 1847.",
    "Relier un afflux migratoire exceptionnel au besoin d’inspection, de quarantaine et de soins.",
  ],
  version: "0.1.0",
  approvedAt: null,
} as const satisfies HistoricalDocumentRecord;

export const MIGRATIONS_ROBERT_WHYTE_INSPECTION_DOCUMENT = {
  schemaVersion: 1,
  id: "MIG-T-006",
  title: "L’inspection d’un navire à Grosse-Île",
  kind: "other",
  status: "ready-for-review",
  periodIds: ["1840-1896"],
  knowledgeHeadingIds: ["migrations"],
  operationIds: ["causal_connections", "establish_facts"],
  historicalDate: "27 juillet 1847",
  creator: "Robert Whyte, immigrant irlandais",
  holdingInstitution: "Parks Canada · transcription publiée dans 1847, Grosse Île: A Record of Daily Events",
  sourceUrl: "https://parks.canada.ca/lhn-nhs/qc/grosseile/culture/histoire-history/publications/a1",
  sourceLocator: "Journal de Robert Whyte, arrivée à Grosse-Île le 27 juillet 1847; extrait reproduit par André Charbonneau et André Sévigny, 1847, Grosse Île: A Record of Daily Events, 1997, p. 165-166",
  assetUrl: "https://parks.canada.ca/lhn-nhs/qc/grosseile/culture/histoire-history/publications/a1",
  rightsStatement: "Journal rédigé en 1847 et appartenant au domaine public; extrait traduit, recomposé en quatre phrases et ponctuation modernisée par Socrato.",
  transcription: "Vers neuf heures, une embarcation s’approcha; le pilote nous dit que l’homme à bord était le médecin inspecteur. Il demanda au capitaine s’il y avait des malades, de quelle maladie il s’agissait, combien de personnes étaient mortes et combien étaient encore atteintes. Après avoir examiné le premier patient, il déclara : « Il y a de la fièvre ici. » Les passagers croyaient que les malades seraient admis à l’hôpital et que les personnes en santé débarqueraient sur l’île avant de poursuivre vers Québec.",
  accessibleDescription: "Témoignage de quatre phrases dans lequel l’immigrant irlandais Robert Whyte décrit l’arrivée du médecin inspecteur, ses questions sur les malades et les morts, son constat de fièvre et l’attente d’une admission à l’hôpital ou d’une période sur l’île.",
  historicalContext: "Robert Whyte voyage de Dublin à Grosse-Île en 1847. Son journal montre concrètement comment l’inspection médicale détermine quels passagers doivent être soignés ou maintenus à la station avant de poursuivre vers Québec.",
  observationGuide: [
    "Identifier les renseignements demandés par le médecin inspecteur.",
    "Repérer le diagnostic posé à bord du navire.",
    "Distinguer le sort prévu pour les malades de celui des personnes considérées en santé.",
  ],
  interpretationCautions: [
    "Whyte voyage en cabine et ne vit pas exactement les mêmes conditions que les passagers entassés dans l’entrepont.",
    "Les quatre phrases ont été rapprochées et traduites d’un passage plus long; elles conservent l’ordre de l’inspection décrit dans le journal.",
  ],
  pedagogicalUses: [
    "Décrire le rôle d’inspection et d’orientation sanitaire joué par Grosse-Île.",
    "Appuyer une explication causale sur le témoignage d’un immigrant arrivé en 1847.",
  ],
  version: "0.1.0",
  approvedAt: null,
} as const satisfies HistoricalDocumentRecord;

export const MIGRATIONS_CANADA_LAND_OPPORTUNITY_DOCUMENT = {
  schemaVersion: 1,
  id: "MIG-T-007",
  title: "En Irlande, une annonce destinée aux personnes qui envisagent d’émigrer au Canada",
  kind: "other",
  status: "ready-for-review",
  periodIds: ["1840-1896"],
  knowledgeHeadingIds: ["migrations"],
  operationIds: ["causal_connections", "establish_facts"],
  historicalDate: "6 avril 1847",
  creator: "British American Land Company",
  holdingInstitution: "Cork Constitution · transcription diffusée sur CorkGen.org",
  sourceUrl: "https://corkgen.org/corkancestors/corkships1844-50.htm",
  sourceLocator: "Annonce « To Emigrants », Cork Constitution, 6 avril 1847; transcription dans « Emigrant Ships from Cork to North America, 1844-1850 »",
  assetUrl: "https://corkgen.org/corkancestors/corkships1844-50.htm",
  rightsStatement: "Annonce publiée en 1847 et appartenant au domaine public; extrait traduit, resserré en quatre phrases et ponctuation modernisée par Socrato.",
  transcription: "Les terres de la British American Land Company se trouvent dans les Cantons-de-l’Est, près de Montréal et de Québec. Des fermes, avec ou sans améliorations, peuvent être obtenues à prix modérés et selon des modalités de paiement faciles. Le chemin de fer du Saint-Laurent et de l’Atlantique traversera ces cantons et les reliera à Portland. Les émigrants peuvent ainsi espérer que leurs terres seront rapidement reliées aux marchés.",
  accessibleDescription: "Annonce de quatre phrases publiée en Irlande qui présente les terres abordables, les paiements faciles et l’accès futur aux marchés comme des avantages d’une installation au Canada.",
  historicalContext: "Publiée dans un journal de Cork pendant la crise de 1847, cette annonce s’adresse aux personnes qui envisagent l’émigration. Elle révèle que l’accès à la propriété agricole et la perspective de débouchés économiques constituent aussi des facteurs d’attraction vers le Canada.",
  observationGuide: [
    "Repérer les conditions proposées pour obtenir une ferme.",
    "Identifier l’avantage associé au chemin de fer annoncé.",
    "Distinguer ce facteur d’attraction canadien du facteur de départ que représente la famine.",
  ],
  interpretationCautions: [
    "Il s’agit d’une publicité produite par une compagnie foncière qui cherche à vendre ses terres; elle présente donc le Canada de manière avantageuse.",
    "Le document explique un facteur d’attraction vers le Canada, mais ne permet pas d’affirmer que tous les immigrants irlandais sont partis pour acheter une ferme.",
  ],
  pedagogicalUses: [
    "Identifier l’accès à la terre comme facteur d’attraction vers le Canada.",
    "Nuancer une explication qui attribuerait toute l’émigration irlandaise à la seule famine.",
  ],
  version: "0.1.0",
  approvedAt: null,
} as const satisfies HistoricalDocumentRecord;

export const MIGRATIONS_FAMINE_GROSSE_ILE_DOCUMENTS = [
  MIGRATIONS_CLONAKILTY_FAMINE_IMAGE_DOCUMENT,
  MIGRATIONS_GROSSE_ILE_1847_STATISTICS_DOCUMENT,
  MIGRATIONS_ROBERT_WHYTE_INSPECTION_DOCUMENT,
] as const;

const MIGRATIONS_FAMINE_GROSSE_ILE_SOURCES: ReferenceSource[] =
  MIGRATIONS_FAMINE_GROSSE_ILE_DOCUMENTS.map((document) => ({
    id: `document-source:${document.id}`,
    kind: document.kind === "image" ? "museum-or-archive" : document.kind === "statistics" ? "academic" : "government",
    title: document.title,
    creator: document.creator,
    publisher: document.holdingInstitution,
    publicationYear: document.id === MIGRATIONS_CLONAKILTY_FAMINE_IMAGE_DOCUMENT.id ? 1847 : document.id === MIGRATIONS_GROSSE_ILE_1847_STATISTICS_DOCUMENT.id ? 1849 : 1847,
    url: document.sourceUrl,
    locator: document.sourceLocator,
    rightsNote: document.rightsStatement,
    verificationStatus: "verified",
  }));

export const MIGRATIONS_FAMINE_GROSSE_ILE_QUESTION = {
  schemaVersion: 1,
  id: "question:migrations:short-answer-004",
  scope: "notional",
  knowledgeHeadingId: "migrations",
  relatedKnowledgeHeadingIds: ["migrations"],
  referenceCardId: "reference-card:migrations",
  historicalRecordId: "historical-record:migrations",
  status: "ready-for-review",
  format: "short-answer",
  prompt: "Explique comment la Grande Famine en Irlande entraîne des interventions sanitaires à Grosse-Île en 1847.",
  instruction: causalInstruction(
    "Les conditions de vie en Irlande",
    "Le déplacement des familles irlandaises",
    "Une intervention à Grosse-Île à leur arrivée",
  ),
  expectedAnswer: "La famine et le manque de nourriture poussent des familles à quitter l’Irlande et à traverser l’Atlantique vers le Québec en 1847. Grosse-Île intervient à l’arrivée pour inspecter les navires ou passagers, isoler les personnes exposées ou soigner les malades. Une seule de ces fonctions sanitaires, correctement reliée au déplacement, suffit. Ne pas exiger de cumuler inspection, quarantaine et soins, de citer les chiffres ou de détailler le typhus. La quarantaine n’est pas un projet d’interdiction de toute immigration, et le texte rapporte aussi les attentes des passagers, pas la réalisation immédiate de tous les soins espérés.",
  historicalDocumentIds: MIGRATIONS_FAMINE_GROSSE_ILE_DOCUMENTS.map(({ id }) => id),
  commonErrors: [
    "Décrire la famine sans expliquer comment elle provoque un départ massif vers l’Amérique du Nord.",
    "Présenter Grosse-Île comme la destination finale de tous les immigrants plutôt que comme une station sanitaire avant Québec et d’autres destinations.",
    "Affirmer que la quarantaine vise à empêcher toute immigration plutôt qu’à inspecter, isoler et soigner dans une logique de santé publique.",
    "Présenter les maladies à l’arrivée comme la cause de la famine qui a poussé au départ.",
  ],
  distractors: [],
  operationId: "causal_connections",
  sourceIds: MIGRATIONS_FAMINE_GROSSE_ILE_SOURCES.map(({ id }) => id),
  sourceCatalog: MIGRATIONS_FAMINE_GROSSE_ILE_SOURCES,
  rationale: "Relier la famine illustrée par la gravure à la traversée de 1847, puis expliquer le rôle sanitaire de Grosse-Île à partir des données et du témoignage.",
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
