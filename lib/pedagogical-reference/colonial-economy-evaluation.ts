type Accompaniment = { criteria: readonly string[]; hint: string };

const GUIDES: Readonly<Record<string, Accompaniment>> = {
  "document-interpretation-001": {
    criteria: ["Une seule différence suffit. Accepter le passage du protectionnisme au libre-échange, la fin de la protection du blé canadien ou l’application du même tarif aux blés canadien et étranger au lieu de droits différents. Accepter une formulation simple comme le Royaume-Uni ne favorise plus les produits de sa colonie ou le blé étranger est désormais taxé comme le nôtre. L’élève peut exprimer le changement implicitement. Ne demander ni terme technique, ni chiffre, ni date, ni seconde idée. Si l’élève décrit seulement une situation sans changement, reconnaître le fait exact puis le guider vers la comparaison avec le blé étranger. Le droit sur le blé canadien reste à un shilling. La loi de 1846 uniformise les droits en 1849, sans les abolir complètement."],
    hint: "Comment le Royaume-Uni traite-t-il le blé canadien par rapport au blé étranger à chacune des deux périodes?",
  },
  "document-interpretation-002": {
    criteria: ["Relier la perte de l’avantage tarifaire sur le marché britannique aux difficultés des producteurs ou négociants canadiens, puis à la recherche d’un accès au marché américain. Une explication simple en termes de concurrence et de débouchés suffit : ne pas exiger les noms des négociateurs, les montants investis, les détails de la farine ou une date du futur traité. Une baisse des exportations peut être une conséquence vraisemblable, mais aucune quantité chiffrée n’est exigée. Les démarches de 1849 ne sont pas encore le traité signé en 1854."],
    hint: "Dans le premier document, qu’arrive-t-il aux entreprises qui comptaient sur l’avantage britannique? Comment les discussions du second document cherchent-elles à répondre à cette difficulté?",
  },
  "document-interpretation-003": {
    criteria: ["Relier la reconnaissance britannique des Confédérés comme partie au conflit à la détérioration des relations avec les États-Unis, puis au refus américain de maintenir le traité dans sa forme existante. Accepter une reformulation simple de la perception américaine d’un avantage accordé aux Confédérés. Ne pas exiger le terme juridique belligérant ni la date de 1866. Une alliance officielle ou la reconnaissance d’un État confédéré indépendant sont des affirmations différentes et erronées. Ne pas demander d’énumérer les autres causes si l’élève n’affirme pas une cause unique."],
    hint: "Dans la dépêche, quel geste britannique nuit aux relations avec les États-Unis? Comment le gouvernement américain relie-t-il cette situation à la poursuite de la réciprocité?",
  },
  "document-interpretation-004": {
    criteria: ["Constater une hausse et la soutenir par deux valeurs : au moins une de 1853–1854 et une de 1855–1856. Toute paire prise de part et d’autre de l’entrée en vigueur est recevable. Accepter environ 2 millions contre 4 millions de livres, ou d’autres arrondis fidèles, sans exiger les quatre valeurs ni un calcul de pourcentage. Un doublement est approximatif. Les valeurs concernent les produits visés par le traité et sont exprimées en livres, pas en dollars actuels. La question demande une comparaison, pas de prouver une causalité unique ni d’énumérer d’autres causes."],
    hint: "Choisis une barre avant l’entrée en vigueur et une après. Quelles sont leurs valeurs et dans quel sens ont-elles changé?",
  },
  "document-interpretation-005": {
    criteria: ["Un détail par auteur suffit. Pour le Bureau de commerce de Québec, exiger une conséquence concrète de l’abolition qui explique son inquiétude. Accepter la perte de la préférence tarifaire, une concurrence accrue sur le marché britannique ou un rapprochement commercial avec les États-Unis. Le simple constat de son inquiétude est partiel, sans erreur. Pour Cobden, accepter son souhait d’une abolition immédiate, son appui au projet de Peel ou sa demande de ne pas l’entraver. L’opinion publique britannique seule ne démontre pas son point de vue personnel. Accepter un contraste implicite clair. Ne pas réclamer de citation, de seconde conséquence ou de motif économique absent de sa lettre."],
    hint: "Quelle conséquence de l’abolition explique la réaction du Bureau de commerce de Québec?",
  },
  "document-interpretation-006": {
    criteria: ["Expliquer que certains produits naturels ou agricoles peuvent désormais être échangés entre la Province du Canada et les États-Unis sans droits de douane. Accepter une phrase courte, même sans réciter les trois produits de la carte; un exemple est facultatif. Un seul produit comme le blé désormais exempté de droits à la frontière suffit aussi, sans autre catégorie ni mention des deux sens. Identifier seulement un produit reste incomplet. La date du changement n’est pas demandée : ne pas exiger 1855 et ne pas confondre la mention du traité de 1854 avec une affirmation sur son entrée en vigueur. Le libre-échange intégral et la suppression de tous les tarifs sont erronés."],
    hint: "Sur la carte, observe la mention qui accompagne les produits et les flèches. Quelle règle commerciale change pour ces produits?",
  },
};

export function colonialEconomyAccompaniment(questionId: string): Accompaniment | undefined {
  if (!questionId.startsWith("question:economie-coloniale:")) return undefined;
  return GUIDES[questionId.slice("question:economie-coloniale:".length)];
}

export const COLONIAL_ECONOMY_ACCEPTANCE_RULES = [
  "Les éléments explicitement demandés dans la question déterminent la réussite. Accepter les synonymes, les formulations de quatrième secondaire et les arrondis fidèles; ne pas transformer les exemples du corrigé en liste obligatoire.",
  "Pour une réponse partielle, préserver les constats justes et demander une seule correction ou précision manquante à la fois en orientant vers le document pertinent. Ne pas redemander l’ensemble de la réponse ni fournir immédiatement les faits manquants.",
  "Les références aux produits et aux règles des documents constituent un appui documentaire sans numéro de document ni citation littérale. Ne pas féliciter un fait faux et ne pas attribuer aux documents des informations absentes.",
] as const;
