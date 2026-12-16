type Accompaniment = { criteria: readonly string[]; hint: string };
const GUIDES: Readonly<Record<string, Accompaniment>> = {
  "document-interpretation-001": {
    criteria: ["Comparer un avantage pour le manufacturier (ventes, production ou marché protégé) à un coût ou une dépendance pour l’agriculteur des Prairies. Un fait fidèle de chaque texte suffit, comme les machines vendues au Manitoba et le tribut dénoncé par Laurier. Ne pas exiger toutes les conséquences, une citation littérale ou une conclusion répétitive. Les positions sont politiques; le tarif n’est ni une subvention directe ni une interdiction totale de toute importation."],
    hint: "Compare le nouveau marché décrit par Tilley au tribut dénoncé par Laurier : qui bénéficie de la protection et qui en supporte le coût?",
  },
  "document-interpretation-002": {
    criteria: ["Relever baisse des prix agricoles et hausse des montants associés aux faillites en les appuyant chacune sur deux données chronologiques pertinentes de son tableau. Accepter les arrondis fidèles et d’autres paires montrant ces tendances, sans imposer les seuls points de 1873 et 1879 ni un calcul de pourcentage. Les montants des faillites ne sont pas des nombres d’entreprises, et leur hausse n’est pas continue chaque année. Le tableau de 1929–1933 est à écarter sans demander à l’élève d’en justifier le rejet."],
    hint: "Compare deux prix dans le tableau agricole et deux montants dans celui des faillites : quelles tendances de la crise en ressortent?",
  },
  "document-interpretation-003": {
    criteria: ["Relier les trois composantes dans un mécanisme cohérent : tarif protecteur et ventes canadiennes; appui public au chemin de fer; accès ou transport agricole favorisant la colonisation; habitants de l’Ouest comme marché pour les produits canadiens acheminés par rail. Un élément fidèle de chaque document suffit. Ne pas exiger un ordre linéaire tarifs puis rail puis colonisation, car les sources ne prouvent pas que le tarif crée directement le projet ferroviaire. Les montants, distances et la liste complète de marchandises sont facultatifs; argent OU terres suffit pour l’appui public."],
    hint: "Relie la protection des fabricants, l’aide au rail et l’avantage d’une terre près d’une gare. Quel marché les nouveaux colons forment-ils?",
  },
  "document-interpretation-004": {
    criteria: ["Identifier l’offre ou l’attribution de terres, expliquer qu’elle attire des colons agricoles dans l’Ouest, et donner un indice de l’affiche. Un indice parmi fermes gratuites, 160 acres, lieux de l’Ouest ou scènes agricoles suffit. L’indice peut être intégré à l’explication sans les mots je vois ou l’affiche montre. La réponse « L’offre de 160 acres sert à attirer des colons agricoles au Manitoba et dans l’Ouest » contient déjà la mesure, le but et l’appui visible : la valider entièrement sans réclamer un autre détail ni une citation de l’affiche. Ne pas exiger les conditions de résidence/mise en valeur, les trois régions ou le nombre exact d’acres si la réponse n’affirme pas une gratuité définitive sans condition. Les terres ne sont pas des territoires inhabités."],
    hint: "Quel avantage l’affiche offre-t-elle aux futurs agriculteurs, et dans quelle partie du Canada veut-elle les attirer?",
  },
  "document-interpretation-005": {
    criteria: ["Deux raisons parmi relance des industries en difficulté, protection contre l’écoulement des surplus étrangers, développement des échanges interprovinciaux et recherche de réciprocité suffisent. Une paraphrase précise des objectifs et de leur problème économique est recevable sans exiger les quatre raisons ou une citation. Le texte de 1878 formule des objectifs, pas des résultats déjà garantis; le discours de 1865 est à discriminer sans devoir expliquer son rejet."],
    hint: "Dans l’extrait des années 1870, distingue deux problèmes ou objectifs économiques auxquels la proposition de Macdonald doit répondre.",
  },
  "document-interpretation-006": {
    criteria: ["Expliquer que le rail favorise l’établissement ou la production agricole dans l’Ouest et relie cette population au marché intérieur. Un flux documentaire précis suffit : grain de l’Ouest vers les marchés de l’Est OU produits manufacturés de l’Est vers les consommateurs de l’Ouest. Ne pas exiger les deux flux si peuplement, échange et marché intérieur sont déjà reliés. Le courrier militaire n’est pas une preuve du mécanisme commercial et ne doit pas être commenté en plus."],
    hint: "Dans le discours sur les échanges, quel lien y a-t-il entre les nouveaux habitants de l’Ouest et les marchandises qui circulent par train?",
  },
  "document-interpretation-007": {
    criteria: ["Comparer une fonction économique (échanges, débouchés, vente du grain OU des produits manufacturés) et une fonction territoriale (liaison de l’Ouest ou de la Colombie-Britannique au reste du pays), avec un appui de chaque texte. Une différence claire suffit sans répéter une conclusion, citer les deux flux économiques ou nommer tous les lieux. Macdonald prévoit une meilleure unité territoriale, pas l’entrée de la Colombie-Britannique seulement lors de l’achèvement du rail."],
    hint: "Distingue ce que le rail change pour les ventes et ce qu’il change pour la liaison des régions du Dominion.",
  },
  "document-interpretation-008": {
    criteria: ["Relier les quatre éléments du projet : difficultés de la crise vers protection du marché canadien; aide publique au rail vers accès aux terres ou au transport; colonisation vers production ou consommation et intégration à l’économie canadienne. Un élément de chaque document suffit sans somme exacte, calcul statistique, nombre d’acres, distances ou liste complète de marchandises. L’aide en argent OU en terres peut suffire. Ne pas imposer une chronologie unique ni prétendre que tous les projets sont créés par la même loi de 1879."],
    hint: "Quels problèmes la protection vise-t-elle? Comment le rail et l’établissement de colons agrandissent-ils ensuite le marché canadien?",
  },
  "document-interpretation-009": {
    criteria: ["Décrire un objectif économique (protéger ventes, production ou emploi canadiens) et un objectif territorial OU démographique (relier ou peupler l’Ouest). Un indice visible pour chacun, donc deux au total, suffit : mur ou profits dans la caricature, puis dernier crampon OU locomotive d’un océan à l’autre OU offre de terres. Ne pas exiger les trois images ou l’intégration et le peuplement ensemble. Un indice doit être interprété, pas simplement nommé. Les images promotionnelles expriment un but et ne prouvent pas un succès uniforme."],
    hint: "Quel objectif le mur de la caricature suggère-t-il? Choisis ensuite un indice du rail ou de l’offre de terres pour expliquer un second objectif.",
  },
  "developpement-manufactures-peuplement": {
    criteria: ["Repérer deux ensembles ARP : une affirmation sur le tarif, une raison liant le renchérissement des importations ou leur concurrence réduite aux ventes canadiennes, et un fait précis du dossier; puis une affirmation sur le soutien ou la construction du rail, une raison reliant le transport à une installation agricole plus accessible ou viable, et un fait précis du dossier. Un exemple comme les achats de machines canadiennes au Manitoba ou l’économie de transport près des gares est une preuve précise même sans chiffre ni citation. Les montants de l’aide et les distances peuvent aussi servir, mais aucun chiffre exact n’est obligatoire. Les terres gratuites seules ne remplacent pas le rôle du transport demandé. Ne pas exiger les cinq documents, toutes les mesures ou toutes les formes d’aide. Chaque quote doit reproduire un passage exact et continu du texte de l’élève; plusieurs fonctions peuvent se chevaucher dans une phrase. Conserver chaque composante juste lors d’une correction locale, corriger seulement l’élément ou le lien erroné et ne pas imposer de recopier le texte entier. La cible de 150 mots est indicative; ARP est réservé à ce développement."],
    hint: "Pour chaque volet, vérifie la mesure que tu affirmes, la raison qui explique son effet et le fait du dossier qui la prouve.",
  },
};
const PREFIX = "question:politique-nationale:";
export function nationalPolicyAccompaniment(questionId: string): Accompaniment | undefined {
  return questionId.startsWith(PREFIX) ? GUIDES[questionId.slice(PREFIX.length)] : undefined;
}
const REQUIRED_DOCUMENTS: Readonly<Record<string, readonly string[]>> = {
  "document-interpretation-002": ["PN-S-001", "PN-S-002"],
  "document-interpretation-005": ["PN-T-005"],
  "document-interpretation-006": ["PN-T-006"],
  "document-interpretation-009": ["PN-I-002"],
  "developpement-manufactures-peuplement": [],
};
export function nationalPolicyRequiredDocuments(questionId: string): readonly string[] | undefined {
  return questionId.startsWith(PREFIX) ? REQUIRED_DOCUMENTS[questionId.slice(PREFIX.length)] : undefined;
}
export const NATIONAL_POLICY_ACCEPTANCE_RULES = [
  "Évaluer seulement les éléments demandés et accepter les reformulations de quatrième secondaire, les synonymes et les données arrondies fidèles. Un fait documentaire peut être paraphrasé sans citation ni numéro de document. Les exemples du corrigé sont des choix, pas une liste entière à réciter.",
  "Ne pas transformer une réserve historique en obligation supplémentaire lorsque l’élève ne la contredit pas. Distinguer objectifs annoncés et résultats observés, discours partisan et fait, publicité et expérience réelle. Ne pas demander de justifier le rejet d’un distracteur.",
  "Conserver les acquis des tours précédents et demander une seule correction essentielle à la fois, en orientant vers un document associé. Ne pas réclamer une réécriture entière, inventer une source ou féliciter une affirmation fausse. Les questions courtes n’utilisent pas ARP.",
] as const;
