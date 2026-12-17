type Accompaniment = { criteria: readonly string[]; hint: string };
const GUIDES: Readonly<Record<string, Accompaniment>> = {
  "document-interpretation-001": {
    criteria: ["Expliquer l’agrandissement du Dominion avec deux ajouts exacts parmi Manitoba, Territoires du Nord-Ouest, Colombie-Britannique et Île-du-Prince-Édouard. Deux ajouts distincts suffisent, y compris Manitoba et Territoires du Nord-Ouest; ils constituent l’appui cartographique. Ne pas imposer les quatre provinces initiales, les dates exactes ou l’énumération complète. Ne pas présenter les territoires comme inhabités ni inclure Terre-Neuve en 1873."],
    hint: "Compare les espaces appartenant au Dominion sur les deux cartes. Quels deux territoires ou provinces s’y sont ajoutés?",
  },
  "document-interpretation-002": {
    criteria: ["Distinguer une priorité ou une crainte pour chacun des trois acteurs : centre puissant pour Macdonald, protection des affaires locales pour Cartier, crainte de la majorité ou de la centralisation pour Dorion. Un détail fidèle de chaque texte suffit comme appui, sans citation distincte si déjà intégré à la comparaison. Ne pas exiger toutes les compétences, tous les motifs ou une conclusion répétitive. Dorion s’oppose au projet soumis, pas nécessairement à toute forme de fédération."],
    hint: "Pour chaque auteur, qui devrait contrôler les affaires communes ou locales, et quel avantage ou risque en découle selon lui?",
  },
  "document-interpretation-003": {
    criteria: ["Identifier un chemin de fer reliant les colonies, ou nommer l’Intercolonial, suffit. Ne pas exiger le calendrier, les villes, une comparaison entre Annand et Fisher ni le nom exact de la ligne si le lien ferroviaire est clair. Annand est un opposant qui exprime une condition; son propos n’est pas une position unanime de la Nouvelle-Écosse."],
    hint: "Quel ouvrage de transport est demandé dans les deux prises de position?",
  },
  "question:gouvernement-responsable:document-interpretation-005": {
    criteria: ["Expliquer que les crises ministérielles et les désaccords entre les sections empêchent de gouverner durablement et poussent les anciens adversaires à s’allier pour sortir de l’impasse. Une reformulation fidèle du discours de Brown suffit. Une solution constitutionnelle ou la future fédération peut enrichir la réponse, mais n’est pas une précision obligatoire. Ne pas créer la Confédération dès 1864."],
    hint: "Dans le discours de Brown, quel problème persiste malgré les élections et pousse les adversaires à s’allier?",
  },
  "document-interpretation-004": {
    criteria: ["Expliquer les deux liens : les crises politiques poussent des adversaires à coopérer dans la Grande Coalition; cette coalition fait négocier et élaborer un projet fédéral qui conduit au Dominion. Un élément de chaque document doit soutenir la chaîne, mais une paraphrase des crises, de la coopération et des négociations suffit. Ne pas exiger tous les dirigeants, les dates, le nombre de résolutions ou les noms des deux conférences. Conserver un lien acquis et demander seulement l’autre lors d’une correction."],
    hint: "Quel problème pousse les adversaires à coopérer? Que leur gouvernement entreprend-il ensuite avec les autres colonies?",
  },
  "document-interpretation-005": {
    criteria: ["Expliquer une cause : besoin de relier les provinces et de faciliter leurs communications, consolidation de l’union ou respect de l’engagement envers les colonies maritimes. Un appui sur le tracé de la carte OU sur l’article de l’AANB suffit; ne pas imposer les deux. Établir ensuite une hausse du trafic de marchandises avec deux données pertinentes du tableau. Accepter des valeurs arrondies fidèles et toute paire montrant l’évolution, sans exiger les trois valeurs ni le calcul de 53 %. Les données ne prouvent pas une causalité exclusive, ni un trafic entièrement interprovincial. Le délai de six mois est facultatif et concerne le début des travaux."],
    hint: "Que faut-il relier selon la carte ou l’extrait? Compare ensuite deux lignes du tableau : quel changement économique observes-tu?",
  },
  "document-interpretation-006": {
    criteria: ["Relier une crainte d’invasion ou d’annexion américaine à une solution de défense commune par l’union. Deux documents au choix suffisent : caricature et Cartier, Cartier et Cauchon, ou caricature et Cauchon si l’union et le transport des troupes sont expliqués. Ne pas imposer les trois sources ni le chemin de fer lorsque la défense commune est déjà établie. Un détail visuel et une paraphrase d’argument sont recevables. Ne pas faire préciser spontanément toutes les limites satiriques si l’élève ne présente pas l’invasion comme une certitude."],
    hint: "Quelle menace les auteurs perçoivent-ils, et comment l’union pourrait-elle renforcer la protection des colonies? Choisis deux documents pertinents.",
  },
  "document-interpretation-007": {
    criteria: ["Identifier une crainte d’invasion ou d’annexion américaine et l’appuyer sur un détail de l’image, comme le personnage américain armé ou dominant face aux défenses coloniales. Ne pas exiger les noms de Lincoln, du Capitole, des personnages canadiens ou de la guerre de Sécession. Une perception de menace ne prouve pas une décision officielle d’invasion."],
    hint: "Compare la taille, les armes ou la position des personnages. Quelle menace cela suggère-t-il pour les colonies?",
  },
  "short-answer-001": {
    criteria: ["Expliquer que participer aux discussions n’équivaut pas à approuver ou rejoindre l’union, et que les deux colonies n’acceptent pas alors le projet. Cette réponse commune suffit sans détailler séparément le vote de chaque législature, les motifs de refus ou leurs dates ultérieures d’adhésion. Ne pas exiger leur absence à Charlottetown : Terre-Neuve participe à Québec, pas à Charlottetown."],
    hint: "Quelle différence y a-t-il entre discuter d’un projet et accepter d’y adhérer? Que dit le texte sur la décision des deux colonies?",
  },
  "union-federation-change": {
    criteria: ["Reconnaître deux paliers ou ordres de gouvernement, ou un fédéral et des provinciaux, suffit pour réussir. Ce changement constitue l’appui essentiel sur les schémas. Ne pas exiger la description avant/après, les noms des provinces ni une compétence ou une justification supplémentaire. Deux provinces seules ne signifient pas deux ordres; des provinces indépendantes et deux gouvernements fédéraux sont erronés."],
    hint: "Après 1867, les institutions sont-elles toutes au même niveau, ou distingues-tu deux ordres de gouvernement?",
  },
  "confederation-factors": {
    criteria: ["Expliquer deux liens : vulnérabilité militaire des colonies séparées vers défense commune par l’union; fin possible des avantages de réciprocité vers recherche de débouchés entre les colonies. Un fait fidèle de Cartier et un de Brown suffisent, sans date exacte ni citation. Nommer les facteurs sans expliquer leur intérêt pour l’union reste partiel. Ne pas transformer la fin du traité en interdiction totale du commerce, ni la crainte militaire en invasion certaine. Les nuances facultatives ne doivent être demandées que si l’élève les contredit."],
    hint: "Dans chaque texte, quel problème l’auteur anticipe-t-il et comment l’union lui permettrait-elle d’y répondre?",
  },
  "causes-politiques-economiques-development": {
    criteria: ["Pour les deux causes, repérer une affirmation répondant à la consigne, une raison reliant cette cause à la fédération et un fait précis du dossier qui appuie cette explication. Accepter une cause politique parmi instabilité, sécurité ou préservation des affaires locales, et une cause économique parmi nouveaux débouchés ou liaison ferroviaire. Un seul choix par catégorie suffit; ne pas exiger les six documents, toutes les causes ou une date pour chaque fait. Un changement de ministère nommé ou une transaction évoquée par Brown est un fait précis; répéter seulement l’instabilité ou l’intérêt du commerce ne suffit pas comme preuve. Des fonctions ARP peuvent se chevaucher dans une phrase. Chaque quote doit être un extrait exact et continu du texte de l’élève, jamais une réécriture du corrigé. Pour une correction locale, conserver les composantes justes et ne vérifier que la pièce manquante ou erronée et ses liens. Ne pas imposer de réécrire le texte complet. La cible de 150 mots est indicative, et l’accompagnement ARP est réservé à cette question de développement."],
    hint: "Pour chaque cause, vérifie ce que tu affirmes, pourquoi cela favorise la fédération et quel fait du dossier soutient ton explication.",
  },
};
export function aanbAccompaniment(questionId: string): Accompaniment | undefined {
  const prefix = "question:acte-de-l-amerique-du-nord-britannique:";
  // La question sur le discours de Brown conserve son identifiant antérieur au transfert.
  return GUIDES[questionId.startsWith(prefix) ? questionId.slice(prefix.length) : questionId];
}
export const AANB_ACCEPTANCE_RULES = [
  "Évaluer les obligations de la consigne et l’opération demandée; accepter les reformulations, synonymes et arrondis fidèles de quatrième secondaire. Les exemples du corrigé sont des alternatives, pas une liste entière à réciter.",
  "Une réserve historique sert à corriger une affirmation fausse, pas à créer une étape supplémentaire obligatoire. Quand tous les éléments essentiels sont justes, valider sans relance pour une nuance facultative.",
  "Conserver les acquis des tours précédents, cibler une seule correction locale à la fois et orienter vers un document effectivement associé. Ne pas donner immédiatement la réponse complète, inventer une source ou féliciter un fait faux.",
] as const;
