import type { GuideBank } from "./types.ts";

export const unionGrowthRecognition = "Tu as bien relevé la progression des syndicats internationaux.";
export const strikeRecognition = "Tu as bien relevé l’interruption de la production.";
export const arvidaRecognition = "Tu as bien repéré que le gouvernement veut relancer la production.";
export const indemnityRecognition = "Tu as bien relevé la possibilité de recevoir une indemnité.";
export const wage1919Recognition = "Tu as bien identifié les personnes protégées en 1919.";

// Seule la difficulté repérée par le correcteur déclenche cette relance.
export function labourRelationsHint(id: string, answer: string, error: string, documentIds: readonly string[]) {
  if (id !== "question:mouvement-syndical:relations-ouvrieres-1944") return;
  const text = (error || answer).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const number = documentIds.indexOf("MS-RELATIONS-1944") + 1;
  if (!number) return;
  const workers = documentIds.indexOf("MS-COUTURIERES-1937") + 1;
  if (!error && workers && /\b(?:amendes?|penalites?|sanctions?)\b/.test(text)) {
    return {
      recognition: "Tu as bien repéré la sanction prévue par la loi.",
      prompt: "Quel avantage les couturières du document " + workers + " auraient-elles eu si cette loi avait existé en 1937?",
    };
  }
  if (/salair|augment|hausse|paie|paye|gagn|argent|accept|accord|signer|conclure|ceder|exigences|revendications/.test(text)) {
    return { prompt: "D’après le document " + number + ", quelle démarche les travailleurs peuvent-ils exiger de leur employeur, quel que soit le résultat des discussions?" };
  }
  if (/amende|penalite|sanction/.test(text)) {
    return { prompt: "Pour éviter cette sanction, que doit faire le patron quand le syndicat reconnu lui présente ses demandes?" };
  }
  if (/poids|pouvoir|force|influence/.test(text)) {
    return { prompt: "Qu’est-ce que l’employeur ne peut plus refuser de faire, selon le document " + number + "?" };
  }
}

// Le guide précise la relance, sans changer le verdict du correcteur.
export function wageProtectionHint(id: string, answer: string, error: string, documentIds: readonly string[]) {
  if (id !== "question:mouvement-syndical:salaires-1919-1937") return;
  const text = answer.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
  if (error) {
    const number = documentIds.indexOf("MS-SALAIRE-1937") + 1;
    if (number && /\b(?:meme (?:salaire|montant|paie|paye|remuneration)|egalite salariale|salaire\w* (?:egal|egaux|identique)|(?:gagn|pay|recoi|touch)\w* (?:autant|la meme chose|egalement|pareil))\b/u.test(text)) {
      return { prompt: "Relis la définition du mot « salarié » dans le document " + number + ". Qui peut maintenant bénéficier de cette protection?" };
    }
    return;
  }
  const both = /\b(?:deux (?:lois|documents|epoques|periodes|cas)|chaque loi|toujours|encore|dans les deux|continuite)\b/u.test(text)
    || (text.includes("1919") && text.includes("1937"));
  const identifiesBothGroups = (/\b(?:femmes?|ouvrieres?|travailleuses?|employees?)\b/u.test(text)
    && /\b(?:hommes?|ouvriers?|travailleurs?|employes?)\b/u.test(text))
    || /\b(?:deux sexes|deux genres|masculin et feminin|feminin et masculin)\b/u.test(text);
  if (!both && !/\b(?:1919|premiere loi|document 1|avant|auparavant|initialement)\b/u.test(text)
    && identifiesBothGroups) {
    return {
      recognition: "Tu as bien identifié les personnes protégées en 1937.",
      prompt: "Quelle était la situation en 1919?",
    };
  }
  if (both && /proteg|protection|salaire minimum|reclam|minimum salarial/u.test(text)) {
    return {
      recognition: "Tu as bien relevé une protection présente dans les deux lois.",
      prompt: "Qu’est-ce qui change concernant les personnes visées?",
    };
  }
  if (!both && !text.includes("1937") && /\b(?:femmes?|ouvrieres?|travailleuses?|employees?)\b/u.test(text)
    && /\b(?:1919|premiere loi|document 1|debut|depart|avant|initialement)\b/u.test(text)) {
    return { recognition: wage1919Recognition, prompt: "Qu’est-ce qui change en 1937?" };
  }
}
const indemnityPrompt = "En comparant les deux documents, qu’est-ce qui change dans les conditions pour l’obtenir?";

// La situation de Greaves, à elle seule, ne décrit pas le droit créé par la loi.
export function indemnityHint(id: string, evidence: string) {
  if (id !== "question:mouvement-syndical:accidents-travail-1909") return;
  const text = evidence.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
  if (/\b(?:greaves|aucun\w*|rien|pas|jamais|sans|avant|auparavant|ne)\b|n[’']/u.test(text)) return;
  if (!/\b(?:indemni\w*|argent|compensation|dedommag\w*)\b/u.test(text)
    || !/\b(?:peu\w*|pourr\w*|recoi\w*|recev\w*|droit|obten\w*|obtien\w*|verse\w*|indemnise[es]*|dedommage[es]*)\b/u.test(text)) return;
  return { recognition: indemnityRecognition, prompt: indemnityPrompt };
}

// Orienter vers la légende de l’aluminerie quand la reprise est déjà reconnue.
export function arvidaRestartHint(id: string, evidence: string, documentIds: readonly string[]) {
  if (id !== "question:mouvement-syndical:arvida-1941") return;
  const text = evidence.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
  const number = documentIds.indexOf("MS-ARVIDA-1943") + 1;
  if (!number || !/\b(?:repren\w*|repris\w*|relanc\w*|redemarr\w*|remettre en marche)\b/u.test(text)
    || !/\b(?:production|produire|travail|usine|aluminerie|activites?)\b/u.test(text)) return;
  return {
    recognition: arvidaRecognition,
    prompt: "D’après la légende du document " + number + ", que risque-t-il de se passer si la grève se prolonge?",
  };
}
const strikePrompt = "Quelles difficultés cela peut-il entraîner pour l’employeur?";
const ordersPrompt = "Que risque l’entreprise si elle ne peut pas remplir les commandes de ses clients?";

// Ne reconnaître l’arrêt que si le passage validé l’évoque réellement.
export function strikePressureHint(id: string, evidence: string, documentIds: readonly string[], second: boolean, strengths?: readonly string[]) {
  if (id !== "question:mouvement-syndical:pression-greve") return;
  const text = evidence.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
  const stopped = /\b(?:arret|cess[ea]|interromp|interruption|fermeture|ferm[ea]|stoppe|ne (?:produi|travaill)\w* plus|plus de production)/u.test(text)
    && /production|produi|usine|filature|manufacture|travail\b|travaill(?:er|ent)|fabrication/u.test(text);
  if (!second) return stopped ? { recognition: strikeRecognition, prompt: strikePrompt } : undefined;
  if (!stopped && !strengths?.includes(strikeRecognition)) return;
  const number = documentIds.indexOf("MS-COMMANDES-1908") + 1;
  return { prompt: number ? "Relis le document " + number + ". " + ordersPrompt : ordersPrompt };
}

// Le correcteur a validé le constat. La relance fait le lien avec le second document.
export function unionGrowthHint(id: string, answer: string) {
  if (id !== "question:mouvement-syndical:objectif-eglise") return;
  const text = answer.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
  if (/diminu|baiss|recul|declin|moins de|n[’']?augment\w* pas/u.test(text)) return;
  const growth = /augment|progress|croiss|hausse|grandiss|gagn\w* en|de plus en plus|plus de (?:membres|syndic|travailleurs)|multipli|grossiss/u.test(text);
  const figures = text.replace(/(\d)\s+(?=\d)/gu, "$1");
  const rise = /\b(?:74\b.*\b(?:190|334)|190\b.*\b334|6000\b.*\b(?:20000|55000)|20000\b.*\b55000)\b/u.test(figures);
  if (!rise && !(growth && /internation|syndic|membres|effectifs|adhesions/iu.test(text))) return;
  return {
    recognition: unionGrowthRecognition,
    prompt: "D’après le discours de l’archevêque, pourquoi cette progression pourrait-elle inquiéter l’Église?",
  };
}

export default {
  "question:mouvement-syndical:regroupement-travailleurs": [
    [
      "Une seule raison suffit, par exemple défendre leurs droits, mieux négocier, améliorer leurs conditions, augmenter leur salaire ou réduire leurs heures. Accepter une difficulté motivant leur action. Si l’élève reproduit seulement l’horaire ou nomme la grève, reconnaître cet élément puis demander le but du regroupement. Ne pas déduire de la photo seule les horaires, les salaires ou l’appartenance à un syndicat.",
      ["MS-DEFILE-1903"],
      "Qu’espèrent obtenir les travailleurs en s’unissant?",
      "Quel avantage les travailleurs peuvent-ils avoir à présenter leurs demandes ensemble à leur employeur?",
    ],
  ],
  "question:mouvement-syndical:principes-syndicats": [
    ["Les syndicats internationaux ne se rattachent généralement à aucune religion. Accepter la neutralité, le caractère laïque ou l’indépendance religieuse, y compris par contraste implicite clair. Ne pas confondre leurs règles avec les convictions de chaque membre.", ["MS-VIE-1927"], "En comparaison, quelle place les syndicats internationaux accordent-ils à la religion?", "Relis ce que les unions disent de leurs règlements. En quoi leur position diffère-t-elle de celle des syndicats catholiques?"],
    ["Accepter que l’Église guide ces syndicats, qu’un prêtre participe aux discussions ou qu’il puisse demander une approbation religieuse dans certains cas. Un exemple suffit en contraste avec la neutralité. Ne pas exiger le terme aumônier. Le prêtre ne vote pas et toutes les propositions ne sont pas concernées.", ["MS-CTCC-1923"], "Et dans les syndicats catholiques, quel rôle l’Église peut-elle jouer?", "Relis ce que le prêtre peut demander à la Confédération. En quoi cela distingue-t-il les deux types de syndicats?"],
  ],
  "question:mouvement-syndical:objectif-eglise": [
    ["Un seul motif de l’Église suffit. Accepter son influence auprès des ouvriers, la place de la foi au travail ou la volonté de détourner les travailleurs des syndicats neutres. Un constat statistique seul reste partiel. Le tableau ne mesure pas la foi des syndiqués. Revenir au point de vue de l’Église.", ["MS-BRUCHESI"], "Qu’est-ce que l’Église souhaite préserver auprès des travailleurs?", "Relis ce que l’archevêque reproche aux associations neutres. Que veut éviter l’Église en proposant ses propres syndicats?"],
  ],
  "question:mouvement-syndical:continuite-internationaux": [
    ["Reconnaître que la part des syndiqués membres des syndicats internationaux reste majoritaire aux trois dates. Accepter « ça reste au-dessus de 50 % » ou une majorité exprimée en mots, même sans citer de donnée. Les variations seules sont partielles. En cas de confusion sur les personnes concernées, renvoyer à l’en-tête. Ne pas demander de cause, de preuve ni de date supplémentaire.", ["MS-PROPORTIONS"], "Même si les pourcentages varient, qu’est-ce qui reste vrai aux trois dates sur la place des syndicats internationaux?", "Compare chaque proportion à 50 %. Que constates-tu aux trois dates?"],
  ],
  "question:mouvement-syndical:pression-greve": [
    [
      "Accepter un lien clair entre la grève et un désavantage pour l’employeur qui donne du poids aux demandes : manque à gagner, retards, perte de commandes ou de clients, coûts supplémentaires, nécessité de s’entendre pour reprendre la production. Un mécanisme suffit. Si seul l’arrêt est nommé, reconnaître ce fait et cibler ses effets pour l’employeur. Si l’élève parle des salaires ou des motifs de la grève, revenir à la pression sur le patron. Une concession est possible, jamais automatique. Le directeur indique les commandes enregistrées avant la grève, sans confirmer de perte ni de règlement.",
      ["MS-COMMANDES-1908"],
      "Quelles difficultés une grève peut-elle entraîner pour l’employeur?",
      ordersPrompt,
    ],
  ],
  "question:mouvement-syndical:dominion-textile-1937": [
    [
      "Divergence : accepter l’enjeu seul, même implicite, si on comprend qu’il s’agit de savoir qui représente les ouvriers ou si la compagnie doit négocier une convention collective avec le syndicat. Une opposition claire sur ce même objet suffit. Deux avis juxtaposés, un seul point de vue ou le thème général des conditions de travail restent partiels. La concurrence et la difficulté à s’adapter aux changements technologiques sont des motifs du refus patronal. Si l’élève relève seulement ces motifs, reconnaître brièvement cette observation sans la valider comme enjeu commun. Ne pas lui prêter une erreur de fait. Ramener la comparaison à la demande syndicale et au sens de « directement ». Ne pas exiger les motifs, une justification, une date ou la photo.",
      ["MS-DEMANDE-1937", "MS-REPONSE-1937"],
      "Compare la demande de la Fédération et la réponse de la direction. Sur quel point précis leurs avis s’opposent-ils?",
      "Compare « au nom des ouvriers » et « directement avec ses employés ». Quel désaccord ces expressions révèlent-elles?",
    ],
  ],
  "question:mouvement-syndical:causalite-midinettes-1937": [
    ["Une condition avant la grève suffit. Accepter un salaire insuffisant, des semaines trop longues, ou un fait précis équivalent. Distinguer les gains obtenus des conditions initiales. Aucun chiffre obligatoire.", ["MS-ATELIERS-1937"], "Qu’est-ce que les ouvrières veulent changer dans leur travail?", "Dans la colonne « Avant la grève », quelle condition peut mécontenter les ouvrières?"],
    ["Premier lien : le mécontentement ou le désir d’améliorer cette condition pousse les ouvrières à faire grève. Accepter une cessation collective du travail, même sans le surnom. Si la grève est seulement nommée, cibler son motif.", ["MS-ATELIERS-1937", "MS-MIDINETTES-1937"], "Pourquoi les midinettes décident-elles de faire grève?", "En cessant de travailler ensemble, que cherchent-elles à changer dans les conditions du tableau?"],
    ["Second lien : la grève pousse des employeurs à s’entendre avec les ouvrières. Accepter la pression collective, la volonté de relancer la production, d’éviter des pertes ou de livrer les commandes. Accepter une concession clairement attribuée à la grève. Si l’élève juxtapose la grève et le contrat, reconnaître qu’il a repéré le résultat sans valider le lien. Ne pas réclamer de date ou de montant. Distinguer la demande de discussion rapportée le 16 avril du contrat signé en mai. Si l’intérêt des patrons est déjà expliqué, guider vers le résultat de la négociation.", ["MS-MIDINETTES-1937", "MS-ENTENTE-1937"], "Pourquoi les employeurs ont-ils intérêt à trouver une entente avec les ouvrières?", "Les ouvrières attendent un règlement pour reprendre le travail. Que risquent les employeurs si les ateliers restent à l’arrêt?"],
  ],
  "question:mouvement-syndical:arvida-1941": [
    ["Accepter la volonté de protéger la production militaire ou l’effort de guerre, même sans nommer les avions. Si l’élève indique seulement que l’usine doit repartir ou relève la perte de métal, valider cet acquis puis le renvoyer à la légende du document 1 pour déduire le risque d’un arrêt prolongé. S’il cite seulement les dates ou les soldats, revenir au motif d’Ottawa. Ne pas exiger de pourcentage, de pénurie avérée ni d’arrêt réel de l’assemblage.", ["MS-ARVIDA-1943"], "Pourquoi Ottawa veut-il éviter que la grève se prolonge en 1941?", "Si l’aluminium vient à manquer, quelle production risque d’être ralentie en pleine guerre?"],
  ],
  "question:mouvement-syndical:mobilisation-crise-1930": [
    ["Un seul lien suffit. Accepter la crainte de perdre un emploi difficile à retrouver, le remplacement facilité par les nombreux chercheurs d’emploi, l’affaiblissement de la pression sur le patron ou l’impossibilité de se passer de salaire en pleine crise. Si l’élève relève le chômage seul, reconnaître ce constat et demander ce qui pourrait faire hésiter un ouvrier. Si l’élève relève seulement les embauches, demander comment elles affectent le poids de la grève. Ramener les revendications à la difficulté de se mobiliser. Les taux de juin concernent les syndiqués recensés. Ne pas affirmer que les hommes recrutés étaient tous au chômage. Ne pas exiger de chiffres ni de deuxième raison.", ["MS-CHOMAGE", "MS-QUAIS-1937"], "Qu’est-ce qui pourrait faire hésiter un ouvrier à se joindre à une grève pendant la crise?", "Quand beaucoup de gens cherchent du travail, que risque un gréviste si son employeur embauche d’autres personnes?"],
  ],
  "question:mouvement-syndical:accidents-travail-1909": [
    ["Le changement porte sur la preuve de la faute patronale pour être indemnisé. Accepter une comparaison implicite (« même si ce n’est pas la faute du patron », « plus besoin de prouver que le boss est responsable ») et les compléments aux réponses précédentes. Si l’élève relève seulement le droit à une indemnité, valider ce point puis lui faire comparer les conditions dans les deux documents. Si l’élève rapporte seulement le cas de Greaves, le renvoyer à la note de contexte et à la loi. S’il confond l’ouvrier et l’employeur, demander de qui il fallait prouver la faute. S’il généralise à tous les accidents, faire préciser le lien avec le travail. Ne pas inventer la cause du non-versement à Greaves.", ["MS-GREAVES", "MS-ACCIDENTS-1909"], "En comparant les deux documents, qu’est-ce qui change dans les conditions pour obtenir une indemnité?", "Compare la note de contexte du document 1 au début du document 2. Quelle condition n’est plus exigée pour obtenir une indemnité?"],
  ],
  "question:mouvement-syndical:relations-ouvrieres-1944": [
    [
      "Une conséquence expliquée suffit. Accepter le fait que le patron ne peut plus ignorer les délégués des ouvriers ou refuser de négocier avec le syndicat reconnu. Accepter toute formulation équivalente, même familière, et le gain de pouvoir relié à cette obligation. Ne pas exiger deux obligations ni le terme « accrédité ». Classer comme partielle la mention de l’amende seule, même si l’élève précise son montant. Il en va de même pour la situation de 1937 seule, une simple définition ou « plus de pouvoir » sans explication. Après la relance, accepter « les patrons auraient dû négocier avec leur syndicat » ou l’équivalent. Ne pas exiger une seconde conséquence. Si l’élève définit seulement la négociation, lui demander ce que la loi permet aux travailleurs d’exiger de leur patron. Distinguer négocier et accorder les demandes. Une hausse possible se défend si elle est expliquée, une hausse garantie est fausse. Ne pas réclamer le montant de l’amende. En cas de confusion, ramener à ce que les travailleurs peuvent exiger du patron par leur syndicat.",
      ["MS-RELATIONS-1944"],
      "Qu’est-ce que les travailleurs peuvent désormais exiger de leur employeur par l’intermédiaire de leur syndicat?",
      "En 1937, les patrons refusent de reconnaître le syndicat des couturières. Que permet la loi de 1944 aux travailleurs dans une telle situation?",
    ],
  ],
  "question:mouvement-syndical:salaires-1919-1937": [
    ["Accepter l’élargissement aux hommes, même implicite (« les hommes aussi sont maintenant protégés »). Tenir compte du premier message si l’élève complète la comparaison dans un sens ou dans l’autre. Seule, la description « en 1937, les femmes et les hommes sont protégés » est partielle. Valider les personnes identifiées puis demander quelle était la situation en 1919. Si seul le groupe de 1919 est identifié, reconnaître cet acquis puis demander ce qui change en 1937. Une protection commune aux deux lois est un constat juste mais partiel. Le valider puis recentrer sur les personnes visées. L’égalité des salaires est une erreur. Renvoyer à la définition de « salarié » dans la loi de 1937 et demander qui bénéficie de la protection. Si l’élève parle de 1925, distinguer la création de la commission de la loi de 1919 puis revenir aux bénéficiaires. Ne pas exiger de date, de métier ni de montant.", ["MS-SALAIRE-1919", "MS-SALAIRE-1937"], "Qu’est-ce qui change d’une loi à l’autre pour les personnes dont le salaire est protégé?", "Compare les personnes mentionnées dans le document 1 à la définition de « salarié » dans le document 2. Qui bénéficie de la protection en 1937 en plus du groupe déjà visé?"],
  ],
} satisfies GuideBank;
