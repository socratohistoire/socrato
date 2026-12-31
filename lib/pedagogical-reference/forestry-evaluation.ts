type Accompaniment = { criteria: readonly string[]; hint: string };
const GUIDES: Readonly<Record<string, Accompaniment>> = {
  "facteurs-regions-exploitation": {
    criteria: ["Identifier DEUX facteurs distincts : aménagement des cours d’eau/glissoires qui facilite le transport des billots, et demande américaine en bois de construction qui encourage l’expansion des coupes. Une formulation concise intégrant l’appui du plan (canal/glissoire à Hull) et du texte (besoins américains et recherche de bois plus loin) suffit; ne pas exiger des paragraphes causaux développés, les noms de toutes les rivières, des chiffres ou une citation. Le flottage et la glissoire relèvent du même facteur de transport, pas de deux facteurs indépendants. La rareté évoquée concerne les États-Unis, pas une disparition des forêts québécoises. Les lieux seuls ne nomment pas un facteur. Ne pas transformer la question en inventaire de toutes les causes de l’industrie forestière."],
    hint: "Observe ce qui facilite la circulation des billots sur le plan, puis ce que le texte dit du besoin de bois aux États-Unis. Quels deux facteurs en ressortent?",
  },
  "bois-equarri-bois-de-sciage": {
    criteria: ["Décrire UNE transformation en comparant début et suite de la période : du bois équarri vers une place croissante du bois de sciage, des planches ou des madriers. Une comparaison sur les débouchés caractéristiques (importance du marché britannique du bois équarri, puis développement du marché américain du bois scié), étayée par les deux documents, est aussi recevable. Ne pas exiger à la fois changement de produit et changement de marché, tous les montants, le nom d’Albany, les dates exactes ou une citation. La simple expression passage du bois équarri au bois de sciage suffit si elle signifie développement du second, sans disparition totale du premier. La photo de 1872 montre une coexistence, pas l’état exclusif de 1840. Le total des cinq provinces n’est pas le total du Québec. Deux produits nommés sans indication de changement restent partiels."],
    hint: "Compare le produit de la photographie et les produits vendus plus tard dans l’article. Qu’est-ce qui prend davantage de place dans l’industrie?",
  },
  "scieries-cours-eau": {
    criteria: ["Expliquer DEUX rôles distincts de l’eau : transporter/faire flotter les billots jusqu’aux scieries et fournir une force mécanique pour actionner les scies ou les moulins. Une phrase concise reliant chaque rôle à l’activité suffit, avec les faits des deux extraits intégrés à l’explication. Ne pas exiger le nom des entreprises, des lieux, le dispositif exact des chaînes, la puissance de 600 chevaux ou une citation. Les billots qui arrivent et le flottage désignent le même rôle de transport. L’énergie hydraulique décrite n’est pas la production d’électricité, et toutes les scieries ne sont pas hydrauliques : Caron décrit aussi un établissement à vapeur. Ne pas demander de rappeler cette nuance si l’élève ne généralise pas. Si un rôle est juste, le conserver et demander seulement l’autre."],
    hint: "Dans le premier extrait, suis le trajet des billots; dans le second, cherche ce qui fait fonctionner les scies. Pourquoi ces deux usages favorisent-ils ce lieu?",
  },
  "scieries-villages-saguenay": {
    criteria: ["Relier emplois forestiers → arrivée/installation de travailleurs et de familles → croissance des localités (maisons, occupation des lots, commerces ou services). Les deux liens suffisent. Exemples d’appuis possibles : familles venues chercher du travail chez Papineau, emplois et nouvelles maisons chez Pilote, ou localisation d’un établissement et du peuplement sur la carte. Ne pas imposer les trois documents, le nombre de 120 travailleurs, tous les métiers, toutes les scieries ou à la fois maisons, commerces et hôtel. Une comparaison spatiale sur la carte peut appuyer le lien, mais ne prouve pas à elle seule l’intention de chaque migrant ni l’activité de toutes les scieries en 1880. La région n’était pas inhabitée : il s’agit d’un peuplement colonial sur un territoire ancestral innu. Ne pas exiger cette précision supplémentaire si l’élève ne contredit pas les faits. Une simple liste emplois/maisons sans relation reste partielle."],
    hint: "Pourquoi les emplois attirent-ils des familles? Que faut-il construire ou développer lorsqu’elles s’installent près des établissements forestiers?",
  },
  "villes-americaines-bois-sciage": {
    criteria: ["Établir le lien besoins de construction des villes américaines en croissance → demande/débouché pour le bois scié → production ou expansion de l’exploitation au Québec. Une formulation concise avec des faits paraphrasés intégrés suffit : commandes de bois pour la construction et recherche de billots plus loin. Ne pas imposer un chiffre, une citation, le nom de New York, de la Manouane ou d’une essence, la réciprocité ou à la fois hausse des planches et expansion géographique. Un mécanisme correct ancré dans les situations documentées n’a pas besoin d’un commentaire séparé sur chaque texte. Ne pas inverser le sens de l’échange ni confondre bois de construction et pâte à papier. Les extraits ne donnent pas de statistiques de croissance urbaine et la rareté évoquée est américaine, pas l’épuisement total des forêts québécoises."],
    hint: "Les villes font construire davantage. De quel matériau ont-elles besoin et comment cette demande encourage-t-elle les scieries ou les coupes au Québec?",
  },
};
const PREFIX = "question:industrie-forestiere:";
export function forestryAccompaniment(questionId: string): Accompaniment | undefined {
  return questionId.startsWith(PREFIX) ? GUIDES[questionId.slice(PREFIX.length)] : undefined;
}
const REQUIRED: Readonly<Record<string, readonly string[]>> = {
  "scieries-villages-saguenay": [],
  "villes-americaines-bois-sciage": [],
};
export function forestryRequiredDocuments(questionId: string): readonly string[] | undefined {
  return questionId.startsWith(PREFIX) ? REQUIRED[questionId.slice(PREFIX.length)] : undefined;
}
export function forestryMonographSections(questionId: string): readonly string[] | undefined {
  if (!questionId.startsWith(PREFIX)) return undefined;
  return ["for-regions", "for-sawing"];
}
export const FORESTRY_ACCEPTANCE_RULES = [
  "Accepter les formulations équivalentes de quatrième secondaire. Évaluer seulement le nombre d’éléments et le lien demandés; les exemples du corrigé sont des alternatives et les nuances facultatives ne sont pas toutes des exigences. Un fait documentaire reformulé et intégré au raisonnement vaut un appui sans citation, titre ni numéro.",
  "Conserver les éléments justes des tours précédents et demander une seule correction essentielle à la fois. Accepter un complément limité à ce qui manque sans faire recopier l’ensemble. Orienter vers un passage ou un détail du plan, sans donner immédiatement tout le corrigé. Ces questions ne sont pas des développements de 150 mots et n’utilisent pas ARP.",
  "Distinguer ce qui est visible dans une image, une légende éditoriale et une affirmation d’auteur. Ne pas inventer de chiffre, de détail visuel ou de traité commercial. Nommer les documents par leur type, leur auteur ou un titre abrégé; les identifiants FOR ne correspondent pas aux numéros affichés.",
] as const;
