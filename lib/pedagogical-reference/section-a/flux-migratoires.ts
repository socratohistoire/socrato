import type { GuideBank } from "./types.ts";

const familyDecision = "Que décident de faire les familles intéressées par ces campagnes?";

export function prairieRecruitmentFollowUp(answer: string) {
  const ad = /affiche|publicité|annonce|publicitaire|brochure|dépliant/iu.test(answer);
  return {
    recognition: ad
      ? "Tu as bien expliqué pourquoi le gouvernement fait de la publicité à l’étranger."
      : /agents?|recrut/iu.test(answer) ? "Tu as bien expliqué pourquoi le gouvernement recrute à l’étranger." : undefined,
    prompt: /\b(?:terres?|gratuites?|gratuits?|offres?|acres?)\b/iu.test(answer)
      ? "Que décident de faire les familles attirées par cette offre?" : familyDecision,
  };
}

export const oppositionRecognition = "Tu as bien identifié l’opposition à l’immigration.";

// Une opposition repérée sans conséquence expliquée reste une réponse partielle.
export function immigrationOppositionHint(id: string, answer: string, documentIds: readonly string[]) {
  if (id !== "question:flux-migratoires:antisemitisme-immigration-1939") return;
  const letter = documentIds.indexOf("FM-BLAIR-ADMISSION-1938") + 1;
  if (!letter || !/p[ée]tition|signataires|immigra|r[ée]fugi|juif|juive/iu.test(answer)
    || !/oppos|contre|ne veulent pas|veulent pas|refus|hostilit|emp[êe]ch|rejet|pas accorder/iu.test(answer)) return;
  return {
    recognition: oppositionRecognition,
    prompt: `D’après le document ${letter}, comment cette opposition peut-elle se traduire dans les conditions d’entrée au Canada?`,
  };
}

// L’erreur est déjà établie par le correcteur. Seul le choix de la relance change.
export function petitionFollowUp(id: string, error: string, answer: string, documentIds: readonly string[]) {
  if (id !== "question:flux-migratoires:antisemitisme-immigration-1939") return;
  const petition = documentIds.indexOf("FM-PETITION-1939") + 1;
  const letter = documentIds.indexOf("FM-BLAIR-ADMISSION-1938") + 1;
  if (petition && /p[ée]tition|signataires/iu.test(answer) && /\bloi\b|adopt[ée]|vot[ée]|d[ée]cret/iu.test(error)) {
    return { prompt: `Document ${petition} — Que demandent les signataires aux ministres et quel effet cette demande pourrait-elle avoir sur les entrées au Canada?` };
  }
  if (letter && /seuls?|uniquement|seulement|exclusivement/iu.test(answer) && /juifs?|juives?/iu.test(answer)) {
    return { prompt: `Document ${letter} — D’après Blair, à quels réfugiés cette condition d’entrée s’applique-t-elle?` };
  }
  if (letter && /tous|toutes|aucun|personne ne|interdi|plus (?:personne|aucun)|ferm[ée]/iu.test(error)) {
    return { prompt: `Document ${letter} — Que doivent obtenir certains réfugiés pour pouvoir entrer au Canada?` };
  }
}

export function familyExceptionFollowUp(id: string, error: string, answer: string, documentIds: readonly string[]) {
  if (id !== "question:flux-migratoires:separation-familles") return;
  const number = documentIds.indexOf("FM-VICTORIA-1923") + 1;
  if (!number || /taxe|expuls|deport|photograph|montage/iu.test(error)) return;
  const text = answer.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const proposal = /proposition|exception|amendement|willoughby|projet de loi/u.test(text);
  const reunion = /famill|enfant|femme|epous|proche|parent|mere|pere|conjoint/u.test(text)
    && /peuvent|pouvai|pourront|perme|autoris|accept|admi|entrer|venir|rejoin|reuni|regroup|ensemble/u.test(text);
  if (!proposal && !reunion) return;
  return { prompt: `Document ${number} — Relis la dernière phrase de l’article. Qu’arrive-t-il à la proposition du sénateur Willoughby?` };
}

export function passportExceptionFollowUp(error: string, documentIds: readonly string[], acceptedChineseMeasure: string) {
  const number = documentIds.indexOf("FM-PASSEPORT-1921") + 1;
  const text = error.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  if (!number || !/\b(?:sans (?:aucune?s? |la moindre )?|aucune?s? |pas (?:de |d['’])|toutes les )(?:conditions?|formalites?|obligations?|restrictions?|exigences?|contraintes?|documents?|papiers?)\b/u.test(text)) return;
  return {
    prompt: `D’après le document ${number}, de quelle obligation précise les Britanniques sont-ils dispensés?`,
    recognition: /\btaxe\b/iu.test(acceptedChineseMeasure) ? "Tu as bien relevé la taxe imposée aux immigrants chinois." : undefined,
  };
}

export default {
  "question:flux-migratoires:causalite-exclusion-1923": [
    ["Des opposants font pression pour freiner ou empêcher l’immigration chinoise. Accepter une revendication ou une démarche visant cette restriction. Accepter la demande de Sloan visant l’immigration asiatique, qui inclut l’immigration chinoise. Son nom est facultatif.", ["FM-VICTORIA-1922"], "Quel changement les opposants réclament-ils au gouvernement canadien?", "Relis la dernière phrase de l’article. Que veut obtenir William Sloan du gouvernement fédéral?"],
    ["Premier lien acquis dès que les pressions contribuent à faire adopter la loi de 1923, même implicitement. La simple mention de la loi sans lien avec les demandes reste partielle. La résolution proposée en Colombie-Britannique ne constitue pas la loi fédérale. Évaluer le mécanisme de restriction au critère suivant.", ["FM-LOI-1923", "FM-VICTORIA-1922"], "Quel rôle les demandes des opposants jouent-elles dans la décision du Parlement en 1923?", "Compare la demande de Sloan à l’article 5. Comment le Parlement répond-il aux pressions des opposants?"],
    ["Les restrictions rendent la plupart des candidats inadmissibles, ce qui fait chuter les admissions. Accepter une baisse liée à la loi ou zéro admission pour les deux derniers exercices, sans chiffres obligatoires. La demande d’interdiction totale est correcte pour Sloan, mais la loi prévoit des exceptions. Si l’élève confond les deux, l’orienter vers les catégories de l’article 5. Les admissions ne mesurent pas les départs des résidents.", ["FM-ADMISSIONS-1926", "FM-LOI-1923"], "Comment les conditions d’entrée de la loi expliquent-elles les chiffres du tableau?", "Compare 1922–1923 aux deux dernières lignes du tableau. Comment la liste de l’article 5 explique-t-elle cet écart?"],
  ],
  "question:flux-migratoires:causalite-peuplement-ouest": [
    ["Le gouvernement veut attirer de nouveaux habitants dans l’Ouest. Accepter un but exprimé dans le premier lien.", ["FM-STRATHCONA"], "Quel est le but du gouvernement dans l’Ouest?", "Quel besoin évoqué au début de la lettre le gouvernement veut-il combler dans l’Ouest?"],
    ["Pour atteindre ce but, le gouvernement fait connaître l’Ouest à des candidats à l’immigration à l’étranger. Accepter la publicité, les agents ou une autre forme de recrutement à l’étranger.", ["FM-LAST-BEST-WEST", "FM-STRATHCONA"], "Comment le gouvernement s’y prend-il pour attirer des gens d’autres pays dans l’Ouest?", "Pourquoi le gouvernement propose-t-il un contact à Londres aux personnes qui lisent l’affiche?"],
    ["Les campagnes attirent des immigrants qui s’établissent dans les Prairies et contribuent à la hausse de population. Accepter un effet implicite clair. Les effectifs ne comptent pas uniquement les immigrants.", ["FM-PRAIRIES-1916", "FM-LAST-BEST-WEST"], familyDecision, "Quelle décision des familles intéressées par les terres peut expliquer en partie la hausse du nombre d’habitants?"],
  ],
  "question:flux-migratoires:origines-1901-1921": [
    ["Accepter la diversification des origines ou une évolution exacte de la part d’un groupe parmi les arrivants. Une seule tendance suffit, sans chiffre obligatoire. Relancer sur les origines si l’élève parle uniquement du nombre total.", ["FM-ORIGINES"], "Que remarques-tu en comparant la part des différents groupes en 1905 et en 1914?", "Choisis un groupe dans le tableau. Comment sa place parmi les nouveaux arrivants évolue-t-elle entre la première et la dernière année?"],
  ],
  "question:flux-migratoires:agents-organismes": [
    ["Les agents appliquent les conditions d’admission. Accepter une vérification concrète. Si l’élève leur attribue la recherche d’un emploi, l’amener à distinguer ce qui est déjà assuré de ce que fait l’agent.", ["FM-REGLEMENT-1921"], "D’après le règlement, que doit vérifier l’agent avant d’accorder une exception?", "L’emploi est déjà assuré. Que fait l’agent des preuves que lui présente l’immigrant?"],
    ["Les organismes facilitent l’installation des immigrants. Accepter une aide concrète comme la recherche d’un foyer, sans exiger le terme installation. Le placement ne prouve pas une adoption.", ["FM-WINTERS-1924"], "Quelle aide l’organisme apporte-t-il aux jeunes à leur arrivée?", "D’après le rapport de Winters, qu’est-ce que l’organisme trouve pour les jeunes une fois au Canada?"],
  ],
  "question:flux-migratoires:saint-louis-1939": [
    ["Accepter une réponse brève qui précise le point de désaccord, par exemple l’accueil des passagers au Canada. Ne pas exiger les deux avis ni leurs motifs. Reconnaître un avis juste. Les signataires demandent l’asile pour le groupe. Les craintes de Blair révèlent ses réserves malgré la possibilité légale qu’il reconnaît. Si l’élève croit que les auteurs sont d’accord, l’aider à distinguer ce qui est possible de ce qui est souhaité. Ramener la relance à la décision qui oppose les auteurs, sans demander seulement ce que Blair craint.",
      ["FM-WRONG-SAINT-LOUIS", "FM-BLAIR-SAINT-LOUIS"],
      "Compare la demande des signataires aux craintes de Blair. Sur quelle décision du Canada leurs avis s’opposent-ils?",
      "Blair explique d’abord ce que le gouvernement peut faire. Relis la suite. Sur quelle décision concernant les passagers est-il en désaccord avec les signataires?"],
  ],
  "question:flux-migratoires:enfants-refugies-1938-1939": [
    ["Accepter la possibilité de venir sans ses parents ou les mesures qui facilitent l’entrée pour étudier. Accepter Angleterre. Ne pas confondre absence des parents et décès. Si un pays est bien décrit, valider brièvement ce point et interroger seulement sur l’autre pays.", ["FM-DOMINIONS-1938"], "Que permet le Royaume-Uni aux enfants réfugiés?", "Que t’apprend le lieu où sont restés les parents sur les conditions d’entrée des enfants en Angleterre?"],
    ["Accepter la nécessité de venir en famille ou la restriction de l’entrée des enfants seuls aux orphelins. Ne pas exiger les deux. Si l’élève exclut tous les enfants ou croit que seuls les orphelins entrent au Canada, viser uniquement cette généralisation et relancer sur la dernière phrase. Si la réponse est vague, demander de préciser la condition canadienne.", ["FM-BLAIR-1939"], "À quelle condition le Canada accepte-t-il un enfant qui a encore sa famille?", "Relis les deux dernières phrases de Blair. Dans quel cas un enfant qui a encore sa famille peut-il entrer au Canada?"],
  ],
  "question:flux-migratoires:antisemitisme-immigration-1939": [
    ["Une seule conséquence expliquée suffit. Accepter une restriction de l’entrée au Canada, même résumée dans les mots de l’élève et sans preuve ajoutée. La cause donnée dans la question peut rester implicite. Une condition d’accès concrète suffit si son effet est clair. Si l’élève décrit seulement la pétition, reconnaître l’opposition puis demander son effet sur les personnes qui veulent immigrer. Si l’élève donne une définition, le guider vers les conditions d’entrée. Distinguer une exigence supplémentaire d’une interdiction totale et ne pas présenter la pétition comme l’origine du règlement.", ["FM-BLAIR-ADMISSION-1938"], "Qu’est-ce que cette hostilité change pour les personnes qui veulent entrer au Canada?", "D’après la lettre de Blair, quelle démarche certains réfugiés doivent-ils faire pour entrer au Canada?"],
  ],
  "question:flux-migratoires:attitude-entre-deux-guerres": [
    ["Dégager une attitude commune de rejet, d’exclusion, de discrimination ou d’hostilité. Accepter racisme, xénophobie, méfiance illustrée par la mise à l’écart et formulations implicites claires. Distinguer l’interprétation commune d’une simple juxtaposition de descriptions. Ne pas généraliser à tous les Canadiens.", ["FM-VETERAN-1921", "FM-MARCHANDS-1922"], "Quelle attitude commune le dessin et les propos d’O’Connell montrent-ils envers ces immigrants?", "Compare le geste du personnage aux propositions d’O’Connell. Quelle attitude les rapproche?"],
    ["Relever dans la caricature un geste qui illustre l’attitude commune. Accepter le coup de pied, le personnage qui chasse les autres ou les fait fuir. Les lettres B.C. seules, la taille des personnages ou un second exemple tiré de l’article ne suffisent pas. Le geste est symbolique et ne prouve pas une expulsion officielle.", ["FM-VETERAN-1921"], "Quel détail de la caricature illustre cette attitude?", "Observe le personnage qui porte les lettres « B.C. ». Que fait-il aux autres personnages?"],
    ["Relever dans l’article une proposition d’O’Connell qui illustre l’attitude commune. Accepter le boycottage ou la restriction à un seul quartier. Une seule des deux propositions suffit pour cet appui. Distinguer une proposition d’une loi en vigueur. Le dessin seul ne suffit pas.", ["FM-MARCHANDS-1922"], "Quelle proposition rapportée dans l’article illustre cette attitude?", "Dans l’article, que propose O’Connell au sujet du commerce ou du logement?"],
  ],
  "question:flux-migratoires:traitement-immigrants": [
    ["Le Canada facilite la venue des Britanniques. Accepter un seul exemple, dont la dispense de passeport pour ceux venant du Royaume-Uni, la publicité, les offres de terres ou l’absence de la taxe particulière. Ne pas exiger l’affiche si la dispense est mentionnée.", ["FM-AFFICHE-GB", "FM-PASSEPORT-1921"], "D’après l’affiche ou le règlement, comment le Canada traite-t-il les immigrants britanniques?", "Relis la dernière phrase du règlement. En quoi la règle pour les Britanniques venant du Royaume-Uni diffère-t-elle de la règle générale?"],
    ["Le Canada freine l’immigration chinoise. Une taxe ou une autre restriction pertinente suffit. Vérifier le sens du paiement. Distinguer le reçu de 1918 de l’exclusion de 1923.", ["FM-LEE-DON"], "Que demande le gouvernement aux immigrants chinois comme Lee Don?", "Qui doit payer les 500 $ et quel effet cette mesure peut-elle avoir sur la venue des immigrants chinois?"],
  ],
  "question:flux-migratoires:separation-familles": [
    ["Accepter une seule conséquence familiale claire, même sans explication supplémentaire, comme des familles qui restent séparées ou des enfants qui ne peuvent rejoindre leur père. Un effet familial vague est partiel. Une restriction d’entrée seule ne remplit pas le critère. Reconnaître la mesure et demander son effet sur les familles. En cas de contresens sur l’exception, demander ce que devient la proposition du sénateur à la fin du document 2.", ["FM-VICTORIA-1923"], "Qu’est-ce que cela change pour les familles qui souhaitent vivre ensemble au Canada?", "D’après l’article, que signifie le retrait de cette exception pour les proches qui souhaitent rejoindre un commerçant au Canada?"],
  ],
  "question:flux-migratoires:port-quebec": [
    ["Reconnaître le contrôle à l’entrée, médical ou administratif. Une seule vérification suffit. Accueillir ou nommer des métiers sans expliquer leur fonction reste imprécis.", ["FM-PORT-QUEBEC"], "À quoi sert le passage des immigrants dans le bâtiment à leur arrivée?", "D’après la légende, que peut vérifier un médecin ou un inspecteur à l’arrivée des immigrants?"],
    ["Reconnaître le passage du bateau au train ou l’aide pour atteindre une destination. Accepter le déplacement en train à partir du port, même sans préciser de ville. Ne pas généraliser le trajet vers Winnipeg.", ["FM-JEFFS-1914"], "Comment les installations du port facilitent-elles la suite du voyage?", "Dans le récit de Jeffs, quelle aide les groupes reçoivent-ils pour quitter Québec et rejoindre leur destination?"],
  ],
  "question:flux-migratoires:encourager-immigration": [
    ["Un objectif fédéral suffit. Accepter le peuplement de l’Ouest, la mise en culture des terres ou le recrutement de travailleurs. Ne pas confondre un moyen ou un avantage individuel avec le but du gouvernement.", ["FM-160-ACRES", "FM-SIFTON-1902"], "Quel résultat le gouvernement espère-t-il obtenir en attirant des immigrants?", "Relis la fin du discours et observe l’affiche. Quel avenir le gouvernement envisage-t-il pour ces terres?"],
  ],
} satisfies GuideBank;
