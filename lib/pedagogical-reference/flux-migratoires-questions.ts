import { causalInstruction } from "./section-a/causal-instruction.ts";
import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "flux-migratoires";
const operationId = "changes_and_continuities";
const tags = { historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId] };

const arrivals = {
  id: "document-source:FM-ORIGINES", kind: "government",
  title: "The Canada Year Book, tableau 43", publisher: "Gouvernement du Canada",
  url: "https://www66.statcan.gc.ca/eng/1913/191301330106_p.%20106.pdf",
  locator: "Annuaire du Canada, édition de 1913, p. 106-107, tableau 43. Arrivées aux ports intérieurs et océaniques du Canada, par nationalité, années financières 1905, 1911 et 1914.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

const photo = {
  id: "document-source:FM-ITALIENS-TORONTO", kind: "museum-or-archive",
  title: "Ouvriers italiens à Toronto, 1903", publisher: "Multicultural History Society of Ontario",
  url: "https://commons.wikimedia.org/wiki/File:Italian_labourers_in_Toronto.png",
  locator: "Photographe inconnu, Italian labourers in Toronto, 1903. Collection de la Multicultural History Society of Ontario, 1896-1914, via Wikimedia Commons.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

// Effectifs du tableau 43. Les quatre sous-catégories polonaises sont réunies pour chaque année.
const totals = [146266, 311084, 384878] as const;
function shares(label: string, counts: [number, number, number]) {
  const [value, secondValue, thirdValue] = counts.map((n, i) =>
    (100 * n / totals[i]).toFixed(2).replace(".", ",") + " %");
  return { label, value, secondValue, thirdValue };
}

export const MIGRATION_ORIGIN_DOCUMENTS = [
  {
    ...tags, id: "FM-ORIGINES", title: "Les origines des immigrants au Canada",
    typeLabel: "Tableau statistique", dateLabel: "1905 à 1914",
    institutionLabel: arrivals.publisher, sourceLabel: "Annuaire du Canada, tableau 43, p. 106-107",
    originalDocumentLabel: "Le tableau d’époque classe les arrivants par « nationalité ». Ces catégories historiques ne correspondent pas toujours aux frontières actuelles. Les quatre catégories polonaises ont été regroupées. Seuls certains groupes sont présentés.",
    sourceUrls: [arrivals.url, "https://www66.statcan.gc.ca/eng/1913/191301340107_p.%20107.pdf"],
    rightsLabel: "Publication fédérale du domaine public au Canada. Pourcentages calculés par Socrato sur l’ensemble des arrivées de chaque année financière et arrondis au centième.",
    content: {
      kind: "comparison_table", caption: "Part de chaque groupe dans l’ensemble des arrivées au Canada (sélection)",
      headers: ["Groupe", "1905", "1911", "1914"],
      rows: [
        shares("Britanniques", [65359, 123013, 142622]),
        shares("Suédois", [1847, 3213, 2435]),
        shares("Italiens", [3473, 8359, 24722]),
        shares("Grecs", [98, 777, 1102]),
        shares("Polonais", [70 + 29 + 399 + 247, 1065 + 43 + 800 + 269, 4310 + 46 + 4507 + 930]),
        shares("Roumains", [270, 511, 1504]),
      ],
    },
  },
  {
    ...tags, id: "FM-ITALIENS-TORONTO", title: photo.title,
    typeLabel: "Photographie prise à Toronto", dateLabel: "1903",
    authorLabel: "Photographe inconnu", institutionLabel: photo.publisher, sourceLabel: photo.locator,
    sourceUrls: [photo.url],
    rightsLabel: "Photographie du domaine public au Canada, reproduite sans modification.",
    content: {
      kind: "historical_image", localSrc: "/historical-documents/immigrants-italiens-toronto-1903.png",
      alt: "Des ouvriers munis de pelles et de brouettes sur une rue en travaux bordée d’arbres et de maisons.",
      visibleCaption: "Des immigrants italiens travaillent au pavage de la rue King, à Toronto, en 1903.",
      description: "Des ouvriers posent des pavés sur la chaussée de la rue King, à Toronto.",
    },
  },
] satisfies LearningSessionDocument[];

export const MIGRATION_ORIGIN_QUESTION = {
  schemaVersion: 1, scope: "notional", knowledgeHeadingId, relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: "reference-card:flux-migratoires", historicalRecordId: "historical-record:flux-migratoires",
  status: "ready-for-review", format: "document-interpretation", distractors: [],
  id: "question:flux-migratoires:origines-1901-1921", operationId,
  prompt: "Quel changement observe-t-on dans les origines des immigrants qui s’établissent au Canada au tournant du XXᵉ siècle?",
  instruction: "Compare les origines des immigrants au début et à la fin de la période présentée.",
  expectedAnswer: "Les origines des immigrants se diversifient. Des groupes d’Europe du Sud et de l’Est, comme les Italiens et les Polonais, représentent une plus grande part des arrivées en 1914 qu’en 1905. Un seul changement exact suffit. Accepter une diversification clairement exprimée, la progression d’une région ou d’un groupe précis, le recul relatif des Britanniques ou des Suédois, ou une comparaison implicite correcte. Ne pas exiger les deux régions, des chiffres ou la répétition du premier message. Une seule année, le lieu d’arrivée, la présence d’un groupe ou la seule hausse du nombre total ne montrent pas le changement d’origines.",
  historicalDocumentIds: MIGRATION_ORIGIN_DOCUMENTS.map(d => d.id),
  commonErrors: [
    "Confondre la part des arrivées avec le nombre de personnes ou la part de l’ensemble de la population du Canada.",
    "Conclure que les Britanniques deviennent moins nombreux en valeur absolue ou qu’un autre groupe les dépasse.",
    "Déduire de la seule photographie de 1903 une hausse de la part des Italiens parmi les arrivants ou confondre leur métier avec leur origine.",
  ],
  rationale: "Comparer les parts dans les arrivées de 1905 et de 1914. Les groupes présentés illustrent des évolutions différentes. La photo situe un parcours migratoire de l’époque.",
  sourceIds: [arrivals.id, photo.id], sourceCatalog: [arrivals, photo],
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true,
    approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;

const recruitment = {
  id: "document-source:FM-160-ACRES", kind: "museum-or-archive",
  title: "Canada — 160 acres", publisher: "Bibliothèque et Archives Canada",
  url: "https://epe.lac-bac.gc.ca/100/200/301/cic/forging_our_legacy-e/html/chap-2.html?nodisclaimer=1#chap2-2",
  locator: "Bibliothèque et Archives Canada, C-132141. Affiche reproduite par Citoyenneté et Immigration Canada dans Les artisans de notre patrimoine, chapitre 2, page 13 du fichier PDF.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

const sifton = {
  id: "document-source:FM-SIFTON-1902", kind: "government",
  title: "Débats de la Chambre des communes du Canada", publisher: "Chambre des communes du Canada",
  publicationYear: 1902, url: "https://www.lipad.ca/full/permalink/36381/",
  locator: "Clifford Sifton, ministre de l’Intérieur, Chambre des communes, 17 avril 1902, 9ᵉ législature, 2ᵉ session. Passage sur le bureau de Winnipeg, intervention 36381, transcription LiPaD.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

const objectiveTags = { historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: ["causes_and_consequences"] };
export const MIGRATION_RECRUITMENT_DOCUMENTS = [
  {
    ...objectiveTags, id: "FM-160-ACRES", title: recruitment.title,
    typeLabel: "Affiche de recrutement", authorLabel: "Gouvernement du Canada", dateLabel: "Tournant du XXᵉ siècle",
    institutionLabel: recruitment.publisher, sourceLabel: recruitment.locator,
    sourceUrls: [recruitment.url, "https://publications.gc.ca/collections/collection_2025/ircc/Ci51-93-2000-fra.pdf#page=13"],
    rightsLabel: "Affiche fédérale du domaine public au Canada. Reproduction de Citoyenneté et Immigration Canada.",
    content: {
      kind: "historical_image", localSrc: "/historical-documents/flux-migratoires-160-acres-c132141.jpg",
      alt: "Sous le mot Canada, une femme tient une gerbe de céréales devant des champs. Le slogan annonce 160 acres de terre par colon.",
      visibleCaption: "Le slogan de cette affiche diffusée en Europe signifie « 160 acres de terre gratuite pour chaque colon ».",
      description: "Un terrain de 160 acres correspond à environ 65 hectares. L’octroi d’une terre était soumis à des conditions.",
    },
  },
  {
    ...objectiveTags, id: "FM-SIFTON-1902", title: sifton.title,
    typeLabel: "Extrait d’un discours à la Chambre des communes", dateLabel: "17 avril 1902",
    authorLabel: "Clifford Sifton, ministre de l’Intérieur", institutionLabel: sifton.publisher,
    sourceLabel: sifton.locator, sourceUrls: [sifton.url, "https://www.lipad.ca/full/1902/04/17/5/"],
    rightsLabel: "Discours de 1902 du domaine public au Canada. Traduction française adaptée par Socrato à partir du compte rendu anglais.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "Dans le Nord-Ouest, nous avons du personnel à Winnipeg et des agents dans différentes régions. Le ministère veut que chaque immigrant qui se présente à notre bureau de Winnipeg soit accueilli le plus rapidement possible. Nos agents doivent faire tout leur possible pour rester en contact avec lui jusqu’à ce qu’il s’installe pour de bon sur une terre.",
    },
  },
] satisfies LearningSessionDocument[];

export const MIGRATION_RECRUITMENT_QUESTION = {
  schemaVersion: 1, scope: "notional", knowledgeHeadingId, relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: "reference-card:flux-migratoires", historicalRecordId: "historical-record:flux-migratoires",
  status: "ready-for-review", format: "document-interpretation", distractors: [],
  id: "question:flux-migratoires:encourager-immigration", operationId: "causes_and_consequences",
  prompt: "Pourquoi le gouvernement canadien encourage-t-il l’immigration au tournant du XXᵉ siècle?",
  instruction: "Indique une raison qui motive le gouvernement canadien.",
  expectedAnswer: "Le gouvernement veut peupler les Prairies canadiennes. Accepter aussi, séparément, développer l’agriculture, faire cultiver davantage de terres ou répondre aux besoins de main-d’œuvre du Canada. Une seule raison précise suffit, même brève ou implicite, par exemple « pour peupler l’Ouest », « pour cultiver les terres » ou « pour avoir plus de travailleurs ». Ne pas exiger les trois objectifs, de chiffre, de citation, de lieu pour les deux motifs économiques ni de preuve. L’offre d’une terre et le travail des agents sont des moyens. Si l’élève ne mentionne que ces moyens ou les avantages pour l’immigrant, le guider vers le résultat recherché par le gouvernement. Distinguer cette omission d’une erreur.",
  historicalDocumentIds: MIGRATION_RECRUITMENT_DOCUMENTS.map(d => d.id),
  commonErrors: [
    "Décrire la distribution de terres ou l’accueil à Winnipeg sans identifier le but de ces mesures.",
    "Expliquer seulement ce qui attire les immigrants, sans donner le point de vue du gouvernement.",
    "Prétendre que le gouvernement veut décourager l’installation durable dans les Prairies.",
  ],
  rationale: "La scène agricole et le suivi des arrivants jusqu’à leur installation permettent d’inférer la finalité de la campagne fédérale.",
  sourceIds: [recruitment.id, sifton.id], sourceCatalog: [recruitment, sifton],
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true,
    approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;

const strathcona = {
  id: "document-source:FM-STRATHCONA", kind: "government",
  title: "Lettre de lord Strathcona à la presse britannique", publisher: "Gouvernement du Canada",
  publicationYear: 1899, url: "https://publications.gc.ca/collections/collection_2021/parl/x12-3/X12-3-11-1899-eng.pdf#page=189",
  locator: "Lord Strathcona, « Canada Attracting Much Attention », Documents de la session, 1899, no 13, p. 116. Lettre reproduite dans le rapport du haut-commissaire du Canada.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

const lastBestWest = {
  id: "document-source:FM-LAST-BEST-WEST", kind: "museum-or-archive",
  title: "The Last Best West", publisher: "Bibliothèque et Archives Canada",
  publicationYear: 1907, url: "https://commons.wikimedia.org/wiki/File:The_Last_Best_West.jpg",
  locator: "Publicité du gouvernement canadien parue dans l’édition de Noël du journal The Globe, Toronto, 25 décembre 1907. Bibliothèque et Archives Canada, reproduction diffusée par Wikimedia Commons.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

const prairieCensus = {
  id: "document-source:FM-PRAIRIES-1916", kind: "government",
  title: "Recensement des provinces des Prairies de 1916", publisher: "Gouvernement du Canada",
  url: "https://publications.gc.ca/collections/collection_2017/statcan/CS98-1916-eng.pdf#page=13",
  locator: "Recensement des provinces des Prairies de 1916, p. XIII",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

const causalTags = { historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: ["causal_connections"] };
export const MIGRATION_WEST_DOCUMENTS = [
  {
    ...causalTags, id: "FM-PRAIRIES-1916", title: prairieCensus.title,
    typeLabel: "Recensements des provinces des Prairies", dateLabel: "1906 à 1916",
    institutionLabel: prairieCensus.publisher, sourceLabel: prairieCensus.locator, sourceUrls: [prairieCensus.url],
    rightsLabel: "Recensement fédéral du domaine public au Canada. Sélection de colonnes et mise en forme par Socrato.",
    content: {
      kind: "comparison_table", caption: "Population totale de chaque province (nombre d’habitants)",
      headers: ["Province", "1906", "1911", "1916"],
      rows: [
        { label: "Manitoba", value: "365 688", secondValue: "461 630", thirdValue: "553 860" },
        { label: "Saskatchewan", value: "257 763", secondValue: "492 432", thirdValue: "647 835" },
        { label: "Alberta", value: "185 412", secondValue: "374 663", thirdValue: "496 525" },
      ],
    },
  },
  {
    ...causalTags, id: "FM-STRATHCONA", title: strathcona.title,
    typeLabel: "Lettre aux journaux du Royaume-Uni", dateLabel: "Rapport de 1899",
    authorLabel: "Lord Strathcona, haut-commissaire du Canada à Londres",
    institutionLabel: strathcona.publisher, sourceLabel: strathcona.locator, sourceUrls: [strathcona.url],
    rightsLabel: "Rapport fédéral du domaine public au Canada. Traduction adaptée de l’anglais par Socrato.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "Ce dont le Canada a le plus besoin, c’est d’habitants. Ses provinces peuvent accueillir des millions de personnes. […] Au Manitoba et dans les Territoires du Nord-Ouest, on offre gratuitement aux colons des terres de 160 acres.",
    },
  },
  {
    ...causalTags, id: "FM-LAST-BEST-WEST", title: lastBestWest.title,
    typeLabel: "Affiche de recrutement publiée dans The Globe", dateLabel: "1907",
    authorLabel: "Gouvernement du Canada", institutionLabel: lastBestWest.publisher,
    sourceLabel: lastBestWest.locator, sourceUrls: [lastBestWest.url],
    rightsLabel: "Publicité fédérale de 1907 du domaine public au Canada. Reproduction intégrale.",
    content: {
      kind: "historical_image", localSrc: "/historical-documents/flux-migratoires-last-best-west-1907.jpg",
      alt: "L’affiche The Last Best West montre des champs, des fermes et du bétail. Elle nomme le Manitoba, la Saskatchewan, l’Alberta et la Colombie-Britannique.",
      visibleCaption: "« Les premiers arrivés ont le premier choix », annonce l’affiche au sujet des terres. Pour se renseigner, on peut écrire à Ottawa ou à Londres, en Angleterre.",
      description: "Le slogan traduit figure en bas à gauche. À droite, l’affiche donne les coordonnées de deux responsables de l’immigration.",
    },
  },
] satisfies LearningSessionDocument[];

export const MIGRATION_WEST_QUESTION = {
  schemaVersion: 1, scope: "notional", knowledgeHeadingId, relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: "reference-card:flux-migratoires", historicalRecordId: "historical-record:flux-migratoires",
  status: "ready-for-review", format: "document-interpretation", distractors: [],
  id: "question:flux-migratoires:causalite-peuplement-ouest", operationId: "causal_connections",
  prompt: "Explique comment la politique d’immigration du gouvernement canadien contribue à la croissance de la population des Prairies au début du XXᵉ siècle.",
  instruction: causalInstruction(
    "Un objectif du gouvernement canadien concernant l’Ouest",
    "Un moyen utilisé pour recruter des immigrants à l’étranger",
    "Une conséquence de ces campagnes sur la population des Prairies",
  ),
  expectedAnswer: "Pour peupler l’Ouest, le gouvernement canadien mène des campagnes publicitaires à l’étranger. Attirés notamment par les terres agricoles offertes, de nombreux immigrants s’installent dans les Prairies, ce qui contribue à la croissance de leur population. Accepter les formulations équivalentes et les liens implicites clairs. L’installation de nouveaux habitants attirés par les campagnes suffit pour le deuxième lien, même sans préciser l’offre de terres. Ne pas exiger de date, de chiffres, de slogan ou de pays précis. Le recensement mesure la population totale, sans isoler l’effet des campagnes. Si un lien est acquis, le reconnaître brièvement et guider uniquement sur l’autre.",
  historicalDocumentIds: MIGRATION_WEST_DOCUMENTS.map(d => d.id),
  commonErrors: [
    "Énumérer les trois éléments sans expliquer les deux liens.",
    "Relier directement le projet de peuplement à la croissance sans expliquer le recours au recrutement à l’étranger.",
    "Citer la hausse des effectifs sans expliquer comment les campagnes amènent des gens à s’installer dans les Prairies.",
    "Confondre la population totale avec le nombre d’immigrants ou attribuer toute la croissance aux campagnes.",
  ],
  rationale: "La lettre met en contexte le projet fédéral. L’affiche illustre les arguments destinés aux futurs colons et le tableau permet de constater l’évolution de la population, sans en établir à lui seul les causes.",
  sourceIds: [prairieCensus.id, strathcona.id, lastBestWest.id], sourceCatalog: [prairieCensus, strathcona, lastBestWest],
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true,
    approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;

const immigrationBuilding = {
  id: "document-source:FM-PORT-QUEBEC", kind: "museum-or-archive",
  title: "Bâtiment de l’immigration au port de Québec", publisher: "British Library",
  url: "https://commons.wikimedia.org/wiki/File:Immigration_Building,_Quebec_(HS85-10-30247).jpg",
  locator: "Quebec Photo Studio and Art Galleries, Immigration Building, Quebec, 1915, British Library, HS85/10/30247. Reproduction sur Wikimedia Commons.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

const portContext = {
  id: "document-source:FM-BASSIN-LOUISE", kind: "museum-or-archive",
  title: "Port prioritaire. Une histoire de l’immigration au port de Québec, partie 2",
  publisher: "Musée canadien de l’immigration du Quai 21",
  url: "https://quai21.ca/recherche/histoire-immigration/port-prioritaire-histoire-quebec-2",
  locator: "Contexte de la légende, section « Immigration par le port du Québec dans les années 1920 », d’après le reportage de Frank Yeigh du 28 mai 1921.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

const jeffs = {
  id: "document-source:FM-JEFFS-1914", kind: "other",
  title: "Homes and Careers in Canada", creator: "Harry Jeffs", publisher: "James Clarke & Co.", publicationYear: 1914,
  url: "https://www.gutenberg.org/files/48456/48456-h/48456-h.htm#:~:text=From%20Quebec%20the%20steerage%20passengers",
  locator: "Harry Jeffs, Homes and Careers in Canada, Londres, James Clarke & Co., 1914, chap. IX, « Leaving the Old Country », passage suivant l’illustration « Emigrants landed at Quebec ». Édition numérisée par le projet Gutenberg, no 48456.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

export const MIGRATION_PORT_DOCUMENTS = [
  {
    ...objectiveTags, id: "FM-PORT-QUEBEC", title: immigrationBuilding.title,
    typeLabel: "Photographie du bâtiment de l’immigration à Québec", dateLabel: "1915",
    authorLabel: "Quebec Photo Studio and Art Galleries", institutionLabel: immigrationBuilding.publisher,
    sourceLabel: immigrationBuilding.locator + " " + portContext.locator, sourceUrls: [immigrationBuilding.url, portContext.url],
    rightsLabel: "Photographie du domaine public au Canada. Légende de Socrato fondée sur les recherches du Musée canadien de l’immigration du Quai 21.",
    content: {
      kind: "historical_image", localSrc: "/historical-documents/flux-migratoires-port-quebec-1915.jpg",
      alt: "Des voies ferrées longent le quai devant le bâtiment de l’immigration au bassin Louise, à Québec.",
      visibleCaption: "En 1921, des médecins et des inspecteurs de l’immigration travaillent à l’étage de ce bâtiment du bassin Louise.",
      description: "La photographie date de 1915. La légende s’appuie sur une description des lieux publiée en 1921.",
    },
  },
  {
    ...objectiveTags, id: "FM-JEFFS-1914", title: jeffs.title,
    typeLabel: "Récit d’un passager du Royal George", dateLabel: "Publié en 1914",
    authorLabel: jeffs.creator, institutionLabel: jeffs.publisher,
    sourceLabel: jeffs.locator, sourceUrls: [jeffs.url, "https://www.gutenberg.org/ebooks/48456"],
    rightsLabel: "Texte anglais de Harry Jeffs (1860-1938), du domaine public au Canada. Traduction française de Socrato. Les crochets indiquent des coupures.",
    content: {
      kind: "historical_excerpt",
      excerpt: "De Québec, les passagers de troisième classe sont acheminés par train à destination. Des représentants […] accompagnent des groupes vers l’ouest jusqu’à Winnipeg […].",
    },
  },
] satisfies LearningSessionDocument[];

export const MIGRATION_PORT_QUESTION = {
  schemaVersion: 1, scope: "notional", knowledgeHeadingId, relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: "reference-card:flux-migratoires", historicalRecordId: "historical-record:flux-migratoires",
  status: "ready-for-review", format: "document-interpretation", distractors: [],
  id: "question:flux-migratoires:port-quebec", operationId: "causes_and_consequences",
  prompt: "Au début du XXᵉ siècle, comment le port de Québec accueille-t-il les immigrants et les aide-t-il à poursuivre leur voyage?",
  instruction: "Précise une fonction des installations pour chaque étape du parcours.",
  expectedAnswer: "Le port permet de vérifier si les immigrants peuvent entrer au Canada, puis les aide à rejoindre leur destination. À l’arrivée, accepter le contrôle de l’état de santé, des papiers ou de l’admissibilité. Une formalité suffit, même implicite. Pour la suite, accepter l’organisation du départ, le passage du bateau au train, l’orientation ou l’accompagnement vers une autre région. Accepter une formulation concrète, comme « on les examine puis ils peuvent prendre le train ». N’exiger ni le mot accueil, ni deux contrôles, ni un billet, ni une ville, ni une date. Deux contrôles ne couvrent que l’arrivée. Une liste de métiers, un simple débarquement ou un nom de ville ne suffisent pas. Si un seul rôle est expliqué, le reconnaître et guider uniquement vers l’autre étape.",
  historicalDocumentIds: MIGRATION_PORT_DOCUMENTS.map(d => d.id),
  commonErrors: [
    "Croire que tous les immigrants s’installent à Québec parce qu’ils y débarquent.",
    "Faire de Winnipeg le point d’entrée maritime ou la destination de tous les immigrants.",
    "Confondre la vérification à l’arrivée avec l’attribution d’un emploi.",
  ],
  rationale: "La légende de la photographie permet d’inférer la fonction des médecins et des inspecteurs. Jeffs décrit le départ de Québec en train et l’accompagnement de certains groupes. Winnipeg est un exemple et non la destination de tous les immigrants.",
  sourceIds: [immigrationBuilding.id, portContext.id, jeffs.id], sourceCatalog: [immigrationBuilding, portContext, jeffs],
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true,
    approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;

const roleTags = { historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: ["differences_and_similarities"] };

const immigrationRules = {
  id: "document-source:FM-REGLEMENT-1921", kind: "government",
  title: "Immigration Regulations", creator: "Gouvernement du Canada", publisher: "The Canada Newspaper Company", publicationYear: 1921,
  url: "https://www.ggarchives.com/IMM/Canada/CanadianImmigrationRegulations-1921.html",
  locator: "Règlement canadien reproduit dans Robert J. Arnott (dir.), Canada Today, 6ᵉ édition, Montréal, 1921-1922, p. 33-34, « Emigration and Settlement », alinéa e), règle générale et première exception de la deuxième réserve (cas a). Transcription consultée aux GG Archives.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

const wintersReport = {
  id: "document-source:FM-WINTERS-1924", kind: "other",
  title: "A Narrative of Facts, 1924", creator: "Claude A. Winters", publisher: "Orphan Homes of Scotland", publicationYear: 1924,
  url: "https://content.iriss.org.uk/goldenbridge/nof/assets/nof1924.pdf#page=18",
  locator: "Claude A. Winters, rapport du directeur au Canada, reproduit dans A Narrative of Facts, Orphan Homes of Scotland, 53ᵉ rapport annuel, 1924, « Emigration Work », p. 32 (vue 18). Collection The Golden Bridge, IRISS. Le directeur donne ici le point de vue de l’organisme sur l’arrivée de jeunes Écossais au Canada.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

export const MIGRATION_ROLES_DOCUMENTS = [
  {
    ...roleTags, id: "FM-REGLEMENT-1921", title: immigrationRules.title,
    typeLabel: "Règlement sur l’immigration au Canada", dateLabel: "1921",
    authorLabel: immigrationRules.creator, institutionLabel: immigrationRules.publisher,
    sourceLabel: immigrationRules.locator, sourceUrls: [immigrationRules.url],
    rightsLabel: "Texte réglementaire fédéral du domaine public au Canada. Traduction et adaptation en français simplifié par Socrato. […] indique une coupure.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "Pour entrer au Canada, un immigrant de 18 ans ou plus qui voyage seul doit normalement avoir au moins 250 $. Il doit aussi avoir un billet pour se rendre à destination ou assez d’argent pour l’acheter. […] L’agent d’immigration peut toutefois accepter une somme moins élevée. C’est le cas, par exemple, si un homme lui prouve qu’un emploi l’attend dans une ferme et qu’il a les moyens de s’y rendre.",
    },
  },
  {
    ...roleTags, id: "FM-WINTERS-1924", title: wintersReport.title,
    typeLabel: "Rapport d’un organisme d’entraide", dateLabel: "1924",
    authorLabel: "Claude A. Winters, directeur au Canada des Orphan Homes of Scotland", institutionLabel: wintersReport.publisher,
    sourceLabel: wintersReport.locator, sourceUrls: [wintersReport.url],
    rightsLabel: "Texte de Claude A. Winters (mort en 1961), du domaine public au Canada. Traduction française de Socrato. Les crochets signalent une précision.",
    content: {
      kind: "historical_excerpt",
      excerpt: "Nous étions très fiers des soixante-trois garçons et filles arrivés [d’Écosse] sous la responsabilité de M. et Mme Douglas. Comme d’habitude, tous ont été très facilement placés dans de bons foyers, car nous avions reçu de nombreuses demandes parmi lesquelles choisir.",
    },
  },
] satisfies LearningSessionDocument[];

export const MIGRATION_ROLES_QUESTION = {
  schemaVersion: 1, scope: "notional", knowledgeHeadingId, relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: "reference-card:flux-migratoires", historicalRecordId: "historical-record:flux-migratoires",
  status: "ready-for-review", format: "document-interpretation", distractors: [],
  id: "question:flux-migratoires:agents-organismes", operationId: "differences_and_similarities",
  prompt: "Quelle différence existe-t-il entre le rôle des agents d’immigration et celui des organismes communautaires auprès des nouveaux arrivants dans les années 1920?",
  instruction: "Compare les deux rôles au Canada.",
  expectedAnswer: "Les agents vérifient si les immigrants remplissent les conditions d’entrée au Canada, tandis que les organismes communautaires les aident à s’installer, par exemple en leur trouvant un foyer. Accepter deux actions concrètes bien attribuées, même en deux phrases ou en deux messages, dans les deux ordres et sans mot de liaison imposé. Pour les agents, accepter le contrôle des papiers, des ressources ou d’un emploi déjà assuré, ou l’application des règles d’admission. Pour les organismes, accepter l’aide à l’installation, au logement, à l’orientation ou à la recherche d’emploi. « Ils aident » seul est trop vague. Ne pas exiger de date, de nombre, de nom propre ni d’exemple supplémentaire. Si un seul rôle est juste, le valoriser brièvement et relancer uniquement sur l’autre.",
  historicalDocumentIds: MIGRATION_ROLES_DOCUMENTS.map(d => d.id),
  commonErrors: [
    "Penser que l’agent trouve un emploi à l’immigrant alors que l’emploi est déjà assuré.",
    "Attribuer aux organismes la décision d’admettre les immigrants au Canada.",
    "Assimiler le placement dans un foyer à une adoption ou le généraliser à tous les immigrants.",
  ],
  rationale: "L’agent peut accorder une exception après examen des preuves fournies. Le directeur décrit ce que son organisme fait pour les jeunes à leur arrivée. Son appréciation des foyers ne permet pas de juger des conditions de vie réelles des enfants.",
  sourceIds: [immigrationRules.id, wintersReport.id], sourceCatalog: [immigrationRules, wintersReport],
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true,
    approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;

const britishPoster = {
  id: "document-source:FM-AFFICHE-GB", kind: "government",
  title: "Canada Is Your Land for the Asking", publisher: "Gouvernement du Canada",
  url: "https://www.migrationmuseum.org/wp-content/uploads/2021/08/Departures-Teaching-Resource_RW_compressed.pdf#page=14",
  locator: "Affiche destinée au public britannique, début du XXᵉ siècle, sans année précise. Reproduite par le Migration Museum de Londres, Departures, p. 14. Pour les bureaux canadiens au Royaume-Uni, voir le bulletin de la Société historique de l’immigration canadienne, no 92, p. 17.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

const leeCertificate = {
  id: "document-source:FM-LEE-DON", kind: "museum-or-archive",
  title: "Certificate for Don Lee – Chinese Immigration Act", publisher: "Bibliothèque publique de Vancouver", publicationYear: 1918,
  url: "https://commons.wikimedia.org/wiki/File:Chinese_Immigration_Act_of_1885_certificate_VPL_30625.jpg",
  locator: "Ministère de l’Intérieur du Canada, certificat C.I. 5 no 85605, Vancouver, 2 août 1918. Bibliothèque publique de Vancouver, collection de photographies historiques, pièce 30625. Le nom est inscrit « Lee Don » sur le certificat.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

const passportRules = {
  ...immigrationRules,
  id: "document-source:FM-PASSEPORT-1921",
  locator: "Règlement canadien reproduit dans Robert J. Arnott (dir.), Canada Today, 6ᵉ édition, Montréal, 1921-1922, p. 33-34, « Emigration and Settlement », alinéa d). Transcription consultée aux GG Archives.",
} as const satisfies ReferenceSource;

export const MIGRATION_TREATMENT_DOCUMENTS = [
  {
    ...roleTags, id: "FM-AFFICHE-GB", title: britishPoster.title,
    typeLabel: "Affiche diffusée en Grande-Bretagne", dateLabel: "Début du XXᵉ siècle",
    authorLabel: britishPoster.publisher, institutionLabel: "Migration Museum",
    sourceLabel: britishPoster.locator, sourceUrls: [britishPoster.url, "https://cihs-shic.ca/wp-content/uploads/2026/01/CIHS-Bulletin-92-March-2020.pdf#page=17"],
    rightsLabel: "Affiche fédérale d’époque du domaine public au Canada. Traduction des inscriptions par Socrato.",
    content: {
      kind: "historical_image", localSrc: "/historical-documents/flux-migratoires-affiche-grande-bretagne.jpg",
      alt: "Un personnage soulève un rideau sur des champs, des fermes et un train. Deux médaillons portent les mots Health et Wealth.",
      visibleCaption: "Sous le paysage agricole, on lit « Santé » et « Richesse ». L’affiche invite les lecteurs à se renseigner auprès des bureaux du gouvernement canadien, notamment à Londres et à Liverpool.",
      description: "Le titre de l’affiche se traduit librement par « Le Canada est à vous, il suffit de le demander ».",
    },
  },
  {
    ...roleTags, id: "FM-LEE-DON", title: leeCertificate.title,
    typeLabel: "Certificat délivré à Vancouver", dateLabel: "2 août 1918",
    authorLabel: "Ministère de l’Intérieur du Canada", institutionLabel: leeCertificate.publisher,
    sourceLabel: leeCertificate.locator, sourceUrls: [leeCertificate.url, "https://www.flickr.com/photos/99915476@N04/10952051226/"],
    rightsLabel: "Certificat fédéral de 1918 du domaine public au Canada. Reproduction de la Bibliothèque publique de Vancouver.",
    content: {
      kind: "historical_image", localSrc: "/historical-documents/flux-migratoires-certificat-lee-don-1918.jpg",
      alt: "Certificat au nom de Lee Don, avec sa photographie et la mention manuscrite Five Hundred Dollars.",
      visibleCaption: "Ce reçu confirme que Lee Don a payé 500 $ à son arrivée au Canada. Le montant correspond à la taxe exigée en vertu de la loi sur l’immigration chinoise alors en vigueur.",
      description: "Lee Don, âgé de 22 ans, est arrivé à Victoria le 23 juillet 1918. Le certificat a été délivré à Vancouver.",
    },
  },
  {
    ...roleTags, id: "FM-PASSEPORT-1921", title: passportRules.title,
    typeLabel: "Règlement sur l’entrée au Canada", dateLabel: "1921",
    authorLabel: passportRules.creator, institutionLabel: passportRules.publisher,
    sourceLabel: passportRules.locator, sourceUrls: [passportRules.url],
    rightsLabel: "Texte réglementaire fédéral du domaine public au Canada. Traduction et adaptation en français simplifié par Socrato. […] indique une coupure.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "Pour entrer au Canada, les voyageurs doivent en général présenter un passeport valide délivré par leur pays. Ils doivent le présenter dans l’année qui suit sa délivrance. […] Cette obligation ne s’applique pas aux sujets britanniques qui viennent du Royaume-Uni de Grande-Bretagne et d’Irlande, même s’ils passent par un autre pays. […]",
    },
  },
] satisfies LearningSessionDocument[];

export const MIGRATION_TREATMENT_QUESTION = {
  schemaVersion: 1, scope: "notional", knowledgeHeadingId, relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: "reference-card:flux-migratoires", historicalRecordId: "historical-record:flux-migratoires",
  status: "ready-for-review", format: "document-interpretation", distractors: [],
  id: "question:flux-migratoires:traitement-immigrants", operationId: "differences_and_similarities",
  prompt: "Quelle différence observe-t-on entre les mesures prises par le gouvernement canadien envers les immigrants britanniques et celles prises envers les immigrants chinois au début du XXᵉ siècle?",
  instruction: "Compare les mesures prises envers les deux groupes.",
  expectedAnswer: "Le gouvernement cherche à attirer les Britanniques, tandis qu’il freine l’immigration chinoise, notamment par une taxe d’entrée. Une seule différence suffit. Accepter la dispense de passeport des Britanniques venant du Royaume-Uni comparée à la taxe imposée aux immigrants chinois, même sans mention de l’affiche. Accepter aussi la publicité en Grande-Bretagne ou l’exemption de cette taxe particulière en contraste avec la taxe chinoise. La comparaison peut être implicite, en deux phrases ou en deux messages. Aucun montant, date, terme technique ou connecteur précis n’est obligatoire. Si un seul côté est juste, le reconnaître et relancer sur l’autre. La dispense de passeport ne supprime pas toutes les conditions d’entrée. Distinguer la taxe de 1918 des restrictions de 1923. Ne pas valider une interdiction totale ou une aide financière versée à Lee Don.",
  historicalDocumentIds: MIGRATION_TREATMENT_DOCUMENTS.map(d => d.id),
  commonErrors: [
    "Interpréter le reçu comme une somme versée par le gouvernement à Lee Don.",
    "Présenter la loi de 1923 comme la source de la taxe payée en 1918.",
    "Confondre une dispense de passeport avec une entrée sans aucune condition.",
    "Décrire les documents sans comparer les mesures prises envers les deux groupes.",
  ],
  rationale: "Le Canada attire les Britanniques par la publicité et dispense ceux qui viennent du Royaume-Uni de présenter un passeport en 1921. À l’inverse, la taxe payée par Lee Don en 1918 illustre un obstacle financier imposé aux immigrants chinois.",
  sourceIds: [britishPoster.id, leeCertificate.id, passportRules.id], sourceCatalog: [britishPoster, leeCertificate, passportRules],
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true,
    approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;

const familyPortrait = {
  id: "document-source:FM-YUCHO-CHOW", kind: "museum-or-archive",
  title: "Superimposed Family Portrait", creator: "Studio Yucho Chow", publisher: "Archives de la Ville de Vancouver",
  url: "https://www.canadashistory.ca/getmedia/a234288e-f01f-4b03-995b-77e6ee65233a/EduLesChangemakersofChineseAncestry.pdf#page=29",
  locator: "Archives de la Ville de Vancouver, Yucho Chow Community Archive Collection, AM1688-S1-F5, 2021-034.262. Photographie reproduite par Histoire Canada, pièce 19, p. 63 (vue 29).",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

const victoriaBill = {
  id: "document-source:FM-VICTORIA-1923", kind: "other",
  title: "Canadian Chinese Bill Is Passed", publisher: "Victoria Daily Times", publicationYear: 1923,
  url: "https://upload.wikimedia.org/wikipedia/commons/d/d4/Victoria_Daily_Times_%281923-06-27%29_%28IA_victoriadailytimes19230627%29.pdf#page=1",
  locator: "« Canadian Chinese Bill Is Passed », Victoria Daily Times, Victoria (Colombie-Britannique), 27 juin 1923, p. 1. Dépêche non signée d’Ottawa. Le journal relate les débats du Sénat avant l’entrée en vigueur de la loi le 1ᵉʳ juillet.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

export const MIGRATION_FAMILY_DOCUMENTS = [
  {
    ...objectiveTags, id: "FM-YUCHO-CHOW", title: familyPortrait.title,
    typeLabel: "Portrait de famille", dateLabel: "Fin des années 1910 ou début des années 1920",
    authorLabel: familyPortrait.creator, institutionLabel: familyPortrait.publisher,
    sourceLabel: familyPortrait.locator, sourceUrls: [familyPortrait.url],
    rightsLabel: "Photographie antérieure à 1949, du domaine public au Canada. Le montage fait partie du document d’époque.",
    content: {
      kind: "historical_image", localSrc: "/historical-documents/flux-migratoires-portrait-yucho-chow.jpg",
      alt: "À gauche, une femme assise et un enfant qui tient des fleurs. À droite, un homme assis et un jeune homme debout.",
      visibleCaption: "Au début du XXᵉ siècle, des familles chinoises font réaliser des portraits à partir de photographies prises séparément en Chine et au Canada. Sur ce portrait réalisé à Vancouver, la femme et l’enfant ont été ajoutés à la photographie originale.",
      description: "Le studio Yucho Chow a photographié les deux personnes de droite à Vancouver. On ignore la date exacte du montage, qui pourrait être antérieur à la loi de 1923.",
    },
  },
  {
    ...objectiveTags, id: "FM-VICTORIA-1923", title: victoriaBill.title,
    typeLabel: "Article sur le projet de loi au Sénat", dateLabel: "27 juin 1923",
    authorLabel: victoriaBill.publisher, institutionLabel: victoriaBill.publisher,
    sourceLabel: victoriaBill.locator, sourceUrls: [victoriaBill.url],
    rightsLabel: "Article non signé de 1923 du domaine public au Canada. Traduction et adaptation en français simplifié par Socrato. […] indique une coupure.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "Le Sénat a adopté hier soir le projet de loi sur l’immigration chinoise. Le sénateur Willoughby avait proposé une exception pour permettre aux épouses et aux enfants mineurs des commerçants chinois installés au Canada d’entrer au pays. […] Certains sénateurs se sont opposés à cette exception. La proposition du sénateur Willoughby a finalement été retirée.",
    },
  },
] satisfies LearningSessionDocument[];

export const MIGRATION_FAMILY_QUESTION = {
  schemaVersion: 1, scope: "notional", knowledgeHeadingId, relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: "reference-card:flux-migratoires", historicalRecordId: "historical-record:flux-migratoires",
  status: "ready-for-review", format: "document-interpretation", distractors: [],
  id: "question:flux-migratoires:separation-familles", operationId: "causes_and_consequences",
  prompt: "Quelle conséquence la Loi de l’immigration chinoise de 1923 a-t-elle sur la vie familiale des immigrants chinois établis au Canada?",
  instruction: "Indique une seule conséquence sur la vie familiale.",
  expectedAnswer: "La loi prolonge la séparation de nombreuses familles. Une seule conséquence familiale précise suffit, même exprimée brièvement. Accepter « Les familles restent séparées pendant plusieurs années », « Les enfants ne peuvent plus rejoindre leur père au Canada », la difficulté à faire venir son conjoint ou le fait de grandir loin d’un parent. Le lien avec la loi peut rester implicite. Ne pas exiger de justification supplémentaire, de durée, de profession, de date, de référence au portrait ni de mention à la fois des épouses et des enfants. Réserver le crédit partiel à un effet familial imprécis. Une restriction d’entrée seule ne détermine aucune conséquence familiale. La reconnaître brièvement et guider vers son effet sur les familles. Si l’élève croit que les proches peuvent désormais venir, le renvoyer à la dernière phrase de l’article pour distinguer la proposition du sénateur du projet de loi. Ne pas attribuer à la loi la situation de cette famille précise. Distinguer les restrictions de 1923 de la taxe antérieure.",
  historicalDocumentIds: MIGRATION_FAMILY_DOCUMENTS.map(d => d.id),
  commonErrors: [
    "Croire que la proposition du sénateur a été adoptée ou que le projet de loi entier a été retiré.",
    "Affirmer que la loi expulse les familles établies au Canada ou impose la taxe de 500 $.",
    "Présenter le montage comme la preuve que la loi de 1923 a séparé cette famille précise.",
  ],
  rationale: "Le portrait illustre une pratique qui pouvait déjà exister. Le retrait de la proposition sur les proches des commerçants aide à comprendre comment les restrictions ont empêché des familles de se retrouver.",
  sourceIds: [familyPortrait.id, victoriaBill.id], sourceCatalog: [familyPortrait, victoriaBill],
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true,
    approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;

const admissionSeries = {
  id: "document-source:FM-ADMISSIONS-1926", kind: "government",
  title: "Annuaire du Canada, 1926, tableau 9", publisher: "Bureau fédéral de la statistique", publicationYear: 1926,
  url: "https://www66.statcan.gc.ca/eng/1926/192602180178_p.%20178.pdf",
  locator: "Annuaire du Canada, 1926, p. 178, tableau 9.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

const sloanArticle = {
  id: "document-source:FM-VICTORIA-1922", kind: "other",
  title: "Article sur la résolution proposée par William Sloan", publisher: "Victoria Daily Times", publicationYear: 1922,
  url: "https://upload.wikimedia.org/wikipedia/commons/9/90/Victoria_Daily_Times_%281922-11-11%29_%28IA_victoriadailytimes19221111%29.pdf#page=1",
  locator: "Victoria Daily Times, Victoria (Colombie-Britannique), 11 novembre 1922, p. 1. Article non signé sur l’intervention de William Sloan à l’Assemblée législative de la Colombie-Britannique.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

const exclusionAct = {
  id: "document-source:FM-LOI-1923", kind: "government",
  title: "Loi de l’immigration chinoise de 1923", publisher: "Parlement du Canada", publicationYear: 1923,
  url: "https://www.openschool.bc.ca/bambooshoots/gallery/gr9/Lesson2_Immigration_1923-1946/documents/Exclusion%20Act%201923.pdf#page=3",
  locator: "Statuts du Canada, 1923, 13-14 George V, chapitre 38, article 5, p. 303-304. Fac-similé diffusé par Open School BC.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

export const MIGRATION_EXCLUSION_DOCUMENTS = [
  {
    ...causalTags, id: "FM-ADMISSIONS-1926", title: admissionSeries.title,
    typeLabel: "Tableau statistique", dateLabel: "1921 à 1926",
    authorLabel: admissionSeries.publisher, sourceLabel: admissionSeries.locator, sourceUrls: [admissionSeries.url],
    rightsLabel: "Publication fédérale du domaine public au Canada. Sélection et mise en forme des données par Socrato. Chaque période va du 1ᵉʳ avril au 31 mars de l’année suivante.",
    content: {
      kind: "comparison_table", caption: "Immigrants chinois admis au Canada par période de douze mois",
      headers: ["Années", "Nombre d’admissions"],
      rows: [
        { label: "1921–1922", value: "1 746" },
        { label: "1922–1923", value: "711" },
        { label: "1923–1924", value: "674" },
        { label: "1924–1925", value: "0" },
        { label: "1925–1926", value: "0" },
      ],
    },
  },
  {
    ...causalTags, id: "FM-VICTORIA-1922", title: sloanArticle.title,
    typeLabel: "Article de journal", dateLabel: "11 novembre 1922",
    authorLabel: sloanArticle.publisher, institutionLabel: sloanArticle.publisher,
    sourceLabel: sloanArticle.locator, sourceUrls: [sloanArticle.url],
    rightsLabel: "Article non signé de 1922 du domaine public au Canada. Traduction et adaptation en français simplifié par Socrato. […] indique une coupure.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "William Sloan, ministre des Mines de la Colombie-Britannique, souhaite empêcher complètement l’arrivée des immigrants chinois, japonais et des autres immigrants asiatiques. […] Il demande à l’Assemblée législative d’adopter une résolution invitant le gouvernement fédéral à modifier sa loi sur l’immigration afin d’interdire l’immigration asiatique au Canada.",
    },
  },
  {
    ...causalTags, id: "FM-LOI-1923", title: exclusionAct.title,
    typeLabel: "Loi de l’immigration chinoise, article 5", dateLabel: "1923",
    institutionLabel: exclusionAct.publisher, sourceLabel: exclusionAct.locator, sourceUrls: [exclusionAct.url],
    rightsLabel: "Loi fédérale du domaine public au Canada. Traduction et adaptation en français simplifié par Socrato. […] indique une coupure.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "Pour les personnes d’origine chinoise, le droit d’entrer au Canada est réservé à certaines catégories, quelle que soit leur citoyenneté. Sont admis les représentants de gouvernements et leur personnel […] ainsi que les enfants nés au Canada qui reviennent de l’étranger […]. Sont aussi admis, sous certaines conditions, les commerçants reconnus par le règlement et les étudiants inscrits dans un établissement autorisé à décerner des diplômes universitaires. […]",
    },
  },
] satisfies LearningSessionDocument[];

export const MIGRATION_EXCLUSION_QUESTION = {
  schemaVersion: 1, scope: "notional", knowledgeHeadingId, relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: "reference-card:flux-migratoires", historicalRecordId: "historical-record:flux-migratoires",
  status: "ready-for-review", format: "document-interpretation", distractors: [],
  id: "question:flux-migratoires:causalite-exclusion-1923", operationId: "causal_connections",
  prompt: "Explique comment les pressions des opposants à l’immigration chinoise influencent le nombre d’immigrants chinois admis au Canada dans les années 1920.",
  instruction: causalInstruction(
    "Une revendication des opposants à l’immigration chinoise",
    "L’adoption de la Loi de l’immigration chinoise de 1923",
    "L’évolution du nombre d’immigrants chinois admis au Canada",
  ),
  expectedAnswer: "Des opposants, dont William Sloan en Colombie-Britannique, réclament l’arrêt de l’immigration asiatique, notamment chinoise. Ces pressions contribuent à l’adoption par le Parlement canadien de la loi de 1923, qui limite l’entrée des personnes d’origine chinoise à quelques catégories. Comme la plupart ne peuvent plus entrer, les admissions chutent. Accepter les liens implicites clairs et les formulations équivalentes, y compris une quasi-interdiction. Une simple succession chronologique ne suffit pas. Vérifier séparément pourquoi le Parlement intervient et pourquoi la loi fait baisser les admissions. Accepter une demande de limiter ou d’empêcher l’immigration chinoise. Ne pas exiger de nommer Sloan, la province, les autres groupes, les exceptions ou les chiffres. Distinguer la demande d’interdiction totale de Sloan des restrictions effectivement adoptées. Ne pas exiger de répéter un lien acquis. Les deux exercices complets suivant la loi comptent zéro admission, sans interdiction absolue. Distinguer les admissions de la population déjà installée et ne pas attribuer à la loi la baisse qui précède son adoption.",
  historicalDocumentIds: MIGRATION_EXCLUSION_DOCUMENTS.map(d => d.id),
  commonErrors: [
    "Énumérer les faits sans relier les revendications à la décision du Parlement ou les restrictions à la chute des admissions.",
    "Confondre la loi de 1923 avec la taxe d’entrée antérieure ou affirmer que la loi ne prévoit aucune exception.",
    "Confondre les admissions et la population déjà au Canada ou attribuer à la loi toute la baisse depuis 1921.",
    "Confondre la résolution proposée par Sloan en 1922 avec la loi fédérale de 1923 ou étendre cette loi à toute l’immigration asiatique.",
  ],
  rationale: "Le journal illustre une pression politique exercée en 1922. La demande de Sloan va plus loin que la loi fédérale de 1923. L’article 5 explique pourquoi peu de personnes restent admissibles. L’exercice 1923–1924 couvre des mois avant et après la loi. Comparer notamment 1922–1923 aux exercices 1924–1925 et 1925–1926.",
  sourceIds: [admissionSeries.id, sloanArticle.id, exclusionAct.id], sourceCatalog: [admissionSeries, sloanArticle, exclusionAct],
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true,
    approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;

const veteranCartoon = {
  id: "document-source:FM-VETERAN-1921", kind: "other",
  title: "La Colombie-Britannique représentée par un personnage", publisher: "The Veteran", publicationYear: 1921,
  url: "https://loi.uvic.ca/secondary/resources/documents/lesson%202/Landscapes%20of%20Injustice%202020%20Lesson%202%20PRINT.pdf#page=19",
  locator: "Dessin signé « OWL », The Veteran, Toronto, juillet 1921. Reproduit dans Landscapes of Injustice, Université de Victoria, leçon 2, source 2.6, p. 19, d’après Great Canadian Political Cartoons, 1915–1945. Dessin seul, sans la légende d’origine qui emploie des termes injurieux.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

const victoriaMerchants = {
  id: "document-source:FM-MARCHANDS-1922", kind: "other",
  title: "Retailers Back Exclusion Move", publisher: "Victoria Daily Times", publicationYear: 1922,
  url: "https://upload.wikimedia.org/wikipedia/commons/c/c0/Victoria_Daily_Times_%281922-03-01%29_%28IA_victoriadailytimes19220301%29.pdf#page=14",
  locator: "Victoria Daily Times, Victoria (Colombie-Britannique), 1ᵉʳ mars 1922, p. 14, deux premières colonnes. Compte rendu d’une réunion de commerçants à l’hôtel Dominion.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

export const MIGRATION_ATTITUDE_DOCUMENTS = [
  {
    ...roleTags, id: "FM-VETERAN-1921", title: veteranCartoon.title,
    typeLabel: "Caricature de presse", dateLabel: "juillet 1921",
    authorLabel: veteranCartoon.publisher, institutionLabel: veteranCartoon.publisher,
    sourceLabel: veteranCartoon.locator, sourceUrls: [veteranCartoon.url],
    rightsLabel: "Dessin de 1921 signé « OWL », auteur non identifié. Domaine public au Canada selon l’article 6.1 de la Loi sur le droit d’auteur, sous réserve de l’identification de l’auteur. La reproduction exclut la mise en page pédagogique.",
    content: {
      kind: "historical_image", localSrc: "/historical-documents/flux-migratoires-veteran-1921.png",
      alt: "Un grand personnage portant les lettres « B.C. » donne un coup de pied en direction de trois personnages plus petits. L’un d’eux a les bras en l’air et les deux autres courent.",
      visibleCaption: "Les lettres « B.C. » désignent la Colombie-Britannique. D’après la légende originale, deux des trois petits personnages représentent des personnes d’origine chinoise et japonaise.",
      description: "Le troisième personnage, coiffé d’un haut-de-forme, représente les mormons. Le dessin reprend des stéréotypes de l’époque.",
    },
  },
  {
    ...roleTags, id: "FM-MARCHANDS-1922", title: victoriaMerchants.title,
    typeLabel: "Article de journal", dateLabel: "1ᵉʳ mars 1922",
    authorLabel: victoriaMerchants.publisher, institutionLabel: victoriaMerchants.publisher,
    sourceLabel: victoriaMerchants.locator, sourceUrls: [victoriaMerchants.url],
    rightsLabel: "Article non signé de 1922 du domaine public au Canada. Traduction et adaptation au discours indirect par Socrato. […] indique une coupure.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "Lors d’une réunion de commerçants à Victoria, J. D. O’Connell […] propose de ne plus faire affaire avec les personnes d’origine asiatique pour éliminer leur concurrence. Il suggère aussi de s’entendre avec les propriétaires et les agents immobiliers pour que ces personnes ne puissent habiter que dans un seul quartier de la ville. […]",
    },
  },
] satisfies LearningSessionDocument[];

export const MIGRATION_ATTITUDE_QUESTION = {
  schemaVersion: 1, scope: "notional", knowledgeHeadingId, relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: "reference-card:flux-migratoires", historicalRecordId: "historical-record:flux-migratoires",
  status: "ready-for-review", format: "document-interpretation", distractors: [],
  id: "question:flux-migratoires:attitude-entre-deux-guerres", operationId: "differences_and_similarities",
  prompt: "Quelle attitude commune envers les immigrants d’origine asiatique se dégage de ces deux documents publiés au Canada durant l’entre-deux-guerres? Appuie ta réponse sur un élément de chacun des documents.",
  instruction: "Dégage l’attitude commune et justifie-la par un détail de la caricature et un élément de l’article.",
  expectedAnswer: "Une attitude de rejet envers les immigrants d’origine asiatique se dégage des deux documents. Dans la caricature, le personnage qui représente la Colombie-Britannique les repousse d’un coup de pied. Dans l’article, O’Connell propose de ne plus faire affaire avec eux. Trois éléments sont nécessaires, dans n’importe quel ordre et sur l’ensemble des échanges. Accepter une attitude équivalente (exclusion, hostilité, discrimination, racisme, xénophobie) ou une méfiance illustrée par la mise à l’écart. Une formulation implicite claire suffit. Exiger un élément de chaque document. Pour le dessin, accepter aussi le personnage qui chasse les autres ou les fait fuir. Pour l’article, accepter aussi la proposition de les obliger à habiter dans un seul quartier. Deux propositions de l’article ne remplacent pas le détail visuel. Ne pas exiger les numéros des documents, de dates, de citation ni le nom des personnages. Les simples descriptions sans interprétation commune restent partielles. Reconnaître les acquis et demander uniquement ce qui manque.",
  historicalDocumentIds: MIGRATION_ATTITUDE_DOCUMENTS.map(d => d.id),
  commonErrors: [
    "Décrire les deux documents sans dégager l’attitude commune.",
    "Appuyer l’attitude sur un seul document, même avec deux exemples.",
    "Présenter le geste symbolique comme une expulsion officielle ou le projet d’O’Connell comme une loi en vigueur.",
    "Généraliser cette attitude à tous les Canadiens ou présenter les préjugés comme des faits.",
  ],
  rationale: "Le geste du personnage et les propositions rapportées dans le journal illustrent deux façons de tenir des personnes à l’écart en raison de leur origine. L’élève doit établir ce rapprochement en utilisant les deux sources.",
  sourceIds: [veteranCartoon.id, victoriaMerchants.id], sourceCatalog: [veteranCartoon, victoriaMerchants],
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true,
    approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;

const refugeeVolume = "Documents relatifs aux relations extérieures du Canada, vol. 6, 1936–1939, Ottawa, Information Canada, 1972";
const refugeeVolumeUrl = "https://publications.gc.ca/collections/collection_2015/maecd-dfatd/E2-3972-6.pdf";
const refugeeRights = "Texte officiel publié en 1972 au plus tard. Domaine public au Canada (art. 12 de la Loi sur le droit d’auteur). Traduction et adaptation de l’anglais par Socrato. […] indique une coupure.";

const dominionsTelegram = {
  id: "document-source:FM-DOMINIONS-1938", kind: "government",
  title: "Télégramme du secrétaire britannique aux Dominions", publisher: "Gouvernement du Royaume-Uni", publicationYear: 1938,
  url: refugeeVolumeUrl + "#page=982",
  locator: `Télégramme circulaire B. 413 au secrétaire d’État aux Affaires extérieures du Canada, Londres, 26 novembre 1938. ${refugeeVolume}, document 647, p. 834.`,
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

const blairLetter = {
  id: "document-source:FM-BLAIR-1939", kind: "government",
  title: "Lettre du directeur de l’Immigration du Canada", publisher: "Gouvernement du Canada", publicationYear: 1939,
  url: refugeeVolumeUrl + "#page=1017",
  locator: `Frederick C. Blair au sous-secrétaire d’État aux Affaires extérieures, Ottawa, 25 février 1939. ${refugeeVolume}, document 679, p. 868–870, extrait de la p. 869.`,
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

export const MIGRATION_CHILDREN_DOCUMENTS = [
  {
    ...roleTags, id: "FM-DOMINIONS-1938", title: dominionsTelegram.title,
    typeLabel: "Télégramme britannique", dateLabel: "26 novembre 1938",
    authorLabel: "Secrétaire aux Dominions", institutionLabel: dominionsTelegram.publisher,
    sourceLabel: dominionsTelegram.locator + " Note de contexte de Socrato fondée sur l’Encyclopédie de la Shoah, United States Holocaust Memorial Museum, « Kindertransports to the United Kingdom, 1938–1939 ».",
    sourceUrls: [dominionsTelegram.url, "https://encyclopedia.ushmm.org/content/en/article/kindertransport-1938-40"],
    rightsLabel: refugeeRights + " La note entre crochets est distincte du télégramme.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "Le Royaume-Uni accueille déjà des réfugiés à mesure que les organismes bénévoles peuvent subvenir à leurs besoins. […] Des mesures spéciales facilitent toutefois l’entrée d’un grand nombre d’enfants de moins de 17 ans pour qu’ils puissent poursuivre leurs études. […]\n\n[Note de Socrato — En décembre 1938, des enfants juifs débarquent en Angleterre. Leurs parents sont restés en Allemagne.]",
    },
  },
  {
    ...roleTags, id: "FM-BLAIR-1939", title: blairLetter.title,
    typeLabel: "Lettre du directeur de l’Immigration", dateLabel: "25 février 1939",
    authorLabel: "Frederick C. Blair", institutionLabel: blairLetter.publisher,
    sourceLabel: blairLetter.locator, sourceUrls: [blairLetter.url], rightsLabel: refugeeRights,
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "Depuis quelques années, nous avons pour principe de ne pas séparer les familles qui vivent à l’étranger. […] Au Canada, nous avons refusé les demandes visant à faire venir des enfants seuls, sauf celles des orphelins. Quand un enfant a encore sa famille, nous refusons sa demande ou nous accueillons toute la famille ensemble.",
    },
  },
] satisfies LearningSessionDocument[];

export const MIGRATION_CHILDREN_QUESTION = {
  schemaVersion: 1, scope: "notional", knowledgeHeadingId, relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: "reference-card:flux-migratoires", historicalRecordId: "historical-record:flux-migratoires",
  status: "ready-for-review", format: "document-interpretation", distractors: [],
  id: "question:flux-migratoires:enfants-refugies-1938-1939", operationId: "differences_and_similarities",
  prompt: "Quelle différence observe-t-on entre les conditions d’accueil des enfants juifs réfugiés au Royaume-Uni en 1938 et au Canada en 1939?",
  instruction: "Compare les conditions d’admission des enfants dans les deux pays.",
  expectedAnswer: "Le Royaume-Uni accueille des enfants juifs sans leurs parents, tandis qu’au Canada, ceux qui ont encore leur famille ne peuvent être admis qu’avec elle. Accepter aussi le contraste entre les facilités britanniques pour venir étudier et les restrictions canadiennes à l’entrée des enfants seuls, ou entre la venue sans parents au Royaume-Uni et l’exception réservée aux orphelins au Canada. Accepter Angleterre pour Royaume-Uni et les formulations simples comme « Là-bas les enfants peuvent venir seuls, au Canada ils doivent venir en famille » si le contexte identifie les pays. Ne pas exiger la mention des orphelins, de l’âge, des études, des dates, du nom du programme ni de preuve supplémentaire si le contraste est clair. Réunir les éléments de plusieurs interventions. Un seul pays ou « c’est plus facile au Royaume-Uni » sans précision est partiel. Distinguer un enfant sans ses parents d’un orphelin. Corriger les affirmations absolues selon lesquelles aucun enfant ne pouvait entrer au Canada, seuls les orphelins pouvaient y entrer même en famille, tous les orphelins étaient automatiquement admis ou tous les enfants étaient admis sans condition au Royaume-Uni.",
  historicalDocumentIds: MIGRATION_CHILDREN_DOCUMENTS.map(d => d.id),
  commonErrors: [
    "Décrire un seul pays ou comparer seulement les dates.",
    "Conclure que le Canada refusait tous les enfants ou acceptait automatiquement tous les orphelins.",
    "Attribuer au Canada les mesures britanniques ou confondre un enfant voyageant seul avec un orphelin.",
  ],
  rationale: "Le télégramme décrit des mesures pour faciliter les études. La note de contexte permet de déduire que des enfants ont été accueillis sans leurs parents. La lettre de Blair expose la règle canadienne et l’exception pour les orphelins. L’élève doit rapprocher les deux situations.",
  sourceIds: [dominionsTelegram.id, blairLetter.id], sourceCatalog: [dominionsTelegram, blairLetter],
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true,
    approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;

const saintLouisStudy = "https://quai21.ca/recherche/histoire-immigration/canada-et-st-louis";
const saintLouisSources = [
  {
    id: "document-source:FM-WRONG-SAINT-LOUIS", kind: "museum-or-archive",
    title: "Le télégramme au premier ministre", publisher: "Musée canadien de l’immigration du Quai 21",
    url: saintLouisStudy, verificationStatus: "verified",
    locator: "D’après le télégramme de George Wrong et des autres signataires à William Lyon Mackenzie King, 7 juin 1939. Bibliothèque et Archives Canada, fonds King, vol. 262, C-3751, pièce 238579. Étude du Quai 21, note 45.",
  },
  {
    id: "document-source:FM-BLAIR-SAINT-LOUIS", kind: "museum-or-archive",
    title: "La note au sous-secrétaire d’État", publisher: "Musée canadien de l’immigration du Quai 21",
    url: saintLouisStudy, verificationStatus: "verified",
    locator: "D’après la note de Frederick C. Blair à O. D. Skelton, 9 juin 1939. Bibliothèque et Archives Canada, RG 76, vol. 440, dossier 670224. Étude du Quai 21, note 48 et analyse de la recommandation.",
  },
] as const satisfies readonly ReferenceSource[];
const saintLouisAdaptation = "Résumé rédigé par Socrato d’après l’étude du Quai 21. Aucune citation du texte original. Statut des originaux non confirmé.";

export const MIGRATION_ST_LOUIS_DOCUMENTS = [
  {
    ...roleTags, id: "FM-WRONG-SAINT-LOUIS", title: saintLouisSources[0].title,
    typeLabel: "D’après un télégramme", dateLabel: "7 juin 1939",
    authorLabel: "George Wrong et les autres signataires", institutionLabel: "Toronto",
    sourceLabel: saintLouisSources[0].locator, sourceUrls: [saintLouisStudy], rightsLabel: saintLouisAdaptation,
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "À bord du Saint Louis, des centaines de réfugiés juifs ne savent pas où ils pourront débarquer. Les signataires demandent au premier ministre canadien d’agir sans attendre pour que ces familles puissent trouver refuge au pays.",
    },
  },
  {
    ...roleTags, id: "FM-BLAIR-SAINT-LOUIS", title: saintLouisSources[1].title,
    typeLabel: "D’après une note du directeur de l’Immigration", dateLabel: "9 juin 1939",
    authorLabel: "Frederick Blair", institutionLabel: "Ottawa",
    sourceLabel: saintLouisSources[1].locator, sourceUrls: [saintLouisStudy], rightsLabel: saintLouisAdaptation,
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "Selon Blair, le gouvernement pourrait autoriser l’entrée des passagers par une décision spéciale. Cependant, l’arrivée d’un groupe aussi nombreux de réfugiés juifs risquerait de provoquer de fortes protestations au Canada. Ces réactions pourraient compromettre les efforts du gouvernement pour permettre discrètement l’admission de certains réfugiés.",
    },
  },
] satisfies LearningSessionDocument[];

export const MIGRATION_ST_LOUIS_QUESTION = {
  schemaVersion: 1, scope: "notional", knowledgeHeadingId, relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: "reference-card:flux-migratoires", historicalRecordId: "historical-record:flux-migratoires",
  status: "ready-for-review", format: "document-interpretation", distractors: [],
  id: "question:flux-migratoires:saint-louis-1939", operationId: "differences_and_similarities",
  developmentContext: "En mai 1939, des centaines de réfugiés juifs quittent l’Allemagne à bord du navire Saint Louis pour fuir les persécutions nazies.",
  prompt: "Sur quel point les auteurs des deux documents sont-ils en désaccord au sujet des passagers du Saint Louis?",
  instruction: "Précise le point de désaccord.",
  expectedAnswer: "Le désaccord porte sur la décision que devrait prendre le Canada d’accueillir ou non les passagers du Saint Louis. Accepter « l’accueil de ces réfugiés au Canada » ou une comparaison qui rend cette décision explicite. Les signataires demandent l’asile pour le groupe, tandis que les craintes exprimées par Blair indiquent qu’il s’y oppose. Ne pas exiger les noms, les motifs ni une preuve. Si les deux avis sont seulement juxtaposés sans identifier l’enjeu, guider vers la décision commune. Accepter les formulations équivalentes et réunir les interventions. Distinguer la possibilité légale reconnue par Blair de son avis sur la décision à prendre. Ne pas demander de nommer ses craintes pour obtenir les deux points. Il ne décide pas seul et le navire n’a pas accosté au Canada.",
  historicalDocumentIds: MIGRATION_ST_LOUIS_DOCUMENTS.map(d => d.id),
  commonErrors: ["Confondre une possibilité légale et la recommandation du directeur.", "Ne donner que le sujet général de l’immigration.", "Limiter la réponse au sort final du navire."],
  rationale: "L’élève rapproche la demande des signataires des craintes exprimées par Blair pour dégager la décision qui les oppose.",
  sourceIds: saintLouisSources.map(s => s.id), sourceCatalog: saintLouisSources,
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true,
    approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;

const lacroixPetition = {
  id: "document-source:FM-PETITION-1939", kind: "government",
  title: "Présentation d’une pétition à la Chambre des communes", publisher: "Chambre des communes du Canada", publicationYear: 1939,
  url: "https://www.lipad.ca/full/1939/01/30/1/",
  locator: "Débats de la Chambre des communes, 30 janvier 1939. Intervention de Wilfrid Lacroix, député de Québec–Montmorency, présentant la pétition de la Société Saint-Jean-Baptiste du diocèse de Québec. Texte des débats consulté dans LiPaD.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

const blairAdmissionLetter = {
  id: "document-source:FM-BLAIR-ADMISSION-1938", kind: "government",
  title: "Lettre du directeur de l’Immigration au commissaire de l’émigration européenne", publisher: "Gouvernement du Canada", publicationYear: 1938,
  url: refugeeVolumeUrl + "#page=945",
  locator: `Frederick C. Blair à W. R. Little, Ottawa, 6 juin 1938. ${refugeeVolume}, document 625, p. 796–800. Extraits des p. 797, 798 et 800. Lettre préparatoire à la conférence d’Évian.`,
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

export const MIGRATION_ANTISEMITISM_DOCUMENTS = [
  {
    ...objectiveTags, id: "FM-PETITION-1939", title: lacroixPetition.title,
    typeLabel: "Présentation d’une pétition à la Chambre des communes", dateLabel: "30 janvier 1939",
    authorLabel: "Wilfrid Lacroix, député", institutionLabel: lacroixPetition.publisher,
    sourceLabel: lacroixPetition.locator, sourceUrls: [lacroixPetition.url],
    rightsLabel: "Intervention parlementaire publiée en 1939. Wilfrid Lacroix est décédé en 1970. Domaine public au Canada. Adaptation française de la version anglaise des débats par Socrato. […] indique une coupure.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "Je présente à la Chambre une pétition de la Société Saint-Jean-Baptiste du diocèse de Québec. Elle porte les signatures de 127 364 personnes qui s’opposent vivement à toute immigration, particulièrement à l’immigration juive. […] Les signataires demandent aussi aux ministres de ne pas accorder de permis spéciaux qui permettraient à certains immigrants d’entrer au Canada. […]",
    },
  },
  {
    ...objectiveTags, id: "FM-BLAIR-ADMISSION-1938", title: blairAdmissionLetter.title,
    typeLabel: "Lettre du directeur de l’Immigration", dateLabel: "6 juin 1938",
    authorLabel: "Frederick C. Blair", institutionLabel: blairAdmissionLetter.publisher,
    sourceLabel: blairAdmissionLetter.locator, sourceUrls: [blairAdmissionLetter.url],
    rightsLabel: refugeeRights + " Les autres crochets indiquent une précision de Socrato.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "[…] En août 1930, le Canada a changé ses règles d’immigration. […] Certains groupes venant d’Europe, comme les agriculteurs qui avaient de l’argent pour s’établir, pouvaient entrer sans décret spécial [une autorisation du gouvernement]. […] En dehors de ces groupes, les réfugiés juifs et les autres réfugiés doivent obtenir cette autorisation pour entrer au Canada. […] En général, l’arrivée de réfugiés n’a jamais été populaire ici. […]",
    },
  },
] satisfies LearningSessionDocument[];

export const MIGRATION_ANTISEMITISM_QUESTION = {
  schemaVersion: 1, scope: "notional", knowledgeHeadingId, relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: "reference-card:flux-migratoires", historicalRecordId: "historical-record:flux-migratoires",
  status: "ready-for-review", format: "document-interpretation", distractors: [],
  id: "question:flux-migratoires:antisemitisme-immigration-1939", operationId: "causes_and_consequences",
  prompt: "Explique une conséquence de la montée de la xénophobie sur l’immigration au Canada durant les années 1930.",
  vocabularyNote: { term: "Xénophobie", definition: "Peur ou hostilité envers des personnes que l’on considère comme étrangères." },
  instruction: "Explique une conséquence de la montée de la xénophobie sur l’immigration au Canada durant les années 1930.",
  expectedAnswer: "L’hostilité envers les étrangers contribue au maintien de restrictions qui rendent l’entrée au Canada plus difficile pour certains immigrants, notamment les réfugiés juifs. Accepter une seule conséquence claire, même brève ou implicite, par exemple « Le Canada limite l’entrée des réfugiés juifs » ou « Certains réfugiés doivent obtenir une autorisation spéciale pour entrer ». Accepter aussi un autre effet historique pertinent comme le non-accueil des passagers du Saint Louis relié aux préjugés. Ne pas exiger de fait supplémentaire, de citation, de terme juridique, de groupe précis ni de répétition de la cause. Une définition, l’opinion des signataires ou la diminution des arrivées sans lien avec les obstacles à l’admission restent insuffisantes. La règle s’applique aussi aux autres réfugiés concernés. Aucun document ne prouve que la pétition a entraîné cette règle antérieure ni que toutes les entrées ont cessé.",
  historicalDocumentIds: MIGRATION_ANTISEMITISM_DOCUMENTS.map(d => d.id),
  commonErrors: [
    "Définir la xénophobie ou décrire seulement l’opposition des signataires sans expliquer ce qui change pour les immigrants.",
    "Prendre la pétition de 1939 pour une loi ou la présenter comme la cause des règles décrites en 1938.",
    "Affirmer que tous les réfugiés sont interdits d’entrée ou que seuls les Juifs doivent obtenir une autorisation spéciale.",
    "Confondre la dispense de décret spécial avec une garantie d’admission.",
    "Attribuer cette hostilité à tous les Canadiens ou en faire l’unique cause des restrictions.",
  ],
  rationale: "La pétition de 1939 illustre l’opposition d’une partie de la population à l’immigration, notamment juive. La lettre de 1938 décrit les obstacles à l’admission de réfugiés et évoque l’impopularité de leur accueil. Les deux documents éclairent un climat qui contribue au maintien des restrictions, sans établir de causalité directe entre la pétition et le règlement.",
  sourceIds: [lacroixPetition.id, blairAdmissionLetter.id], sourceCatalog: [lacroixPetition, blairAdmissionLetter],
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true,
    approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;
