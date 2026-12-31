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

const recruitmentTags = { historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: ["causes_and_consequences"] };
export const MIGRATION_RECRUITMENT_DOCUMENTS = [
  {
    ...recruitmentTags, id: "FM-160-ACRES", title: recruitment.title,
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
    ...recruitmentTags, id: "FM-SIFTON-1902", title: sifton.title,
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

const westTags = { historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: ["causal_connections"] };
export const MIGRATION_WEST_DOCUMENTS = [
  {
    ...westTags, id: "FM-PRAIRIES-1916", title: prairieCensus.title,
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
    ...westTags, id: "FM-STRATHCONA", title: strathcona.title,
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
    ...westTags, id: "FM-LAST-BEST-WEST", title: lastBestWest.title,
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
