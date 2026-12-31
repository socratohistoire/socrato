import { causalInstruction } from "./section-a/causal-instruction.ts";
import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "milieux-urbains";
const operationId = "changes_and_continuities";
const census = {
  id: "document-source:MU-RECENSEMENTS",
  kind: "government",
  title: "Recensement du Canada de 1931, vol. II",
  publisher: "Bureau fédéral de la statistique",
  url: "https://publications.gc.ca/collections/collection_2017/statcan/CS98-1931-2.pdf#page=159",
  locator: "Recensement du Canada de 1931, vol. II, p. 141, tableau 15, ligne Québec, colonnes de 1901, 1911 et 1921.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

export const URBAN_CENSUS_DOCUMENT = {
  id: "MU-RECENSEMENTS",
  historicalKnowledgeIds: [knowledgeHeadingId],
  intellectualOperationIds: [operationId],
  title: "La population du Québec selon le milieu de résidence",
  typeLabel: "Tableau statistique",
  dateLabel: "1901 à 1921",
  institutionLabel: census.publisher,
  sourceLabel: census.locator,
  sourceUrls: [census.url],
  rightsLabel: "Tableau réalisé par Socrato à partir des données publiques du recensement. Les catégories sont celles de l’époque.",
  content: {
    kind: "comparison_table",
    caption: "Répartition de la population du Québec selon le milieu de résidence",
    headers: ["Année", "Milieu rural", "Milieu urbain"],
    rows: [
      { label: "1901", value: "60,33 %", secondValue: "39,67 %" },
      { label: "1911", value: "51,80 %", secondValue: "48,20 %" },
      { label: "1921", value: "43,97 %", secondValue: "56,03 %" },
    ],
  },
} satisfies LearningSessionDocument;

const panorama = {
  id: "document-source:MU-MONTREAL-1902",
  kind: "museum-or-archive",
  title: "Montreal from Mount Royal",
  publisher: "Detroit Photographic Co.",
  publicationYear: 1902,
  url: "https://www.loc.gov/item/2008679594/",
  locator: "Bibliothèque du Congrès, collection Photochrom Prints, n° 53860, LC-DIG-ppmsca-18193. Mention de droit d’auteur de 1902 sur le tirage.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

export const URBAN_PANORAMA_DOCUMENT = {
  id: "MU-MONTREAL-1902",
  historicalKnowledgeIds: [knowledgeHeadingId],
  intellectualOperationIds: [operationId],
  title: "Montréal depuis le mont Royal",
  typeLabel: "Photochrome de Montréal depuis le mont Royal",
  dateLabel: "1902",
  institutionLabel: panorama.publisher,
  sourceLabel: panorama.locator,
  sourceUrls: [panorama.url, "https://blogs.loc.gov/picturethis/2022/01/reflections-on-photochroms/"],
  rightsLabel: "Photochrome du domaine public. Reproduction de la Bibliothèque du Congrès.",
  content: {
    kind: "historical_image",
    localSrc: "/historical-documents/montreal-mont-royal-1902-ppmsca18193.jpg",
    alt: "Depuis les arbres du mont Royal, on voit les toits de Montréal, des clochers et un pont sur le fleuve.",
    visibleCaption: "Les bâtiments s’étendent jusqu’au fleuve Saint-Laurent.",
    description: "Vue de Montréal en direction du fleuve Saint-Laurent. Pour réaliser un photochrome, on partait d’un négatif photographique en noir et blanc et on ajoutait les couleurs à l’impression.",
  },
} satisfies LearningSessionDocument;

const base = {
  schemaVersion: 1, scope: "notional", knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: `reference-card:${knowledgeHeadingId}`,
  historicalRecordId: `historical-record:${knowledgeHeadingId}`,
  status: "ready-for-review", format: "document-interpretation", distractors: [],
  review: {
    documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true,
    approvedBy: null, approvedVersion: null, approvedAt: null,
  },
} as const;

export const URBAN_CENSUS_QUESTION = {
  ...base, id: "question:milieux-urbains:repartition-1901-1921", operationId,
  prompt: "Quel changement observe-t-on dans la répartition de la population québécoise entre les milieux ruraux et urbains de 1901 à 1921?",
  instruction: "Compare la répartition de la population au début et à la fin de la période.",
  expectedAnswer: "En 1901, la majorité de la population québécoise vit à la campagne. En 1921, la majorité vit en ville. Accepter le passage à une majorité urbaine, le renversement exprimé implicitement ou une comparaison équivalente des proportions aux deux dates. Accepter aussi une progression explicite de la part urbaine ou un recul de la part rurale. Une seule série bien interprétée suffit. Aucun chiffre, calcul, cause ou constat sur 1911 n’est exigé.",
  historicalDocumentIds: [URBAN_CENSUS_DOCUMENT.id, URBAN_PANORAMA_DOCUMENT.id],
  commonErrors: [
    "Décrire une seule année sans exprimer le changement.",
    "Confondre la baisse de la proportion rurale avec une baisse du nombre de ruraux.",
    "Inverser les milieux ou placer la majorité urbaine dès 1911.",
  ],
  sourceIds: [census.id, panorama.id], sourceCatalog: [census, panorama],
  rationale: "Les parts de chaque milieu permettent de comparer leur importance relative sans confondre les pourcentages et les effectifs. La vue de Montréal illustre le paysage urbain sans mesurer une évolution à elle seule.",
} as const satisfies ApprovedQuestion;

const growthTags = {
  historicalKnowledgeIds: [knowledgeHeadingId],
  intellectualOperationIds: ["causes_and_consequences"],
} satisfies Pick<LearningSessionDocument, "historicalKnowledgeIds" | "intellectualOperationIds">;
const study = "https://publications.gc.ca/collections/collection_2017/statcan/CS98-1931CM-6-eng.pdf";

function excerpt(id: string, title: string, page: number, text: string): LearningSessionDocument {
  return {
    ...growthTags, id, title, typeLabel: "Extrait d’une étude démographique", dateLabel: "1938",
    authorLabel: "S. A. Cudmore et H. G. Caldwell",
    institutionLabel: "Bureau fédéral de la statistique",
    sourceLabel: `Rural and Urban Composition of the Canadian Population, monographie nº 6 du recensement de 1931, Ottawa, 1938, p. ${page}.`,
    sourceUrls: [study + "#page=" + (page + 4)],
    rightsLabel: "Étude fédérale du domaine public au Canada. Traduction adaptée par Socrato. […] indique une coupure.",
    content: { kind: "historical_excerpt", excerpt: text, adapted: true },
  };
}

export const URBAN_GROWTH_DOCUMENTS: LearningSessionDocument[] = [
  excerpt("MU-CAMPAGNES", "Les métiers des campagnes", 45,
    "Avec la production en série, les usines des villes ont embauché de nombreux artisans des campagnes, dont des forgerons et des tisserands. Des jeunes femmes ont aussi quitté la campagne pour chercher du travail dans les bureaux et les usines."),
  excerpt("MU-IMMIGRATION", "Des travailleurs venus d’Italie", 84,
    "Des immigrants italiens sont venus au Canada pour travailler à la construction des chemins de fer. […] Une fois les travaux terminés, beaucoup se sont installés en ville, près de leur église. C’est ainsi que se sont formées les « petites Italies » de plusieurs grandes villes canadiennes."),
  {
    ...growthTags, id: "MU-VALLEYFIELD",
    title: "La Montreal Cotton Mills à Valleyfield", typeLabel: "Photographie",
    dateLabel: "Vers 1900", authorLabel: "N. M. Hinshelwood",
    institutionLabel: "Musée McCord Stewart",
    sourceLabel: "Montreal Cotton Mills, Valleyfield, QC, vers 1900. Musée McCord Stewart, MP-1985.31.9.",
    sourceUrls: ["https://commons.wikimedia.org/wiki/File:Montreal_Cotton_Mills_Valleyfield_1900.jpg"],
    rightsLabel: "Photographie du domaine public au Canada. Reproduction diffusée par Wikimedia Commons.",
    content: {
      kind: "historical_image",
      localSrc: "/historical-documents/milieux-urbains-valleyfield-1900.jpg",
      alt: "De longs bâtiments de plusieurs étages et une cheminée se reflètent dans l’eau.",
      visibleCaption: "L’usine textile de la Montreal Cotton Mills à Salaberry-de-Valleyfield, au Québec.",
      description: "Vue extérieure de l’usine depuis la rive opposée. Les bâtiments en brique sont percés de nombreuses fenêtres.",
    },
  },
];
function urbanSource(doc: LearningSessionDocument): ReferenceSource {
  return {
    id: "document-source:" + doc.id,
    kind: doc.content.kind === "historical_image" ? "museum-or-archive" : "government",
    title: doc.title, publisher: doc.institutionLabel!, creator: doc.authorLabel,
    url: doc.sourceUrls[0], locator: doc.sourceLabel, verificationStatus: "verified",
  };
}
const growthSources = URBAN_GROWTH_DOCUMENTS.map(urbanSource);

export const URBAN_GROWTH_QUESTION = {
  ...base, id: "question:milieux-urbains:croissance-villes", operationId: "causes_and_consequences",
  prompt: "Explique deux causes de l’augmentation de la population des villes du Québec au début du XXᵉ siècle.",
  instruction: "Pour chaque cause, explique comment elle contribue à la croissance de la population urbaine.",
  expectedAnswer: "Des emplois en ville attirent des personnes qui quittent la campagne pour s’y installer. Des immigrants venus de l’étranger s’établissent aussi en ville, ce qui ajoute de nouveaux habitants. Accorder un point par cause distincte expliquée, dans n’importe quel ordre. Accepter un lien implicite clair ou une autre cause historiquement valable et expliquée. Ne pas exiger les termes exode rural et immigration, un pays précis ou la mention de chaque document. Une seule cause expliquée reste incomplète. Conserver la cause acquise et demander uniquement l’autre, même si elle est donnée dans un second message. Ne pas compter deux fois le même déplacement.",
  commonErrors: [
    "Présenter l’attrait des emplois en usine et le départ des campagnes comme deux causes alors qu’il s’agit du même déplacement.",
    "Énumérer deux causes sans expliquer comment elles font augmenter la population urbaine.",
    "Nommer seulement les usines sans relier les emplois à l’arrivée de résidents.",
    "Confondre une arrivée au Canada et une installation en milieu urbain.",
    "Inverser le sens du déplacement entre ville et campagne.",
  ],
  historicalDocumentIds: URBAN_GROWTH_DOCUMENTS.map(doc => doc.id),
  sourceIds: growthSources.map(source => source.id), sourceCatalog: growthSources,
  rationale: "Les deux extraits à l’échelle canadienne illustrent des parcours distincts. La photographie situe une usine au Québec sans révéler le nombre ni l’origine de ses employés.",
} as const satisfies ApprovedQuestion;

const causalTags = {
  historicalKnowledgeIds: [knowledgeHeadingId],
  intellectualOperationIds: ["causal_connections"],
} satisfies Pick<LearningSessionDocument, "historicalKnowledgeIds" | "intellectualOperationIds">;

export const URBAN_EXPANSION_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...causalTags, id: "MU-ARVIDA-USINE",
    title: "La production d’aluminium au Québec", typeLabel: "Extrait d’un rapport fédéral",
    dateLabel: "1931", institutionLabel: "Bureau fédéral de la statistique",
    sourceLabel: "Annual Report on the Mineral Production of Canada During the Calendar Year 1929, Ottawa, 1931, p. 120, rubrique « Aluminium ».",
    sourceUrls: ["https://publications.gc.ca/collections/collection_2018/statcan/26-D-28/CS26-D-28-1929-eng.pdf#page=122"],
    rightsLabel: "Rapport fédéral du domaine public au Canada. Traduction adaptée par Socrato.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "Au Québec, on produit de l’aluminium à Shawinigan à partir de minerai importé. En 1926, pour augmenter sa production, l’Aluminium Company of Canada fait construire une nouvelle usine à Arvida, au Saguenay.",
    },
  },
  {
    ...causalTags, id: "MU-FAMILLES",
    title: "Le choix d’une destination", typeLabel: "Extrait d’une étude sur les familles",
    dateLabel: "1938", authorLabel: "A. J. Pelletier, F. D. Thompson et A. Rochon",
    institutionLabel: "Bureau fédéral de la statistique",
    sourceLabel: "The Canadian Family, monographie nº 7 du recensement de 1931, Ottawa, 1938, p. 60, « Complete Families ».",
    sourceUrls: ["https://publications.gc.ca/collections/collection_2017/statcan/CS98-1931CM-7-eng.pdf#page=60"],
    rightsLabel: "Étude fédérale du domaine public au Canada. Traduction adaptée par Socrato.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "Un chef de famille qui décide de quitter sa ferme pour tenter sa chance ailleurs préfère se rendre dans une ville voisine qu’il connaît. La diversité des activités dans une grande ville lui fait espérer que chaque membre de sa famille pourra y trouver du travail.",
    },
  },
  {
    ...causalTags, id: "MU-ARVIDA-OERSTED",
    title: "La rue Oersted à Arvida", typeLabel: "Photographie",
    dateLabel: "Vers 1945", authorLabel: "Photographe inconnu", institutionLabel: "Ville de Saguenay",
    sourceLabel: "La rue Oersted, premier quartier d’Arvida, vers 1945. Collection en ligne d’Arvida, reproduction sur Wikimedia Commons.",
    sourceUrls: ["https://commons.wikimedia.org/wiki/File:La_rue_Oersted_-_premier_quartier_d_Arvida_-_vers_1945.jpg"],
    rightsLabel: "Photographie du domaine public au Canada.",
    content: {
      kind: "historical_image", localSrc: "/historical-documents/milieux-urbains-arvida-oersted-1945.jpg",
      alt: "Des rangées de maisons bordent des rues devant les longs bâtiments et les cheminées d’une usine.",
      visibleCaption: "La rue Oersted, dans le premier quartier d’Arvida. L’aménagement de ce quartier a commencé en 1926.",
      description: "Des maisons, des arbres et des rues occupent le premier plan. Le complexe industriel est visible à l’arrière-plan.",
    },
  },
];
const expansionSources = URBAN_EXPANSION_DOCUMENTS.map(urbanSource);

export const URBAN_EXPANSION_QUESTION = {
  ...base, id: "question:milieux-urbains:causalite-expansion", operationId: "causal_connections",
  prompt: "Explique comment le développement industriel contribue à l’expansion des villes du Québec dans la première moitié du XXᵉ siècle.",
  instruction: causalInstruction(
    "Les possibilités d’emploi dans les villes",
    "Les déplacements de population",
    "Une transformation du territoire urbain",
  ),
  expectedAnswer: "Les nouvelles usines offrent des emplois qui attirent des travailleurs et leurs familles en ville. Pour loger ces nouveaux habitants, on construit des maisons et on aménage de nouveaux quartiers, ce qui étend le territoire bâti. Accepter tout raisonnement équivalent avec deux liens clairs, même implicites. Accepter les migrations internes ou l’immigration. La création de quartiers autour d’une nouvelle usine est valable. Ne pas exiger de connecteurs précis, de date ni de nom de lieu. Si un lien est acquis, le conserver et relancer seulement sur l’autre. Une hausse du nombre d’habitants ne suffit pas à expliquer l’expansion du territoire.",
  historicalDocumentIds: URBAN_EXPANSION_DOCUMENTS.map(doc => doc.id),
  commonErrors: [
    "Énumérer les trois éléments sans expliquer ce qui les relie.",
    "Décrire la construction d’usines sans montrer ce qui incite des gens à s’installer en ville.",
    "Confondre croissance de la population et extension de l’espace occupé par la ville.",
    "Présenter l’étude sur les familles canadiennes comme un témoignage sur les habitants d’Arvida.",
  ],
  sourceIds: expansionSources.map(source => source.id), sourceCatalog: expansionSources,
  rationale: "Le rapport situe une nouvelle usine. L’étude canadienne illustre un motif de déplacement, sans identifier les familles de la photographie. Le premier quartier d’Arvida illustre l’aménagement d’un nouvel espace résidentiel. La photo seule ne mesure pas une évolution.",
} as const satisfies ApprovedQuestion;

const citySources = [
  {
    id: "source:milieux-urbains:fond-quebec", kind: "other",
    title: "Natural Earth, 1:10 000 000", publisher: "Natural Earth",
    url: "https://www.naturalearthdata.com/downloads/10m-cultural-vectors/",
    locator: "Admin 1, Lakes, Rivers and Lake Centerlines. Fond de localisation du sud du Québec adapté par Socrato.",
    rightsNote: "Données géographiques du domaine public.", verificationStatus: "verified",
  },
  {
    id: "source:milieux-urbains:quatre-villes", kind: "government",
    title: "Canada Year Book 1942", publisher: "Bureau fédéral de la statistique",
    url: "https://www66.statcan.gc.ca/eng/1942/194201560094_p.%2094.pdf#page=1",
    locator: "Tableau 10, p. 94. Recensements de 1901 et 1931, villes de Montréal, Québec, Hull et Sherbrooke.",
    verificationStatus: "verified",
  },
] as const satisfies readonly ReferenceSource[];
const cityCensus = citySources[1];
export const URBAN_CITIES_TABLE = {
  id: "MU-VILLES-1901-1931",
  historicalKnowledgeIds: [knowledgeHeadingId],
  intellectualOperationIds: ["time_and_space"],
  title: "La population de quatre villes du Québec",
  typeLabel: "Tableau statistique",
  dateLabel: "1901 et 1931",
  institutionLabel: cityCensus.publisher,
  sourceLabel: cityCensus.title + ", " + cityCensus.locator,
  sourceUrls: [cityCensus.url],
  rightsLabel: "Tableau réalisé par Socrato à partir des données publiques des recensements du Canada.",
  content: {
    kind: "comparison_table",
    caption: "Population des villes en nombre d’habitants",
    headers: ["Ville", "1901", "1931"],
    rows: [
      { label: "Montréal", value: "328 172", secondValue: "818 577" },
      { label: "Québec", value: "68 840", secondValue: "130 594" },
      { label: "Hull", value: "13 993", secondValue: "29 433" },
      { label: "Sherbrooke", value: "11 765", secondValue: "28 933" },
    ],
  },
} satisfies LearningSessionDocument;

const cityCorrection = "A — Hull, sur la rivière des Outaouais. B — Montréal, sur une île du Saint-Laurent. C — Québec, plus loin vers le nord-est sur le fleuve. D — Sherbrooke, en Estrie, au sud du fleuve.";
export const URBAN_CITIES_QUESTION = {
  ...base, id: "question:milieux-urbains:carte-villes", operationId: "time_and_space",
  format: "interactive-association",
  prompt: "Situe sur la carte les quatre villes du Québec présentées dans le tableau.",
  instruction: "Sélectionne une ville, puis le repère qui lui correspond sur la carte.",
  initialGuidance: "Repère le fleuve Saint-Laurent et la frontière de l’Ontario.",
  historicalDocumentIds: [URBAN_CITIES_TABLE.id],
  expectedAnswer: cityCorrection,
  commonErrors: [
    "Inverser les deux villes situées sur le fleuve Saint-Laurent.",
    "Confondre la ville de l’Outaouais avec celle de l’Estrie.",
  ],
  sourceIds: citySources.map(source => source.id), sourceCatalog: citySources,
  rationale: "Localiser quatre villes en croissance durant la première moitié du XXᵉ siècle. Le nom de Hull correspond à la ville de l’époque.",
  associationInteraction: {
    map: {
      imageUrl: "/historical-documents/milieux-urbains-villes-quebec.svg",
      imageAlt: "Sud du Québec. A est près de l’Ontario. B et C sont sur le Saint-Laurent, C au nord-est de B. D est au sud du fleuve, près des États-Unis.",
      dropLabel: "Ville",
    },
    items: [
      { id: "quebec", label: "Québec" },
      { id: "sherbrooke", label: "Sherbrooke" },
      { id: "montreal", label: "Montréal" },
      { id: "hull", label: "Hull" },
    ],
    targets: [
      { id: "ville-a", label: "A", description: "Repère A, près de l’Ontario", correctItemId: "hull", zone: { x: 4, y: 15, width: 24, height: 19 } },
      { id: "ville-b", label: "B", description: "Repère B, sur le fleuve au sud-ouest de C", correctItemId: "montreal", zone: { x: 37, y: 36, width: 24, height: 19 } },
      { id: "ville-c", label: "C", description: "Repère C, sur le fleuve au nord-est de B", correctItemId: "quebec", zone: { x: 70, y: 3, width: 24, height: 19 } },
      { id: "ville-d", label: "D", description: "Repère D, au sud du fleuve", correctItemId: "sherbrooke", zone: { x: 74, y: 75, width: 23, height: 19 } },
    ],
    correction: cityCorrection,
  },
} as const satisfies ApprovedQuestion;

const barrePhoto: LearningSessionDocument = {
  ...growthTags, id: "MU-COUR-BARRE",
  title: "Une cour arrière de Griffintown", typeLabel: "Photographie", dateLabel: "1903",
  authorLabel: "Wm. Notman & Son", institutionLabel: "Musée McCord Stewart",
  sourceLabel: "Wm. Notman & Son, Montréal, rue Barré, 1903. Collection du Musée McCord Stewart. Reproduction de Philippe Du Berger, via Wikimedia Commons.",
  sourceUrls: [
    "https://commons.wikimedia.org/wiki/File:Montr%C3%A9al_1903._Rue_Barr%C3%A9._(5459843845).jpg",
    "https://creativecommons.org/licenses/by/2.0/",
  ],
  rightsLabel: "Photographie de 1903 du domaine public au Canada. Reproduction diffusée sous licence CC BY 2.0 par Philippe Du Berger, utilisée sans modification.",
  content: {
    kind: "historical_image", localSrc: "/historical-documents/milieux-urbains-griffintown-barre-1903.jpg",
    alt: "Dans une cour en bois, des bâtiments se touchent. On voit des portes, de petites fenêtres et une galerie à l’étage.",
    visibleCaption: "L’arrière d’une habitation de la rue Barré, dans le quartier ouvrier de Griffintown, à Montréal.",
    description: "La photographie montre la disposition des bâtiments autour de la cour. L’intérieur des logements n’est pas visible.",
  },
};

export const URBAN_HEALTH_DOCUMENTS: LearningSessionDocument[] = [
  barrePhoto,
  {
    ...growthTags, id: "MU-RAPPORT-1910",
    title: "Les conditions de logement", typeLabel: "Rapport sur la tuberculose, 1910", dateLabel: "1910",
    authorLabel: "Commission royale de la tuberculose", institutionLabel: "Province de Québec",
    sourceLabel: "Rapport de la Commission royale de la tuberculose, 1909-1910, p. 95-96, rubriques « Contre le manque d’air » et « Contre le surpeuplement ». Bibliothèque de l’Assemblée nationale du Québec.",
    sourceUrls: ["https://bibliotheque.assnat.qc.ca/DepotNumeriqueAPI/FichierStreaming?idFichier=125326#page=106",
      "https://www.bibliotheque.assnat.qc.ca/DepotNumerique_v2/AffichageNotice.aspx?idn=67764"],
    rightsLabel: "Rapport public de 1910 du domaine public au Canada. Extrait adapté en français actuel par Socrato. […] signale une coupure.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "Dans certaines rues, les cours sont étroites et les maisons sont très rapprochées. Dans certains logements, les fenêtres restent toujours fermées. […] Il arrive qu’une famille entière habite une pièce qui conviendrait à une ou deux personnes.",
    },
  },
  {
    ...growthTags, id: "MU-MORTALITE-TUBERCULOSE",
    title: "La mortalité par tuberculose au Québec", typeLabel: "Tableau statistique", dateLabel: "1896 à 1906",
    authorLabel: "Commission royale de la tuberculose", institutionLabel: "Province de Québec",
    sourceLabel: "Rapport de la Commission royale de la tuberculose, 1909-1910, p. 29, graphique sur la mortalité par tuberculose au Québec.",
    sourceUrls: ["https://bibliotheque.assnat.qc.ca/DepotNumeriqueAPI/FichierStreaming?idFichier=125326#page=30",
      "https://www.bibliotheque.assnat.qc.ca/DepotNumerique_v2/AffichageNotice.aspx?idn=67764"],
    rightsLabel: "Tableau réalisé par Socrato à partir du graphique du rapport de 1910, du domaine public au Canada.",
    content: {
      kind: "comparison_table",
      caption: "Décès par tuberculose au Québec, de 1896 à 1906",
      headers: ["Milieu de résidence", "Décès par an pour 100 000 habitants en moyenne"],
      rows: [
        { label: "Milieu urbain", value: "298,86" },
        { label: "Milieu rural", value: "163,07" },
        { label: "Ensemble du Québec", value: "192,0" },
      ],
    },
  },
];
const healthSources = URBAN_HEALTH_DOCUMENTS.map(urbanSource);

export const URBAN_HEALTH_QUESTION = {
  ...base, id: "question:milieux-urbains:maladies-infectieuses", operationId: "causes_and_consequences",
  prompt: "Explique pourquoi les maladies infectieuses se propagent facilement dans certains quartiers ouvriers du Québec au début du XXᵉ siècle.",
  instruction: "Explique une cause à l’aide du dossier documentaire.",
  expectedAnswer: "Quand plusieurs personnes habitent une seule pièce, elles sont souvent en contact étroit. Si l’une d’elles est malade, elle risque donc de transmettre sa maladie aux autres. Une seule cause expliquée suffit. Accepter aussi le manque d’aération si l’élève explique que les occupants respirent le même air qu’une personne contagieuse. Accepter une autre condition d’insalubrité historiquement juste liée à un mode plausible de transmission. Un lien clair même implicite suffit. N’exiger ni deux causes, ni un nom de maladie, ni un numéro de document, ni un terme scientifique. Aucune donnée chiffrée n’est exigée. Le seul écart de mortalité entre ville et campagne ne suffit pas à expliquer la contagion. Si la cause seule est nommée, valider ce qui est juste puis demander le lien avec la contagion. La photo montre la proximité des bâtiments, pas le nombre d’occupants, l’absence de toilettes ou la présence de malades. Distinguer une hypothèse plausible d’une observation inventée.",
  historicalDocumentIds: URBAN_HEALTH_DOCUMENTS.map(doc => doc.id),
  commonErrors: [
    "Nommer une condition de vie sans expliquer en quoi elle favorise la transmission.",
    "Confondre le taux de mortalité avec le nombre de malades ou une hausse dans le temps. Si l’élève relève seulement l’écart entre ville et campagne, valider ce constat puis le relancer sur les conditions de logement du document 2.",
    "Donner une conséquence de la maladie au lieu d’une cause de sa propagation.",
    "Prétendre voir l’intérieur des logements ou le nombre d’occupants sur la photo.",
  ],
  sourceIds: healthSources.map(source => source.id), sourceCatalog: healthSources,
  rationale: "La cour illustre la proximité du bâti. Le rapport décrit des conditions de logement. Le tableau compare la mortalité par tuberculose en ville et à la campagne, sans isoler les quartiers ouvriers ni établir la cause de cet écart. Aucune donnée chiffrée n’est exigée.",
} as const satisfies ApprovedQuestion;

const sanitationSurvey = {
  historicalKnowledgeIds: [knowledgeHeadingId],
  intellectualOperationIds: ["differences_and_similarities"],
  authorLabel: "Herbert Brown Ames",
  institutionLabel: "The Bishop Engraving and Printing Company, Montréal",
} satisfies Partial<LearningSessionDocument>;

export const URBAN_SANITATION_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...sanitationSurvey, id: "MU-AMES-LOGEMENTS",
    title: "Les installations sanitaires dans les logements montréalais",
    typeLabel: "Enquête sur les logements, 1897", dateLabel: "1897",
    sourceLabel: "Herbert Brown Ames, The City Below the Hill, Montréal, 1897, chapitre V, « The Homes of the Wage-Earners », p. 31.",
    sourceUrls: ["https://archive.org/details/cihm_02168/page/n49/mode/1up"],
    rightsLabel: "Édition originale de 1897 du domaine public au Canada. Traduction et adaptation par Socrato. […] signale une coupure.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "En plein cœur de Montréal, dans des secteurs très peuplés, on trouve encore des toilettes extérieures installées au-dessus d’une fosse creusée dans le sol. Les habitants du haut de la ville ne connaissent pas ce type d’installation. […] Dans le bas de la ville, plus de la moitié des ménages ne disposent que de ces toilettes. On les trouve surtout dans les rues où les maisons ont été construites avant la mise en place d’un système d’égouts adéquat.",
    },
  },
  {
    ...sanitationSurvey, id: "MU-AMES-MORTALITE",
    title: "La mortalité dans le quartier Saint-Antoine à Montréal",
    typeLabel: "Tableau de mortalité, 1896", dateLabel: "1896",
    sourceLabel: "Herbert Brown Ames, The City Below the Hill, Montréal, 1897, p. 3-4 et 61-62. Le secteur du bas correspond aux sections 1 à 15 de Saint-Antoine. Pour le haut, Ames estime une limite supérieure à partir des données disponibles en 1895 et 1896.",
    sourceUrls: [
      "https://archive.org/details/cihm_02168/page/n97/mode/2up",
      "https://archive.org/details/cihm_02168/page/n5/mode/2up",
    ],
    rightsLabel: "Tableau réalisé par Socrato à partir de l’enquête de Herbert Brown Ames, publiée en 1897 et du domaine public au Canada.",
    content: {
      kind: "comparison_table",
      caption: "Quartier Saint-Antoine, à Montréal, en 1896",
      headers: ["Secteur", "Milieu dominant", "Décès pour 1 000 habitants"],
      rows: [
        { label: "Bas de la ville", value: "Ouvrier", secondValue: "22,25" },
        { label: "Haut de la ville", value: "Bourgeois", secondValue: "Au plus 13 (estimation)" },
      ],
    },
  },
];
const sanitationSources = URBAN_SANITATION_DOCUMENTS.map(doc => ({
  ...urbanSource(doc), kind: "museum-or-archive" as const,
}));

export const URBAN_SANITATION_QUESTION = {
  ...base, id: "question:milieux-urbains:conditions-sanitaires", operationId: "differences_and_similarities",
  prompt: "Compare les conditions sanitaires des quartiers ouvriers et des quartiers bourgeois de Montréal au tournant du XXᵉ siècle.",
  instruction: "Dégage une différence entre les deux milieux sur un même aspect.",
  expectedAnswer: "Les conditions sanitaires sont généralement moins favorables dans les quartiers ouvriers que dans les quartiers bourgeois. Dans le bas de la ville, surtout ouvrier, de nombreux ménages utilisent des toilettes extérieures à fosse, alors que ce type d’installation est absent du haut de la ville, surtout bourgeois. Un seul contraste juste suffit. Accepter aussi un taux de mortalité plus élevé en milieu ouvrier qu’en milieu bourgeois. Accepter une comparaison implicite, inversée dans l’ordre, exprimée en une phrase ou complétée en deux messages. Le haut et le bas identifient les milieux dans le dossier. Ne pas exiger deux aspects, des chiffres, de citation ni de lien causal. Si l’élève décrit un seul milieu, valider cet élément puis demander ce qu’il en est dans l’autre sur le même aspect. Ne pas confondre l’absence de toilettes à fosse et l’absence de toute toilette.",
  historicalDocumentIds: URBAN_SANITATION_DOCUMENTS.map(doc => doc.id),
  commonErrors: [
    "Décrire un seul milieu ou comparer les installations d’un milieu à la mortalité de l’autre.",
    "Inverser le haut et le bas de la ville ou confondre un taux pour mille avec un pourcentage.",
    "Affirmer que toutes les familles ouvrières sont sans toilettes ou que la présence de fosses explique à elle seule les décès.",
  ],
  sourceIds: sanitationSources.map(source => source.id), sourceCatalog: sanitationSources,
  rationale: "Les deux documents proviennent de la même enquête. Le profil des secteurs permet de situer les observations de l’auteur. Les taux portent sur deux secteurs de Saint-Antoine, pas sur tous les quartiers de Montréal. Le taux du haut est une estimation. Les chiffres ne permettent pas d’attribuer les décès à une cause unique.",
} as const satisfies ApprovedQuestion;

export const URBAN_INFANT_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...growthTags, id: "MU-LAIT-1914",
    title: "Le transport du lait à Montréal", typeLabel: "Rapport sur le lait à Montréal, 1914", dateLabel: "1914",
    authorLabel: "F. C. Harrison, A. Savage et W. Sadler", institutionLabel: "Collège Macdonald, Université McGill",
    sourceLabel: "F. C. Harrison, A. Savage et W. Sadler, The Milk Supply of Montreal, enquête bactériologique de 1913-1914, bulletin technique nº 1, introduction, p. 64 (« Transportation ») et passage sur les wagons à bagages (vue n26). Bibliothèque de l’Université McGill.",
    sourceUrls: [
      "https://archive.org/details/McGillLibrary-mac_milk-supply-montreal-1913-1914_HD4501M52M61914-21942/page/n26/mode/1up",
      "https://archive.org/details/McGillLibrary-mac_milk-supply-montreal-1913-1914_HD4501M52M61914-21942/page/64/mode/1up",
      "https://archive.org/details/McGillLibrary-mac_milk-supply-montreal-1913-1914_HD4501M52M61914-21942/page/n12/mode/1up",
    ],
    rightsLabel: "Adaptation française par Socrato de trois passages du rapport de 1914. Les crochets […] signalent les coupures.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "Certains nourrissons reçoivent du lait de vache à la place du lait maternel. […] Au moins les trois quarts du lait destiné à Montréal sont transportés par train. […] Le trajet peut durer quatre ou cinq heures. Les wagons utilisés ne sont pas réfrigérés et, durant l’été, la température du lait augmente de plusieurs degrés.",
    },
  },
  {
    ...growthTags, id: "MU-GUIDE-ENFANTS-1912",
    title: "La sauvegarde de l’enfance", typeLabel: "Guide de l’Exposition pour le bien-être des enfants, 1912", dateLabel: "1912",
    authorLabel: "Exposition pour le bien-être des enfants", institutionLabel: "Bibliothèque de l’Université McGill",
    sourceLabel: "Exposition pour le bien-être des enfants, Guide-souvenir, Montréal, octobre 1912, « Sauvegarde de l’enfance », p. 5-6 de la version française. Collection de l’Université McGill.",
    sourceUrls: [
      "https://archive.org/details/McGillLibrary-rbsc_child-welfare-exhibition_QUARTO-6004-22589/page/n66/mode/2up",
      "https://archive.org/details/cihm_81839",
    ],
    rightsLabel: "Guide de 1912. Adaptation en français actuel par Socrato. Les crochets […] signalent les coupures.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "La mortalité infantile à Montréal est si élevée que les citoyens devraient rechercher les moyens de la prévenir. […] Parmi les maladies qui emportent de nombreux nourrissons figure la diarrhée. […] Lorsque l’enfant ne peut être allaité par sa mère, il est recommandé de faire bouillir le lait qu’on lui donne, particulièrement durant l’été.",
    },
  },
];
const infantSources = URBAN_INFANT_DOCUMENTS.map(doc => ({
  ...urbanSource(doc), kind: doc.id === "MU-LAIT-1914" ? "academic" as const : "museum-or-archive" as const,
}));

export const URBAN_INFANT_QUESTION = {
  ...base, id: "question:milieux-urbains:mortalite-infantile", operationId: "causes_and_consequences",
  prompt: "Quel facteur explique en partie le taux élevé de mortalité infantile à Montréal au début du XXᵉ siècle?",
  instruction: "Indique un seul facteur à l’aide du dossier documentaire.",
  expectedAnswer: "Le lait donné aux nourrissons est parfois mal conservé pendant le transport et peut les rendre gravement malades. Un seul facteur précis suffit, même en quelques mots. Accepter le lait mal conservé, le transport du lait sans réfrigération, le lait qui se gâte à la chaleur ou le lait contaminé. Accepter aussi tout autre facteur historiquement fondé et pertinent pour les nourrissons à Montréal. Ne pas exiger de nommer les bactéries, de préciser une maladie, de citer des chiffres, de développer le mécanisme. Si l’élève mentionne seulement le lait, le train ou la chaleur, lui demander quel risque le trajet présente pour la qualité du lait. S’il cite seulement la recommandation de faire bouillir le lait, reconnaître la précaution puis lui demander quel danger elle cherche à éviter. S’il nomme seulement la diarrhée, reconnaître la maladie puis le relancer sur le risque lié à la conservation du lait.",
  historicalDocumentIds: URBAN_INFANT_DOCUMENTS.map(doc => doc.id),
  commonErrors: [
    "Présenter le fait de faire bouillir le lait comme un facteur de mortalité au lieu d’une précaution.",
    "Présumer que tout lait de vache est dangereux indépendamment des conditions de conservation.",
    "Attribuer tous les décès au lait ou affirmer que tous les bébés recevaient du lait contaminé.",
  ],
  sourceIds: infantSources.map(source => source.id), sourceCatalog: infantSources,
  rationale: "Le rapport de 1914 décrit le transport du lait. Le guide montréalais de 1912 recommande une précaution estivale. Le risque de contamination se déduit des indices. Ne pas demander de retrouver le mot bactéries dans les extraits.",
} as const satisfies ApprovedQuestion;

const dispensaryPhoto: LearningSessionDocument = {
  ...growthTags, intellectualOperationIds: [...growthTags.intellectualOperationIds, ...causalTags.intellectualOperationIds],
  id: "MU-DISPENSAIRE-SAINTE-JUSTINE",
  title: "Le dispensaire de la Goutte de lait de l’hôpital Sainte-Justine",
  typeLabel: "Photographie", dateLabel: "Vers 1912",
  institutionLabel: "Archives de l’hôpital Sainte-Justine",
  sourceLabel: "Dispensaire de la Goutte de lait de l’hôpital Sainte-Justine, avenue De Lorimier, Montréal, vers 1912. Archives de l’hôpital Sainte-Justine, via Wikimedia Commons.",
  sourceUrls: [
    "https://commons.wikimedia.org/wiki/File:Dispensaire_de_la_goutte_de_lait_de_l_Hopital_Sainte-Justine_vers_1912.jpg",
    "https://creativecommons.org/publicdomain/mark/1.0/",
  ],
  rightsLabel: "Photographie identifiée comme appartenant au domaine public sur Wikimedia Commons. Reproduction intégrale.",
  content: {
    kind: "historical_image", localSrc: "/historical-documents/milieux-urbains-goutte-de-lait-1912.jpg",
    alt: "Des enfants portant des paniers à bouteilles attendent devant un guichet sous l’enseigne du dispensaire.",
    visibleCaption: "Devant le dispensaire de la Goutte de lait de l’hôpital Sainte-Justine, à Montréal.",
    description: "Sur l’avenue De Lorimier, des enfants font la file. Une personne se penche à la fenêtre du dispensaire.",
  },
};

export const URBAN_DISPENSARY_DOCUMENTS: LearningSessionDocument[] = [
  dispensaryPhoto,
  {
    ...growthTags, id: "MU-RAPPORT-LACHAPELLE",
    title: "Les activités des Gouttes de lait à Montréal", typeLabel: "Rapport du Dr Séverin Lachapelle",
    dateLabel: "Début du XXᵉ siècle", authorLabel: "Dr Séverin Lachapelle",
    institutionLabel: "Bibliothèque nationale du Québec",
    sourceLabel: "Séverin Lachapelle, L’Œuvre des Gouttes de lait à Montréal, rapport adressé au maire et aux commissaires de Montréal, p. 6-7. Exemplaire de la Bibliothèque nationale du Québec, microfiche 75879.",
    sourceUrls: ["https://archive.org/details/cihm_75879/page/n7/mode/2up"],
    rightsLabel: "Texte du domaine public au Canada. Adaptation en français actuel par Socrato. […] signale une coupure.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "Un groupe de médecins a donné gratuitement plus de 3 000 consultations. […] À la Goutte de lait, la quantité et la qualité du lait distribué sont adaptées aux besoins de chaque enfant. Les mères reçoivent aussi des conseils sur les soins à donner à leur bébé. […] On espère qu’elles feront appel au médecin dès les premiers signes de maladie.",
    },
  },
];
const dispensarySources = URBAN_DISPENSARY_DOCUMENTS.map(doc => ({
  ...urbanSource(doc), kind: "museum-or-archive" as const,
}));

export const URBAN_DISPENSARY_QUESTION = {
  ...base, id: "question:milieux-urbains:goutte-de-lait", operationId: "causes_and_consequences",
  prompt: "Pourquoi crée-t-on les dispensaires de la Goutte de lait à Montréal au début du XXᵉ siècle ?",
  instruction: "À l’aide des documents, donne une seule raison.",
  expectedAnswer: "On cherche à réduire la mortalité infantile. Accepter aussi le problème qui motive la création des dispensaires, par exemple « parce que trop de bébés meurent ». Une seule raison précise suffit. Accepter aussi sauver des bébés, protéger la santé des nourrissons, prévenir les maladies chez les bébés ou améliorer leur alimentation pour les garder en santé. Accepter les formulations équivalentes, même très courtes, sans exiger le terme mortalité infantile, un chiffre, un moyen ou une explication de plus. Si l’élève nomme seulement la distribution de lait, les consultations ou les conseils aux mères, valider le moyen puis lui demander l’effet recherché pour les nourrissons. Une réponse qui énonce déjà le bénéfice pour les bébés est complète.",
  historicalDocumentIds: URBAN_DISPENSARY_DOCUMENTS.map(doc => doc.id),
  commonErrors: [
    "Nommer uniquement un service offert sans en dégager le but pour les nourrissons.",
    "Confondre la protection des enfants déjà nés avec une volonté de faire augmenter les naissances.",
    "Déduire de la file d’attente que seuls les enfants visibles sur la photo sont visés par ces services.",
  ],
  sourceIds: dispensarySources.map(source => source.id), sourceCatalog: dispensarySources,
  rationale: "La photographie situe un dispensaire. Le rapport présente les moyens utilisés à Montréal et, à la page 6, précise le but sanitaire que l’élève doit déduire. Le nombre de consultations concerne plusieurs dispensaires.",
} as const satisfies ApprovedQuestion;

export const URBAN_MILK_REPORT: LearningSessionDocument = {
  ...causalTags, id: "MU-LACHAPELLE-ALIMENTATION",
  title: "L’alimentation des nourrissons à Montréal", typeLabel: "Rapport du Dr Séverin Lachapelle",
  dateLabel: "Début du XXᵉ siècle", authorLabel: "Dr Séverin Lachapelle",
  institutionLabel: "Bibliothèque nationale du Québec",
  sourceLabel: "Séverin Lachapelle, L’Œuvre des Gouttes de lait à Montréal, rapport au maire et aux commissaires de Montréal, p. 7 et 11. Bibliothèque nationale du Québec, microfiche 75879.",
  sourceUrls: [
    "https://archive.org/details/cihm_75879/page/n8/mode/1up",
    "https://archive.org/details/cihm_75879/page/n12/mode/1up",
  ],
  rightsLabel: "Rapport du domaine public au Canada. Extrait adapté en français actuel par Socrato. […] signale une coupure.",
  content: {
    kind: "historical_excerpt", adapted: true,
    excerpt: "À la Goutte de lait, on adapte la quantité et la qualité du lait aux besoins de chaque enfant. On conseille aussi les mères sur les soins à donner aux bébés. […] Chez les tout-petits, les troubles digestifs comptent parmi les principales causes de décès. La mauvaise qualité du lait est l’une des causes de ces troubles.",
  },
};

export const URBAN_INFANT_MORTALITY_TABLE: LearningSessionDocument = {
  ...causalTags, id: "MU-MORTALITE-MONTREAL",
  title: "La mortalité infantile à Montréal", typeLabel: "Tableau statistique", dateLabel: "1901 à 1936",
  institutionLabel: "Statistiques montréalaises et fédérales",
  sourceLabel: "Ville de Montréal, toutes causes de décès confondues. Taux arrondis à l’unité. Pour 1901, T. Copp, cité par M. E. Mercier et C. G. Boone, Journal of Historical Geography, 2002, tableau 1, ligne Montréal. Pour 1912, Rapport du Bureau municipal d’hygiène et de statistiques de Montréal, 1913, cité par D. Baillargeon, 2002, p. 134, note 6. Pour les autres années, Bureau fédéral de la statistique, Statistique de l’état civil, 1928, p. XXXVIII, tableau XXXIV (1926), Annuaire du Canada, 1933, p. 183 (1931) et Statistique de l’état civil, 1936, p. 25, tableau 12 (1936).",
  sourceUrls: [
    "https://publications.gc.ca/collections/collection_2022/statcan/CS84-202-1928.pdf#page=38",
    "https://www66.statcan.gc.ca/fra/1933/193302270183_p.%20183.pdf",
    "https://publications.gc.ca/collections/collection_2016/statcan/84-202/CS84-202-1936-eng.pdf#page=27",
    "https://www.academia.edu/108349992/Infant_mortality_in_Ottawa_Canada_1901_assessing_cultural_economic_and_environmental_factors",
    "https://utpjournals.press/doi/pdf/10.3138/cbmh.19.1.113#page=22",
  ],
  rightsLabel: "Tableau original de Socrato réalisé à partir de données statistiques historiques. Seules les valeurs numériques ont été reprises.",
  content: {
    kind: "comparison_table", caption: "Mortalité infantile à Montréal",
    headers: ["Année", "Décès avant un an pour 1 000 naissances vivantes"],
    rows: [
      { label: "1901", value: "278" },
      { label: "1912", value: "208" },
      { label: "1926", value: "144" },
      { label: "1931", value: "114" },
      { label: "1936", value: "81" },
    ],
  },
};

const milkDocuments = [dispensaryPhoto, URBAN_MILK_REPORT, URBAN_INFANT_MORTALITY_TABLE];
const milkSources = milkDocuments.map(doc => doc === URBAN_MILK_REPORT
  ? { ...urbanSource(doc), kind: "museum-or-archive" as const }
  : urbanSource(doc));

export const URBAN_MILK_QUESTION = {
  ...base, id: "question:milieux-urbains:causalite-goutte-de-lait", operationId: "causal_connections",
  prompt: "Explique comment les dispensaires de la Goutte de lait contribuent à réduire la mortalité infantile à Montréal au début du XXᵉ siècle.",
  instruction: causalInstruction(
    "La qualité du lait consommé par les nourrissons",
    "Une intervention des dispensaires",
    "Un effet sur la santé des nourrissons et leur survie",
  ),
  expectedAnswer: "Comme le lait de mauvaise qualité pouvait rendre les bébés malades, les dispensaires de la Goutte de lait ont offert aux familles du lait plus sûr. En prévenant des troubles digestifs graves, cette intervention a contribué à faire baisser la mortalité infantile. Accepter toute formulation équivalente qui relie le risque à une intervention pertinente, puis cette intervention à la baisse des décès chez les bébés. Un seul moyen suffit, par exemple du lait de meilleure qualité ou des conseils sur la préparation et la conservation du lait. Accepter les liens implicites clairs et les formulations simples comme moins de bébés meurent. Ne pas exiger le mot pasteurisation, un mécanisme médical détaillé, un chiffre, une date ou un lieu. Le tableau concerne tous les nourrissons de Montréal, toutes causes confondues. Accepter la tendance seule pour le troisième élément, sans exiger de chiffre. Le tableau ne prouve pas que les dispensaires expliquent à eux seuls toute la baisse. Ne pas confondre le but recherché avec le résultat. Si un seul lien est établi, le valider brièvement et relancer uniquement sur le lien manquant.",
  historicalDocumentIds: milkDocuments.map(doc => doc.id),
  commonErrors: [
    "Nommer les trois éléments sans expliquer pourquoi les dispensaires interviennent ni ce que leur intervention change.",
    "Parler de la quantité de lait disponible sans faire le lien avec sa qualité.",
    "S’arrêter à la baisse des maladies sans préciser l’évolution des décès chez les nourrissons.",
    "Interpréter les taux pour 1 000 comme des pourcentages ou les attribuer aux seuls enfants des dispensaires.",
    "Confondre une baisse de la mortalité infantile avec une hausse des naissances ou la disparition de tous les décès.",
  ],
  sourceIds: milkSources.map(source => source.id), sourceCatalog: milkSources,
  rationale: "La photo situe le service de distribution. Le rapport présente l’intervention avant le problème sanitaire. L’élève reconstruit les deux liens. Le tableau mesure une évolution à l’échelle de la ville. Il ne permet pas d’isoler l’effet des dispensaires. Les taux de 143,9 et 114,1 sont arrondis à l’unité comme le taux de 1936.",
} as const satisfies ApprovedQuestion;

export const URBAN_WATER_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...growthTags, id: "MU-ATWATER-CHANTIER",
    title: "Le chantier de l’usine de filtration Atwater", typeLabel: "Photographie",
    dateLabel: "Entre 1915 et 1917", institutionLabel: "Archives de la Ville de Montréal",
    sourceLabel: "Archives de la Ville de Montréal, Vue générale de la construction de l’usine de filtration Atwater, 1915-1917, VM4,S14,SSY,SSS1,D3-553. Reproduction via Wikimedia Commons.",
    sourceUrls: [
      "https://commons.wikimedia.org/wiki/File:Vue_generale_de_la_construction_de_l_usine_de_filtration_Atwater._1915-1917.jpg",
      "https://creativecommons.org/publicdomain/mark/1.0/",
    ],
    rightsLabel: "Photographie du domaine public, reproduite intégralement.",
    content: {
      kind: "historical_image", localSrc: "/historical-documents/milieux-urbains-atwater-1915-1917.jpg",
      alt: "Des passerelles en bois traversent le chantier devant les bâtiments et les cheminées de l’aqueduc de Montréal.",
      visibleCaption: "Construction de l’usine de filtration Atwater sur le site de l’aqueduc de Montréal.",
      description: "L’aqueduc achemine l’eau du fleuve Saint-Laurent jusqu’aux habitations de la ville.",
    },
  },
  {
    ...growthTags, id: "MU-TYPHOIDE-TRIBUNE-1909",
    title: "La fièvre typhoïde à Montréal", typeLabel: "Article de journal",
    dateLabel: "30 décembre 1909", authorLabel: "New-York Tribune", institutionLabel: "Bibliothèque du Congrès des États-Unis",
    sourceLabel: "« Typhoid Grips City », dépêche de Montréal du 29 décembre 1909, New-York Tribune, 30 décembre 1909, p. 1. Bibliothèque du Congrès des États-Unis, Chronicling America.",
    sourceUrls: ["https://www.loc.gov/resource/sn83030214/1909-12-30/ed-1/?st=text"],
    rightsLabel: "Article du domaine public. Adaptation française par Socrato. […] signale une coupure.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "À Montréal, on estime que cinq personnes sur mille souffrent actuellement de la fièvre typhoïde. Trente et un nouveaux cas ont été signalés aujourd’hui au service de santé. […] Les soupçons se portent sur l’eau de l’aqueduc municipal. Les prises d’eau de la Ville sont situées dans le fleuve Saint-Laurent.",
    },
  },
];
const waterSources = URBAN_WATER_DOCUMENTS.map(doc => ({ ...urbanSource(doc), kind: "museum-or-archive" as const }));

export const URBAN_WATER_QUESTION = {
  ...base, id: "question:milieux-urbains:filtration-atwater", operationId: "causes_and_consequences",
  prompt: "Pourquoi la Ville de Montréal entreprend-elle la construction d’une usine de filtration de l’eau au début du XXᵉ siècle?",
  instruction: "Explique une raison de cette décision à l’aide des documents.",
  expectedAnswer: "Montréal veut rendre l’eau de l’aqueduc plus sûre pour prévenir les maladies transmises par l’eau, notamment la fièvre typhoïde. Accepter une seule raison expliquée, formulée par la cause (parce que l’eau pouvait transmettre la typhoïde) ou par le but (pour éviter que les gens tombent malades en buvant cette eau). Accepter aussi pour éviter une autre épidémie de typhoïde. Le lien avec la filtration peut être implicite puisque la question la nomme. Ne pas exiger le nom de la maladie, de chiffres, de date, de terme technique ni les deux formulations. Si l’élève mentionne seulement les soupçons sur l’aqueduc, les cas signalés ou le nettoyage de l’eau, valider brièvement l’élément juste et demander quel risque la Ville cherche à réduire. Ne pas redemander le but si la réponse explique déjà le risque lié à l’eau. Le journal évoque une hypothèse, sans établir avec certitude la source de cette épidémie.",
  historicalDocumentIds: URBAN_WATER_DOCUMENTS.map(doc => doc.id),
  commonErrors: [
    "Répéter que la Ville veut filtrer l’eau sans expliquer le problème à prévenir.",
    "Confondre la filtration de l’eau de consommation avec l’évacuation des eaux usées ou l’augmentation de la quantité d’eau disponible.",
    "Présenter les soupçons du journal comme une preuve que le fleuve est la seule origine de l’épidémie.",
    "Prétendre que l’usine a mis fin à l’épidémie de 1909-1910 alors que sa construction est postérieure.",
  ],
  sourceIds: waterSources.map(source => source.id), sourceCatalog: waterSources,
  rationale: "La photographie situe les travaux sur le réseau d’eau. L’article de décembre 1909 signale des cas de typhoïde et des soupçons concernant l’aqueduc. L’élève doit en déduire le motif des travaux ultérieurs. Le lien entre le risque sanitaire et la décision municipale est documenté dans la monographie sur l’eau, à la rubrique Atwater. Les chiffres rapportés par le journal ne constituent pas un bilan définitif.",
} as const satisfies ApprovedQuestion;

const keeneDiagram = {
  historicalKnowledgeIds: [knowledgeHeadingId],
  intellectualOperationIds: ["differences_and_similarities"],
  typeLabel: "Schéma technique", dateLabel: "1918", authorLabel: "E. S. Keene",
  institutionLabel: "McGraw-Hill Book Company, New York",
  rightsLabel: "Illustration du domaine public, reproduite intégralement. Légende française de Socrato.",
} satisfies Partial<LearningSessionDocument>;
const keeneBook = "https://www.gutenberg.org/files/50846/50846-h/50846-h.htm";

export const URBAN_NETWORKS_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...keeneDiagram, id: "MU-AQUEDUC-1918", title: "Les conduites sous la rue",
    sourceLabel: "E. S. Keene, Mechanics of the Household, New York, McGraw-Hill, 1918, p. 83, figure 58. Vue en coupe d’une rue et d’une habitation dans un manuel américain. Numérisation diffusée par le projet Gutenberg.",
    sourceUrls: [keeneBook + "#Page_83", "https://www.gutenberg.org/ebooks/50846"],
    content: {
      kind: "historical_image", localSrc: "/historical-documents/milieux-urbains-aqueduc-1918.jpg",
      alt: "Coupe d’une rue et d’une maison. Deux conduites passent sous la rue. Un tuyau fin relie celle de l’aqueduc aux robinets des étages.",
      visibleCaption: "Le tuyau le plus mince qui traverse le mur du sous-sol relie l’aqueduc aux robinets de la maison.",
      description: "Dans la rue, la lettre W désigne la conduite d’aqueduc et la lettre S, l’égout. Ce dessin illustre un type de raccordement, sans représenter une rue précise du Québec.",
    },
  },
  {
    ...keeneDiagram, id: "MU-EGOUTS-1918", title: "Les conduites sous le plancher",
    sourceLabel: "E. S. Keene, Mechanics of the Household, New York, McGraw-Hill, 1918, p. 104, figure 99. Coupe d’une salle de bain dans un manuel américain. Numérisation diffusée par le projet Gutenberg.",
    sourceUrls: [keeneBook + "#Page_104", "https://www.gutenberg.org/ebooks/50846"],
    content: {
      kind: "historical_image", localSrc: "/historical-documents/milieux-urbains-egouts-1918.jpg",
      alt: "Sous une toilette, un lavabo et une baignoire, plusieurs tuyaux se rejoignent sous le plancher et sont reliés à l’égout.",
      visibleCaption: "Les tuyaux sous le lavabo, la baignoire et la toilette rejoignent une conduite reliée à l’égout.",
      description: "La coupe montre les tuyaux normalement cachés sous le plancher. Les lettres D et R repèrent les tuyaux du lavabo et de la baignoire.",
    },
  },
];
const networkSources = URBAN_NETWORKS_DOCUMENTS.map(doc => ({ ...urbanSource(doc), kind: "academic" as const }));

export const URBAN_NETWORKS_QUESTION = {
  ...base, id: "question:milieux-urbains:aqueduc-egouts", operationId: "differences_and_similarities",
  prompt: "Vers 1918, quelle différence existe-t-il entre la fonction du réseau d’aqueduc et celle du réseau d’égouts dans les villes québécoises?",
  instruction: "Compare le rôle des deux réseaux à l’aide des schémas.",
  expectedAnswer: "L’aqueduc distribue l’eau aux habitants, tandis que les égouts évacuent les eaux usées. Accepter toute comparaison équivalente, même implicite ou en deux messages. Par exemple, l’aqueduc amène l’eau dans la maison et les égouts la font sortir après usage. Accepter aussi l’exemple des robinets et de l’eau qui repart par le drain. Ne pas exiger les mots potable, eaux usées ou un connecteur précis si les deux fonctions sont claires. Si une seule fonction est juste, la valider brièvement et relancer uniquement sur l’autre. Si les rôles sont inversés, inviter à suivre les conduites sur les deux dessins. Nommer les appareils ou la taille des tuyaux ne suffit pas. Ne pas exiger de lieu de rejet, de procédé de traitement ni de date.",
  historicalDocumentIds: URBAN_NETWORKS_DOCUMENTS.map(doc => doc.id),
  commonErrors: [
    "Inverser les fonctions des deux réseaux.",
    "Comparer la taille ou l’emplacement des conduites sans expliquer leur rôle.",
    "Confondre la distribution de l’eau avec sa filtration, ou l’évacuation des eaux usées avec leur épuration.",
  ],
  sourceIds: networkSources.map(source => source.id), sourceCatalog: networkSources,
  rationale: "1918 est l’année de publication du manuel, pas la date de création des réseaux. Les deux coupes américaines illustrent les raccordements d’une habitation. La monographie situe les fonctions de ces infrastructures au Québec sans supposer que tous les logements étaient raccordés.",
} as const satisfies ApprovedQuestion;

export const URBAN_SEWER_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...growthTags, id: "MU-COUR-MONTREAL-1914",
    title: "Une cour arrière à Montréal", typeLabel: "Photographie", dateLabel: "1914",
    institutionLabel: "Bibliothèque et Archives nationales du Québec",
    sourceLabel: "Fond de cour témoignant de la pauvreté de plusieurs familles montréalaises, 1914. BAnQ, Centre d’archives de Montréal, fonds Édouard-Zotique Massicotte, P750, Album de rues A-26-b.",
    sourceUrls: ["https://commons.wikimedia.org/wiki/File:Fond_de_cour_temoignant_de_la_pauvrete_de_plusieurs_familles_montrealaises_-_1914.jpg"],
    rightsLabel: "Photographie du domaine public, reproduite intégralement.",
    content: {
      kind: "historical_image", localSrc: "/historical-documents/milieux-urbains-cour-montreal-1914.jpg",
      alt: "Des escaliers en bois descendent des galeries de plusieurs logements vers une cour encombrée. Du linge sèche au-dessus de la cour.",
      visibleCaption: "Une cour arrière partagée par plusieurs familles à Montréal.",
      description: "Des galeries et des escaliers donnent sur la même cour. On y voit des personnes et du linge suspendu.",
    },
  },
  {
    ...growthTags, id: "MU-RUE-ROY-1910",
    title: "La rue Roy à Montréal", typeLabel: "Rapport sanitaire",
    dateLabel: "1909-1910", authorLabel: "Commission royale de la tuberculose", institutionLabel: "Province de Québec",
    sourceLabel: "Commission royale de la tuberculose, Rapport de la Commission royale de la tuberculose, province de Québec, 1909-1910, p. 79, témoignage d’un médecin sur la rue Roy et synthèse des observations. Bibliothèque de l’Assemblée nationale du Québec.",
    sourceUrls: [
      "https://bibliotheque.assnat.qc.ca/DepotNumeriqueAPI/FichierStreaming?idFichier=125326#page=88",
      "https://www.bibliotheque.assnat.qc.ca/DepotNumerique_v2/AffichageNotice.aspx?idn=67764",
    ],
    rightsLabel: "Rapport du domaine public au Canada. Extrait adapté en français actuel par Socrato. […] signale une coupure.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "À Montréal, un médecin signale le cas d’une écurie située tout près du trottoir. Les eaux sales de l’écurie passent sous le trottoir et se déversent dans la rue Roy, près du carré Lafontaine. […] Dans certains quartiers, la malpropreté des rues et des ruelles figure parmi les problèmes les plus souvent signalés par les médecins.",
    },
  },
];
const sewerSources = URBAN_SEWER_DOCUMENTS.map(urbanSource);

export const URBAN_SEWER_QUESTION = {
  ...base, id: "question:milieux-urbains:consequence-egouts", operationId: "causes_and_consequences",
  prompt: "Explique une conséquence du développement du réseau d’égouts sur les conditions de vie des Montréalais vers 1910.",
  instruction: "Appuie-toi sur les documents pour expliquer ta réponse.",
  expectedAnswer: "Les égouts évacuent les eaux usées au lieu de les laisser se répandre dans les rues. Les habitants sont donc moins exposés à la contamination. Une seule conséquence expliquée suffit. Accepter aussi des rues ou des cours plus propres, moins de mauvaises odeurs ou un risque réduit de maladie si le lien avec l’évacuation est clair. Accepter un lien implicite comme les familles n’ont plus à marcher dans les eaux sales rejetées dans la rue. Ne pas exiger une maladie précise, le nom de la rue, un deuxième effet ou la citation des deux documents. Si l’élève décrit seulement la rue Roy ou la fonction des égouts, valider l’observation et demander quel changement en découle pour les habitants. S’il nomme seulement un résultat, demander comment les égouts y contribuent. Tenir compte des messages précédents et accepter une explication complétée en plusieurs réponses.",
  historicalDocumentIds: URBAN_SEWER_DOCUMENTS.map(doc => doc.id),
  commonErrors: [
    "Décrire le problème de la rue Roy sans expliquer ce que le réseau change pour les habitants.",
    "Confondre l’évacuation des eaux usées avec la distribution d’eau potable, sa filtration ou la collecte des déchets solides.",
    "Affirmer que les égouts traitent nécessairement les eaux usées ou font disparaître toutes les maladies.",
    "Affirmer que la cour photographiée se trouve rue Roy ou que la photo prouve la présence d’eaux usées.",
  ],
  sourceIds: sewerSources.map(source => source.id), sourceCatalog: sewerSources,
  rationale: "Le rapport cite un écoulement provenant d’une écurie de la rue Roy. La photo de 1914 situe le quotidien des familles dans une cour montréalaise dont l’adresse n’est pas précisée. L’élève doit déduire comment l’évacuation des eaux usées modifie les conditions de vie. Les documents ne mesurent pas une baisse des maladies et ne permettent pas d’établir si les logements photographiés sont raccordés.",
} as const satisfies ApprovedQuestion;

export const URBAN_TRAM_DOCUMENTS: LearningSessionDocument[] = [
  {
    id: "MU-TRAM-QUEBEC-1894", historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId],
    title: "Le tramway no 5 à Québec", typeLabel: "Photographie", dateLabel: "Août 1894",
    institutionLabel: "Bibliothèque et Archives Canada",
    sourceLabel: "Tramway no 5 de la St. John Street Railway Company, Québec. Andrew Merrilees, collection A. E. Young, Bibliothèque et Archives Canada, e003894956, pièce 3276376. La date « August 1894 » est inscrite sur la photographie. La notice de BAC ne donne pas de date.",
    sourceUrls: ["https://www.flickr.com/photos/lac-bac/36108614933/", "https://creativecommons.org/licenses/by/2.0/"],
    rightsLabel: "Reproduction de Bibliothèque et Archives Canada sous licence CC BY 2.0, sans modification.",
    content: {
      kind: "historical_image", localSrc: "/historical-documents/milieux-urbains-quebec-tramway-1894.jpg",
      alt: "Vue de côté d’une voiture sur rails. Un cheval est attelé à l’avant et un homme se tient sur la plateforme arrière.",
      visibleCaption: "Le tramway no 5 de la St. John Street Railway Company à Québec.",
      description: "La photographie montre le véhicule de profil, devant des commerces de Québec.",
    },
  },
  {
    id: "MU-TRAM-QUEBEC-1900", historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId],
    title: "Le garage de la rue Saint-Jean à Québec", typeLabel: "Photographie", dateLabel: "Vers 1900",
    institutionLabel: "Bibliothèque et Archives nationales du Québec",
    sourceLabel: "Le tramway au garage de la rue Saint-Jean vers 1900, Québec. BAnQ, fonds J. E. Livernois Ltée, P560,S2,P82485.",
    sourceUrls: ["https://commons.wikimedia.org/wiki/File:Tramway_au_garage_de_la_rue_Saint-Jean_vers_1900.jpg"],
    rightsLabel: "Photographie du domaine public, reproduite intégralement.",
    content: {
      kind: "historical_image", localSrc: "/historical-documents/milieux-urbains-quebec-tramway-1900.jpg",
      alt: "Un tramway sur rails devant un garage. Une longue perche monte du toit du véhicule jusqu’à un fil aérien.",
      visibleCaption: "Un tramway devant le garage de la rue Saint-Jean à Québec. Une perche installée sur le toit permet au véhicule de capter le courant provenant d’un câble suspendu au-dessus de la rue.",
      description: "Deux personnes se tiennent à l’avant du véhicule. Plusieurs fils passent au-dessus de la rue.",
    },
  },
];
const tramSources = URBAN_TRAM_DOCUMENTS.map(urbanSource);

export const URBAN_TRAM_QUESTION = {
  ...base, id: "question:milieux-urbains:tramways-quebec", operationId,
  prompt: "Quel changement observe-t-on dans la façon de faire avancer les tramways de la ville de Québec entre la fin du XIXᵉ siècle et le début du XXᵉ siècle?",
  instruction: "Compare ce qui fait avancer le tramway à chacune des deux périodes.",
  expectedAnswer: "À Québec, les tramways électriques remplacent les tramways tirés par des chevaux. Accepter toute formulation qui montre le passage de la traction animale à l’électricité, y compris « avant, des chevaux les tiraient, puis ils avancent grâce au courant ». Accepter « le courant » comme équivalent d’électricité. Décrire uniquement la perche ou le câble ne suffit pas. Dans ce cas, demander ce que la perche capte pour faire avancer le tramway. Accepter aussi l’électrification des tramways si le passage à l’électricité est clair. Ne pas exiger de date précise, le mot hippomobile, le nom de la compagnie, la perche ou un effet du changement. Si une seule situation est décrite sans changement explicite ou implicite, la valider brièvement et interroger seulement sur la période manquante. Si l’élève dit uniquement qu’il n’y a plus de chevaux, demander ce qui les remplace. Tenir compte des réponses successives.",
  historicalDocumentIds: URBAN_TRAM_DOCUMENTS.map(doc => doc.id),
  commonErrors: [
    "Croire que les tramways ou les rails apparaissent seulement au début du XXᵉ siècle.",
    "Confondre le passage à l’électricité avec le remplacement ultérieur des tramways par les autobus.",
    "Déduire que le véhicule fonctionne à l’essence ou à la vapeur de la seule absence de chevaux.",
    "Décrire seulement la taille, l’apparence ou les équipements des voitures sans comparer ce qui les fait avancer.",
  ],
  sourceIds: tramSources.map(source => source.id), sourceCatalog: tramSources,
  rationale: "Les documents montrent le même moyen de transport à deux moments. La première photographie montre l’attelage. La légende de la seconde précise le rôle de la perche. L’élève met ces indices en relation pour dégager le changement de traction. Les Archives de la Ville de Québec situent l’électrification en 1897. La comparaison porte sur deux états du réseau et ne suppose pas que les chevaux sont restés en service jusqu’en 1900.",
} as const satisfies ApprovedQuestion;

const arvidaPhotoSource = "https://baladodecouverte.com/circuits/764/poi/8747/arvida-une-ville-construite-en-135-jours";
export const URBAN_ARVIDA_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...growthTags, id: "MU-ARVIDA-BLANCHARD-1937",
    title: "Arvida au Saguenay", typeLabel: "Raoul Blanchard, géographe (1937)", dateLabel: "1937",
    authorLabel: "Raoul Blanchard", institutionLabel: "Revue de géographie alpine",
    sourceLabel: "Raoul Blanchard, compte rendu de Géographie des villes de Pierre Lavedan, Revue de géographie alpine, tome 25, no 2, 1937, p. 444. Les deux phrases entre crochets précisent le contexte d’après Arvida, cité de l’aluminium (« L’habitat arvidien ») et Parcs Canada (« Lieu historique national du Canada d’Arvida »).",
    sourceUrls: [
      "https://www.persee.fr/doc/rga_0035-1121_1937_num_25_2_4083_t1_0441_0000_2?pageId=T1_444",
      "https://www.citedelaluminium.ca/lhabitat-arvidien/",
      "https://www.canada.ca/fr/parcs-canada/nouvelles/2016/06/lieu-historique-national-du-canada-d-arvida.html",
    ],
    rightsLabel: "Texte de Raoul Blanchard (1877-1965) du domaine public au Canada. Seuls les mots entre guillemets sont de l’auteur. […] signale une coupure. Contexte rédigé par Socrato.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "[En 1925, des campements temporaires accueillent les ouvriers du chantier de l’aluminerie. En 1926, la compagnie qui exploite l’usine fait bâtir un premier quartier de 270 maisons.] « […] j’ai eu au Canada le spectacle d’une tentative de faire sortir de terre une ville d’un seul jet : c’est Arvida, créée par l’Aluminum Company […] »",
    },
  },
  {
    ...growthTags, id: "MU-ARVIDA-AERIENNE-1928",
    title: "Arvida vue du ciel", typeLabel: "Photographie aérienne", dateLabel: "1928",
    institutionLabel: "Bibliothèque et Archives Canada",
    sourceLabel: "Vue aérienne d’Arvida en 1928, Bibliothèque et Archives Canada, PA-015582. Reproduction diffusée dans le circuit patrimonial « Arvida, une ville construite en 135 jours ».",
    sourceUrls: [arvidaPhotoSource],
    rightsLabel: "Photographie canadienne de 1928, du domaine public au Canada. Reproduction intégrale.",
    content: {
      kind: "historical_image", localSrc: "/historical-documents/milieux-urbains-arvida-1928-pa015582.jpg",
      alt: "Une rue traverse des rangées de petites maisons au premier plan. À gauche, derrière elles, de longs bâtiments industriels dégagent de la fumée.",
      visibleCaption: "Arvida, deux ans après le début de la production d’aluminium.",
      description: "Des maisons alignées le long de plusieurs rues, de longs bâtiments industriels et des terrains encore peu bâtis sont visibles sur la photo.",
    },
  },
];

const arvidaSources = [
  { ...urbanSource(URBAN_ARVIDA_DOCUMENTS[0]), kind: "academic" as const, publicationYear: 1937 },
  urbanSource(URBAN_ARVIDA_DOCUMENTS[1]),
];

export const URBAN_ARVIDA_QUESTION = {
  ...base, id: "question:milieux-urbains:arvida-aluminerie", operationId: "causes_and_consequences",
  prompt: "Pourquoi l’Aluminum Company fait-elle construire un quartier près de son aluminerie à Arvida dans les années 1920 ?",
  instruction: "Appuie-toi sur les documents pour expliquer la décision de la compagnie.",
  expectedAnswer: "L’entreprise veut permettre aux ouvriers et à leurs familles de se loger à proximité de leur travail. Accepter aussi une cause équivalente, par exemple les travailleurs ont besoin d’un endroit où habiter. « Pour loger ses ouvriers » suffit pour tous les points. La compagnie, la construction du quartier et la proximité de l’usine sont déjà dans la question. Ne pas exiger de les répéter, de nommer les familles, de décrire les infrastructures, de donner un chiffre, une date ou une citation. Accepter aussi le passage des campements à une habitation durable pour les travailleurs, même si le lien est implicite. Si l’élève nomme seulement les arrivées ou la construction des maisons, reconnaître brièvement le fait juste et demander quel besoin motive cette décision. Si l’élève évoque le logement sans préciser pour qui et sans que le contexte le permette, demander à qui le quartier est destiné. Si l’élève explique le choix du site de l’usine, recentrer sur la décision de créer le quartier. Tenir compte des réponses successives et arrêter dès que le besoin de logement de la main-d’œuvre est clair.",
  historicalDocumentIds: URBAN_ARVIDA_DOCUMENTS.map(doc => doc.id),
  commonErrors: [
    "Expliquer le choix du site de l’aluminerie par l’hydroélectricité au lieu d’expliquer la construction du quartier.",
    "Répéter le nombre de maisons ou mentionner l’arrivée des ouvriers sans expliquer la décision.",
    "Confondre les campements temporaires du chantier avec le quartier résidentiel ou dater sa construction de 1937, année de publication du texte.",
  ],
  sourceIds: arvidaSources.map(source => source.id), sourceCatalog: arvidaSources,
  rationale: "Le texte présente les campements de 1925 et la construction du premier quartier en 1926. La photo de 1928 situe les maisons près de l’usine. L’élève en déduit le besoin auquel répond la compagnie. Cette question sur les milieux urbains réinvestit la deuxième phase d’industrialisation.",
} as const satisfies ApprovedQuestion;

const bathsMemUrl = "https://ville.montreal.qc.ca/memoiresdesmontrealais/prendre-un-bain-aux-bains";
export const URBAN_BATHS_DOCUMENTS: LearningSessionDocument[] = [
  {
    id: "MU-BAIN-MAISONNEUVE-1916", historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId],
    title: "Le bain public de Maisonneuve", typeLabel: "Photographie du bain Maisonneuve à Montréal en 1916", dateLabel: "1916",
    authorLabel: "Wm. Notman & Son", institutionLabel: "Musée McCord Stewart",
    sourceLabel: "Bain et gymnase publics, boulevard Morgan, Montréal, QC, 1916. Archives photographiques Notman, Musée McCord Stewart, VIEW-16187. Contexte sur les logements d’après les Archives de Montréal et l’Encyclopédie du MEM, « Prendre un bain aux bains ».",
    sourceUrls: ["https://commons.wikimedia.org/wiki/File:Public_bath_and_gymnasium,_Morgan_Boulevard,_Montreal,_QC,_1916.jpg", "https://www.flickr.com/photos/25786829@N08/2861901653", bathsMemUrl, "https://archivesdemontreal.com/2014/06/30/galas-aquatiques/"],
    rightsLabel: "Photographie canadienne de 1916 du domaine public au Canada, diffusée par le Musée McCord sans restriction connue. Légende de Socrato.",
    content: {
      kind: "historical_image", localSrc: "/historical-documents/milieux-urbains-bain-maisonneuve-1916.jpg",
      alt: "Façade du bain de Maisonneuve. Les mots « Bain public » sont gravés au-dessus des fenêtres, à gauche de l’entrée.",
      visibleCaption: "Au début du XXᵉ siècle, de nombreuses familles ouvrières montréalaises ne disposent que d’un évier alimenté en eau froide pour faire leur toilette. Rares sont les logements équipés d’une baignoire. La municipalité aménage alors des bains publics dans plusieurs quartiers ouvriers.",
      description: "L’inscription et les colonnes de la façade sont visibles. Le bâtiment est photographié de l’extérieur.",
    },
  },
  {
    id: "MU-BAIN-HOGAN-1931", historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId],
    title: "Le bain Hogan va être sous peu inauguré", typeLabel: "Photographie et extrait sur le bain Hogan à Montréal", dateLabel: "27 novembre 1931",
    authorLabel: "La Presse", institutionLabel: "Bibliothèque et Archives nationales du Québec",
    sourceLabel: "« Le bain Hogan va être sous peu inauguré », La Presse, Montréal, 27 novembre 1931, p. 2, rubriques « Aménagement moderne » et « Éclairage spécial ». Article non signé. Photographie de l’intérieur du bain, vignette du bas sous « Le bain public du quartier Saint-Gabriel », sur la même page. BAnQ numérique.",
    sourceUrls: ["https://numerique.banq.qc.ca/patrimoine/details/52327/2958817"],
    rightsLabel: "Extrait transcrit du journal. Les crochets signalent les précisions de Socrato sur le lieu et les activités possibles. […] signale une coupure. BAnQ indique que le numéro est protégé par le droit d’auteur. Le statut de l’article et de la photographie reste à confirmer.",
    content: {
      kind: "historical_image", localSrc: "/historical-documents/milieux-urbains-bain-hogan-1931.png",
      alt: "Intérieur du bain Hogan à Montréal. Un bassin rectangulaire, des échelles et une galerie sous de grandes fenêtres.",
      description: "La photographie montre la piscine du bain Hogan avant son inauguration. Le bassin est visible, sans baigneurs ni compétition en cours.",
      visibleCaption: "« [Le bain Hogan] renferme une piscine de 75 pieds par 30, soit la longueur voulue pour y tenir des concours officiels et internationaux [comme des courses de natation]. […] On compte 68 cabines et 16 douches, des fontaines, des tremplins [pour le plongeon], des baignoires privées pour adultes […] »",
    },
  },
];

const bathSources = [
  urbanSource(URBAN_BATHS_DOCUMENTS[0]),
  {
    ...urbanSource(URBAN_BATHS_DOCUMENTS[1]), kind: "museum-or-archive" as const,
    publicationYear: 1931,
  },
];

export const URBAN_BATHS_QUESTION = {
  ...base, id: "question:milieux-urbains:bains-publics", operationId,
  prompt: "Quel changement observe-t-on dans l’utilisation des bains publics montréalais entre le début du XXᵉ siècle et les années 1930 ?",
  instruction: "Compare l’utilisation de ces établissements aux deux périodes.",
  expectedAnswer: "Au début du XXᵉ siècle, les gens vont surtout aux bains publics pour se laver. Dans les années 1930, ils peuvent aussi y nager ou participer à des compétitions. Accepter toute formulation équivalente qui oppose la toilette à un usage sportif ou récréatif. Un seul nouvel usage suffit, par exemple nager, pratiquer un sport ou organiser des concours de natation. Ne pas exiger de cours de natation, de date, de dimensions, de nom d’établissement, de citation ni le mot hygiène. Accepter un contraste avant et après sans exiger la mention explicite du maintien de l’ancien usage. Si l’élève affirme que plus personne ne s’y lave, valider le nouvel usage et lui demander à quoi servent encore les baignoires mentionnées dans l’article. Accepter aussi le plongeon. Les exemples de sports entre crochets sont des précisions de Socrato. Une liste d’équipements sans usage déduit ne suffit pas. Le journal décrit une possibilité avant l’ouverture du bain Hogan, sans attester qu’un concours y a eu lieu en 1931. Si une période manque, reconnaître brièvement l’élément juste et poser une seule question ouverte sur l’autre période. Accepter un complément sans faire répéter le premier élément.",
  historicalDocumentIds: URBAN_BATHS_DOCUMENTS.map(doc => doc.id),
  commonErrors: [
    "Comparer l’équipement des logements ou l’architecture des bâtiments sans préciser l’utilisation des bains publics.",
    "Nommer uniquement la natation ou les concours, sans préciser la fonction initiale.",
    "Décrire les dimensions du bassin sans en déduire un usage.",
    "Conclure que plus personne ne s’y lave ou qu’un concours international a déjà eu lieu au bain Hogan en 1931.",
  ],
  sourceIds: bathSources.map(source => source.id), sourceCatalog: bathSources,
  rationale: "La légende du bain Maisonneuve permet de déduire le besoin des familles. La description de la piscine du bain Hogan révèle un autre usage possible. La comparaison porte sur les bains montréalais dans leur ensemble et non sur un seul établissement.",
} as const satisfies ApprovedQuestion;

export const URBAN_BATH_PURPOSE_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...growthTags, id: "MU-BAIN-TURCOT",
    title: "Le bain Turcot", typeLabel: "Photographie du bain Turcot à Montréal", dateLabel: "Années 1920",
    authorLabel: "Archives de la Ville de Montréal", institutionLabel: "Archives de la Ville de Montréal",
    sourceLabel: "Le bain Turcot, années 1920, VM94-Z409. Photo reproduite par Mémoire du Mile End. La légende reprend les renseignements sur les installations tirés de La Presse du 10 juin 1911, cités par Mémoire du Mile End.",
    sourceUrls: ["https://memoire.mile-end.qc.ca/fr/bain-saint-michel/", "https://memoire.mile-end.qc.ca/wp-content/uploads/VM94-Z409_141.jpg"],
    rightsLabel: "Photographie canadienne des années 1920, domaine public au Canada. Légende rédigée par Socrato.",
    content: {
      kind: "historical_image", localSrc: "/historical-documents/milieux-urbains-bain-turcot-annees-1920.jpg",
      alt: "Le bain Turcot vu du coin de la rue. Une haute cheminée dépasse du toit.",
      visibleCaption: "En 1910, le bain Turcot ouvre dans le quartier Saint-Louis. Il offre trois bains individuels et six lavabos avec eau chaude et froide.",
      description: "Vue extérieure du bain Turcot à l’angle des rues Saint-Dominique et Maguire. Les installations intérieures sont décrites dans la légende.",
    },
  },
  {
    ...growthTags, id: "MU-SAINT-LOUIS-1908",
    title: "Le projet de bain public à Saint-Louis", typeLabel: "Compte rendu du conseil de Saint-Louis (texte adapté)", dateLabel: "19 août 1908",
    authorLabel: "La Patrie", institutionLabel: "Bibliothèque et Archives nationales du Québec",
    sourceLabel: "La Patrie, Montréal, 19 août 1908, p. 5. Le journal rapporte les propos du maire de Saint-Louis, Napoléon Turcot, au sujet du projet de bain public. BAnQ numérique, 4316392.",
    sourceUrls: ["https://numerique.banq.qc.ca/patrimoine/details/52327/4316392"],
    rightsLabel: "Compte rendu non signé publié en 1908, domaine public au Canada. Adaptation en français actuel par Socrato. Les guillemets délimitent les mots du journal et […] indique une coupure.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "Au conseil municipal de Saint-Louis, le maire Turcot propose de construire un bain public au centre de la ville. […] Pour expliquer son projet, il souligne « le grand nombre de maisons qui ne possèdent pas de bain ». […] Selon lui, cet établissement contribuerait au bien-être des habitants du quartier.",
    },
  },
];

const bathPurposeSources = URBAN_BATH_PURPOSE_DOCUMENTS.map(doc => ({
  ...urbanSource(doc), kind: "museum-or-archive" as const,
}));

export const URBAN_BATH_PURPOSE_QUESTION = {
  ...base, id: "question:milieux-urbains:construction-bains-publics", operationId: "causes_and_consequences",
  prompt: "Quel objectif les municipalités poursuivent-elles en construisant des bains publics dans les quartiers ouvriers au début du XXᵉ siècle?",
  instruction: "Précise le résultat recherché par les municipalités.",
  expectedAnswer: "Les municipalités veulent permettre aux familles ouvrières de se laver et ainsi améliorer leur hygiène. Accepter un seul objectif précis, même bref ou implicite, comme permettre de prendre un bain, faciliter la toilette, donner accès à des bains aux gens qui en sont privés ou prévenir les maladies par une meilleure hygiène. Le manque de baignoires est un constat juste. Si le but reste absent, valider ce constat et demander ce que la municipalité souhaite rendre possible. Si l’élève évoque seulement le bien-être, lui demander quelle activité précise le projet facilite au quotidien en reliant les deux documents. En cas de confusion avec les compétitions, revenir aux équipements de la légende. Ne pas exiger deux objectifs, de citation ou de nom propre. Croiser les réponses successives.",
  historicalDocumentIds: URBAN_BATH_PURPOSE_DOCUMENTS.map(doc => doc.id),
  commonErrors: [
    "Attribuer la construction des bains à l’organisation de compétitions de natation.",
    "Affirmer que toutes les maisons sont privées d’eau courante.",
    "Énumérer les installations de l’établissement sans expliquer la décision.",
  ],
  sourceIds: bathPurposeSources.map(source => source.id), sourceCatalog: bathPurposeSources,
  rationale: "Le journal décrit une difficulté rencontrée dans les logements en 1908. La légende de la photo précise les installations offertes ensuite dans le même quartier. L’élève en déduit la raison de l’intervention municipale.",
} as const satisfies ApprovedQuestion;

const healthComparisonTags = {
  historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: ["differences_and_similarities"],
} satisfies Pick<LearningSessionDocument, "historicalKnowledgeIds" | "intellectualOperationIds">;

export const URBAN_PREVENTION_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...healthComparisonTags, id: "MU-BOUCHER-BAINS-1928",
    title: "Les bains publics de Montréal", typeLabel: "Communiqué du docteur Boucher",
    dateLabel: "18 mai 1928", authorLabel: "Dr Séraphin Boucher", institutionLabel: "Ville de Montréal",
    sourceLabel: "Dr Séraphin Boucher, directeur du Service municipal de santé de Montréal, « Conseils que donne au public le docteur Boucher à l’occasion de la semaine du grand nettoyage », rubrique « Hygiène individuelle », La Presse, 18 mai 1928, p. 3. BAnQ numérique.",
    sourceUrls: ["https://numerique.banq.qc.ca/patrimoine/details/52327/2972429"],
    rightsLabel: "Texte du communiqué de 1928 du domaine public au Canada. […] indique une coupure.",
    content: {
      kind: "historical_excerpt",
      excerpt: "Les soins de propreté corporelle ne doivent pas être négligés […] Le bain général à l’eau savonneuse devrait être pris régulièrement, au minimum, une fois par semaine. Il ne faut pas oublier que Montréal est une ville bien pourvue de bains publics, qui devraient être encore plus utilisés qu’ils ne le sont par la population […]",
    },
  },
  {
    ...URBAN_MILK_REPORT, ...healthComparisonTags, id: "MU-LACHAPELLE-PREVENTION",
    typeLabel: "Rapport sur les dispensaires de la Goutte de lait",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "À la Goutte de lait, on adapte la quantité et la qualité du lait aux besoins de chaque enfant. On conseille aussi les mères sur les soins à donner aux bébés. […] La mauvaise qualité du lait est l’une des causes des troubles digestifs chez les nourrissons.",
    },
  },
];
const preventionSources = URBAN_PREVENTION_DOCUMENTS.map(urbanSource);

export const URBAN_PREVENTION_QUESTION = {
  ...base, id: "question:milieux-urbains:objectif-commun", operationId: "differences_and_similarities",
  prompt: "Quel objectif commun poursuivent les bains publics et les dispensaires de la Goutte de lait?",
  instruction: "Dégage un objectif commun aux deux services.",
  expectedAnswer: "Les deux services cherchent à améliorer la santé de la population et à prévenir les maladies. Un seul objectif partagé suffit. Accepter la protection de la santé, la prévention des maladies ou l’amélioration de l’hygiène des familles, même sans répéter les deux services. Ne pas exiger deux exemples. Décrire le bain et la distribution de lait sans en dégager le but commun reste partiel. Si l’élève généralise aux deux services un moyen propre à un seul, faire comparer leurs effets recherchés. Le bien-être sans autre précision est trop vague.",
  historicalDocumentIds: URBAN_PREVENTION_DOCUMENTS.map(doc => doc.id),
  commonErrors: ["Décrire deux interventions sans en dégager le but commun.", "Affirmer que les deux services distribuent du lait ou visent uniquement les bébés.", "Comparer les clientèles plutôt que les objectifs."],
  sourceIds: preventionSources.map(source => source.id), sourceCatalog: preventionSources,
  rationale: "En 1928, le docteur Boucher recommande de se laver régulièrement et de fréquenter davantage les bains publics. Le rapport sur les dispensaires évoque les soins aux nourrissons et la qualité du lait. L’élève dégage le but commun de ces interventions.",
} as const satisfies ApprovedQuestion;

const serviceTags = {
  historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: ["relationships_between_facts"],
} satisfies Pick<LearningSessionDocument, "historicalKnowledgeIds" | "intellectualOperationIds">;

function servicePhoto(photo: LearningSessionDocument, id: string, title: string, caption: string): LearningSessionDocument {
  if (photo.content.kind !== "historical_image") throw new Error(photo.id);
  return {
    ...photo, ...serviceTags, id, title, typeLabel: "Photographie",
    content: { ...photo.content, alt: caption, visibleCaption: caption, description: caption },
  };
}

export const URBAN_SERVICES_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...serviceTags, id: "MU-PANET-1938", title: "Rue Panet, Montréal", typeLabel: "Photographie", dateLabel: "1938",
    authorLabel: "Conrad Poirier", institutionLabel: "Bibliothèque et Archives nationales du Québec",
    sourceLabel: "Conrad Poirier, rue Panet à l’angle de la rue Logan, Montréal, 29 avril 1938. BAnQ, fonds Conrad Poirier, P48,S1,P02219. Reproduction contrastée sur Wikimedia Commons.",
    sourceUrls: ["https://commons.wikimedia.org/wiki/File:Clean_Up_Week._Garbage_Cans_In_Street_BAnQ_P48S1P02219_contraste.jpg"],
    rightsLabel: "Photographie canadienne de 1938 du domaine public au Canada.",
    content: {
      kind: "historical_image", localSrc: "/historical-documents/milieux-urbains-panet-1938.jpg",
      alt: "Plusieurs récipients remplis sont alignés au bord des trottoirs devant des maisons en rangée.",
      visibleCaption: "Rue Panet, à Montréal, des résidents ont déposé des contenants devant leur maison.",
      description: "Des récipients attendent au bord des deux trottoirs.",
    },
  },
  servicePhoto(dispensaryPhoto, "MU-GUICHET-1912", "Avenue De Lorimier, Montréal", "Des enfants attendent au guichet avec des paniers à bouteilles. On y remet aux familles du lait destiné aux nourrissons."),
  servicePhoto(URBAN_TRAM_DOCUMENTS[1], "MU-SAINT-JEAN-1900", "Rue Saint-Jean, Québec", "Deux hommes se tiennent à l’avant d’une voiture sur rails. Une perche relie le toit au fil électrique."),
  {
    ...serviceTags, id: "MU-SAINT-HENRI-1910", title: "Saint-Henri, Montréal", typeLabel: "Photographie", dateLabel: "1910",
    authorLabel: "André Rollin", institutionLabel: "Wikimedia Commons",
    sourceLabel: "André Rollin, personnel de la caserne 24 à l’angle des rues Notre-Dame et De Courcelle, quartier Saint-Henri, Montréal, 1910. Wikimedia Commons.",
    sourceUrls: ["https://commons.wikimedia.org/wiki/File:Pompiers_de_la_caserne_24_-_Saint-Henri_-_1910.jpg"],
    rightsLabel: "Photographie de 1910 identifiée comme appartenant au domaine public sur Wikimedia Commons.",
    content: {
      kind: "historical_image", localSrc: "/historical-documents/milieux-urbains-saint-henri-1910.jpg",
      alt: "Cinq hommes posent avec des casques, des manteaux et de longues lances.",
      visibleCaption: "Dans le quartier Saint-Henri, des hommes présentent leur équipement. On peut fixer les lances à des tuyaux pour diriger un jet d’eau.",
      description: "Les hommes en manteau portent des casques et tiennent des lances.",
    },
  },
];
const serviceSources = URBAN_SERVICES_DOCUMENTS.map(urbanSource);
const serviceTargets = [
  { id: "transport", label: "Transport en commun", correctItemId: "MU-SAINT-JEAN-1900" },
  { id: "collecte", label: "Collecte des déchets", correctItemId: "MU-PANET-1938" },
  { id: "incendies", label: "Protection contre les incendies", correctItemId: "MU-SAINT-HENRI-1910" },
  { id: "soins", label: "Soins de santé préventifs", correctItemId: "MU-GUICHET-1912" },
];

export const URBAN_SERVICES_QUESTION = {
  ...base, id: "question:milieux-urbains:services-urbains", operationId: "relationships_between_facts",
  format: "interactive-association",
  prompt: "Associe chacun des documents historiques au service urbain qu’il représente.",
  instruction: "Observe les objets et les gestes sur les quatre photographies.",
  initialGuidance: "Sélectionne une photo, puis le service correspondant.",
  expectedAnswer: "Document 1 — collecte des déchets. Document 2 — soins de santé préventifs. Document 3 — transport en commun. Document 4 — protection contre les incendies.",
  historicalDocumentIds: URBAN_SERVICES_DOCUMENTS.map(doc => doc.id),
  commonErrors: ["Confondre les contenants laissés sur le trottoir et les paniers apportés au guichet.", "Se fier à l’uniforme sans observer le matériel utilisé."],
  sourceIds: serviceSources.map(source => source.id), sourceCatalog: serviceSources,
  rationale: "Les photographies permettent de mettre en relation des indices matériels et la fonction de chaque service, quel que soit l’organisme qui l’offre.",
  associationInteraction: {
    items: URBAN_SERVICES_DOCUMENTS.map(({ id }, i) => ({ id, documentId: id, label: "Document " + (i + 1) })),
    targets: serviceTargets.map(target => ({ ...target, description: target.label })),
  },
} as const satisfies ApprovedQuestion;

export const URBAN_TRANSIT_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...URBAN_CITIES_TABLE, ...causalTags, id: "MU-POPULATION-TRANSPORT", title: "Population de Montréal et de Québec",
    sourceLabel: "Bureau fédéral de la statistique, Annuaire du Canada 1942, tableau 10, p. 94",
    content: { ...URBAN_CITIES_TABLE.content, rows: URBAN_CITIES_TABLE.content.rows.slice(0, 2) },
  },
  {
    ...causalTags, id: "MU-OUVRIERS-TRAMWAYS-1916", title: "Les ouvriers de Montréal protestent", typeLabel: "Article de journal",
    authorLabel: "La Presse", dateLabel: "28 juin 1916", institutionLabel: "La Presse",
    sourceLabel: "La Presse, Montréal, 28 juin 1916, p. 1. Compte rendu d’une assemblée de la Fédération des clubs ouvriers de Montréal sur le service des tramways. BAnQ numérique.",
    sourceUrls: ["https://numerique.banq.qc.ca/patrimoine/details/52327/3207558"],
    rightsLabel: "Texte de 1916 du domaine public au Canada. […] indique une coupure. La précision entre crochets est de Socrato.",
    content: {
      kind: "historical_excerpt",
      excerpt: "Les ouvriers de Montréal protestent, avec la dernière énergie, contre le service de voyageurs que fournit actuellement la compagnie des tramways, principalement, le soir, aux heures de la sortie des manufactures et des ateliers. […] Des centaines de travailleurs, fatigués d’une longue journée de travail et qui habitent dans les quartiers excentriques [éloignés du centre-ville], sont obligés d’attendre, chaque soir, parfois près d’une heure, avant de pouvoir trouver place dans un tramway.",
    },
  },
  {
    ...causalTags, id: "MU-TRAMWAYS-MONTREAL-1918", title: "Les lignes de tramway à Montréal", typeLabel: "Contrat entre la Ville de Montréal et la Compagnie des tramways",
    dateLabel: "1918", authorLabel: "Cité de Montréal et Compagnie des tramways de Montréal", institutionLabel: "Bibliothèque de la Ville de Montréal",
    sourceLabel: "Texte du contrat entre la Cité de Montréal et la Compagnie des tramways de Montréal, Montréal, 1918, art. 33, début et alinéa f, p. 7–8. Microfiche ICMH 84911, Internet Archive.",
    sourceUrls: ["https://archive.org/details/cihm_84911/page/n10/mode/2up"],
    rightsLabel: "Contrat de 1918 du domaine public au Canada. Passage de l’article 33 reformulé par Socrato pour en faciliter la lecture.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "La compagnie devra construire et mettre en service deux voies de tramway sur la rue Iberville, entre les rues Masson et Bélanger. Elle devra les relier aux voies déjà en place sur les rues Iberville et Masson. Elle devra aussi les relier aux futures voies du boulevard Rosemont, vers l’est et vers l’ouest.",
    },
  },
];
const transitSources = URBAN_TRANSIT_DOCUMENTS.map(doc => ({ ...urbanSource(doc), kind: doc.content.kind === "historical_excerpt" ? "other" as const : "government" as const }));

export const URBAN_TRANSIT_QUESTION = {
  ...base, id: "question:milieux-urbains:causalite-transport", operationId: "causal_connections",
  prompt: "Explique comment la croissance des villes influence le transport en commun au Québec au début du XXᵉ siècle.",
  instruction: causalInstruction(
    "L’évolution de la population urbaine",
    "Les besoins de déplacement des habitants",
    "Une adaptation du service de transport en commun",
  ),
  expectedAnswer: "Avec la croissance de la population urbaine, davantage de personnes doivent se déplacer chaque jour, notamment entre leur domicile et leur travail. Pour répondre à ces besoins, les compagnies prévoient de créer ou de prolonger des lignes de tramway. Accepter aussi des trajets plus longs liés à l’expansion des quartiers, ou une hausse de la fréquence ou de la capacité du service liée à la demande. Les deux liens peuvent être implicites. Ne pas exiger de chiffre, de date, de lieu, de moyen de transport précis, de mention des ouvriers ou de l’attente. Le contrat de 1918 prévoit de nouvelles voies reliées au réseau existant. Accepter la construction prévue sans exiger que les travaux soient achevés. La plainte de 1916 illustre la demande, sans prouver qu’elle a directement entraîné le contrat. Ne pas exiger que l’élève discute des dates. Valider le lien acquis et relancer uniquement sur le lien manquant.",
  historicalDocumentIds: URBAN_TRANSIT_DOCUMENTS.map(doc => doc.id),
  commonErrors: ["Juxtaposer les éléments sans les expliquer.", "Relier directement la hausse de population aux nouvelles lignes sans évoquer les besoins de déplacement.", "Présenter la construction du réseau comme la cause initiale de la croissance demandée.", "Présenter la signature du contrat comme l’effet direct et certain de la seule protestation des ouvriers."],
  sourceIds: transitSources.map(source => source.id), sourceCatalog: transitSources,
  rationale: "Les recensements montrent la croissance urbaine. L’attente des ouvriers à la sortie des ateliers illustre la forte demande pour rentrer chez eux. L’article 33 du contrat de 1918 précise les travaux prévus pour relier de nouvelles voies aux voies existantes. Les élèves doivent expliquer comment une telle extension peut répondre aux besoins de déplacement.",
} as const satisfies ApprovedQuestion;
