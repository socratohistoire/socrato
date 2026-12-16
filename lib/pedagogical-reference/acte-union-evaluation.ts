import { sectionCPlanColumns } from "../student-learning-session/section-c-writing-plan.ts";

type Accompaniment = { criteria: readonly string[]; hint: string };

// Seuils propres aux consignes : les exemples du corrigé ne sont pas tous obligatoires.
const GUIDES: Readonly<Record<string, Accompaniment>> = {
  "001": {
    criteria: ["Relier une revendication patriote, son refus par Russell et la résistance évoquée par Papineau à la radicalisation qui contribue aux Rébellions. Une seule revendication correctement reliée suffit; ne pas demander les trois revendications ni l’expression exacte « moyens parlementaires ». Ne pas exiger d’énumérer d’autres causes lorsque l’élève ne prétend pas que Russell est la cause unique."],
    hint: "Compare une demande du document 1 à la réponse du document 2. Dans le document 3, quelle réaction Papineau propose-t-il devant ce refus?",
  },
  "short-answer-001": {
    criteria: ["Nommer la Province du Canada suffit. Accepter également Canada-Uni ou Canada uni, appellation courante du même territoire. Une appellation seule est recevable; ne pas imposer une phrase complète ni une explication. Canada seul est trop vague; Dominion ou fédération de 1867 sont erronés."],
    hint: "Quel nom porte la colonie qui réunit les deux anciens Canadas à partir de 1841?",
  },
  "short-answer-002": {
    criteria: ["Répondre non et justifier soit par l’obtention du gouvernement responsable en 1848, soit par un exécutif encore dirigé par le gouverneur sans obligation de conserver la confiance des élus. Ces justifications sont des alternatives; ne pas exiger les deux."],
    hint: "Distingue la recommandation de Durham de ce que la loi accorde immédiatement. Quand les ministres doivent-ils effectivement conserver l’appui des élus?",
  },
  "short-answer-003": {
    criteria: ["Comparer les populations et les dettes à l’aide d’au moins une donnée de chaque tableau, puis expliquer que le Haut-Canada, moins peuplé mais beaucoup plus endetté, bénéficie du paiement désormais commun de sa dette. Accepter les chiffres arrondis fidèles et les écarts relatifs justes; ne pas imposer la récitation des quatre chiffres."],
    hint: "Quelle colonie est la plus peuplée? Laquelle est la plus endettée? Qui participera maintenant au remboursement de cette dette?",
  },
  "short-answer-004": {
    criteria: ["Deux motifs distincts tirés de La Fontaine suffisent : absence de consentement, représentation insuffisante, recul officiel du français ou partage d’une dette non contractée par le Bas-Canada. Aucun chiffre ni aucune citation ne sont exigés. La menace d’assimilation peut être acceptée comme interprétation si elle est reliée à une de ces critiques, mais elle ne constitue pas un cinquième motif directement nommé dans l’extrait."],
    hint: "Dans le document 1, distingue ce que La Fontaine critique dans la manière d’imposer l’Union de ce qu’il critique dans ses dispositions. Quel second motif peux-tu relever?",
  },
  "short-answer-005": {
    criteria: ["Associer 1840 à l’adoption de la loi et 1841 à son entrée en vigueur suffit. Accepter « votée », « adoptée », « commence à s’appliquer » ou « mise en place ». Ne pas exiger le nom du Parlement, les dates précises ni le nom de la nouvelle colonie."],
    hint: "Quelle différence y a-t-il entre adopter une loi et la mettre en application? Associe ensuite chaque étape à son année.",
  },
  "short-answer-007": {
    criteria: ["Accepter que le français perd son statut officiel dans les documents parlementaires ou, de façon équivalente, que seul le texte anglais fait foi. Le contexte parlementaire peut être implicite. La mention des traductions, l’année et le numéro d’article sont facultatifs. Si l’élève parle d’une interdiction totale du français, signaler seulement cette généralisation et le renvoyer au passage sur les traductions."],
    hint: "Quelle valeur la loi accorde-t-elle à la traduction française d’un document du Parlement ?",
  },
  "document-interpretation-002": {
    criteria: ["Accepter le passage de deux législatures à une seule ou une formulation simple comme « Désormais, les deux Canadas font leurs lois ensemble ». Une législature commune suffit, sans exiger le nom du territoire, une date ni une description du gouvernement. Si l’élève indique seulement que les colonies sont réunies, reconnaître cet acquis et demander ce qui change pour les lois."],
    hint: "Dans l’extrait, que doivent désormais faire ensemble les deux anciennes colonies sur le plan législatif ?",
  },
  "document-interpretation-003": {
    criteria: ["Indiquer que Russell est favorable à l’Union et La Fontaine opposé, puis donner un argument documentaire pertinent pour chacun. Un seul argument par auteur suffit. Ne pas exiger une phrase finale répétant leur opposition. Si un argument manque, conserver les positions et l’argument déjà justes; demander seulement l’autre."],
    hint: "Dans chaque texte, distingue la position de l’auteur de la raison qu’il donne pour la défendre.",
  },
  "document-interpretation-004": {
    criteria: ["Montrer l’union législative recommandée puis appliquée et la responsabilité ministérielle recommandée mais non immédiatement accordée. La reformulation des dispositions et des recommandations constitue l’appui documentaire; ne pas exiger un numéro d’article, une citation ni la date de 1848."],
    hint: "Compare le Parlement commun proposé dans le document 1 à la loi du document 3, puis la confiance des ministres dans le document 2 à leur nomination dans le document 4.",
  },
  "document-interpretation-005": {
    criteria: ["Relier l’égalité de représentation (42 députés par section, ou même nombre de sièges) à l’inégalité des dettes et à leur paiement commun. Relever une information précise de chaque document suffit. Accepter les montants arrondis ou un rapport de grandeur fidèle; ne pas ajouter la comparaison des populations, absente des documents associés."],
    hint: "Dans le schéma, compare le poids des deux sections à l’Assemblée; dans le tableau, compare ce qu’elles doivent avant la mise en commun.",
  },
  "document-interpretation-006": {
    criteria: ["À l’aide d’une donnée de dette et d’une donnée de population, expliquer que le Bas-Canada plus peuplé et moins endetté doit participer au paiement de la dette plus élevée du Haut-Canada, ce qui peut paraître injuste. Accepter les données arrondies; ne pas exiger tous les chiffres ni présenter le partage comme une annulation."],
    hint: "Compare la dette du document 1 et la population du document 2. Pourquoi les habitants de la colonie la moins endettée pourraient-ils contester le nouveau partage?",
  },
  "document-interpretation-007": {
    criteria: ["Expliquer un argument favorable à l’Union (paix, fin des difficultés politiques ou gouvernement efficace), puis une critique de La Fontaine. Un argument favorable tiré de Durham OU du Conseil spécial suffit; ne pas exiger une synthèse distincte des trois auteurs."],
    hint: "Quel problème l’Union doit-elle régler selon l’un de ses défenseurs? Quelle disposition La Fontaine juge-t-il injuste?",
  },
  "document-interpretation-008": {
    criteria: ["Relier la nécessité pour les ministres de garder l’appui du Parlement à une plus grande prise en compte des élus ou à moins de conflits. Accepter « Les ministres doivent écouter les élus pour garder leur appui, donc ils se disputent moins ». Le deuxième extrait suffit. Ne pas demander deux recommandations, la date de 1848 ou une citation. Si l’élève nomme seulement la confiance, demander en quoi elle changerait les décisions des ministres."],
    hint: "Dans le document 2, pourquoi les ministres auraient-ils intérêt à tenir compte de l’avis des élus ?",
  },
  "document-interpretation-009": {
    criteria: ["Deux moyens distincts et leur effet attendu suffisent, même s’ils proviennent du même extrait ou partagent une explication claire. Accepter l’union qui crée une majorité anglophone, l’immigration anglaise qui la renforce, la diffusion de l’anglais dans le travail ou l’avantage de l’anglais dans la vie politique. La Louisiane illustre le raisonnement de Durham. Ne pas présenter l’assimilation comme inévitable. Si un moyen est bien expliqué, guider seulement vers le second sans en fournir la liste."],
    hint: "Quel changement Durham espère-t-il provoquer chez les Canadiens français par le moyen que tu as repéré ?",
  },
  "document-interpretation-010": {
    criteria: ["Nommer une seule colonie, Province du Canada ou Canada-Uni, et les deux sections Canada-Est et Canada-Ouest suffit. Associer chaque ancien Canada à sa nouvelle section est facultatif; si la correspondance est donnée et inversée, signaler seulement cette inversion."],
    hint: "Compare la colonie nommée dans le texte aux deux sections repérées sur la carte. Qu’est-ce qui est réuni et quelles distinctions territoriales restent visibles?",
  },
  "document-interpretation-011": {
    criteria: ["Expliquer deux types distincts de conséquences, avec un fait tiré d’au moins deux documents. Accepter une conséquence politique ou institutionnelle et une conséquence humaine ou répressive. L’emprisonnement, l’exil ou la déportation peuvent illustrer cette dernière. Le troisième document est facultatif : ne pas exiger d’en citer trois, ni de fournir un nombre exact ou les deux destinations d’exil."],
    hint: "Distingue ce qui arrive aux institutions politiques de ce qui arrive aux personnes poursuivies. Choisis un fait documentaire pour chaque type de conséquence.",
  },
  "document-interpretation-014": {
    criteria: ["Nommer le maintien provisoire des lois ou institutions, OU celui des garanties de l’Église catholique, et expliquer que cette réalité existe avant l’Union et doit rester après. Une seule continuité suffit. Il s’agit d’un maintien prévu par Durham, non d’une preuve que toutes ses recommandations sont appliquées."],
    hint: "Quel élément Durham propose-t-il de conserver malgré le changement politique? Compare sa situation avant et après l’Union envisagée.",
  },
  "document-interpretation-015": {
    criteria: ["Deux avantages économiques distincts expliqués suffisent. Accepter la fin des disputes sur les revenus, l’aide au paiement des intérêts de la dette, le financement commun de travaux utiles aux deux colonies ou l’accès du Haut-Canada à la mer facilitant le commerce. Ne pas réclamer une cause supplémentaire, un troisième élément ou des chiffres. Si un avantage est juste, le conserver et guider vers un autre passage de l’extrait."],
    hint: "Quel problème économique chacune des mesures envisagées par Durham aiderait-elle à résoudre ?",
  },
  "development-001": {
    criteria: ["Évaluer deux liens. D’abord, la crise des Rébellions conduit à la recherche d’une solution politique, illustrée par la recommandation d’union de Durham ou sa mise en œuvre. Ensuite, l’alliance des réformistes leur permet de réunir une majorité et de former un gouvernement appuyé par les élus. Un fait pertinent de la ligne du temps par lien suffit. Ne pas exiger les six étapes, toutes les dates ou le nom du gouverneur. Une chronologie sans explication reste incomplète."],
    hint: "Pour le lien qui reste à expliquer, quel événement de la ligne du temps montre comment le changement politique a été rendu possible ?",
  },
  "development-002": {
    criteria: ["Relier une revendication patriote au refus britannique et à la radicalisation, puis expliquer une conséquence politique et une conséquence humaine avec les documents. La mention de 512 emprisonnements est un exemple documentaire, non un chiffre obligatoire. Conserver les éléments déjà réussis pendant une correction locale."],
    hint: "Vérifie d’abord le lien revendication–réponse britannique, puis distingue les effets sur les institutions des effets sur les personnes.",
  },
  "development-003": {
    criteria: ["Développer une similitude (union législative proposée et appliquée) et une différence (gouvernement responsable proposé mais non immédiatement instauré), en expliquant les deux avec les documents. L’élève rédige l’ensemble du texte; ne pas rétablir un guidage en deux soumissions successives ni exiger la date de 1848."],
    hint: "Compare le sort de deux recommandations dans la loi : laquelle est appliquée et laquelle reste à obtenir?",
  },
  "development-004": {
    criteria: ["Expliquer deux sources d’opposition : partage de dettes très inégales et égalité de représentation malgré une population plus nombreuse au Canada-Est. Un fait pertinent du tableau de dette, du tableau de population et du schéma doit soutenir ces liens. Ne pas exiger les quatre chiffres des tableaux : données arrondies et comparaisons précises sont recevables."],
    hint: "Relie chaque inégalité aux objections possibles des habitants du Canada-Est : contribution financière d’une part, poids à l’Assemblée d’autre part.",
  },
  "development-005": {
    criteria: ["Évaluer deux explications. Pour Durham, relier l’union politique à la mise en minorité des Canadiens français et au projet d’assimilation. Pour La Fontaine, expliquer une injustice liée au consentement, à la représentation, au français ou au partage des dettes. Un fait du dossier par volet suffit. Les documents 1 et 4 peuvent suffire. Ne pas exiger les quatre sources ni le chiffre absent des extraits. Distinguer l’objectif de Durham du texte de la loi et de ses effets réels."],
    hint: "Quel fait du dossier éclaire le but recherché par Durham ou l’injustice dénoncée par La Fontaine dans le volet à compléter ?",
  },
};

export function acteUnionAccompaniment(questionId: string): Accompaniment | undefined {
  if (!questionId.startsWith("question:acte-union:")) return undefined;
  const key = questionId.slice("question:acte-union:".length);
  const guide = GUIDES[key];
  if (!guide || !key.startsWith("development-")) return guide;
  const [first, second] = sectionCPlanColumns(questionId);
  return {
    ...guide,
    criteria: [...guide.criteria, `Regroupe les éléments en deux volets ARP dans cet ordre, « ${first} » puis « ${second} ». Pour chacun, repère une affirmation, une raison et un fait précis du dossier qui les appuie. Conserve les acquis à chaque correction.`],
  };
}

// Les autres extraits restent consultables pour contextualiser la réponse.
export function acteUnionRequiredDocuments(questionId: string): string[] | undefined {
  switch (questionId) {
    case "question:acte-union:document-interpretation-008":
      return ["historical-presentation:acte-union:durham-responsabilite"];
    case "question:acte-union:document-interpretation-009":
      return []; // Les deux moyens peuvent provenir du même extrait.
    case "question:acte-union:development-005":
      return ["historical-presentation:acte-union:durham-anglicisation", "historical-document:acte-union:lafontaine-terrebonne-1840"];
  }
}

export const ACTE_UNION_ACCEPTANCE_RULES = [
  "Accepter les synonymes, le vocabulaire de quatrième secondaire et une réponse concise qui accomplit l’opération demandée; ne pas exiger les mots exacts du corrigé ni une citation littérale ou un numéro de document.",
  "Si une seule partie est erronée ou absente, nommer précisément ce problème, conserver les acquis justes et demander seulement la correction de cette partie. Une seule question-piste par relance, tournée vers le document pertinent; aucune réponse modèle avant la réussite.",
  "Ne pas féliciter une affirmation historique fausse ni appeler une simple intention de répondre un acquis. Si aucun fait pertinent n’est juste, commencer par une précision neutre sur la confusion. Sans document associé, ne pas renvoyer à un document imaginaire.",
  "Pour un repérage ARP, citer un passage court et contigu du texte réellement reçu. Ne pas assembler des phrases séparées avec des points de suspension, ni réécrire un passage pour rendre la citation plus élégante.",
] as const;
