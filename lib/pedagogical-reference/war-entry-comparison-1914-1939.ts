import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "seconde-guerre-mondiale";
const operationId = "differences_and_similarities";
const sources = [
  {
    id: "source:guerre-entree-1914-gazette", kind: "government",
    title: "Avis officiel du 4 août 1914 annonçant la guerre avec l’Allemagne",
    creator: "Gouvernement du Canada", publisher: "Canada Gazette, édition extraordinaire; reproduit par A. F. Duguid dans l’histoire militaire officielle de 1938", publicationYear: 1914,
    url: "https://www.canada.ca/content/dam/themes/defence/caf/militaryhistory/dhh/official/book-1938-great-war-1-1-en.pdf#page=35",
    locator: "A. F. Duguid, Official History of the Canadian Forces in the Great War, 1914–1919, vol. I, 1938, p. 7, section Canada at War with Germany (index PDF 34, page 35 à partir de 1). Citation de l’avis daté du 4 août 1914, publié dans la Gazette extraordinaire le lendemain : His Royal Highness the Governor General received a telegraphic despatch from the Secretary of State for the Colonies at 8.45 this evening, announcing that war has broken out with Germany. Une phrase originale traduite et divisée en deux phrases. L’ajout [britannique] explicite l’autorité coloniale. Il s’agit du document officiel de 1914 cité dans le livre, non du commentaire rétrospectif de Duguid. La dépêche et la référence sont vérifiées dans le texte officiel numérisé.",
    rightsNote: "Avis gouvernemental de 1914, texte historique traduit et adapté depuis sa reproduction officielle. Aucun document du RÉCIT ni image sous droits réutilisé.",
    verificationStatus: "verified",
  },
  {
    id: "source:guerre-entree-1939-king", kind: "museum-or-archive",
    title: "At Britain’s Side — allocution radiophonique du 3 septembre 1939",
    creator: "William Lyon Mackenzie King", publisher: "Canada at Britain’s Side, Macmillan, 1941; transcription Faded Page", publicationYear: 1941,
    url: "https://www.fadedpage.com/books/20240808/html.php",
    locator: "Discours Broadcast, September 3, 1939, sections Canada Prepared for Effective Co-operation et Measures for Defence of Canada. Quatre phrases sélectionnées et traduites en français accessible : le Royaume-Uni est entré en guerre ce jour-là; le gouvernement demandera l’autorisation du Parlement; le Parlement déterminera la manière et l’étendue de la coopération; le Canada, nation libre du Commonwealth, coopère volontairement. […] signale les passages omis. Les mots volontaires et libre qualifient ici la décision du pays, non une garantie sur le recrutement individuel pendant toute la guerre. Extrait du discours de King, non de la notice rédigée par les éditeurs. Le discours précède la déclaration canadienne du 10 septembre.",
    rightsNote: "Discours de 1939 publié en 1941; Mackenzie King est décédé en 1950. Texte original du domaine public au Canada, passages traduits et adaptés, sans reproduction de l’édition numérique complète.",
    verificationStatus: "verified",
  },
  {
    id: "source:guerre-entree-laurier-1914", kind: "government",
    title: "Débat sur l’adresse en réponse au discours du Trône, 19 août 1914",
    creator: "Wilfrid Laurier", publisher: "Chambre des communes du Canada", publicationYear: 1914,
    url: "https://www.canada.ca/content/dam/themes/defence/caf/militaryhistory/dhh/official/book-1938-great-war-1-1-en.pdf#page=65",
    locator: "Wilfrid Laurier, chef de l’opposition, Chambre des communes, 19 août 1914. Discours reproduit par A. F. Duguid, Official History of the Canadian Forces in the Great War, 1914–1919, vol. I, 1938, p. 37, note 75 (page 65 du PDF).",
    rightsNote: "Discours parlementaire de 1914 du domaine public au Canada. Traduction adaptée, avec une coupure signalée par […].",
    verificationStatus: "verified",
  },
  {
    id: "source:guerre-entree-validation", kind: "museum-or-archive",
    title: "Canada at War — Canada and the First World War", creator: "Musée canadien de la guerre", publisher: "Musée canadien de la guerre",
    url: "https://www.warmuseum.ca/firstworldwar/history/going-to-war/canada-enters-the-war/canada-at-war/",
    locator: "Validation secondaire, non document présenté : en 1914, la déclaration britannique met automatiquement le Canada en guerre, mais le gouvernement canadien détermine la nature et l’étendue de sa contribution. La réunion du Parlement en août ne doit pas être présentée comme une déclaration de guerre canadienne autonome.",
    verificationStatus: "verified",
  },
] as const satisfies readonly ReferenceSource[];

const tags = { historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId] };
export const GAZETTE_NOTICE_1914 = {
  ...tags, id: "GM-ENTREE-GAZETTE-1914", title: "Une annonce transmise par Londres",
  typeLabel: "Avis officiel de la Gazette du Canada", dateLabel: "4 août 1914 · publié le 5 août", authorLabel: "Gouvernement du Canada",
  sourceLabel: sources[0].locator, sourceUrls: [sources[0].url], rightsLabel: sources[0].rightsNote,
  content: { kind: "historical_excerpt", adapted: true, excerpt: "Le gouverneur général a reçu ce soir, à 20 h 45, une dépêche télégraphique du secrétaire d’État [britannique] aux Colonies. Cette dépêche annonce que la guerre a éclaté avec l’Allemagne." },
} satisfies LearningSessionDocument;

const LAURIER_SPEECH_1914 = {
  ...tags, id: "GM-ENTREE-LAURIER-1914", title: "Wilfrid Laurier à la Chambre des communes",
  typeLabel: "Discours à la Chambre des communes", dateLabel: "19 août 1914",
  authorLabel: "Wilfrid Laurier, chef de l’opposition",
  sourceLabel: sources[2].locator, sourceUrls: [sources[2].url], rightsLabel: sources[2].rightsNote,
  content: { kind: "historical_excerpt", adapted: true, excerpt: "Nous sommes des sujets britanniques. […] Nous disons depuis longtemps que lorsque la Grande-Bretagne est en guerre, nous le sommes aussi." },
} satisfies LearningSessionDocument;

export const KING_ADDRESS_1939 = {
  ...tags, id: "GM-ENTREE-KING-1939", title: "Le Parlement canadien doit se prononcer",
  typeLabel: "Allocution de Mackenzie King", dateLabel: "3 septembre 1939", authorLabel: "William Lyon Mackenzie King, premier ministre du Canada",
  sourceLabel: sources[1].locator, sourceUrls: [sources[1].url], rightsLabel: sources[1].rightsNote,
  content: { kind: "historical_excerpt", adapted: true, excerpt: "Le Royaume-Uni est aujourd’hui entré en guerre pour respecter ses engagements. […] Notre gouvernement demandera au Parlement, dès sa réunion, l’autorisation de coopérer efficacement aux côtés de la Grande-Bretagne. […] C’est au Parlement lui-même de décider de quelle manière et dans quelle mesure le Canada participera à la cause commune. Le Canada, nation libre du Commonwealth britannique, apporte volontairement sa coopération." },
} satisfies LearningSessionDocument;

export const WAR_ENTRY_COMPARISON_DOCUMENTS: LearningSessionDocument[] = [
  GAZETTE_NOTICE_1914,
  LAURIER_SPEECH_1914,
  KING_ADDRESS_1939,
];

export const WAR_ENTRY_COMPARISON_QUESTION = {
  schemaVersion: 1, id: "question:seconde-guerre-mondiale:entree-en-guerre-1914-1939",
  scope: "notional", knowledgeHeadingId, relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: `reference-card:${knowledgeHeadingId}`, historicalRecordId: `historical-record:${knowledgeHeadingId}`,
  status: "ready-for-review", format: "document-interpretation",
  prompt: "Compare la manière dont le Canada entre en guerre en 1914 et en 1939.",
  instruction: "Fais ressortir la différence entre les deux entrées en guerre.",
  expectedAnswer: "En 1914, le Canada entre automatiquement en guerre lorsque le Royaume-Uni déclare la guerre à l’Allemagne, le 4 août, en raison de son statut dans l’Empire britannique. En 1939, le Canada prend sa propre décision : le gouvernement consulte le Parlement avant de recommander la déclaration de guerre, proclamée le 10 septembre, une semaine après l’entrée en guerre britannique. La différence essentielle oppose une entrée découlant de la décision britannique à une décision canadienne autonome. Correction indulgente : une seule phrase comparant clairement les deux situations suffit. Exemple : En 1914, le Canada suit automatiquement le Royaume-Uni, tandis qu’en 1939 il décide lui-même d’entrer en guerre. Accepter le choix du Parlement ou du gouvernement canadien en 1939, sans exiger le détail de la proclamation royale. Ne pas exiger les dates exactes, le délai d’une semaine, le nom des premiers ministres, Westminster, une citation, une similitude supplémentaire ou des preuves distinctes. Tolérer les fautes de langue. Si une seule année est expliquée, la reconnaître et demander seulement la situation de l’autre année. Les deux guerres opposent notamment le Canada à l’Allemagne et le placent aux côtés du Royaume-Uni, mais cette similitude seule ne répond pas à la consigne sur la manière d’entrer en guerre. Ne pas prétendre que le Canada n’a aucun pouvoir en 1914 : il décide déjà de la nature et de l’ampleur de son effort militaire. Ne pas confondre décision nationale d’entrer en guerre, volontariat individuel et conscription. Le texte de King date du 3 septembre 1939 et annonce le rôle du Parlement avant la déclaration du 10 septembre; ne pas lui faire dire que le Canada est déjà juridiquement en guerre ce jour-là. Pour 1914, la Gazette (document 1) annonce la guerre. Si l’élève hésite, demande-lui qui Laurier désigne par « nous » dans le document 2 et ce que la décision britannique implique pour le Canada. Pour 1939, oriente-le vers le rôle du Parlement dans le document 3. Section A, sans ARP ni exigence de 150 mots.",
  historicalDocumentIds: WAR_ENTRY_COMPARISON_DOCUMENTS.map(({ id }) => id),
  commonErrors: ["Présenter seulement une des deux années.", "Affirmer que l’entrée en guerre est automatique dans les deux cas.", "Confondre entrée en guerre et conscription.", "Dire que le Canada n’avait aucun pouvoir sur son effort militaire en 1914."],
  distractors: [], operationId, sourceIds: sources.map(({ id }) => id), sourceCatalog: sources,
  rationale: "Question de section A classée uniquement dans Seconde Guerre mondiale, période 1896–1945, conformément à la demande. Comparaison du statut et de la décision d’entrer en guerre, à partir de l’avis officiel et des propos de Laurier en 1914, puis de l’allocution de King en 1939. Les trois documents sont des textes d’époque. Les reproductions et adaptations sont identifiées dans les références. Le caractère automatique en 1914 est validé par le Musée canadien de la guerre et mobilise les connaissances historiques de l’élève. Une différence suffit, sans demander une similitude supplémentaire. Aucun document du RÉCIT.",
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true, approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;
