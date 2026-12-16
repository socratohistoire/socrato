import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "statut-du-canada-dans-l-empire-britannique";
const operationId = "establish_facts";
const sources = [
  {
    "id": "source:empire-laurier-contingent-1900",
    "kind": "museum-or-archive",
    "title": "The Canadian Contingent — discours du 13 mars 1900",
    "creator": "Wilfrid Laurier",
    "publisher": "Brochure du discours à la Chambre des communes; exemplaire numérisé reproduit par Electric Canadian",
    "publicationYear": 1900,
    "url": "https://www.electriccanadian.com/history/canadiancontingent.pdf",
    "locator": "Discours à la Chambre des communes du 13 mars 1900, en réponse à Henri Bourassa. Passages des pages 6, 14 et 15 de la brochure (pages 5, 13 et 14 du PDF, numérotation à partir de 1) : décision sans précédent obligatoire; absence de contrainte individuelle; frais de transport; volontaires rejoignant l’armée britannique. Quatre phrases sélectionnées, traduites et adaptées en français actuel. […] marque les omissions. Le chiffre de deux mille, correspondant aux envois déjà effectués au moment du discours de mars 1900, est omis pour ne pas le confondre avec le premier contingent de 1899. La dernière phrase abrège la longue phrase commençant When our young volunteers sailed from our shores. Le discours explique rétrospectivement la décision de 1899; il ne date pas de 1899.",
    "rightsNote": "Discours de 1900, auteur décédé en 1919 : domaine public au Canada. Traduction adaptée; reproduction partielle de la brochure historique.",
    "verificationStatus": "verified"
  },
  {
    "id": "source:empire-mahan-guerre-1900",
    "kind": "museum-or-archive",
    "title": "Story of the War in South Africa, 1899–1900",
    "creator": "Alfred Thayer Mahan, officier de marine et auteur américain",
    "publisher": "Sampson Low, Marston and Company, 1900; transcription Wikisource",
    "publicationYear": 1900,
    "url": "https://en.wikisource.org/wiki/Story_of_the_War_in_South_Africa_1899-1900",
    "locator": "Chapitre II, p. 34–35 : paragraphe commençant On the 9th of October, 1899 et début du suivant, For some time prior to the opening of hostilities. Quatre phrases sélectionnées, traduites et adaptées : ultimatum, demandes de règlement pacifique et de retrait des troupes, échéance du 11 octobre à 17 heures, mobilisation des deux républiques boers aux frontières du Natal. La longue liste des demandes est abrégée; […] omet le jugement de l’auteur attribuant l’initiative formelle de la guerre au Transvaal. Les noms des républiques et le terme boers explicitent les désignations de Mahan. Analyse militaire contemporaine publiée en 1900, non témoignage oculaire ni récit neutre de l’ensemble des causes du conflit.",
    "rightsNote": "Ouvrage de 1900, auteur décédé en 1914 : domaine public au Canada. Traduction adaptée des passages de l’œuvre originale.",
    "verificationStatus": "verified"
  },
  {
    "id": "source:empire-compromis-musee",
    "kind": "museum-or-archive",
    "title": "For Queen and Country: Canadians and the South African War, 1899–1902",
    "creator": "Musée canadien de la guerre",
    "publisher": "Musée canadien de la guerre",
    "url": "https://www.warmuseum.ca/articles/for-queen-and-country-canadians-and-the-south-african-war-1899-1902",
    "locator": "Contexte de validation : contribution canadienne limitée, petit contingent entièrement volontaire et dépenses de recrutement et de transport. Source secondaire de vérification, non document présenté à l’élève.",
    "verificationStatus": "verified"
  }
] as const satisfies readonly ReferenceSource[];

export const LAURIER_BOER_WAR_COMPROMISE_DOCUMENTS: LearningSessionDocument[] = [
  {
    historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId],
    id: "EMPIRE-MAHAN-BOERS-1900",
    title: "Le déclenchement de la guerre en Afrique du Sud",
    typeLabel: "Récit d’Alfred Thayer Mahan",
    dateLabel: "1900 · événements d’octobre 1899",
    authorLabel: "Alfred Thayer Mahan, officier de marine et auteur américain",
    sourceLabel: sources[1].locator, sourceUrls: [sources[1].url], rightsLabel: sources[1].rightsNote,
    content: { kind: "historical_excerpt", adapted: true, excerpt: "Le 9 octobre 1899, le gouvernement du Transvaal présente un ultimatum au Royaume-Uni. Il demande que les désaccords soient réglés par des moyens pacifiques et que les troupes britanniques près de sa frontière soient retirées. Sans réponse satisfaisante avant le 11 octobre à 17 heures, il considérera l’attitude britannique comme une déclaration de guerre. […] Avant le début des combats, les hommes armés des deux républiques boers, le Transvaal et l’État libre d’Orange, se rassemblent près de leurs frontières avec le Natal." },
  },  {
    historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId],
    id: "EMPIRE-LAURIER-COMPROMIS-1900",
    title: "Laurier explique la participation canadienne",
    typeLabel: "Discours de Wilfrid Laurier",
    dateLabel: "13 mars 1900",
    authorLabel: "Wilfrid Laurier, premier ministre du Canada",
    sourceLabel: sources[0].locator, sourceUrls: [sources[0].url], rightsLabel: sources[0].rightsNote,
    content: { kind: "historical_excerpt", adapted: true, excerpt: "Lorsque nous avons décidé d’envoyer un groupe de soldats en Afrique du Sud, nous avons précisé que cette décision ne devait pas servir de précédent pour l’avenir. […] Nous n’avons forcé personne à partir en Afrique du Sud. […] Nous avons simplement payé les frais de transport des jeunes hommes qui voulaient aller combattre pour leur pays et leur reine. […] Nos jeunes volontaires ont quitté nos côtes pour rejoindre l’armée britannique en Afrique du Sud." },
  },

];

export const LAURIER_BOER_WAR_COMPROMISE_QUESTION = {
  schemaVersion: 1,
  id: "question:statut-du-canada-dans-l-empire-britannique:laurier-compromis-guerre-boers",
  scope: "notional", knowledgeHeadingId, relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: `reference-card:${knowledgeHeadingId}`, historicalRecordId: `historical-record:${knowledgeHeadingId}`,
  status: "ready-for-review", format: "document-interpretation",
  prompt: "Quel compromis Wilfrid Laurier adopte-t-il concernant la participation du Canada à la guerre des Boers en 1899?",
  instruction: "Présente le compromis adopté par Laurier.",
  expectedAnswer: "Laurier accepte une participation limitée : il autorise l’envoi de volontaires canadiens pour combattre aux côtés des Britanniques en Afrique du Sud, sans obliger les Canadiens à partir. Le Canada équipe le premier contingent et paie son transport; le Royaume-Uni prend ensuite en charge les soldats. Cette décision ne doit pas créer une obligation de participer à toutes les guerres futures de l’Empire. Le compromis cherche à concilier les partisans de l’aide au Royaume-Uni et les opposants à un engagement militaire imposé. Correction indulgente : une courte réponse disant qu’il envoie seulement des volontaires, sans forcer les Canadiens à participer, suffit. Accepter aussi qu’il aide le Royaume-Uni par un contingent volontaire limité, sans engagement automatique pour l’avenir. Ne pas exiger le financement, le nombre de soldats, le mot compromis, les noms des groupes, la citation des documents ou l’ensemble des modalités; ces précisions enrichissent la réponse. Ne pas exiger que l’élève tire des détails financiers absents du dossier : le discours présenté mentionne uniquement les frais de transport. Tolérer les fautes de langue et les formulations simples. Si l’élève dit seulement qu’il envoie des soldats sans préciser le volontariat ou la limite de l’engagement, reconnaître cet élément et demander comment il limite cette participation. Ne pas accepter la conscription, une absence totale de participation ou l’engagement obligatoire dans toutes les guerres britanniques. Ne pas prétendre que le Canada déclare lui-même la guerre comme un État diplomatiquement indépendant en 1899. Le document 1 situe le conflit; il n’est pas un document à discriminer. Question courte de section A : sans ARP ni exigence de 150 mots.",
  historicalDocumentIds: LAURIER_BOER_WAR_COMPROMISE_DOCUMENTS.map(({ id }) => id),
  commonErrors: ["Affirmer que Laurier impose le départ des Canadiens par la conscription.", "Dire que Laurier refuse toute aide au Royaume-Uni.", "Transformer la décision de 1899 en obligation de participer à toutes les guerres futures de l’Empire."],
  distractors: [], operationId, sourceIds: sources.map(({ id }) => id), sourceCatalog: sources,
  rationale: "Section A, période 1896–1945, notion Statut du Canada dans l’Empire britannique, précision Guerre des Boers et compromis de Laurier. Un discours de Laurier explique rétrospectivement le choix des volontaires et la portée limitée de l’engagement; un récit contemporain de Mahan situe le déclenchement du conflit. Deux textes historiques de quatre phrases adaptés au secondaire 4. Les références précisent les traductions et les coupures sans alourdir les titres visibles. Réponse minimale centrée sur le volontariat, correction indulgente.",
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true, approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;
