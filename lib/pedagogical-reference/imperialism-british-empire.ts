import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";
const knowledgeHeadingId = "statut-du-canada-dans-l-empire-britannique";
const operationId = "causes_and_consequences";
const sources = [
  {
    id: "source:imperialism-chamberlain-1897", kind: "academic",
    title: "Speech at the Royal Colonial Institute, 31 March 1897",
    creator: "Joseph Chamberlain, secrétaire d’État britannique aux Colonies",
    publisher: "Discours reproduit par l’Université de La Laguna", publicationYear: 1897,
    url: "https://pdcrodas.webs.ull.es/anglo/ChamberlainSpeechAtTheRoyalColonialInstitute.pdf",
    locator: "Paragraphe sur les colonies autonomes, fin de la première page et début de la deuxième; dernier paragraphe sur la puissance de l’Empire uni. Quatre phrases traduites, adaptées et abrégées; […] indique l’omission. Seules les paroles de Chamberlain sont utilisées, sans l’introduction contemporaine du document. Le discours précède de dix-sept ans la carte de 1914.",
    rightsNote: "Discours de 1897 du domaine public; traduction adaptée pour le secondaire 4.", verificationStatus: "verified",
  },
  {
    id: "source:imperialism-map-1914", kind: "academic",
    title: "Historical National Boundaries — Year 1914", publisher: "University of Minnesota",
    url: "https://doi.org/10.13020/146x-1412",
    locator: "Couche Year_1914 du service Historic_National_Boundaries_NEW, publiée par l’Université du Minnesota. Limites simplifiées, Royaume-Uni et Irlande regroupés; Finlande rattachée à la Russie; Terre-Neuve distinguée du Canada. Carte de synthèse Socrato, non un document graphique produit en 1914. Fichiers et notes : /historical-documents/empire-britannique-1914/SOURCES.txt.",
    rightsNote: "University of Minnesota, CC BY 3.0 US, https://creativecommons.org/licenses/by/3.0/us/ . Adaptation cartographique, couleurs et légende : Socrato. Données adaptées accessibles avec la carte.", verificationStatus: "verified",
  },
  {
    id: "source:imperialism-empire-1914", kind: "government",
    title: "The British Empire", publisher: "Manatū Taonga — Ministry for Culture and Heritage, Nouvelle-Zélande",
    url: "https://nzhistory.govt.nz/page/british-empire",
    locator: "Étendue mondiale en 1914, rôle de la marine, échanges commerciaux et liste des cinq dominions : Canada, Terre-Neuve, Australie, Nouvelle-Zélande et Afrique du Sud. Vérification de la légende et de la mise en contexte, sans reprendre ce texte comme un extrait d’époque.", verificationStatus: "verified",
  },
] as const satisfies readonly ReferenceSource[];
const tags = { historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId] };
export const IMPERIALISM_BRITISH_EMPIRE_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...tags, id: "EMPIRE-CHAMBERLAIN-1897", title: "Une vision impérialiste des liens avec les colonies autonomes",
    typeLabel: "Discours — extrait abrégé, traduit et adapté", dateLabel: "31 mars 1897",
    authorLabel: sources[0].creator, institutionLabel: "Royal Colonial Institute, Londres",
    sourceLabel: sources[0].locator, sourceUrls: [sources[0].url], rightsLabel: sources[0].rightsNote,
    editorialNote: "Chamberlain expose son point de vue impérialiste. Les liens qu’il invoque ne représentent pas l’opinion de tous les habitants du Canada ou de l’Empire.",
    content: { kind: "historical_excerpt", adapted: true, excerpt: "Pour les colonies qui se gouvernent elles-mêmes, le sentiment de possession a fait place à un sentiment de parenté. Nous les considérons comme une partie de nous-mêmes et de l’Empire britannique. Même dispersées dans le monde, elles sont unies à nous par des liens de famille, de religion, d’histoire et de langue. […] Si la Grande-Bretagne et ses colonies restent unies, aucun empire ne pourra les dépasser par leur étendue, leur population, leur richesse et la diversité de leurs ressources." },
  },
  {
    ...tags, id: "EMPIRE-CARTE-1914", title: "L’Empire britannique en 1914",
    typeLabel: "L’Empire britannique en 1914", dateLabel: "Situation en 1914, avant la Première Guerre mondiale",
    authorLabel: "Socrato, d’après les frontières historiques de l’Université du Minnesota",
    sourceLabel: sources[1].locator,
    sourceUrls: [sources[1].url, sources[2].url, "/historical-documents/empire-britannique-1914/SOURCES.txt", "/historical-documents/empire-britannique-1914/carte-empire-britannique-1914-hd.png", "/historical-documents/empire-britannique-1914/world-1914.geojson", "https://creativecommons.org/licenses/by/3.0/us/"],
    rightsLabel: sources[1].rightsNote,
    content: {
      kind: "historical_image", localSrc: "/historical-documents/empire-britannique-1914/carte-empire-britannique-1914.svg",
      alt: "Carte du monde en 1914 : Royaume-Uni en bleu foncé; Canada, Terre-Neuve, Australie, Nouvelle-Zélande et Union de l’Afrique du Sud en doré; colonies, protectorats et territoires administrés en vert, notamment l’Inde et des territoires africains. Légende en bas de la carte.",
      description: "L’Empire britannique en 1914, avant la Première Guerre mondiale.",
      visibleCaption: "L’Empire britannique en 1914, avant la Première Guerre mondiale.",
    },
  },
];
export const IMPERIALISM_BRITISH_EMPIRE_QUESTION = {
  schemaVersion: 1, id: "question:statut-du-canada-dans-l-empire-britannique:imperialistes-soutien-guerres",
  scope: "notional", knowledgeHeadingId, relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: `reference-card:${knowledgeHeadingId}`, historicalRecordId: `historical-record:${knowledgeHeadingId}`,
  status: "ready-for-review", format: "document-interpretation",
  prompt: "Pourquoi les impérialistes souhaitent-ils que le Canada participe aux guerres du Royaume-Uni?",
  instruction: "Explique la raison qui motive les impérialistes.",
  expectedAnswer: "Les impérialistes considèrent le Canada comme un membre de la famille britannique : par loyauté envers le Royaume-Uni et la Couronne, ils estiment qu’il doit aider à défendre l’Empire dont il fait partie. Ils veulent préserver l’unité, la puissance et les intérêts communs de l’Empire. Le discours de Chamberlain invoque des liens d’histoire, de langue, de religion et de parenté entre la métropole et les colonies autonomes; la carte montre que le Canada appartient à un ensemble mondial de dominions et de territoires. Correction indulgente : une seule raison juste suffit. Accepter des réponses simples comme Ils veulent aider la Grande-Bretagne parce que le Canada fait partie de son empire, Ils sont loyaux à la Couronne britannique ou Ils veulent défendre l’Empire et ses intérêts. Ne pas exiger toutes les raisons, les deux documents, une citation, le nom de Chamberlain, des dates, une liste des dominions ou les mots impérialisme et métropole. Tolérer les fautes de langue qui ne changent pas le sens. Ils aiment la Grande-Bretagne peut suffire si le contexte exprime clairement l’attachement ou la loyauté motivant l’aide militaire; ne pas exiger une seconde formulation. Une réponse limitée à parce que le Canada est obligé sans expliquer la loyauté ou la défense de l’Empire doit être orientée vers les liens invoqués dans le texte : la question demande la motivation des impérialistes, non la seule entrée automatique en guerre en 1914. Ne pas présenter tous les Canadiens anglais comme impérialistes ni tous les Canadiens français comme opposants. Les arguments de parenté, de langue et de religion sont le point de vue de l’orateur, non une identité uniforme de tous les habitants de l’Empire. La carte est une synthèse actuelle représentant 1914, non une carte d’époque; l’extrait est bien une source primaire de 1897. Aucune exigence de 150 mots ni de plan ARP.",
  historicalDocumentIds: IMPERIALISM_BRITISH_EMPIRE_DOCUMENTS.map(({ id }) => id),
  commonErrors: ["Donner seulement une obligation juridique sans expliquer la motivation impérialiste.", "Présenter le Canada comme un État étranger à l’Empire.", "Attribuer la même position à tous les Canadiens selon leur langue.", "Confondre les dominions avec des pays entièrement indépendants en matière de politique étrangère en 1914."],
  distractors: [], operationId, sourceIds: sources.map(({ id }) => id), sourceCatalog: sources,
  rationale: "Section A, 1896–1945, précisions Impérialisme et Soutien militaire canadien. Un discours primaire expose l’idée d’une famille impériale et sa puissance; une carte de synthèse créée pour Socrato situe le Canada dans l’Empire. Le caractère reconstruit de la carte est explicite, les frontières sont historiques, et les cinq dominions sont distingués des autres formes de domination. Une seule motivation historiquement juste suffit.",
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true, approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;
