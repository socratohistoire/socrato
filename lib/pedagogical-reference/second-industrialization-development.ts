import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "deuxieme-phase-d-industrialisation";
const operationId = "causes_and_consequences";

type SourceDocument = Omit<LearningSessionDocument, "historicalKnowledgeIds" | "intellectualOperationIds">;
const shawiniganScan = "https://archive.org/download/TheShawiniganWaterAndPowerCompanyItsPropertyAndPlant/Cca50162TheShawiniganWaterAndPowerCo._text.pdf";
const documents: SourceDocument[] = [
  {
    id: "IND2-C-PAPETERIE",
    title: "À l’intérieur d’une papetière de Shawinigan",
    typeLabel: "Photographie",
    dateLabel: "Publiée en 1907",
    institutionLabel: "Shawinigan Water and Power Company",
    sourceLabel: "Its Property and Plant, planche Machinery in Pulp Mill, cliché du bas, Wood Grinders. Centre Canadien d’Architecture.",
    sourceUrls: [shawiniganScan + "#page=38"],
    rightsLabel: "Photographie du domaine public. Cliché extrait de la planche originale.",
    content: {
      kind: "historical_image",
      localSrc: "/historical-documents/shawinigan-papeterie-defibreurs-1907.jpg",
      alt: "À droite d’une longue allée de l’usine, de grandes machines semblables sont alignées les unes derrière les autres.",
      description: "Une rangée de défibreurs longe une allée dans la papetière de Shawinigan.",
      visibleCaption: "Dans cette papetière de Shawinigan, les machines à droite servent à séparer les fibres du bois.",
    },
  },
  {
    id: "IND2-C-POPULATION",
    title: "Population de trois villes de la Mauricie",
    typeLabel: "Recensement",
    dateLabel: "1911 et 1921",
    sourceLabel: "Sixième recensement du Canada, tableau 3, population des villes",
    sourceUrls: ["https://publications.gc.ca/collections/collection_2017/statcan/CS98-1921P-2.pdf#page=218"],
    rightsLabel: "Données publiques du recensement de 1921. Sélection de trois villes et présentation de Socrato.",
    content: {
      kind: "comparison_table",
      caption: "Nombre d’habitants dans trois villes de la Mauricie",
      headers: ["Ville", "1911", "1921"],
      rows: [
        { label: "Shawinigan Falls", value: "4 265", secondValue: "10 625" },
        { label: "Grand-Mère", value: "4 783", secondValue: "7 631" },
        { label: "Trois-Rivières", value: "13 691", secondValue: "22 367" },
      ],
    },
  },
  {
    id: "IND2-C-HABITATIONS",
    title: "Des terrains à Shawinigan Falls",
    typeLabel: "Brochure d’entreprise",
    dateLabel: "1907",
    institutionLabel: "Shawinigan Water and Power Company",
    sourceLabel: "Its Property and Plant, « The Town of Shawinigan Falls », p. 13. Centre Canadien d’Architecture.",
    sourceUrls: [shawiniganScan + "#page=21"],
    rightsLabel: "Brochure du domaine public. Traduction adaptée. Les crochets signalent les coupures.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "[…] La compagnie a acheté près de mille acres de terrain entre le Saint-Maurice et la petite rivière Shawinigan. Elle en a réservé une partie aux usines. Elle a divisé le reste, soit environ cinq cents acres, en lots destinés à la construction de maisons. […] La ville possède maintenant un service d’incendie, un réseau d’aqueduc et d’égouts, l’éclairage électrique, un marché et un hôtel de ville.",
    },
  },
  {
    id: "IND2-C-PATE",
    title: "Production de pâte de bois au Québec",
    typeLabel: "Tableau statistique",
    dateLabel: "1924 et 1929",
    sourceLabel: "Bureau fédéral de la statistique, Canada 1931, p. 60",
    sourceUrls: ["https://publications.gc.ca/collections/collection_2017/statcan/11-203/CS11-203-1931-eng.pdf#page=69"],
    rightsLabel: "Données publiques. Sélection de la colonne des quantités produites au Québec, en tonnes courtes. Présentation de Socrato.",
    content: {
      kind: "comparison_table",
      caption: "Pâte de bois produite au Québec pour la fabrication du papier et d’autres usages",
      headers: ["Année", "Quantité produite (tonnes courtes)"],
      rows: [
        { label: "1924", value: "1 170 314" },
        { label: "1929", value: "2 174 805" },
      ],
    },
  },
  {
    id: "IND2-C-COURANT",
    title: "Deux usines de Shawinigan",
    typeLabel: "Brochure d’entreprise",
    dateLabel: "1907",
    institutionLabel: "Shawinigan Water and Power Company",
    sourceLabel: "The Shawinigan Water and Power Company, Its Property and Plant, p. 9 et 12. Centre Canadien d’Architecture.",
    sourceUrls: [shawiniganScan + "#page=17", shawiniganScan + "#page=20"],
    rightsLabel: "Brochure du domaine public. Traduction et adaptation de deux passages. Les crochets indiquent les coupures.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "À Shawinigan, l’eau fait tourner les turbines de la Northern Aluminum Company. Des génératrices produisent le courant qui est acheminé jusqu’à la salle des cuves. […] On y transforme l’oxyde d’aluminium en aluminium. L’usine produit ce métal depuis octobre 1901. […] La compagnie Belgo fait flotter son bois jusqu’à son usine. Douze machines y séparent les fibres du bois pour en faire de la pâte.",
    },
  },
  {
    id: "IND2-C-ARVIDA",
    title: "Le chantier d’Arvida au Saguenay",
    typeLabel: "Photographie",
    dateLabel: "1926",
    authorLabel: "Photographe inconnu",
    sourceLabel: "Arvida en construction, 1926. Wikimedia Commons. Contexte vérifié dans le Répertoire du patrimoine culturel du Québec, Site patrimonial d’Arvida.",
    sourceUrls: [
      "https://commons.wikimedia.org/wiki/File:Arvida_en_construction,_1926.jpg",
      "https://www.patrimoine-culturel.gouv.qc.ca/detail.do?id=168589&methode=consulter&type=bien",
    ],
    rightsLabel: "Photographie du domaine public au Canada. Légende de Socrato.",
    content: {
      kind: "historical_image",
      localSrc: "/historical-documents/arvida-construction-1926.jpg",
      alt: "Une rangée de maisons neuves longe une rue de terre encore en chantier. On distingue des tas de terre et des matériaux de construction.",
      description: "Les maisons sont alignées le long d’une rue non pavée. Des travaux sont en cours devant les habitations.",
      visibleCaption: "Une rue d’Arvida, au Saguenay, l’année où l’aluminerie commence à produire du métal.",
    },
  },
];

export const SECOND_INDUSTRIALIZATION_DOCUMENTS: LearningSessionDocument[] = documents.map(document => ({
  ...document, historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId],
}));

const sources = documents.map((document): ReferenceSource => ({
  id: "document-source:" + document.id,
  kind: document.content.kind === "historical_image" ? "museum-or-archive" : document.institutionLabel ? "other" : "government",
  title: document.title,
  publisher: document.institutionLabel ?? document.authorLabel ?? "Bureau fédéral de la statistique du Canada",
  url: document.sourceUrls[0],
  locator: document.sourceLabel,
  verificationStatus: "verified",
}));

export const SECOND_INDUSTRIALIZATION_QUESTION = {
  schemaVersion: 1,
  id: "question:deuxieme-phase-d-industrialisation:developpement-consequences",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: "reference-card:deuxieme-phase-d-industrialisation",
  historicalRecordId: "historical-record:deuxieme-phase-d-industrialisation",
  status: "ready-for-review",
  format: "development-150",
  developmentContext: "À la fin du XIXᵉ siècle, le Québec compte déjà des manufactures de chaussures et de textiles. Une deuxième phase d’industrialisation s’amorce.",
  prompt: "Explique les conséquences de la deuxième phase d’industrialisation au Québec entre 1896 et 1929.",
  instruction: [
    "Dans un texte d’environ 150 mots, appuie chacune de tes explications sur un fait du dossier documentaire.",
    "Indique une conséquence sur la production industrielle et explique pourquoi elle se produit.",
    "Indique une conséquence sur le développement des villes et explique pourquoi elle se produit.",
  ].join("\n"),
  initialGuidance: "Pour chaque conséquence, explique le lien avec l’industrialisation et choisis un fait qui appuie ton explication.",
  expectedAnswer: "Production industrielle. La production se diversifie parce que l’hydroélectricité permet de développer des industries qui demandent beaucoup d’énergie. À Shawinigan, le courant alimente les cuves de l’aluminerie qui produit du métal dès 1901. Autre possibilité : la production de pâte de bois augmente grâce aux ressources forestières et aux machines qui transforment le bois en grandes quantités. À Shawinigan, une rangée de machines sert à séparer les fibres du bois. Au Québec, la production passe d’environ 1,17 à 2,17 millions de tonnes courtes de 1924 à 1929. Développement des villes. Des villes se développent ou apparaissent autour des usines. Les emplois attirent des travailleurs et leurs familles, qui ont besoin de logements. À Arvida, une rue de maisons est en chantier en 1926, année du démarrage de l’aluminerie. À Shawinigan Falls, la compagnie réserve des terrains aux usines et divise environ 500 acres en lots destinés aux maisons. On peut aussi expliquer la croissance démographique par l’arrivée de travailleurs attirés par les emplois industriels. À Shawinigan Falls, la population passe de 4 265 à 10 625 habitants de 1911 à 1921. Un seul exemple bien relié suffit par volet.",
  historicalDocumentIds: documents.map(document => document.id),
  commonErrors: [
    "N’évoquer que les ressources ou les investissements sans préciser ce qui change dans la production.",
    "Confondre la pâte de bois et le papier fini, ou affirmer que l’industrie de la chaussure disparaît.",
    "Confondre les terrains destinés aux maisons avec des maisons déjà construites, ou attribuer les données de Shawinigan à Arvida.",
    "Citer une hausse de population sans expliquer comment les emplois industriels attirent des habitants.",
  ],
  distractors: [],
  operationId,
  sourceIds: sources.map(source => source.id),
  sourceCatalog: sources,
  rationale: "Relier deux transformations de la période à leurs mécanismes économiques et territoriaux à partir de sources visuelles, écrites et statistiques.",
  review: {
    documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true,
    approvedBy: null, approvedVersion: null, approvedAt: null,
  },
} as const satisfies ApprovedQuestion;
