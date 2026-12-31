import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "milieux-urbains";
const operationId = "causes_and_consequences";
type SourceDocument = Omit<LearningSessionDocument, "historicalKnowledgeIds" | "intellectualOperationIds">;

const documents: SourceDocument[] = [
  {
    id: "MU-C-RECENSEMENTS",
    title: "La population de la ville de Montréal",
    typeLabel: "Recensements",
    dateLabel: "1901 à 1931",
    institutionLabel: "Bureau fédéral de la statistique",
    sourceLabel: "Annuaire du Canada 1932, tableau 11, p. 106, ligne Montréal.",
    sourceUrls: ["https://www66.statcan.gc.ca/fra/1932/193201480106_p.%20106.pdf"],
    rightsLabel: "Données du domaine public. Tableau mis en forme par Socrato.",
    content: {
      kind: "comparison_table",
      caption: "Population de la ville de Montréal",
      headers: ["Année du recensement", "Nombre d’habitants"],
      rows: [
        { label: "1901", value: "328 172" },
        { label: "1911", value: "490 504" },
        { label: "1921", value: "618 506" },
        { label: "1931", value: "818 577" },
      ],
    },
  },
  {
    id: "MU-C-CANAL",
    title: "Le chantier du canal de l’aqueduc",
    typeLabel: "Photographie",
    dateLabel: "1915–1917",
    institutionLabel: "Archives de la Ville de Montréal",
    sourceLabel: "Élargissement du canal de l’aqueduc de Montréal. Photographie conservée aux Archives de la Ville de Montréal.",
    sourceUrls: ["https://commons.wikimedia.org/wiki/File:Elargissement_du_canal_de_l_aqueduc_de_Montreal.jpg", "https://www.flickr.com/photos/archivesmontreal/8805512895/"],
    rightsLabel: "Domaine public. Marque du domaine public 1.0 des Archives de la Ville de Montréal.",
    content: {
      kind: "historical_image",
      localSrc: "/historical-documents/milieux-urbains-c-aqueduc-montreal-1915-1917.jpg",
      alt: "Des ouvriers et de la machinerie sur le chantier du canal de l’aqueduc de Montréal.",
      description: "Travaux d’élargissement du canal de l’aqueduc à Montréal, entre 1915 et 1917.",
      visibleCaption: "Entre 1915 et 1917, des ouvriers travaillent à l’élargissement du canal de l’aqueduc qui achemine l’eau du fleuve Saint-Laurent vers les installations municipales de Montréal.",
    },
  },
  {
    id: "MU-C-PAYETTE",
    title: "Les loyers et le tramway à Saint-Henri",
    typeLabel: "Témoignage",
    dateLabel: "Janvier 1922",
    authorLabel: "A. Payette, commerçant de Saint-Henri, à Montréal",
    institutionLabel: "Men’s Wear Review",
    sourceLabel: "Propos d’A. Payette recueillis dans Men’s Wear Review, janvier 1922, p. 34, rubrique « Rents Drive To Suburbs ».",
    sourceUrls: ["https://www.siamcostumes.com/cutters_guides/pdf/the_mens_wear_review_april_1922_part1.pdf#page=42"],
    rightsLabel: "Article non signé de 1922 du domaine public au Canada. Témoignage traduit de l’anglais et adapté par Socrato.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "Les loyers sont devenus si chers que les gens préfèrent s’installer plus loin et prendre le tramway plus souvent. C’est ainsi que des gens habitent aujourd’hui à Saint-Henri alors qu’ils n’auraient jamais envisagé de s’y installer si les logements du centre-ville n’avaient pas été aussi coûteux.",
    },
  },
  {
    id: "MU-C-TYPHOIDE",
    title: "Une lettre de Montréal",
    typeLabel: "Lettre à la rédaction",
    dateLabel: "10 janvier 1911",
    authorLabel: "Jas. O. Meadows, ingénieur sanitaire",
    sourceLabel: "Engineering News, vol. 65, no 3, 19 janvier 1911, p. 80. Lettre du 10 janvier et tableau. Pour la date du traitement, A. H. Hooker, Chloride of Lime in Sanitation, 1913, p. 18.",
    sourceUrls: ["https://archive.org/details/sim_enr_1911-01-19_65_3", "https://archive.org/details/chlorideoflimein00hookrich/page/18/mode/2up"],
    rightsLabel: "Données du domaine public. Synthèse en français des observations et des chiffres publiés, sans citation littérale.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "Depuis 1910, toute l’eau de l’aqueduc de Montréal est désinfectée. Deux installations assurent ce traitement. […] En octobre 1909, on avait enregistré 225 cas de fièvre typhoïde dans la ville. En octobre 1910, on en a recensé 68.",
    },
  },
  {
    id: "MU-C-LIGNES",
    title: "Les travaux de la compagnie de tramways",
    typeLabel: "Article de revue",
    dateLabel: "17 décembre 1921",
    institutionLabel: "Electric Railway Journal",
    sourceLabel: "« Montreal Tramways Betterments in 1921 », vol. 58, p. 1087, rubrique « Details of Work Completed ».",
    sourceUrls: ["https://archive.org/details/electricrailwayj582mcgrrich/page/1087/mode/1up"],
    rightsLabel: "Article non signé du domaine public. Traduction adaptée de l’anglais. Les crochets signalent les conversions et une coupure.",
    content: {
      kind: "historical_excerpt", adapted: true,
      excerpt: "En 1921, la compagnie des tramways de Montréal a prolongé deux lignes. Pour ce faire, elle a posé 2,62 milles de voie simple [environ 4,2 km]. Elle a aussi remis en état 13,38 milles de voies en ligne droite [environ 21,5 km]. […] Pour 1922, la compagnie prévoit d’importants travaux de réparation et envisage de prolonger d’autres lignes. L’ampleur de ces travaux dépendra en grande partie de la situation économique, du nombre de voyageurs et du prix des matériaux.",
    },
  },
  {
    id: "MU-C-FILTRES",
    title: "Dans une galerie de filtres de l’usine Atwater",
    typeLabel: "Photographie",
    dateLabel: "10 juillet 1928",
    institutionLabel: "Archives de la Ville de Montréal",
    sourceLabel: "Installation des drains dans les tuyaux de la galerie de filtres, station Atwater, CA M001 VM117-Y-1-P2407. Données de la légende tirées de Thomas W. Le Sage, « The Municipal Water Supply of Montreal », Journal of the American Water Works Association, novembre 1920, p. 894 et 898–899.",
    sourceUrls: [
      "https://archivesdemontreal.ica-atom.org/installation-des-drains-de-1-8-pouce-dans-les-parois-laterales-des-tuyaux-galerie-de-filtres-station-atwater-10-juillet-1928",
      "https://archive.org/details/sim_american-water-works-association-journal_1920-11_7_6/page/n101/mode/1up",
    ],
    rightsLabel: "Photographie canadienne de 1928 du domaine public au Canada. Archives de la Ville de Montréal, fonds de l’Aqueduc de Montréal.",
    content: {
      kind: "historical_image",
      localSrc: "/historical-documents/milieux-urbains-c-atwater-1928.jpg",
      alt: "Dans une grande salle de l’usine Atwater, des ouvriers s’affairent autour d’un établi, entre des piles de tuyaux.",
      description: "Installation de drains dans les tuyaux du système de filtration de l’usine Atwater à Montréal, le 10 juillet 1928.",
      visibleCaption: "À l’usine Atwater de Montréal, des ouvriers installent des drains dans les tuyaux du système de filtration en 1928. Dans cette usine, l’eau traverse un préfiltre, puis une couche de sable, avant de rejoindre un réservoir. En 1920, environ les trois quarts de l’eau distribuée à Montréal suivaient déjà ce parcours.",
    },
  },
];

export const URBAN_DEVELOPMENT_DOCUMENTS: LearningSessionDocument[] = documents.map(document => ({
  ...document, historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId],
}));

const sources = documents.map((document): ReferenceSource => ({
  id: "document-source:" + document.id,
  kind: document.content.kind === "historical_image" ? "museum-or-archive" : document.content.kind === "comparison_table" ? "government" : "other",
  title: document.title,
  publisher: document.institutionLabel ?? document.authorLabel!,
  url: document.sourceUrls[0],
  locator: document.sourceLabel,
  verificationStatus: "verified",
}));

export const URBAN_DEVELOPMENT_QUESTION = {
  schemaVersion: 1,
  id: "question:milieux-urbains:developpement-services",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: "reference-card:milieux-urbains",
  historicalRecordId: "historical-record:milieux-urbains",
  status: "ready-for-review",
  format: "development-150",
  developmentContext: "Au début du XXᵉ siècle, la population de Montréal augmente considérablement. Cette croissance entraîne de nouveaux défis pour la ville.",
  prompt: "Explique comment le développement des services urbains contribue à améliorer les conditions de vie de la population montréalaise entre 1900 et 1931.",
  instruction: [
    "Dans un texte d’environ 150 mots, appuie chacune de tes explications sur un fait du dossier documentaire.",
    "Indique une transformation des infrastructures sanitaires et explique comment elle améliore les conditions de vie de la population.",
    "Indique une transformation du transport en commun et explique comment elle améliore les conditions de vie de la population.",
  ].join("\n"),
  initialGuidance: "Pour chaque service, précise ce qui change, explique l’effet sur la vie quotidienne et appuie ton explication sur un fait du dossier.",
  expectedAnswer: "Montréal fait désinfecter l’eau de son aqueduc. En éliminant des microbes, ce traitement réduit le risque de contracter des maladies en buvant l’eau. On recense 225 cas de fièvre typhoïde en octobre 1909 et 68 en octobre 1910. La désinfection peut avoir contribué à cette baisse. Autre possibilité, la filtration à l’usine Atwater retient des impuretés et rend l’eau plus sûre. En 1920, environ les trois quarts de l’eau passent par les filtres. En transport, le prolongement du réseau rapproche le tramway de certains quartiers. Des résidents peuvent donc se rendre au travail sans parcourir toute la distance à pied. En 1921, la compagnie prolonge deux lignes. Autre possibilité, le développement du tramway permet à des familles de s’installer plus loin du centre, où elles peuvent trouver un logement moins cher tout en continuant de se déplacer pour travailler. En 1922, A. Payette rapporte que des gens s’installent à Saint-Henri en raison des loyers élevés du centre et prennent le tramway plus souvent. Accepter aussi le lien entre la remise en état de 21,5 km de voies et un service plus fiable pour les usagers. Une transformation expliquée et appuyée par un fait par volet suffit.",
  historicalDocumentIds: documents.map(document => document.id),
  commonErrors: [
    "Présenter la croissance démographique sans expliquer un effet du service sur la vie quotidienne.",
    "Attribuer la baisse des cas en 1910 à l’usine de filtration construite plus tard ou confondre cas et décès.",
    "Confondre les voies réparées avec les voies ajoutées ou présenter les projets de 1922 comme des travaux réalisés.",
    "Dire que le tramway fait baisser les loyers du centre ou confondre la fréquence des déplacements des habitants avec la fréquence de passage des tramways.",
    "Présenter deux transformations du même service et oublier l’autre volet.",
  ],
  distractors: [],
  operationId,
  sourceIds: sources.map(source => source.id),
  sourceCatalog: sources,
  rationale: "Expliquer deux effets distincts des services urbains sur la vie des Montréalais en s’appuyant sur des faits historiques.",
  review: {
    documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true,
    approvedBy: null, approvedVersion: null, approvedAt: null,
  },
} as const satisfies ApprovedQuestion;
