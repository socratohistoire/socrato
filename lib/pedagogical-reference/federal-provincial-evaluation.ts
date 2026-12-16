type Accompaniment = { criteria: readonly string[]; hint: string };
const GUIDES: Readonly<Record<string, Accompaniment>> = {
  "001": {
    criteria: ["Comparer une cause commune et le contexte propre à chaque résistance. Accepter la défense des droits politiques ou le manque de consultation/représentation : gouvernement imposé sans consentement lors du transfert en 1869, puis libertés ou gouvernement responsable refusés et pétitions en 1885. Ne pas imposer le foncier comme seule cause commune, car ces extraits développent surtout des griefs politiques. Une information fidèle de chaque texte suffit, sans comparer les moyens ni les issues."],
    hint: "Que reprochent les deux textes au gouvernement canadien? Distingue ensuite le transfert du territoire des revendications formulées après ce transfert.",
  },
  "002": {
    criteria: ["Présenter Mercier comme opposé à l’exécution et le propos de Dowd comme la justifiant, avec un détail de chaque extrait. Un mot comme victime ou martyr et l’idée qu’il a mérité son sort suffisent, sans citation littérale, nom exact des auteurs ou conclusion répétitive. Le premier texte est un discours de Mercier, pas La Presse. La gravure sert à situer, pas à prouver le jugement d’un auteur; ne pas réclamer une analyse de la gravure en plus des deux points de vue."],
    hint: "Dans chaque texte, relève un mot qui valorise ou condamne Riel. Quelle position sur l’exécution ce choix exprime-t-il?",
  },
  "003": {
    criteria: ["Nommer la création ou l’entrée du Manitoba dans le Canada suffit. Cette reformulation de la loi est déjà un indice documentaire; ne pas exiger une citation supplémentaire, la date de 1870, le 15 juillet ou la liste des institutions. Cinquième province est une formulation équivalente si le Manitoba est nommé. Ne pas demander de justifier l’exclusion du document ferroviaire."],
    hint: "Quelle nouvelle unité politique la loi de 1870 crée-t-elle à l’intérieur du Canada?",
  },
  "004": {
    criteria: ["Relier le grief scolaire catholique à une demande de protection fédérale, puis à la tension avec l’autonomie provinciale en éducation. Trois liens expliqués brièvement suffisent, sans numéro d’article, nom de tribunal, citation ou récit détaillé des procès. Le jugement que les écoles publiques prolongent les écoles protestantes est celui de Taché. Ne pas demander spontanément de préciser toutes les limites confessionnelles si la réponse ne confond pas ces droits avec une garantie linguistique universelle. L’éducation ne devient pas fédérale et appel réparateur et désaveu sont distincts."],
    hint: "Quel grief amène Taché à demander l’intervention fédérale? Pourquoi cette demande touche-t-elle l’autonomie de la province?",
  },
  "005": {
    criteria: ["Identifier le réseau public non confessionnel OU le retrait de financement public aux écoles catholiques suffit. Le fait paraphrasé de l’extrait fournit l’appui; ne pas imposer les deux formulations, les habits religieux ou une explication supplémentaire de l’opposition. Ne pas valider une interdiction générale de toute école catholique privée ou du français."],
    hint: "Dans le texte, quel caractère les écoles publiques doivent-elles avoir, et quelles écoles perdent alors l’accès à l’argent public?",
  },
  "006": {
    criteria: ["Expliquer un changement (concession religieuse OU linguistique sous conditions) et une continuité (réseau public maintenu OU écoles séparées financées publiquement non rétablies), avec un élément de chaque discours. Ne pas exiger les deux concessions, les seuils numériques, une citation ni le rétablissement du français comme langue officielle générale. Préserver l’élément juste et demander seulement le changement ou la continuité manquante."],
    hint: "Quel gain Laurier présente-t-il? Quel retour à l’ancien système Greenway dit-il avoir refusé?",
  },
  "007": {
    criteria: ["Donner une différence documentaire entre une recette fédérale et une provinciale et une similitude : les deux peuvent taxer directement ou percevoir des revenus de leurs biens/services. Une différence et une similitude suffisent sans chiffres ni liste complète. Les douanes contre les revenus forestiers sont un exemple, pas la seule combinaison possible. Le fédéral peut taxer directement; la subvention fédérale est versée aux provinces et n’est pas une recette commune aux deux ordres."],
    hint: "Compare une recette propre à chaque colonne, puis cherche une catégorie de recettes qu’elles ont en commun.",
  },
  "008": {
    criteria: ["Expliquer un message politique cohérent avec deux indices visuels interprétés. Accepter soit l’espoir d’un règlement négocié (pelles de compromis/conciliation, tombe ou épitaphe), soit l’ironie d’un enterrement prématuré (fosse vide, restes encore à préparer). Ne pas exiger ces deux lectures ensemble, tous les objets ou les noms des deux dirigeants. Deux pelles portant des termes différents peuvent fournir deux indices si leur sens est expliqué. Le dessin d’octobre précède l’accord de novembre; rappeler cette limite seulement si l’élève affirme que le règlement est déjà réalisé."],
    hint: "Que symbolisent les outils et la tombe? Relie deux indices à la façon dont les dirigeants cherchent à régler le conflit.",
  },
  "009": {
    criteria: ["Nommer deux causes distinctes : problème foncier (colons, vente/occupation ou arpentage) et échec des pétitions/démarches pacifiques. Une courte énumération suffit sans dates ou citations. Arpentage et arrivée des colons ne comptent pas ici comme deux causes séparées. Si l’exécution de Riel est donnée comme cause, signaler clairement qu’elle est postérieure au soulèvement; conserver toute cause juste et demander seulement la seconde. Les documents utiles sont la déclaration de Riel et la pétition; ne pas exiger d’expliquer le rejet des deux autres documents."],
    hint: "Après le problème des terres, quelle démarche les Métis disent-ils avoir tentée auprès du gouvernement sans obtenir satisfaction?",
  },
  "010": {
    criteria: ["Nommer une revendication politique d’autonomie ou de retrait du désaveu et une revendication financière de hausse des subventions suffit. Ne pas exiger une explication causale, le nom des délégués, l’analyse des trois documents ou les mécanismes de contrôle judiciaire. Les demandes n’équivalent pas à des réformes déjà appliquées ni à l’indépendance des provinces."],
    hint: "Distingue ce que les provinces réclament pour leurs pouvoirs de ce qu’elles demandent pour leurs ressources financières.",
  },
  "011": {
    criteria: ["Expliquer que le fédéral peut priver d’effet une loi provinciale, ce qui limite la liberté de décision ou l’autonomie de la province dans ses domaines. Ce lien appuyé sur le pouvoir de veto et les compétences provinciales suffit; ne pas exiger le numéro des articles, tous les domaines ou le tribunal proposé par le Globe. Le désaveu est un pouvoir constitutionnel distinct de l’invalidation judiciaire; l’opposition n’abolit pas ce pouvoir en 1887."],
    hint: "Que devient la décision d’une législature si Ottawa désavoue sa loi? Pourquoi cela pose-t-il un problème dans un domaine provincial?",
  },
  "012": {
    criteria: ["Comparer un résultat institutionnel en 1870 (Manitoba, représentation ou législature) à une mobilisation ou opposition politique au fédéral après 1885. Un détail de la loi et un du discours de Mercier suffisent. Sa critique de Macdonald est un appui pertinent : ne pas exiger l’appel à briser une alliance, absent de l’extrait visible. La mort de Riel seule ne montre pas encore une conséquence politique. Le document ferroviaire reste facultatif et à écarter sans justifier son rejet."],
    hint: "Compare ce que la loi de 1870 crée à la réaction politique exprimée par Mercier après 1885. Qui critique-t-il?",
  },
  "013": {
    criteria: ["Relier responsabilités/dépenses supplémentaires, ressources ou allocations jugées insuffisantes et demande d’aide fédérale accrue. Un passage fidèle de chaque document suffit sans chiffres ni énumération exhaustive. La croissance démographique est une explication complémentaire possible, pas obligatoire. Les provinces ont des revenus propres et ne réclament pas la péréquation moderne; la résolution exprime une demande, pas un versement déjà accordé."],
    hint: "Les provinces disent-elles pouvoir financer toutes leurs dépenses avec leurs ressources? Quel lien établissent-elles avec leur demande à Ottawa?",
  },
  "015": {
    criteria: ["Opposer la province/institutions négociées en 1870 à la poursuite judiciaire de Riel en 1885, appuyée sur son adresse au jury qui met sa liberté et sa vie en jeu. Une différence et un élément de chaque texte suffisent. Ne pas exiger que le discours prononcé au procès prouve une exécution ultérieure, ni réclamer à la fois Batoche, le procès et la pendaison. Défaite et exécution correctement situées par la mise en contexte sont aussi recevables. Ne pas demander la mobilisation politique exigée dans une autre question, document-interpretation-012."],
    hint: "Quelle institution la loi crée-t-elle en 1870? Dans quelle situation politique et judiciaire Riel se trouve-t-il lorsqu’il s’adresse au jury?",
  },
  "017": {
    criteria: ["Opposer refus d’une intervention fédérale directe dans la crise du Nouveau-Brunswick et négociation d’une entente avec le Manitoba. Une action de chaque côté et la différence suffisent; ne pas exiger les dates, le détail des concessions, toutes les étapes judiciaires ou les seuils scolaires. Le refus de Macdonald n’est pas nécessairement une approbation de la réforme; le compromis n’est ni un désaveu ni une prise en charge fédérale de l’éducation."],
    hint: "Compare le refus d’intervention exprimé dans la lettre à la démarche commune prévue dans l’entente. Qu’est-ce qui change dans l’action fédérale?",
  },
  "018": {
    criteria: ["Expliquer des pressions politiques opposées et le risque de mécontenter une partie du pays, avec deux symboles visuels reliés au dilemme et aux divisions évoquées dans les extraits. Accepter deux parmi directions des chevaux, inscriptions anglaise/française, équilibre de Macdonald, Riel sur ses épaules. Ne pas exiger tous les indices ni de réciter les arguments officiels avant d’expliquer le dilemme. Le souvenir de la décision de laisser la peine suivre son cours peut appuyer l’explication mais n’ajoute pas un troisième indice visuel. Ne pas attribuer une opinion unique à tous les francophones ou anglophones; le dessin précède l’exécution."],
    hint: "Que représentent les chevaux qui s’éloignent et l’équilibre de Macdonald? Quel risque politique cette position fait-elle comprendre?",
  },
  "019": {
    criteria: ["Expliquer le motif de défendre ensemble l’autonomie provinciale face aux interventions fédérales, puis nommer deux revendications : retrait du désaveu et hausse des subventions. Ne pas exiger une explication distincte du lien entre chaque revendication et un problème ni les détails de procédure. Une répétition du thème autonomie sans motif ou une seule revendication reste partielle. Mercier veut préserver les institutions fédérales, pas séparer le Québec."],
    hint: "Quel conflit Mercier veut-il éviter entre les deux ordres? Distingue ensuite les deux changements politique et financier réclamés dans les résolutions.",
  },
  "020": {
    criteria: ["Opposer centre fort chez Macdonald et autonomie provinciale chez les délégués, avec un détail fidèle de chaque texte. Une différence centrale suffit; ne pas exiger une conclusion répétitive ni la mention spontanée de toutes les nuances sur l’identité provinciale. Les résolutions sont collectives sous présidence de Mowat, pas un discours personnel. Aucun des deux camps ne réclame la suppression de l’autre ordre."],
    hint: "Quel ordre Macdonald veut-il renforcer? Quel pouvoir fédéral les délégués cherchent-ils à retirer pour protéger les provinces?",
  },
  "021": {
    criteria: ["Relier une recette fédérale effectivement perçue, une ressource provinciale et une dépendance possible envers les transferts si les revenus propres ne suffisent pas aux responsabilités. Une recette de chaque tableau suffit sans montant exact; les arrondis fidèles sont recevables. Ne pas imposer douane ET accise ni toutes les ressources provinciales. Ne pas conclure à une dépendance totale de toutes les provinces ou à l’absence de pouvoir fiscal provincial. Les chiffres d’avril 1868 sont mensuels."],
    hint: "Compare une recette d’Ottawa aux ressources des provinces. Si celles-ci ne suffisent pas, vers qui les provinces doivent-elles se tourner?",
  },
  "022": {
    criteria: ["Une ressemblance liée aux écoles catholiques, à leur financement ou à la protection confessionnelle et une différence documentaire juste suffisent. Accepter le contraste retrait de financement au Nouveau-Brunswick / garanties et recours manitobains, mais aussi une différence correcte de dates, de territoire ou de cadre légal. Ne pas imposer l’analyse de tous les recours ni déduire du texte manitobain de 1870 la réforme de 1890 qu’il ne raconte pas. Les droits religieux ne sont pas automatiquement des droits linguistiques."],
    hint: "Quel enjeu scolaire ou religieux se retrouve dans les deux textes? Quel aspect du territoire, de la date ou des règles diffère?",
  },
};
const PREFIX = "question:relations-federales-provinciales:document-interpretation-";
export function federalProvincialAccompaniment(questionId: string): Accompaniment | undefined {
  if (!questionId.startsWith(PREFIX)) return undefined;
  return GUIDES[questionId.slice(PREFIX.length)];
}
const REQUIRED_DOCUMENTS: Readonly<Record<string, readonly string[]>> = {
  "002": ["RFP-T-004", "RFP-T-029"],
  "003": ["RFP-T-005"],
  "009": ["RFP-T-010", "RFP-T-021"],
  "012": ["RFP-T-005", "RFP-T-004"],
};
export function federalProvincialRequiredDocuments(questionId: string): readonly string[] | undefined {
  return questionId.startsWith(PREFIX) ? REQUIRED_DOCUMENTS[questionId.slice(PREFIX.length)] : undefined;
}
export const FEDERAL_PROVINCIAL_ACCEPTANCE_RULES = [
  "Évaluer la consigne réelle et accepter les formulations équivalentes de quatrième secondaire. Un fait peut être paraphrasé sans numéro de document ni citation littérale. Les exemples du corrigé et les réserves historiques ne sont pas tous des éléments obligatoires.",
  "Ne pas exiger de nommer ou justifier un document distracteur. Distinguer le jugement d’un acteur, ce qui est visible dans une image et ce qui est connu par sa mise en contexte. Une nuance facultative ne doit pas bloquer une réponse complète qui ne la contredit pas.",
  "Préserver les acquis des tours précédents et demander une seule correction essentielle à la fois, sans faire réécrire l’ensemble. Orienter vers les documents réellement associés sans donner immédiatement une réponse modèle. Ne pas féliciter un fait faux. Ces questions courtes n’utilisent pas ARP.",
] as const;
