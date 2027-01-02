import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";
import { causalInstruction } from "./section-a/causal-instruction.ts";

const knowledgeHeadingId = "mouvement-syndical";
const operationId = "causes_and_consequences";
const tags = { historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId] };

const photo = {
  id: "document-source:MS-DEFILE-1903", kind: "museum-or-archive",
  title: "Les mouleurs défilent sur la rue Sainte-Catherine à Montréal", publisher: "BAnQ",
  url: "https://www.banq.qc.ca/plateformes-numeriques/albums-de-rues-e-z-massicotte/",
  locator: "Bibliothèque et Archives nationales du Québec, Albums de rues Édouard-Zotique Massicotte, album B, page 96, image b (B-96-b). Défilé des mouleurs, rue Sainte-Catherine, Montréal, fête du Travail de 1903.",
  verificationStatus: "verified", publicationYear: 1903,
} as const satisfies ReferenceSource;

const report = {
  id: "document-source:MS-HORAIRES-1909", kind: "government",
  title: "Les heures de travail dans les filatures de coton du Québec", publisher: "Gouvernement du Canada",
  url: "https://publications.gc.ca/collections/collection_2024/bcp-pco/Z1-1908-2-fra.pdf#page=26",
  locator: "W. L. Mackenzie King, Rapport de la Commission royale chargée de s’enquérir des différends industriels survenus dans les industries textiles de coton de la province de Québec, Ottawa, 1909, document parlementaire nº 39, « L’emploi des femmes et des enfants », p. 17–18.",
  verificationStatus: "verified", publicationYear: 1909,
} as const satisfies ReferenceSource;

export const LABOUR_UNION_DOCUMENTS = [
  {
    ...tags, id: "MS-DEFILE-1903", title: photo.title,
    typeLabel: "Photographie d’un défilé ouvrier à Montréal", dateLabel: "1903",
    institutionLabel: photo.publisher, sourceLabel: photo.locator, sourceUrls: [photo.url],
    rightsLabel: "Photographie de 1903 du domaine public au Canada.",
    content: {
      kind: "historical_image", localSrc: "/historical-documents/mouvement-syndical-defile-montreal-1903.jpg",
      alt: "Des rangées d’ouvriers marchent dans la rue devant une foule de spectateurs massés sur les trottoirs.",
      visibleCaption: "À l’occasion de la fête du Travail, des ouvriers de fonderie défilent dans la rue Sainte-Catherine.",
      description: "Des mouleurs participent au défilé de la fête du Travail à Montréal en 1903.",
    },
  },
  {
    ...tags, id: "MS-HORAIRES-1909", title: report.title,
    typeLabel: "Extrait d’un rapport de commission royale", dateLabel: "1909",
    authorLabel: "W. L. Mackenzie King, commissaire", institutionLabel: report.publisher,
    sourceLabel: report.locator, sourceUrls: [report.url],
    rightsLabel: "Rapport fédéral publié en 1909, du domaine public au Canada. Texte adapté en français simplifié par Socrato.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "Dans les filatures de coton du Québec, les femmes et les jeunes de moins de 18 ans travaillent habituellement de 6 h 15 à midi. Après une pause de 45 minutes, ils reprennent le travail jusqu’à 18 h. Le samedi, ils travaillent seulement le matin. […] Leur semaine de travail atteint 60 heures ou plus.",
    },
  },
] satisfies LearningSessionDocument[];

const baseQuestion = {
  schemaVersion: 1, scope: "notional", knowledgeHeadingId, relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: "reference-card:mouvement-syndical", historicalRecordId: "historical-record:mouvement-syndical",
  status: "ready-for-review", format: "document-interpretation", distractors: [],
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true,
    approvedBy: null, approvedVersion: null, approvedAt: null },
} as const;

export const LABOUR_UNION_QUESTION = {
  ...baseQuestion,
  id: "question:mouvement-syndical:regroupement-travailleurs", operationId,
  prompt: "Pourquoi les travailleurs québécois se regroupent-ils en syndicats au début du XXᵉ siècle?",
  instruction: "Indique une raison.",
  expectedAnswer: "Les travailleurs se regroupent pour défendre ensemble leurs intérêts auprès de leur employeur. Une seule raison pertinente suffit. Accepter aussi améliorer leurs conditions de travail, obtenir un meilleur salaire, travailler moins longtemps, rendre le travail plus sécuritaire, défendre leurs droits ou avoir plus de poids dans les négociations. Accepter un problème qui motive le regroupement, comme « parce que leurs journées sont trop longues ». Ne pas exiger le mot « ensemble », une preuve, un chiffre ni un second objectif. Un horaire simplement recopié ou un moyen de pression seul reste partiel. Distinguer les connaissances de l’élève de ce que montre chaque document.",
  historicalDocumentIds: LABOUR_UNION_DOCUMENTS.map(d => d.id),
  commonErrors: [
    "Relever le nombre d’heures sans préciser ce qui pose problème ou ce que les travailleurs recherchent.",
    "Décrire le défilé ou nommer un moyen de pression, comme la grève, sans en indiquer le but.",
    "Présenter le défilé de la fête du Travail comme une grève ou attribuer aux mouleurs les horaires des filatures.",
    "Confondre les intérêts des travailleurs avec ceux des propriétaires de la manufacture.",
  ],
  rationale: "Le défilé illustre l’action collective. Les horaires dans les filatures permettent de déduire une revendication possible sans l’attribuer aux participants du défilé.",
  sourceIds: [photo.id, report.id], sourceCatalog: [photo, report],
} as const satisfies ApprovedQuestion;

const wageLaw1919 = {
  id: "document-source:MS-SALAIRE-1919", kind: "government",
  title: "Loi pourvoyant à la fixation d’un salaire minimum pour les femmes", publisher: "Québec",
  url: "https://recherchedocumentaire.assnat.qc.ca/DocumentPublique/Publique/Lois_annuelles_du_Qc/1919%20%289%20GeoV%29/1919_chap._011_fr.pdf",
  locator: "Statuts de Québec, 1919, 9 George V, chap. 11, art. 6, 7 et 11. Loi sanctionnée le 17 mars 1919. L’article 13 fixe son entrée en vigueur au jour de la sanction.",
  verificationStatus: "verified", publicationYear: 1919,
} as const satisfies ReferenceSource;

const wageLaw1937 = {
  id: "document-source:MS-SALAIRE-1937", kind: "government",
  title: "Loi des salaires raisonnables", publisher: "Québec",
  url: "https://recherchedocumentaire.assnat.qc.ca/DocumentPublique/Publique/Lois_annuelles_du_Qc/1937%20%281%20GeoVI%29/1937_chap._050_fr.pdf",
  locator: "Statuts de Québec, 1937, 1 George VI, chap. 50, art. 1 h), 2 et 16. Loi sanctionnée le 27 mai 1937.",
  verificationStatus: "verified", publicationYear: 1937,
} as const satisfies ReferenceSource;

const wageCommissionHistory = {
  id: "document-source:MS-COMMISSION-1925", kind: "government",
  title: "Historique de la Commission du salaire minimum des femmes du Québec", publisher: "CNESST",
  url: "https://www.cnesst.gouv.qc.ca/fr/organisation/cnesst/mission/historique",
  locator: "Historique, rubrique 1925. La constitution de la Commission marque le début de la mise en application de la loi de 1919.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

const wageTags = { ...tags, intellectualOperationIds: ["changes_and_continuities"] };

export const WAGE_PROTECTION_DOCUMENTS = [
  {
    ...wageTags, id: "MS-SALAIRE-1919", title: wageLaw1919.title,
    typeLabel: "Extrait de loi", dateLabel: "1919", institutionLabel: wageLaw1919.publisher,
    sourceLabel: "Statuts de Québec, chapitre 11, articles 6, 7 et 11",
    originalDocumentLabel: wageLaw1919.locator, sourceUrls: [wageLaw1919.url, wageCommissionHistory.url],
    rightsLabel: "Loi québécoise publiée en 1919, du domaine public au Canada. Extrait en français simplifié par Socrato. Note de contexte d’après l’article 13 et la CNESST.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "Si elle juge les salaires versés dans une usine insuffisants, la commission peut réunir des représentants des patrons et des employées. […] Ils aident à fixer le salaire minimum des femmes de cette industrie. […] Si une employée reçoit moins que le montant fixé par la commission, elle peut réclamer la différence devant un tribunal.",
      contextNote: "La loi entre en vigueur en 1919. La commission chargée de l’appliquer est mise sur pied en 1925.",
    },
  },
  {
    ...wageTags, id: "MS-SALAIRE-1937", title: wageLaw1937.title,
    typeLabel: "Extrait de loi", dateLabel: "1937", institutionLabel: wageLaw1937.publisher,
    sourceLabel: "Statuts de Québec, chapitre 50, articles 1, 2 et 16",
    originalDocumentLabel: wageLaw1937.locator, sourceUrls: [wageLaw1937.url],
    rightsLabel: "Loi québécoise publiée en 1937, du domaine public au Canada. Passages adaptés en français simplifié par Socrato et présentés dans l’ordre des articles 16, 1 et 2.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "Un contrat de travail ne peut prévoir un salaire inférieur à celui fixé par l’Office des salaires raisonnables. Le salarié peut réclamer le montant qui lui est dû. […] Le terme « salarié » désigne toute personne qui reçoit un salaire, qu’il s’agisse d’une femme ou d’un homme. Il peut s’agir, par exemple, d’un apprenti, d’un ouvrier ou d’un commis. […] Certaines personnes sont exclues, dont les domestiques qui travaillent dans une maison privée.",
    },
  },
] satisfies LearningSessionDocument[];

const wageSources = [wageLaw1919, wageLaw1937, wageCommissionHistory];

export const WAGE_PROTECTION_QUESTION = {
  ...baseQuestion, id: "question:mouvement-syndical:salaires-1919-1937", operationId: "changes_and_continuities",
  prompt: "Quel changement observe-t-on quant aux personnes protégées par les lois sur le salaire minimum au Québec entre 1919 et 1937?",
  instruction: "Indique ce qui change pour les personnes visées par ces lois.",
  expectedAnswer: "La protection du salaire minimum, d’abord prévue pour les femmes de certaines industries, s’étend aussi aux hommes dans de nombreux métiers en 1937. Accepter « les hommes aussi sont maintenant protégés », « ce n’est plus seulement pour les femmes » ou tout élargissement équivalent, même implicite et sans répéter les dates. Une seule situation sans idée de changement, ou seulement « plus de monde », est partielle. Ne pas exiger une liste de métiers ni une exception. Ne pas confondre le droit à un salaire minimum avec l’égalité des salaires ou un salaire unique pour tous. Tenir compte des réponses précédentes.",
  historicalDocumentIds: WAGE_PROTECTION_DOCUMENTS.map(d => d.id),
  commonErrors: [
    "Décrire seulement les personnes protégées en 1919 ou en 1937, ou relever une protection commune aux deux lois sans indiquer ce qui change.",
    "Conclure que les femmes et les hommes doivent recevoir le même salaire.",
    "Affirmer que seuls les hommes sont protégés en 1937 ou que la loi couvre tous les emplois sans exception.",
    "Confondre la mise sur pied de la commission en 1925 avec la date de la première loi.",
  ],
  rationale: "L’élève compare les personnes visées par les deux lois. La première permet de fixer des minimums pour les travailleuses de l’industrie. La seconde inclut les salariés des deux sexes, avec des exclusions. L’article 13 fixe l’entrée en vigueur en 1919. La commission n’est constituée qu’en 1925.",
  sourceIds: wageSources.map(s => s.id), sourceCatalog: wageSources,
} as const satisfies ApprovedQuestion;

const greavesTestimony = {
  id: "document-source:MS-GREAVES", kind: "government",
  title: "Témoignage d’Edward Greaves, ouvrier dans une scierie de Montréal",
  publisher: "Commission royale sur les relations du travail avec le capital au Canada",
  url: "https://publications.gc.ca/collections/collection_2024/bcp-pco/Z1-1886-1-31-3-eng.pdf#page=150",
  locator: "Report of the Royal Commission on the Relations of Capital and Labor in Canada, Evidence – Quebec, Part I, Ottawa, 1889, p. 148-149. Déposition d’Edward Greaves, réponses à M. Helbronner. L’année indiquée est celle de la publication.",
  verificationStatus: "verified", publicationYear: 1889,
} as const satisfies ReferenceSource;

const accidentContext = {
  id: "document-source:MS-ACCIDENTS-CONTEXTE", kind: "government",
  title: "Historique de l’indemnisation des accidents du travail au Québec", publisher: "CNESST",
  url: "https://www.cnesst.gouv.qc.ca/fr/organisation/cnesst/mission/historique",
  locator: "Historique, passage sur le fardeau de la preuve avant la loi de 1909 et son entrée en vigueur le 1ᵉʳ janvier 1910.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

const accidentLaw = {
  id: "document-source:MS-ACCIDENTS-1909", kind: "government",
  title: "Loi sur les accidents du travail", publisher: "Québec",
  url: "https://www.centredoc.cnesst.gouv.qc.ca/notice?id=p%3A%3Ausmarcdef_0000065613",
  locator: "Loi concernant les responsabilités des accidents dont les ouvriers sont victimes dans leur travail et la réparation des dommages qui en résultent, Statuts de Québec, 1909, chap. 66, art. 1. Texte vérifié dans Les Cahiers de droit, vol. 39, 1998, note 26. Entrée en vigueur le 1ᵉʳ janvier 1910.",
  verificationStatus: "verified", publicationYear: 1909,
} as const satisfies ReferenceSource;

const accidentTags = { ...tags, intellectualOperationIds: ["changes_and_continuities"] };

export const ACCIDENT_LAW_DOCUMENTS = [
  {
    ...accidentTags, id: "MS-GREAVES", title: greavesTestimony.title,
    typeLabel: "Témoignage", dateLabel: "Publié en 1889",
    authorLabel: "Edward Greaves", sourceLabel: "Commission royale d’enquête, Québec, p. 148-149",
    originalDocumentLabel: greavesTestimony.locator, sourceUrls: [greavesTestimony.url, accidentContext.url],
    rightsLabel: "Rapport fédéral publié en 1889, domaine public au Canada. Réponses traduites et adaptées de l’édition anglaise. Note de contexte de Socrato d’après la CNESST.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "« Je me suis blessé à la main en sciant des pièces de bois de douze pieds. C’était un travail pour deux hommes et je le faisais seul. […] L’entreprise ne m’a versé aucune indemnité*. »",
      vocabularyNote: "* Indemnité — Somme d’argent versée à une personne pour compenser une perte ou un dommage.",
      contextNote: "À cette époque, pour obtenir une indemnité en justice, l’ouvrier devait généralement prouver qu’une faute de son employeur avait causé l’accident.",
    },
  },
  {
    ...accidentTags, id: "MS-ACCIDENTS-1909", title: accidentLaw.title,
    typeLabel: "Extrait de loi", dateLabel: "1909",
    institutionLabel: accidentLaw.publisher, sourceLabel: "Statuts de Québec, chapitre 66, article 1",
    originalDocumentLabel: accidentLaw.locator,
    sourceUrls: [accidentLaw.url, "https://www.erudit.org/fr/revues/cd1/1998-v39-n2-3-cd3815/043492ar.pdf"],
    rightsLabel: "Loi québécoise publiée en 1909, domaine public au Canada. Article 1 adapté en français actuel par Socrato.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "Si un ouvrier visé par la loi est victime d’un accident causé par son travail ou survenu à l’occasion de son travail, il a droit à une indemnité. […] Cette somme peut aussi être versée à ses représentants. Le montant est fixé selon les règles de la loi.",
    },
  },
] satisfies LearningSessionDocument[];

const accidentSources = [greavesTestimony, accidentContext, accidentLaw];

export const ACCIDENT_LAW_QUESTION = {
  ...baseQuestion, id: "question:mouvement-syndical:accidents-travail-1909", operationId: "changes_and_continuities",
  prompt: "Quel changement la loi de 1909 apporte-t-elle aux conditions que doivent remplir les travailleurs québécois pour obtenir une indemnité après un accident du travail?",
  instruction: "Indique un changement.",
  expectedAnswer: "Les travailleurs visés peuvent désormais être indemnisés sans devoir prouver que leur employeur a causé l’accident par sa faute. Accepter le contraste implicite « ils n’ont plus à prouver que c’est la faute du patron » ou le passage de la faute patronale au lien avec le travail. Accepter aussi une indemnisation même quand l’employeur n’a commis aucune faute. Une simple mention du versement d’argent ou du cas de Greaves est partielle. Ne pas exiger deux phrases, une date, une citation, un terme juridique ni la répétition d’un élément déjà donné.",
  historicalDocumentIds: ACCIDENT_LAW_DOCUMENTS.map(d => d.id),
  commonErrors: [
    "Croire qu’aucun ouvrier ne pouvait être indemnisé auparavant ou que tous le sont automatiquement après la loi.",
    "Confondre la faute de l’employeur avec celle de l’ouvrier ou croire qu’il n’y a plus rien à prouver.",
    "Attribuer à Greaves un procès perdu ou une raison précise pour laquelle il n’a rien reçu.",
  ],
  rationale: "Le témoignage illustre une absence d’indemnité. Le contexte précise l’ancien obstacle juridique. L’article 1 rattache le droit à l’indemnité au lien entre l’accident et le travail. L’élève en déduit ce qui change dans la preuve exigée.",
  sourceIds: accidentSources.map(s => s.id), sourceCatalog: accidentSources,
} as const satisfies ApprovedQuestion;

const rouillard = "https://archivesdutravail.quebec/wp-content/uploads/2021/06/Syndicats-nationaux-au-Que%CC%81bec-1979.pdf";
const international = {
  id: "document-source:MS-VIE-1927", kind: "museum-or-archive",
  title: "Vive la St-Jean-Baptiste", publisher: "La Vie syndicale", publicationYear: 1927,
  url: "https://www.csn.qc.ca/wp-content/uploads/archives/LaVieSyndicale_192706_Vol03No08.pdf#page=16",
  locator: "La Vie syndicale, vol. 3, nº 8, juin 1927, chronique « À travers la vie syndicale », p. 14. Commentaire d’un journal syndical catholique sur les constitutions des unions internationales. Archives de la CSN.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;
const ctcc = {
  id: "document-source:MS-CTCC-1923", kind: "museum-or-archive",
  title: "Constitution et règlements de la CTCC", publisher: "Imprimerie de l’Action sociale",
  publicationYear: 1923, url: rouillard + "#page=124",
  locator: "Confédération des travailleurs catholiques du Canada, Constitution et règlements de la CTCC, Québec, Imprimerie de l’Action sociale, 1923, p. 38. Dispositions présentées et citées par Jacques Rouillard, Les syndicats nationaux au Québec, 1900–1930, p. 230, note 100.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;
const comparisonTags = { historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: ["differences_and_similarities"] };

export const UNION_PRINCIPLES_DOCUMENTS = [
  {
    ...comparisonTags, id: "MS-VIE-1927", title: international.title,
    typeLabel: "Extrait d’une chronique sur les syndicats internationaux", dateLabel: "Juin 1927",
    institutionLabel: international.publisher, sourceLabel: international.locator, sourceUrls: [international.url],
    rightsLabel: "Chronique non signée de 1927 du domaine public au Canada. Extrait adapté par Socrato.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "Les unions internationales affirment dans leurs règlements qu’elles ne prennent parti pour aucune religion. Elles le répètent publiquement et se disent fières de cette position.",
    },
  },
  {
    ...comparisonTags, id: "MS-CTCC-1923", title: ctcc.title,
    typeLabel: "D’après les règlements de la CTCC", dateLabel: "1923",
    authorLabel: "Confédération des travailleurs catholiques du Canada", institutionLabel: ctcc.publisher,
    sourceLabel: ctcc.locator, sourceUrls: [ctcc.url],
    rightsLabel: "Règlements de 1923 du domaine public au Canada. Adaptation en français simplifié par Socrato d’après les dispositions rapportées par Jacques Rouillard.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "Un prêtre, appelé aumônier, peut participer aux discussions de la Confédération. Il n’a pas le droit de vote. Lorsqu’une proposition touche à la morale ou aux enseignements de l’Église, il peut exiger que les autorités religieuses l’approuvent avant qu’elle soit appliquée.",
    },
  },
] satisfies LearningSessionDocument[];

export const UNION_PRINCIPLES_QUESTION = {
  ...baseQuestion, id: "question:mouvement-syndical:principes-syndicats", operationId: "differences_and_similarities",
  prompt: "Au Québec, dans les années 1920, quel rôle joue la religion dans les syndicats internationaux et les syndicats catholiques?",
  instruction: "Dégage une différence entre les deux types de syndicats.",
  expectedAnswer: "Les syndicats internationaux sont généralement neutres en matière de religion, tandis que l’Église peut influencer certaines décisions des syndicats catholiques. Accepter les termes laïques, non confessionnels ou indépendants de l’Église pour les premiers. Pour les seconds, accepter le rôle du prêtre dans les discussions, une approbation religieuse dans certains cas ou les enseignements catholiques comme guide. Un seul contraste clair suffit, même implicite (« Seuls les syndicats catholiques font intervenir l’Église »). Accepter « américains » pour « internationaux ». Réunir les interventions. Ne pas exiger de citation, de mot technique ni de détail supplémentaire. Décrire un seul groupe sans comparaison est partiel. La neutralité du syndicat n’interdit pas à ses membres de croire.",
  historicalDocumentIds: UNION_PRINCIPLES_DOCUMENTS.map(d => d.id),
  commonErrors: [
    "Limiter la réponse à l’origine géographique des deux organisations.",
    "Conclure que les syndicats internationaux interdisent à leurs membres d’être croyants.",
    "Dire que le prêtre vote ou que l’Église doit approuver toutes les décisions de la CTCC.",
    "Nommer les deux groupes sans comparer leurs principes.",
  ],
  rationale: "Les textes portent sur les règles des organisations. La comparaison vise le rôle que joue la religion dans leurs décisions, indépendamment des croyances personnelles des membres.",
  sourceIds: [international.id, ctcc.id], sourceCatalog: [international, ctcc],
} as const satisfies ApprovedQuestion;

const speech = {
  id: "document-source:MS-BRUCHESI", kind: "museum-or-archive",
  title: "Allocution de Mgr Paul Bruchési à l’église Notre-Dame de Montréal", publisher: "La Patrie",
  publicationYear: 1909, url: rouillard + "#page=95",
  locator: "Paul Bruchési, propos rapportés dans La Patrie, 7 septembre 1909, p. 11, cités par Jacques Rouillard, Les syndicats nationaux au Québec, 1900–1930, p. 174, note 86. La date indiquée est celle de la publication.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;
const growth = {
  id: "document-source:MS-INTERNATIONAUX", kind: "academic",
  title: "Les syndicats internationaux au Québec", publisher: "Socrato",
  url: "https://classiques.uqam.ca/contemporains/rouillard_jacques/importance_du_syndicalisme/importance_du_syndicalisme.pdf#page=8",
  locator: "Données réunies par Jacques Rouillard, « De l’importance du syndicalisme international au Québec (1900–1957) », tableau 1. Les effectifs sont des estimations issues du recoupement de plusieurs sources, dont les rapports du ministère du Travail du Canada.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

export const CHURCH_UNIONS_DOCUMENTS = [
  {
    ...tags, id: "MS-INTERNATIONAUX", title: growth.title,
    typeLabel: "Tableau statistique", dateLabel: "1901 à 1921",
    institutionLabel: growth.publisher, sourceLabel: "D’après Jacques Rouillard, tableau 1",
    originalDocumentLabel: growth.locator + " Précision de Socrato d’après La Vie syndicale, juin 1927, p. 14.", sourceUrls: [growth.url, international.url],
    visibleTableNote: "Les syndicats internationaux présents au Québec sont généralement indépendants des autorités religieuses.",
    rightsLabel: "Tableau créé par Socrato à partir de données factuelles. La mise en page du tableau publié et le texte de l’étude ne sont pas reproduits.",
    content: {
      kind: "comparison_table", caption: "Syndicats internationaux au Québec",
      headers: ["Année", "Nombre de syndicats", "Nombre estimé de membres"],
      rows: [
        { label: "1901", value: "74", secondValue: "6 000" },
        { label: "1911", value: "190", secondValue: "20 000" },
        { label: "1921", value: "334", secondValue: "55 000" },
      ],
    },
  },
  {
    ...tags, id: "MS-BRUCHESI", title: speech.title,
    typeLabel: "Extrait d’un discours rapporté dans La Patrie", dateLabel: "7 septembre 1909",
    authorLabel: "Paul Bruchési, archevêque de Montréal", institutionLabel: speech.publisher,
    sourceLabel: speech.locator, sourceUrls: [speech.url],
    rightsLabel: "Propos de Paul Bruchési (1855–1939) publiés en 1909, du domaine public au Canada. Extrait adapté par Socrato. La précision entre parenthèses est un ajout de Socrato.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "Il existe aussi des associations qui se disent neutres (comme les syndicats internationaux). Elles ne s’occupent pas de religion. Méfiez-vous d’elles. […] En ne vous parlant que d’affaires, elles laissent de côté la religion et la morale, qui sont inséparables.",
    },
  },
] satisfies LearningSessionDocument[];

export const CHURCH_UNIONS_QUESTION = {
  ...baseQuestion, id: "question:mouvement-syndical:objectif-eglise", operationId,
  prompt: "Pourquoi l’Église catholique encourage-t-elle la création de syndicats catholiques au Québec au début du XXᵉ siècle?",
  instruction: "Indique un objectif de l’Église.",
  expectedAnswer: "L’Église cherche à conserver son influence auprès des travailleurs. Accepter aussi limiter l’adhésion aux syndicats internationaux neutres en matière de religion, éviter que les ouvriers s’éloignent de la foi, offrir une solution de rechange aux syndicats laïques ou faire appliquer les principes catholiques au travail. Un seul motif suffit, même implicite, sans chiffre ni citation. Accepter aussi « elle craint que les travailleurs s’éloignent d’elle ». La hausse des effectifs, la seule neutralité ou la seule recherche de meilleurs salaires ne précisent pas le but de l’Église. Le discours ne nomme pas les syndicats internationaux et le tableau ne démontre pas de recul de la foi. Ne pas exiger les deux motifs ni une connaissance de la question précédente.",
  historicalDocumentIds: CHURCH_UNIONS_DOCUMENTS.map(d => d.id),
  commonErrors: [
    "Décrire la hausse du nombre de syndiqués sans dégager la préoccupation de l’Église.",
    "Donner uniquement une revendication des travailleurs.",
    "Prétendre que l’Église cherche à éliminer tous les syndicats ou que les membres des syndicats internationaux n’ont aucune religion.",
  ],
  rationale: "L’élève met en contexte les réserves de l’archevêque et déduit un objectif de l’Église. Le discours suffit pour comprendre cet objectif sans présumer les convictions des membres recensés.",
  sourceIds: [growth.id, speech.id], sourceCatalog: [growth, speech],
} as const satisfies ApprovedQuestion;

export const UNION_CONTINUITY_DOCUMENTS = [
  {
    id: "MS-PROPORTIONS", historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: ["changes_and_continuities"],
    title: growth.title, typeLabel: "Tableau statistique", dateLabel: "1911 à 1931",
    institutionLabel: growth.publisher, sourceLabel: "D’après Jacques Rouillard, tableau 1",
    originalDocumentLabel: growth.locator, sourceUrls: [growth.url],
    rightsLabel: "Tableau créé par Socrato à partir des estimations de Jacques Rouillard. Les pourcentages portent sur l’ensemble des syndiqués du Québec.",
    content: {
      kind: "comparison_table", caption: "Les syndicats internationaux au Québec (estimations)",
      headers: ["Année", "Proportion des syndiqués québécois membres d’un syndicat international"],
      rows: [
        { label: "1911", value: "79 %" },
        { label: "1921", value: "56 %" },
        { label: "1931", value: "76 %" },
      ],
    },
  },
] satisfies LearningSessionDocument[];

export const UNION_CONTINUITY_QUESTION = {
  ...baseQuestion, id: "question:mouvement-syndical:continuite-internationaux", operationId: "changes_and_continuities",
  prompt: "Quelle continuité observe-t-on dans la place qu’occupent les syndicats internationaux au sein du mouvement syndical québécois entre 1911 et 1931?",
  instruction: "Indique ce qui se maintient aux trois dates présentées.",
  expectedAnswer: "En 1911, en 1921 et en 1931, les syndicats internationaux regroupent la majorité des travailleurs syndiqués du Québec. Accepter toute formulation équivalente, y compris « ils restent majoritaires », « la plupart des syndiqués en font toujours partie » ou « c’est toujours plus de la moitié », si le contexte permet de comprendre de qui il s’agit. Une seule continuité suffit. Ne pas exiger de chiffre, de date, de justification ni de répétition de la consigne. Une simple liste des pourcentages, une baisse suivie d’une hausse ou une présence constante sans préciser la place occupée restent partielles. Distinguer la majorité des syndiqués de la majorité des travailleurs du Québec. Les proportions varient. Les données ne mesurent ni les effectifs absolus ni le nombre de syndicats.",
  historicalDocumentIds: UNION_CONTINUITY_DOCUMENTS.map(d => d.id),
  commonErrors: [
    "Décrire seulement les fluctuations de la proportion ou recopier les données.",
    "Affirmer que le pourcentage reste identique ou que les effectifs diminuent.",
    "Confondre l’ensemble des travailleurs avec les travailleurs syndiqués.",
  ],
  rationale: "La part des syndiqués affiliés aux syndicats internationaux diminue puis remonte. Même à son point le plus bas parmi les trois observations, elle demeure supérieure à la moitié.",
  sourceIds: [growth.id], sourceCatalog: [growth],
} as const satisfies ApprovedQuestion;

const strikeArticle = {
  id: "document-source:MS-GREVE-1908", kind: "government",
  title: "La grève à la filature de Valleyfield", publisher: "Ministère du Travail du Canada",
  url: "https://archive.org/details/labourgazette1908cana/page/1471/mode/1up",
  locator: "The Labour Gazette, vol. VIII, juin 1908, « Strike of Cotton Millhands in the Province of Quebec », p. 1471. Article du ministère du Travail du Canada, passage sur Valleyfield.",
  verificationStatus: "verified", publicationYear: 1908,
} as const satisfies ReferenceSource;
const millOrders = {
  id: "document-source:MS-COMMANDES-1908", kind: "government",
  title: "Les commandes de la Montreal Cotton", publisher: "Gouvernement du Canada",
  url: "https://publications.gc.ca/collections/collection_2024/bcp-pco/Z1-1908-2-fra.pdf#page=25",
  locator: "Témoignage du directeur de la Montreal Cotton Company devant la commission royale en 1908, rapporté par W. L. Mackenzie King, Rapport de la Commission royale chargée de s’enquérir des différends industriels survenus dans les industries textiles de coton de la province de Québec, Ottawa, 1909, document parlementaire nº 39, p. 16.",
  verificationStatus: "verified", publicationYear: 1909,
} as const satisfies ReferenceSource;

export const STRIKE_PRESSURE_DOCUMENTS = [
  {
    ...tags, id: "MS-GREVE-1908", title: strikeArticle.title,
    typeLabel: "Article de la revue The Labour Gazette", dateLabel: "Juin 1908",
    institutionLabel: strikeArticle.publisher, sourceLabel: strikeArticle.locator, sourceUrls: [strikeArticle.url],
    rightsLabel: "Article fédéral de 1908 du domaine public au Canada. Traduction et adaptation de Socrato.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "À Valleyfield, des ouvriers de la Montreal Cotton se mettent en grève après une baisse de salaire de 10 %. […] Le 15 mai, on rapporte que les ouvriers qui préparent les bobines ont aussi cessé le travail. Le lendemain, 150 employés de l’atelier de finition font de même. La compagnie ferme alors la filature, laissant environ 3 000 personnes sans travail.",
    },
  },
  {
    ...tags, id: "MS-COMMANDES-1908", title: millOrders.title,
    typeLabel: "Témoignage du directeur de la Montreal Cotton", dateLabel: "1908",
    authorLabel: "Directeur de la Montreal Cotton", institutionLabel: millOrders.publisher,
    sourceLabel: millOrders.locator, sourceUrls: [millOrders.url],
    rightsLabel: "Rapport fédéral publié en 1909, du domaine public au Canada. Propos adaptés par Socrato. Les années ont été précisées d’après la date du témoignage. La mention des clients entre crochets est une précision de Socrato.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "En septembre 1907, notre compagnie avait déjà reçu suffisamment de commandes de tissu pour occuper toutes ses usines jusqu’à la fin du mois de juin 1908. [Pour satisfaire nos clients,] nous devions consacrer toute notre production à ces commandes.",
    },
  },
] satisfies LearningSessionDocument[];

export const STRIKE_PRESSURE_QUESTION = {
  ...baseQuestion, id: "question:mouvement-syndical:pression-greve", operationId,
  prompt: "Explique comment une grève permet aux travailleurs d’exercer une pression sur leur employeur au début du XXᵉ siècle.",
  instruction: "Explique le lien entre la grève et la pression exercée sur l’employeur.",
  expectedAnswer: "En cessant le travail, les ouvriers interrompent ou ralentissent la production. L’employeur risque de ne pas livrer ses commandes et de perdre des revenus, ce qui peut l’inciter à négocier. Accepter un seul mécanisme pertinent, par exemple « tant que les ouvriers ne travaillent pas, le patron perd de l’argent » ou « pour livrer à temps, le patron a intérêt à s’entendre avec eux ». Le lien peut être implicite si la pression économique est claire. Ne pas exiger les mots négocier ou pertes, un montant, une date, une citation ou une issue précise. Un arrêt de travail seul, une revendication ou une simple perte de salaire des grévistes ne suffisent pas. Les commandes déclarées en septembre 1907 indiquent un risque. Les documents ne prouvent ni une perte chiffrée ni une concession de la compagnie.",
  historicalDocumentIds: STRIKE_PRESSURE_DOCUMENTS.map(d => d.id),
  commonErrors: [
    "Définir la grève ou expliquer pourquoi elle commence sans montrer son effet sur l’employeur.",
    "Attribuer à l’employeur la perte de salaire subie par les ouvriers ou affirmer que les 3 000 personnes ont été congédiées.",
    "Affirmer qu’une grève oblige nécessairement le patron à accepter toutes les demandes.",
  ],
  rationale: "L’article décrit l’interruption du travail à Valleyfield. Le témoignage renseigne sur les engagements de la même entreprise. L’élève en déduit un risque économique qui donne du poids aux revendications.",
  sourceIds: [strikeArticle.id, millOrders.id], sourceCatalog: [strikeArticle, millOrders],
} as const satisfies ApprovedQuestion;

const textileReportUrl = "https://publications.gc.ca/collections/collection_2016/bcp-pco/Z1-1936-1-2-fra.pdf";
const textileCorrespondence = "Commission royale d’enquête sur l’industrie textile, rapport publié à Ottawa en 1938, pièce 1332, correspondance de janvier 1937.";
const federationRequest = {
  id: "document-source:MS-DEMANDE-1937", kind: "government",
  title: "Demande de la Fédération catholique nationale du textile", publisher: "Gouvernement du Canada",
  url: textileReportUrl + "#page=42", publicationYear: 1938,
  locator: textileCorrespondence + " Demande du 25 janvier rapportée à la p. 192. Voir aussi le projet de convention publié dans La Vie syndicale, mars 1937, p. 5.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;
const dominionReply = {
  id: "document-source:MS-REPONSE-1937", kind: "government",
  title: "Réponse de la Dominion Textile", publisher: "Gouvernement du Canada",
  url: textileReportUrl + "#page=43", publicationYear: 1938,
  locator: textileCorrespondence + " Réponse du 30 janvier rapportée aux p. 192–193.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;
const magogSite = {
  id: "document-source:MS-MAGOG-1927", kind: "museum-or-archive",
  title: "Travaux à l’usine de la Dominion Textile à Magog", publisher: "Musée McCord Stewart",
  url: "https://collections.musee-mccord-stewart.ca/en/collection/artifacts/MP-0000.2089.3",
  locator: "Photographe inconnu, construction à l’usine de la Dominion Textile, Magog, 6 juillet 1927. Collection Anglin-Norcross Limited, Musée McCord Stewart, MP-0000.2089.3. Contexte de la grève d’août 1937 d’après le Répertoire du patrimoine culturel du Québec.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;
const textileReportRights = "Extrait du rapport fédéral de 1938, du domaine public au Canada, adapté en français simplifié par Socrato. La commission résume la lettre dont la date est indiquée.";

export const DOMINION_TEXTILE_DOCUMENTS = [
  {
    ...comparisonTags, id: "MS-DEMANDE-1937", title: federationRequest.title,
    typeLabel: "Demande syndicale rapportée par la commission royale", dateLabel: "25 janvier 1937",
    authorLabel: "Fédération catholique nationale du textile", institutionLabel: federationRequest.publisher,
    sourceLabel: federationRequest.locator, sourceUrls: [federationRequest.url, "https://www.csn.qc.ca/wp-content/uploads/archives/LaVieSyndicale_193703_Vol21No07.pdf#page=5"],
    rightsLabel: textileReportRights,
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "La Fédération écrit au directeur de la Dominion Textile. Elle souhaite discuter avec lui, au nom des ouvriers des filatures, des conditions de travail à inscrire dans une convention collective.",
    },
  },
  {
    ...comparisonTags, id: "MS-REPONSE-1937", title: dominionReply.title,
    typeLabel: "Réponse patronale rapportée par la commission royale", dateLabel: "30 janvier 1937",
    authorLabel: "Direction de la Dominion Textile", institutionLabel: dominionReply.publisher,
    sourceLabel: dominionReply.locator, sourceUrls: [dominionReply.url], rightsLabel: textileReportRights,
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "La compagnie estime qu’une telle entente limiterait sa capacité à faire face à la concurrence étrangère. […] Elle considère également que les règles imposées par une convention collective seraient trop rigides pour lui permettre de s’adapter aux changements technologiques. […] La direction souhaite continuer à traiter directement avec ses employés.",
    },
  },
  {
    ...comparisonTags, id: "MS-MAGOG-1927", title: magogSite.title,
    typeLabel: "Photographie de l’usine de Magog", dateLabel: "6 juillet 1927",
    institutionLabel: magogSite.publisher, sourceLabel: magogSite.locator,
    sourceUrls: [magogSite.url, "https://commons.wikimedia.org/wiki/File:Construction_of_Dominion_Textile_plant,_Magog,_QC,_1927.jpg", "https://www.patrimoine-culturel.gouv.qc.ca/rpcq/detail.do?id=32962&methode=consulter&type=pge"],
    rightsLabel: "Photographie canadienne de 1927 du domaine public au Canada. Légende de Socrato.",
    content: {
      kind: "historical_image", localSrc: "/historical-documents/mouvement-syndical-magog-1927.jpg",
      alt: "Des ouvriers travaillent autour d’une charpente métallique à côté des bâtiments en brique de l’usine de Magog.",
      visibleCaption: "En 1927, des ouvriers travaillent sur le chantier de la Dominion Textile à Magog. Dix ans plus tard, les employés de cette usine participent à la grève du 2 au 27 août 1937.",
      description: "Le cliché montre le chantier de 1927. Il situe l’une des usines touchées par la grève de 1937.",
    },
  },
] satisfies LearningSessionDocument[];

export const DOMINION_TEXTILE_QUESTION = {
  ...baseQuestion, id: "question:mouvement-syndical:dominion-textile-1937", operationId: "differences_and_similarities",
  prompt: "Sur quel point les représentants syndicaux et les dirigeants de la Dominion Textile sont-ils en désaccord en 1937?",
  instruction: "Indique le point précis de désaccord.",
  expectedAnswer: "Le désaccord porte sur le rôle du syndicat comme représentant des ouvriers pour négocier une convention collective avec la direction. La Fédération veut négocier en leur nom, tandis que la direction veut traiter directement avec ses employés. Un seul enjeu précis suffit : la reconnaissance du syndicat comme interlocuteur, la représentation des ouvriers ou la négociation d’une convention collective avec le syndicat. Accepter une formulation brève ou une opposition explicite sur cet enjeu, y compris « qui doit parler au nom des ouvriers ». Ne pas exiger les deux formulations, les deux positions, un motif, une date, une citation ni la photo. Un thème vague ou deux avis juxtaposés sans enjeu commun ne suffisent pas. Distinguer les positions de janvier de l’issue du conflit en août.",
  historicalDocumentIds: DOMINION_TEXTILE_DOCUMENTS.map(d => d.id),
  commonErrors: [
    "Nommer seulement les conditions de travail ou le salaire sans dégager le point de divergence.",
    "Confondre les motifs du refus patronal (concurrence étrangère, adaptation aux changements technologiques) avec le point de désaccord entre les deux parties.",
    "Confondre le chantier photographié en 1927 avec la grève de 1937 ou présenter la grève comme le point de désaccord.",
  ],
  rationale: "Comparer la demande de la Fédération et la réponse patronale pour dégager un objet de désaccord. La photographie situe le conflit à Magog sans témoigner des positions des parties.",
  sourceIds: [federationRequest.id, dominionReply.id, magogSite.id], sourceCatalog: [federationRequest, dominionReply, magogSite],
} as const satisfies ApprovedQuestion;

const midinettesRecord = {
  id: "document-source:MS-CONFLIT-1937", kind: "government",
  title: "Grève des midinettes de 1937", publisher: "Répertoire du patrimoine culturel du Québec",
  url: "https://www.patrimoine-culturel.gouv.qc.ca/detail.do?id=27887&methode=consulter&type=pge",
  locator: "Ministère de la Culture et des Communications, historique de la grève. Durée de la semaine de travail estimée avant le conflit, débrayage du 15 avril et contrat signé le 10 mai par une partie des employeurs.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

const midinettesPay = {
  id: "document-source:MS-ATELIERS-1937", kind: "other",
  title: "En grève avec Léa et les midinettes", publisher: "Le Journal de Montréal",
  url: "https://www.journaldemontreal.com/2015/11/21/en-greve-avec-lea-et-les-midinettes",
  locator: "Centre d’histoire de Montréal, « En grève avec Léa et les midinettes », 21 novembre 2015. Salaires avant le conflit, durée du travail et salaire moyen obtenus.",
  verificationStatus: "verified", publicationYear: 2015,
} as const satisfies ReferenceSource;

const midinettesPhoto = {
  id: "document-source:MS-MIDINETTES-1937", kind: "museum-or-archive",
  title: "Les midinettes de Montréal", publisher: "Archives de la FTQ",
  url: "https://ville.montreal.qc.ca/memoiresdesmontrealais/files/greve-des-midinettes-en-1937",
  locator: "Federal Photos, rue Sainte-Catherine Ouest à Montréal, 1937. Archives de la Fédération des travailleurs et travailleuses du Québec, photographie diffusée par le MEM. La bannière annonce une assemblée pour le 21 juin. La date exacte de la prise de vue est inconnue.",
  verificationStatus: "verified", publicationYear: 1937,
} as const satisfies ReferenceSource;

const midinettesPress = {
  id: "document-source:MS-ENTENTE-1937", kind: "other",
  title: "5.000 ouvriers de la confection sont en grève à Montréal", publisher: "Le Droit",
  url: "https://www.icfo.info/biblio/icfo3752.pdf#page=2",
  locator: "Le Droit, Ottawa, 16 avril 1937, « 5.000 ouvriers de la confection sont en grève à Montréal », deuxième page du fichier numérisé, sous la publicité Oxydol. Début de l’article et propos rapportés de Bernard Shane.",
  verificationStatus: "verified", publicationYear: 1937,
} as const satisfies ReferenceSource;

const midinettesTags = { historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: ["causal_connections"] };

export const MIDINETTES_DOCUMENTS = [
  {
    ...midinettesTags, id: "MS-MIDINETTES-1937", title: midinettesPhoto.title,
    typeLabel: "Photographie des midinettes à Montréal", dateLabel: "1937",
    institutionLabel: midinettesPhoto.publisher, sourceLabel: midinettesPhoto.locator,
    sourceUrls: [midinettesPhoto.url, "https://commons.wikimedia.org/wiki/File:En_greve_avec_Lea_et_les_midinettes.jpg", midinettesRecord.url],
    rightsLabel: "Photographie canadienne de 1937 du domaine public au Canada. Légende de Socrato.",
    content: {
      kind: "historical_image", localSrc: "/historical-documents/mouvement-syndical-midinettes-1937.jpg",
      alt: "Des ouvrières posent sous les banderoles de leur syndicat, rue Sainte-Catherine Ouest, à Montréal.",
      visibleCaption: "Des couturières surnommées « midinettes » posent devant leur local syndical à Montréal. Le 15 avril 1937, environ 5 000 ouvrières se mettent en grève. La production s’arrête dans de nombreux ateliers de confection.",
      description: "Le débrayage commence le 15 avril. La banderole annonce une assemblée le 21 juin. La photographie ne permet pas de dater le rassemblement.",
    },
  },
  {
    ...midinettesTags, id: "MS-ENTENTE-1937", title: midinettesPress.title,
    typeLabel: "Article du journal Le Droit", dateLabel: "16 avril 1937",
    publicationLabel: midinettesPress.publisher, sourceLabel: "Le Droit, Ottawa", originalDocumentLabel: midinettesPress.locator,
    sourceUrls: [midinettesPress.url, midinettesRecord.url],
    rightsLabel: "Article non signé de 1937, du domaine public au Canada. Extrait adapté par Socrato. La précision entre crochets sur le 10 mai est tirée du Répertoire du patrimoine culturel du Québec.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "La plupart des ouvrières et des ouvriers qui confectionnent des robes de soirée ont quitté leur poste. Ils ne reprendront le travail qu’une fois le conflit réglé. […] Selon Bernard Shane, organisateur syndical, une quinzaine de fabricants ont déjà demandé à discuter sans attendre avec le syndicat.\n\n[Le 10 mai, certains employeurs signent un contrat de travail avec le syndicat.]",
    },
  },
  {
    ...midinettesTags, id: "MS-ATELIERS-1937", title: "Les conditions de travail dans les ateliers de confection de Montréal",
    typeLabel: "Tableau statistique", dateLabel: "1937",
    institutionLabel: "Centre d’histoire de Montréal et Répertoire du patrimoine culturel du Québec",
    sourceLabel: "D’après le Centre d’histoire de Montréal et le Répertoire du patrimoine culturel du Québec",
    originalDocumentLabel: midinettesPay.locator + " " + midinettesRecord.locator,
    sourceUrls: [midinettesPay.url, midinettesRecord.url],
    rightsLabel: "Tableau original de Socrato à partir de données historiques. Les salaires avant la grève varient selon les ouvrières. Le montant après la grève est une moyenne.",
    content: {
      kind: "comparison_table", caption: "Une semaine de travail dans la confection à Montréal",
      headers: ["Conditions", "Avant la grève", "Après l’entente"],
      rows: [
        { label: "Durée du travail", value: "Environ 55 h", secondValue: "44 h" },
        { label: "Salaire", value: "De 7 $ à 12,50 $", secondValue: "16 $ en moyenne" },
      ],
    },
  },
] satisfies LearningSessionDocument[];

const midinettesSources = [midinettesPhoto, midinettesPress, midinettesPay, midinettesRecord];

export const MIDINETTES_QUESTION = {
  ...baseQuestion, id: "question:mouvement-syndical:causalite-midinettes-1937", operationId: "causal_connections",
  prompt: "Explique comment les conditions de travail des ouvrières de la confection à Montréal mènent à la signature d’un contrat de travail en 1937.",
  instruction: causalInstruction(
    "Une condition de travail des ouvrières de la confection",
    "La grève des midinettes de 1937",
    "La signature d’un contrat de travail",
  ),
  expectedAnswer: "Les faibles salaires ou les longues semaines de travail poussent les midinettes à faire la grève pour améliorer leur situation. L’arrêt de la production exerce une pression sur les employeurs. Pour que le travail reprenne, certains négocient et signent avec le syndicat un contrat qui améliore les conditions de travail. Une seule condition suffit. Accepter un lien clair, même implicite, entre la grève et l’accord obtenu. Une entente négociée ou une convention collective vaut contrat. Ne pas exiger de nom, de chiffre, de date, de gain précis ni le mot pression. Ne pas exiger de prouver des pertes. Le 16 avril, des fabricants demandent à discuter. La signature du 10 mai est une précision ajoutée. Mentionner ces événements dans l’ordre ne suffit pas à expliquer le second lien. Si le résultat est déjà nommé, demander seulement l’intérêt des employeurs à s’entendre. Accepter une réponse complémentaire sans faire répéter les acquis.",
  historicalDocumentIds: MIDINETTES_DOCUMENTS.map(d => d.id),
  commonErrors: [
    "Présenter les conditions obtenues après la grève comme les conditions initiales.",
    "Énumérer les trois faits sans expliquer ce qui motive la grève ou ce qui pousse les employeurs à s’entendre.",
    "Confondre cette grève de la confection avec celle des filatures de la Dominion Textile, ou dire que tous les employeurs signent.",
  ],
  rationale: "La légende situe l’arrêt de la production. Le Droit rapporte que les ouvrières attendent un règlement pour reprendre le travail et que des fabricants souhaitent discuter rapidement. L’élève déduit pourquoi la grève favorise un accord. Le tableau distingue les conditions de départ des gains obtenus.",
  sourceIds: midinettesSources.map(s => s.id), sourceCatalog: midinettesSources,
} as const satisfies ApprovedQuestion;

const arvidaCasting = {
  id: "document-source:MS-ARVIDA-1943", kind: "museum-or-archive",
  title: "La coulée des lingots à Arvida", publisher: "Bibliothèque et Archives Canada",
  url: "https://memoiresarvida.uqam.ca/visiter-exposition-en-images.html",
  locator: "Ronny Jaques, Office national du film du Canada, 1943. Bibliothèque et Archives Canada. Exposition Mémoires d’Arvida, UQAM, Les travailleurs de l’aluminium, photographie 27.",
  verificationStatus: "verified", publicationYear: 1943,
} as const satisfies ReferenceSource;

const arvidaDispatch = {
  id: "document-source:MS-HOWE-1941", kind: "other",
  title: "La reprise du travail à Arvida", publisher: "The Prince Albert Daily Herald",
  url: "https://princealbertlibrary.ca/padh/1941/July/July%2030%2C1941.pdf#page=1",
  locator: "Presse canadienne, Ottawa, « Biggest Industry Resumes Operation », The Prince Albert Daily Herald, 30 juillet 1941, p. 1. Archives de la bibliothèque publique de Prince Albert.",
  verificationStatus: "verified", publicationYear: 1941,
} as const satisfies ReferenceSource;

const arvidaHistory = "https://ville.saguenay.ca/la-ville-et-vie-democratique/patrimoine/%C3%A9v%C3%A9nements-historiques/defense-militaire-darvida";

export const ARVIDA_STRIKE_DOCUMENTS = [
  {
    ...tags, id: "MS-ARVIDA-1943", title: arvidaCasting.title,
    typeLabel: "Photographie de l’aluminerie d’Arvida", dateLabel: "1943",
    authorLabel: "Ronny Jaques", institutionLabel: arvidaCasting.publisher,
    sourceLabel: arvidaCasting.locator + " Donnée sur la production d’aluminium d’après la Ville de Saguenay, « La défense militaire d’Arvida ».",
    sourceUrls: [arvidaCasting.url, "https://memoiresarvida.uqam.ca/travailleurs-aluminium.html", arvidaHistory],
    rightsLabel: "Photographie canadienne de 1943 du domaine public au Canada. Légende de Socrato.",
    content: {
      kind: "historical_image", localSrc: "/historical-documents/mouvement-syndical-arvida-1943.jpg",
      alt: "Des ouvriers surveillent une table de coulée circulaire sur laquelle des lingots prennent forme.",
      visibleCaption: "À Arvida, au Saguenay, des ouvriers surveillent la coulée de lingots d’aluminium. Au plus fort de la Seconde Guerre mondiale, l’aluminerie d’Arvida fournit jusqu’à 90 % de l’aluminium utilisé pour la fabrication des avions du Commonwealth.",
      description: "Ronny Jaques photographie le travail à l’aluminerie deux ans après la grève de 1941.",
    },
  },
  {
    ...tags, id: "MS-HOWE-1941", title: arvidaDispatch.title,
    typeLabel: "Dépêche de la Presse canadienne", dateLabel: "30 juillet 1941",
    publicationLabel: arvidaDispatch.publisher, sourceLabel: "The Prince Albert Daily Herald, p. 1",
    originalDocumentLabel: arvidaDispatch.locator,
    sourceUrls: [arvidaDispatch.url, "https://www.patrimoine.sq.gouv.qc.ca/Fiche/Greve-dArvida-1941-p20070493", "https://publications.gc.ca/collections/collection_2014/bcp-pco/CP32-106-1941-fra.pdf"],
    rightsLabel: "Dépêche de 1941 sans signature individuelle, du domaine public au Canada. Extrait traduit et adapté par Socrato. Les précisions entre crochets proviennent de la Sûreté du Québec et du rapport de la commission royale d’enquête de 1941.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "[Le 24 juillet 1941, les ouvriers de l’aluminerie d’Arvida se mettent en grève.]\n\n[…] Selon le ministre fédéral C. D. Howe, l’arrêt du travail entraînera une perte de plusieurs milliers de tonnes d’aluminium. […] Dimanche [le 27 juillet], deux compagnies de soldats ont été envoyées à Arvida par mesure de précaution.",
    },
  },
] satisfies LearningSessionDocument[];

const arvidaSources = [arvidaCasting, arvidaDispatch];

export const ARVIDA_STRIKE_QUESTION = {
  ...baseQuestion, id: "question:mouvement-syndical:arvida-1941", operationId,
  prompt: "Pourquoi le gouvernement fédéral intervient-il rapidement lors de la grève de l’aluminerie d’Arvida en 1941?",
  instruction: "Indique une raison.",
  expectedAnswer: "Ottawa veut éviter qu’un manque d’aluminium ralentisse la fabrication de matériel militaire, notamment d’avions. La grève menace donc l’effort de guerre. Une seule raison suffit. Accepter toute réponse qui relie, même implicitement, l’urgence à la production de guerre, par exemple « pour que les usines d’avions de chasse ne manquent pas de métal » ou « pour éviter que la grève nuise à l’effort de guerre ». Ne pas exiger de chiffre, de date, de nom ni d’exemple précis. Relancer si l’élève évoque seulement la reprise du travail, les tonnes perdues ou l’envoi de soldats. Ne pas tenir pour établi que la production d’avions a cessé. Howe espérait que les réserves suffiraient. Tenir compte des acquis des messages précédents.",
  historicalDocumentIds: ARVIDA_STRIKE_DOCUMENTS.map(d => d.id),
  commonErrors: [
    "Expliquer les motifs des grévistes au lieu de ceux du gouvernement.",
    "Décrire l’intervention militaire ou les pertes de production sans expliquer l’urgence.",
    "Affirmer que les usines d’avions ont fermé ou qu’un sabotage a été prouvé.",
  ],
  rationale: "La dépêche situe l’envoi de soldats trois jours après le début de la grève et précise les pertes prévues. L’élève les rapproche du rôle d’Arvida dans la fabrication des avions du Commonwealth pour expliquer l’urgence de l’intervention fédérale.",
  sourceIds: arvidaSources.map(s => s.id), sourceCatalog: arvidaSources,
} as const satisfies ApprovedQuestion;

const unemploymentYearbook = {
  id: "document-source:MS-CHOMAGE-1934", kind: "government",
  title: "Chômage parmi les ouvriers syndiqués", publisher: "Bureau fédéral de la statistique",
  url: "https://www66.statcan.gc.ca/fra/1934-35/193408920842_p.%20842.pdf",
  locator: "Annuaire du Canada 1934-1935, p. 841-842, tableau 19. Colonnes Québec et Ontario, juin 1929 et juin 1930. Seuls les membres des syndicats ayant fourni des données sont comptés.",
  verificationStatus: "verified", publicationYear: 1935,
} as const satisfies ReferenceSource;

const unemploymentSeries = {
  id: "document-source:MS-CHOMAGE-1946", kind: "government",
  title: "Percentages of Unemployment in Trade Unions, by Provinces", publisher: "Bureau fédéral de la statistique",
  url: "https://www66.statcan.gc.ca/eng/1946/194608010751_p.%20751.pdf",
  locator: "Canada Year Book 1946, p. 751, tableau 5. Colonnes Québec et Ontario, juin 1932, 1934, 1936 et 1937.",
  verificationStatus: "verified", publicationYear: 1946,
} as const satisfies ReferenceSource;

const dockStrikeDispatch = {
  id: "document-source:MS-QUAIS-1937", kind: "other",
  title: "Strike-Breakers Invading Docks", publisher: "The Prince Albert Daily Herald",
  url: "https://princealbertlibrary.ca/padh/1937/April/April%2016%2C1937.pdf#page=6",
  locator: "Presse canadienne, Toronto, « Strike-Breakers Invading Docks », The Prince Albert Daily Herald, 16 avril 1937, p. 6. Bibliothèque publique de Prince Albert.",
  verificationStatus: "verified", publicationYear: 1937,
} as const satisfies ReferenceSource;

export const CRISIS_MOBILIZATION_DOCUMENTS = [
  {
    ...tags, id: "MS-CHOMAGE", title: unemploymentYearbook.title,
    typeLabel: "Tableau statistique", dateLabel: "1929 à 1937",
    visibleTableNote: "* Une personne est au chômage lorsqu’elle n’a pas d’emploi, qu’elle est disponible pour travailler et qu’elle cherche du travail.",
    institutionLabel: unemploymentYearbook.publisher, sourceLabel: "D’après les annuaires du Canada de 1934-1935 et de 1946",
    originalDocumentLabel: unemploymentYearbook.locator + " " + unemploymentSeries.locator,
    sourceUrls: [unemploymentYearbook.url, unemploymentSeries.url, "https://www66.statcan.gc.ca/fra/1934-35/193408910841_p.%20841.pdf"],
    rightsLabel: "Tableau créé par Socrato à partir de données statistiques fédérales du domaine public au Canada.",
    content: {
      kind: "comparison_table", caption: "Pourcentage des ouvriers syndiqués au chômage* en juin",
      headers: ["Année", "Québec", "Ontario"],
      rows: [
        { label: "1929", value: "2,9 %", secondValue: "2,5 %" },
        { label: "1930", value: "17,5 %", secondValue: "7,4 %" },
        { label: "1932", value: "27,1 %", secondValue: "23,4 %" },
        { label: "1934", value: "22,9 %", secondValue: "15,9 %" },
        { label: "1936", value: "19,0 %", secondValue: "13,3 %" },
        { label: "1937", value: "15,3 %", secondValue: "7,6 %" },
      ],
    },
  },
  {
    ...tags, id: "MS-QUAIS-1937", title: "Une grève dans les ports de l’Ontario",
    typeLabel: "Dépêche de la Presse canadienne", dateLabel: "16 avril 1937",
    publicationLabel: dockStrikeDispatch.publisher, sourceLabel: "The Prince Albert Daily Herald, p. 6",
    originalDocumentLabel: dockStrikeDispatch.locator, sourceUrls: [dockStrikeDispatch.url],
    rightsLabel: "Dépêche canadienne de 1937 sans signature individuelle, du domaine public au Canada. Extrait traduit et adapté en français par Socrato.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "Toronto, le 16 avril. Des hommes à la recherche d’un emploi se sont présentés aujourd’hui sur les quais de Toronto et de Hamilton pour charger les navires à la place des ouvriers en grève. […] Hier, les grévistes ont commencé à manifester sur les quais après l’embauche de 25 hommes pour charger le navire Fernie. Les ouvriers en grève réclament notamment de meilleurs salaires et de meilleures conditions de travail.",
    },
  },
] satisfies LearningSessionDocument[];

const mobilizationSources = [unemploymentYearbook, unemploymentSeries, dockStrikeDispatch];

export const CRISIS_MOBILIZATION_QUESTION = {
  ...baseQuestion, id: "question:mouvement-syndical:mobilisation-crise-1930", operationId,
  prompt: "Explique pourquoi il est plus difficile pour les travailleurs de faire grève durant la crise économique des années 1930.",
  instruction: "Explique une raison.",
  expectedAnswer: "Le chômage élevé permet aux employeurs de trouver plus facilement des remplaçants. Par crainte de perdre leur emploi, les travailleurs hésitent à faire grève. Accepter un seul mécanisme expliqué, même implicitement : en pleine crise, on n’ose pas manifester de peur de ne pas retrouver de travail, beaucoup de gens cherchent une place et peuvent remplacer les grévistes, ou les remplaçants permettent de poursuivre le travail et réduisent la pression exercée par la grève. Accepter aussi une difficulté financière liée à la crise qui empêche de se passer de salaire pour faire grève. Ne pas exiger les deux mécanismes, une statistique, un exemple précis ni le terme « briseur de grève ». Une hausse du chômage seule, les revendications ou la seule mention des embauches restent partielles. Accepter un complément à la réponse précédente.",
  historicalDocumentIds: CRISIS_MOBILIZATION_DOCUMENTS.map(d => d.id),
  commonErrors: [
    "Expliquer pourquoi les ouvriers veulent faire grève sans montrer ce qui les freine.",
    "Confondre les taux des syndiqués avec ceux de toute la population ou conclure que le chômage augmente chaque année.",
    "Présenter les 25 hommes comme des chômeurs identifiés dans le tableau ou affirmer que la grève devient impossible.",
  ],
  rationale: "Le tableau montre que le chômage des syndiqués reste au-dessus de son niveau de juin 1929. La dépêche illustre un cas de remplacement, sans préciser la situation antérieure des hommes embauchés. L’élève déduit comment la rareté des emplois peut décourager l’action collective ou réduire son efficacité.",
  sourceIds: mobilizationSources.map(s => s.id), sourceCatalog: mobilizationSources,
} as const satisfies ApprovedQuestion;

const dressmakersDispatch = {
  id: "document-source:MS-COUTURIERES-1937", kind: "other",
  title: "Garment Workers Walk Out", publisher: "Prince Albert Daily Herald",
  url: "https://princealbertlibrary.ca/padh/1937/April/April%2015,1937.pdf#page=1",
  locator: "La Presse canadienne, dépêche de Montréal, « Garment Workers Walk Out », Prince Albert Daily Herald, 15 avril 1937, vol. XXVI, nº 232, p. 1, avant-dernière colonne. Bibliothèque publique de Prince Albert.",
  verificationStatus: "verified", publicationYear: 1937,
} as const satisfies ReferenceSource;

const labourRelationsAct = {
  id: "document-source:MS-RELATIONS-1944", kind: "government",
  title: "Loi des relations ouvrières", publisher: "Québec",
  url: "https://recherchedocumentaire.assnat.qc.ca/DocumentPublique/Publique/Lois_annuelles_du_Qc/1944%20%288%20GeoVI%29/1944_chap._030_fr.pdf#page=4",
  locator: "Statuts de Québec, 1944, 8 George VI, chap. 30, Loi instituant une commission de relations ouvrières, art. 1. Loi des relations ouvrières, art. 11 et 42. Voir aussi les art. 4, 6 et 12.",
  verificationStatus: "verified", publicationYear: 1944,
} as const satisfies ReferenceSource;

export const LABOUR_RELATIONS_DOCUMENTS = [
  {
    ...tags, id: "MS-COUTURIERES-1937", title: dressmakersDispatch.title,
    typeLabel: "Dépêche de Montréal", dateLabel: "15 avril 1937", institutionLabel: dressmakersDispatch.publisher,
    sourceLabel: dressmakersDispatch.locator, sourceUrls: [dressmakersDispatch.url],
    rightsLabel: "Dépêche de La Presse canadienne publiée en 1937 sans signature individuelle, du domaine public au Canada. Extrait traduit et adapté par Socrato.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "À Montréal, des centaines de couturières quittent leurs ateliers ce matin à l’appel de leur syndicat. […] Réunies en assemblée, elles se préparent à manifester devant 75 à 100 ateliers. Les patrons de ces ateliers refusent de reconnaître le syndicat comme représentant des couturières dans les négociations.",
    },
  },
  {
    ...tags, id: "MS-RELATIONS-1944", title: labourRelationsAct.title,
    typeLabel: "Extrait de la Loi des relations ouvrières", dateLabel: "1944", institutionLabel: labourRelationsAct.publisher,
    sourceLabel: "Statuts de Québec, 1944, chapitre 30, Loi des relations ouvrières, articles 11 et 42",
    originalDocumentLabel: labourRelationsAct.locator, sourceUrls: [labourRelationsAct.url, labourRelationsAct.url.replace("#page=4", "#page=9")],
    rightsLabel: "Loi québécoise publiée en 1944, du domaine public au Canada. Extraits adaptés en français simplifié et définition ajoutée par Socrato.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "Le syndicat reconnu par la Commission avise l’employeur par écrit du moment et du lieu d’une rencontre pour négocier une convention collective. […] Si l’employeur refuse de reconnaître les représentants du syndicat ou de négocier de bonne foi* avec eux, il risque une amende.",
      vocabularyNote: "* Négocier de bonne foi — Discuter sérieusement des propositions de chacun pour essayer de s’entendre, par exemple sur les salaires ou les horaires de travail.",
    },
  },
] satisfies LearningSessionDocument[];

const relationsSources = [dressmakersDispatch, labourRelationsAct];
export const LABOUR_RELATIONS_QUESTION = {
  ...baseQuestion, id: "question:mouvement-syndical:relations-ouvrieres-1944", operationId,
  prompt: "Explique un avantage de la Loi des relations ouvrières de 1944 pour les travailleurs du Québec.",
  instruction: "Explique un seul avantage pour les travailleurs.",
  expectedAnswer: "L’employeur doit négocier de bonne foi avec le syndicat reconnu, ce qui donne aux travailleurs plus de poids pour défendre leurs intérêts. 2/2 : un avantage expliqué, même implicitement. « Le patron doit négocier avec le syndicat qui représente les travailleurs » suffit. Accepter aussi le fait que le patron ne peut plus ignorer leurs représentants. Ne pas exiger deux obligations, les mots « accrédité » ou « bonne foi », une comparaison, un montant ou une citation. 1/2 : un élément juste sans avantage expliqué, comme « le patron risque une amende » ou « les travailleurs ont plus de pouvoir ». 0/2 : réponse absente, hors sujet ou avantage faux, comme une augmentation automatique. L’obligation de négocier ne garantit ni signature, ni concession, ni hausse salariale. Accepter une hausse possible reliée à la négociation. Après la relance sur les couturières, accepter le même raisonnement au conditionnel sans faire répéter l’amende.",
  historicalDocumentIds: LABOUR_RELATIONS_DOCUMENTS.map(d => d.id),
  commonErrors: [
    "Présenter l’augmentation des salaires ou l’acceptation des demandes comme une obligation légale.",
    "Confondre l’obligation de négocier avec l’obligation de conclure une entente.",
    "Nommer seulement l’amende ou décrire le refus de 1937 sans expliquer l’effet pour les travailleurs.",
    "Conclure que les syndicats ou les conventions collectives apparaissent pour la première fois en 1944.",
  ],
  rationale: "En 1937, des patrons refusent de reconnaître le syndicat des couturières de Montréal comme leur représentant. La sanction prévue en 1944 permet de déduire ce que les travailleurs peuvent désormais exiger par l’intermédiaire de leur syndicat reconnu.",
  sourceIds: relationsSources.map(s => s.id), sourceCatalog: relationsSources,
} as const satisfies ApprovedQuestion;
