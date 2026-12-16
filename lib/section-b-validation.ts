import { assessIndustrialisationAnswer, type SchemaFieldId } from "./industrialisation-partie-b.ts";
import { assessPolitiqueNationaleAnswer, type PolitiqueNationaleSchemaFieldId } from "./politique-nationale-partie-b.ts";
import { assessEgliseCatholiqueAnswer, type EgliseCatholiqueSchemaFieldId } from "./eglise-catholique-partie-b.ts";

export const SECTION_B_ACCEPTED_ANSWERS = {
  "deuxieme-industrialisation": {
    object: ["La deuxième phase d’industrialisation.", "La seconde révolution industrielle."],
    energy: ["L’hydroélectricité.", "L’électricité produite par la force de l’eau."],
    turbines: ["À Shawinigan, la différence de hauteur permet à l’eau de descendre avec force et de faire tourner les turbines reliées à une génératrice.", "En descendant la pente, l’eau entraîne les turbines de la centrale."],
    metal: ["L’aluminium."],
    sector: ["L’industrie des pâtes et papiers.", "L’industrie papetière."],
    transport: ["Le flottage du bois, aussi appelé la drave.", "Le flottage.", "La drave."],
    market: ["Les États-Unis.", "Le marché américain."],
  },
  "revendications-femmes": {
    object: ["Le mouvement féministe.", "Les luttes des femmes pour la reconnaissance de leurs droits."],
    politicalDemand: ["Le droit de vote des femmes aux élections provinciales du Québec.", "Le droit d’être élues au Parlement québécois."],
    action: ["Déposer une pétition auprès des députés.", "Former une délégation qui présente ses demandes au Parlement.", "Écrire au premier ministre pour lui demander de modifier les règles."],
    opposition: ["Le rôle d’épouse et de mère devrait, selon les opposantes, retenir les femmes au foyer.", "La politique risquerait de détourner les femmes de l’éducation des enfants."],
    legalStatus: ["L’incapacité juridique des femmes mariées.", "La dépendance juridique des femmes mariées envers leur mari."],
    restriction: ["L’autorisation du mari est nécessaire pour conclure un contrat.", "Une femme mariée doit obtenir l’autorisation de son mari pour agir en justice.", "Elle doit obtenir le consentement de son mari pour recevoir une donation."],
    civilGain: ["Administrer elles-mêmes les revenus de leur travail personnel et les biens achetés avec cet argent.", "Gérer leur propre salaire sans l’autorisation du mari."],
  },
  boers: {
    object: ["La guerre des Boers.", "La guerre d’Afrique du Sud."],
    decision: ["L’envoi d’un contingent canadien en Afrique du Sud.", "L’envoi de soldats canadiens pour soutenir le Royaume-Uni."],
    recruitment: ["L’envoi de volontaires.", "Le recrutement volontaire."],
    expenses: ["Les frais de transport des volontaires vers l’Afrique du Sud.", "L’équipement des volontaires."],
    ideologies: ["L’impérialisme et le nationalisme canadien-français."],
    imperialists: ["Les impérialistes veulent aider le Royaume-Uni et défendre l’Empire britannique."],
    nationalists: ["Les nationalistes canadiens-français refusent une guerre qui ne sert pas les intérêts du Canada."],
  },

  industrialisation: {
    object: ["La première phase d’industrialisation.", "L’industrialisation."],
    central1: ["La formation de syndicats.", "Le développement du mouvement ouvrier."],
    detail1: ["Les longues journées de travail.", "Les faibles salaires.", "Le travail des enfants.", "Les amendes imposées aux apprentis."],
    detail2: ["La grève."],
    central2: ["La concentration de la production dans des manufactures ou des usines.", "Le passage des petits ateliers artisanaux à la production en manufacture."],
    detail3: ["Le milieu urbain.", "Les villes, notamment Montréal."],
    detail4: ["Le canal de Lachine."],
  },
  "politique-nationale": {
    object: ["La Politique nationale."],
    tariff: ["L’augmentation des droits de douane sur les produits importés.", "Une politique tarifaire protectionniste pour protéger les industries canadiennes."],
    context: ["La crise économique de 1873.", "La dépression ou le ralentissement économique des années 1870."],
    industrial: ["L’expansion de l’activité manufacturière.", "La multiplication ou l’agrandissement des usines.", "Le développement de la grande industrie textile."],
    railway: ["Le Canadien Pacifique.", "Le Canadian Pacific Railway (CPR)."],
    settlement: ["L’offre de lots agricoles aux colons dans l’Ouest.", "L’offre de fermes gratuites, sous conditions d’établissement."],
    trade: ["Le transport de produits agricoles de l’Ouest vers les marchés de l’Est.", "La vente de produits manufacturés de l’Est aux habitants de l’Ouest."],
  },
  "eglise-catholique": {
    object: ["L’Église catholique."],
    ultramontanism: ["L’ultramontanisme : la supériorité de l’autorité de l’Église et du pape sur le pouvoir civil dans les domaines religieux et moraux."],
    anticlericalism: ["L’anticléricalisme : des libéraux contestent l’intervention du clergé dans la vie politique et intellectuelle.", "La défense de la liberté de pensée face à l’influence du clergé."],
    survival_nationalism: ["Le nationalisme de survivance, fondé sur la foi catholique, la langue française et les traditions."],
    confessional_dualism: ["Le dualisme confessionnel : des institutions catholiques et protestantes distinctes.", "Deux comités séparés administrent les écoles catholiques et protestantes."],
    education: ["Le clergé et les communautés religieuses dirigent des écoles et des collèges.", "Ils enseignent et encadrent la formation religieuse et morale des élèves."],
    social_works: ["Les communautés religieuses administrent des hôpitaux et soignent les malades.", "Elles prennent en charge des œuvres pour les pauvres, les orphelins et les personnes âgées."],
  },
  migrations: {
    object: ["Les migrations.", "Les mouvements migratoires."],
    us_destination: ["La Nouvelle-Angleterre."],
    us_causes: ["Le manque de terres agricoles disponibles.", "La pauvreté ou les difficultés économiques des familles.", "L’attrait des emplois et des salaires dans les usines américaines."],
    colonization: ["La colonisation de nouvelles régions du Québec.", "L’ouverture de terres, de chemins ou de paroisses pour établir des familles au Saguenay–Lac-Saint-Jean, dans les Laurentides ou au Bas-Saint-Laurent."],
    transatlantic: ["L’Irlande."],
    famine: ["La Grande Famine en Irlande.", "La maladie de la pomme de terre, qui provoque la famine."],
    quarantine: ["La mise en quarantaine des immigrants à Grosse-Île.", "L’isolement et l’inspection sanitaire des immigrants pour limiter la propagation des maladies."],
  },
  "premiere-guerre-mondiale": {
    object: ["La Première Guerre mondiale.", "La Grande Guerre.", "La guerre de 1914–1918."],
    recruitment: ["La conscription.", "Le service militaire obligatoire.", "L’enrôlement obligatoire."],
    reason: ["Le manque de volontaires pour fournir les renforts nécessaires aux troupes canadiennes.", "Le nombre insuffisant d’enrôlements volontaires alors que l’armée a besoin de soldats."],
    tension: ["La conscription accentue les tensions entre les Canadiens français et les Canadiens anglais.", "Des divisions ou des conflits entre francophones et anglophones au sujet de la conscription."],
    finance: ["Les emprunts de guerre.", "L’Emprunt de la Victoire.", "L’émission d’obligations par le gouvernement.", "L’impôt sur le revenu, si la participation décrite correspond à ce moyen."],
    participation: ["L’achat d’obligations de guerre.", "La souscription à l’Emprunt de la Victoire : la population prête de l’argent au gouvernement.", "Le paiement de l’impôt, si ce moyen a été choisi dans la case centrale."],
    fundingUse: ["Le financement des dépenses militaires.", "L’entretien, l’approvisionnement ou l’équipement des troupes.", "L’achat de matériel de guerre, de nourriture ou de munitions pour les soldats."],
  },
} as const;


// Questions de relance uniquement : les formulations du corrigé restent internes.
export const SECTION_B_HINTS = {
  "deuxieme-industrialisation": {
    object: "Quel phénomène économique relie la multiplication des usines et l’utilisation de nouvelles sources d’énergie dans les documents 1, 2 et 8 ?",
    energy: "Rapproche les documents 1 et 6. Quelle ressource met les machines en mouvement ? Quel nom donne-t-on à l’électricité produite de cette façon ?",
    turbines: "Compare la hauteur des deux extrémités des conduites sur la photo 6. Quel effet ce relief a-t-il sur l’eau et sur les machines du document 1 ?",
    metal: "Relis le document 8. Quel métal obtient-on dans les cuves une fois que l’oxyde a été transformé ?",
    sector: "Observe les billots du document 2. Quels produits les machines du document 4 permettent-elles de fabriquer ? Nomme l’industrie qui les réunit.",
    transport: "Relis le document 4. Comment nomme-t-on le procédé qui consiste à laisser le courant transporter les billots ?",
    market: "Dans le tableau du document 9, repère la quantité la plus élevée. Quel pays figure sur la même ligne ?",
  },
  "revendications-femmes": {
    object: "Quel mouvement collectif relie les demandes des militantes dans les documents 1, 4 et 8? Nomme ce mouvement plutôt qu’une personne.",
    politicalDemand: "Agrandis le document 9. Quelle possibilité la loi accorde-t-elle aux femmes lors des élections au Québec ?",
    action: "Dans les documents 4 et 8, quel geste concret permet de présenter une demande aux autorités? Décris une démarche, plutôt que de nommer une militante.",
    opposition: "Relis le document 6 : quelles responsabilités les signataires pensent-elles que la politique pourrait compromettre? Présente leur argument, même si tu n’es pas d’accord.",
    legalStatus: "Dans le document 1, une femme mariée peut-elle exercer ses droits civils de la même façon qu’un homme? Nomme cette situation juridique.",
    restriction: "Relis le document 1 : pour quel acte précis l’accord du mari est-il nécessaire? Décris l’acte et la condition, plutôt que de répéter le nom de la situation juridique.",
    civilGain: "Dans le document 3, qui décide de l’utilisation de l’argent que la femme mariée gagne par son travail ?",
  },
  boers: {
    object: "Relis le document 6. Quelles républiques et quelle puissance s’affrontent en Afrique du Sud? Nomme le conflit.",
    decision: "Relis le document 4 : quel geste concret le gouvernement pose-t-il pour intervenir dans ce conflit? Décris la participation décidée, plutôt que de nommer un dirigeant.",
    recruitment: "Dans le document 4, les hommes sont-ils obligés de partir ou choisissent-ils de s’engager? Nomme ce mode de recrutement.",
    expenses: "Relis la fin du document 4. Quelle dépense précise Laurier dit-il avoir prise en charge pour les volontaires?",
    ideologies: "Compare les documents 1 et 8 : quels courants d’idées représentent leurs auteurs? Il faut nommer les deux courants.",
    imperialists: "Dans le document 1, pourquoi Denison rappelle-t-il que la flotte britannique protège le Canada ?",
    nationalists: "Dans le document 8, pourquoi Bourassa juge-t-il la contribution canadienne lourde malgré son faible montant ?",
  },

  industrialisation: {
    object: "Quel phénomène économique relie les changements dans la production et le travail présentés dans le dossier?",
    central1: "Dans le document 8, quelle forme d’organisation durable permet aux ouvriers de défendre ensemble leurs intérêts ?",
    detail1: "Dans les documents 4 et 9, qu’apprends-tu sur la paie, l’âge ou l’horaire des travailleurs? Choisis une difficulté concrète.",
    detail2: "Dans le document 8, que font collectivement les ouvriers pour faire pression sur leur employeur?",
    central2: "Compare le regroupement des travailleurs et des machines à la production dans un petit atelier. Qu’est-ce qui change?",
    detail3: "Observe les documents 2 et 5 : quel type de milieu rassemble ces établissements industriels?",
    detail4: "Dans le document 5, quelle infrastructure de transport se trouve à proximité des manufactures montréalaises? Nomme-la précisément.",
  },
  "politique-nationale": {
    object: "Quel programme fédéral réunit les mesures douanières, le chemin de fer et le peuplement de l’Ouest?",
    tariff: "Dans le document 2, que représentent les pourcentages et comment cette mesure protège-t-elle les fabricants du pays ?",
    context: "Dans le document 1, comment se porte l’économie avant l’adoption de la mesure douanière?",
    industrial: "Dans le document 4, quel changement observes-tu dans les établissements industriels ou leur production?",
    railway: "Suis le tracé rouge du document 5 jusqu’à Vancouver. Quel réseau transcontinental étudié en classe relie cette ville à Montréal ?",
    settlement: "Dans le document 7, qu’offre-t-on aux personnes qui accepteraient de s’établir dans l’Ouest?",
    trade: "Relis le document 9 : quelle marchandise circule, d’où part-elle et vers quelle région est-elle transportée?",
  },
  "eglise-catholique": {
    object: "Quelle institution commune aux documents intervient dans la vie religieuse, l’éducation et les soins?",
    ultramontanism: "Selon le document 1, quelle autorité doit avoir le dernier mot en matière religieuse et morale ?",
    anticlericalism: "Dans le document 8, quelle place les libéraux souhaitent-ils donner au clergé dans les débats et la vie publique?",
    survival_nationalism: "Dans le document 3, quels éléments de l’identité canadienne-française veut-on préserver?",
    confessional_dualism: "Observe le document 4 : comment les institutions sont-elles réparties selon l’appartenance religieuse?",
    education: "Dans le document 10, quelles responsabilités les religieux exercent-ils auprès des élèves et des écoles?",
    social_works: "Dans le document 6, auprès de quelles personnes les communautés religieuses interviennent-elles, et que font-elles pour elles?",
  },
  migrations: {
    object: "Quel phénomène commun relie les déplacements de population représentés dans le dossier?",
    us_destination: "Suis les flèches du document 2. Quel nom appris en classe désigne cette région du nord-est des États-Unis ?",
    us_causes: "Dans le document 5, quelle difficulté peut pousser une famille à quitter sa région? Choisis une cause de départ.",
    colonization: "Dans le document 7, que propose-t-on pour que les familles puissent s’établir ailleurs à l’intérieur du Québec?",
    transatlantic: "La gravure du document 4 montre Clonakilty. Dans quel pays se trouve cette localité frappée par la famine ?",
    famine: "Dans le document 4, quel événement explique la détresse de la population et les départs des années 1840?",
    quarantine: "Dans le document 9, quelles règles encadrent les passagers à leur arrivée, et dans quel but? Nomme une mesure concrète.",
  },
  "premiere-guerre-mondiale": {
    object: "Relis le document 1. Quel conflit oppose le Royaume-Uni et l’Allemagne pendant les années 1910 ?",
    recruitment: "Relis le document 2 : les hommes concernés peuvent-ils choisir de s’enrôler? Quel est le nom de cette mesure?",
    reason: "Au début du document 2, compare les besoins de l’armée au nombre d’hommes qui s’enrôlent. Qu’est-ce qui pose problème?",
    tension: "D’après le document 4, comment les relations évoluent-elles entre les deux groupes linguistiques mentionnés ?",
    finance: "Quel moyen le gouvernement utilise-t-il pour recueillir des fonds auprès de la population dans les documents 5 et 9 ?",
    participation: "Reprends le moyen de financement de ta case centrale. Dans les documents 5 et 9, quel geste les citoyens font-ils pour y participer?",
    fundingUse: "Relis la fin du document 5 : à quelles dépenses les sommes recueillies servent-elles? Nomme une utilisation liée au conflit.",
  },
} satisfies { [T in keyof typeof SECTION_B_ACCEPTED_ANSWERS]: Record<keyof typeof SECTION_B_ACCEPTED_ANSWERS[T], string> };

export type SectionBTemplate = keyof typeof SECTION_B_ACCEPTED_ANSWERS;
export type SectionBElementReview = { correct: boolean; quote: string; message: string };
export type SectionBAnswerReview = { correct: boolean; answers: readonly string[]; message: string; elements: SectionBElementReview[] };
export function normalizeSectionBAnswer(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[’']/g, " ").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

function shawiniganRelief(text: string) {
  const terrain = /\b(denivell?e\w*|pentes?|inclinaison|incline\w*|escarpe\w*|hauteurs?|altitudes?|niveaux?|en haut|plus bas|sommet|chutes?|cascades?|rapides|tombe\w*|descend\w*|descente)\b/.test(text);
  const motion = /\b(turbines?|roues? hydrauliques?|generatrices?|alternateurs?)\b/.test(text)
    && /\b(tourn\w*|entrain\w*|actionn\w*|rotation|mouvement|activ\w*|boug\w*|fai\w* fonctionner|propuls\w*|mouvoir)\b/.test(text);
  const force = /\b(eau|courant|riviere)\b/.test(text) && /\b(force|puissance|pression|vitesse|acceler\w*|rapidement|energie cinetique)\b/.test(text);
  return { terrain, motion, force };
}

function describesSecondIndustrialization(id: string, text: string) {
  switch (id) {
    case "object":
      return /\b(deuxieme|seconde|2e|2eme|2|ii)\b/.test(text)
        && /\b(phase|industrialisation|revolution industrielle|vague)\b/.test(text)
        && !/\b(premiere|1re|1ere|troisieme|guerre)\b/.test(text);
    case "energy":
      return /\b(hydro ?electri(?:cite|que|ques)|energie hydraulique|force hydraulique|houille blanche)\b/.test(text)
        || (/\b(electricite|electrique|courant)\b/.test(text) && /\b(eau|chutes?|riviere|hydraulique|barrage)\b/.test(text));
    case "turbines": {
      const { terrain, motion, force } = shawiniganRelief(text);
      return terrain && (motion || (force && /\b(hydroelectricite|electricite|electrique)\b/.test(text)))
        && !/\b(vapeur|charbon|vent|refroid\w*|terrain plat|remonte\w*)\b/.test(text);
    }
    case "metal":
      return !/\b(cuivre|fer|acier|or|zinc)\b/.test(text)
        && /\b(aluminium|aluminum|alu)\b/.test(text.replace(/\b(oxyde d alumini?um|northern alumini?um(?: company)?)\b/g, ""));
    case "sector":
      return /\b(papetier(?:e|es|s)?|pates? et (?:des? )?(?:du )?papiers?|pates? a papier|industrie (?:de |du )?papier|secteur (?:du )?papier)\b/.test(text)
        && !/\b(sciage|scierie|textile)\b/.test(text);
    case "transport":
      return /\b(drave|draver|flottage|flotage)\b/.test(text)
        && !/\b(train|camions?|bateaux?|rail|chemin de fer)\b/.test(text);
    case "market":
      return /\b(etats? unis|usa|u s a|e u|americains?)\b/.test(text)
        && !/\b(belgique|angleterre|royaume uni|grande bretagne|australie)\b/.test(text);
    default:
      return false;
  }
}

const MIGRATION_RULES: Record<string, RegExp> = {
  object: /\b(migrations?|mouvements? migratoires?)\b/,
  us_destination: /\b(nouvelle angleterre|new england)\b/,
  us_causes: /\b(manque|rarete|penurie).{0,30}(terres?|emplois?|travail)\b|\b(pauvrete|misere|difficultes? economiques?)\b|\b(emplois?|travail|salaires?).{0,45}(usines?|manufactures?|etats unis|americain)/,
  colonization: /\bcolonisation\b|\b(ouvrir|ouverture|offrir|offre|etablissement).{0,50}(terres?|chemins?|paroisses?|regions?)\b/,
  transatlantic: /\b(irlande|ireland)\b/,
  famine: /\bfamine\b|\b(maladie|mildiou).{0,35}pommes? de terre\b/,
  quarantine: /\bquarantaine\b|\b(isolement|isoler|isoles|inspection sanitaire)\b/,
};
const BOER_RULES: Record<string, RegExp> = {
  object: /\b(guerre (des? )?boers|guerre (d |en |de l )?afrique du sud|guerre sud africaine)\b/,
  decision: /^(?=.*\b(envoi|envoyer|envoie|envoyez|envoient|expedier|expedition|fournir|fournit|depecher|depeche|participation|participer)\b).*\b(soldats?|contingents?|troupes?|militaires?|bataillon)\b/,
  recruitment: /\b(volontaires?|volontariat|volontairement|de (?:leur|son) (?:plein gre|propre gre)|libre choix|libres? de (?:partir|s engager|s enroler)|choisissent de (?:partir|s engager|s enroler))\b/,
  expenses: /\b(transports?|traversee|voyages?|deplacements?|trajet|passage en bateau|equipement|equiper|habillement|uniformes?|armement)\b/,
  ideologies: /^(?=.*\bimperial(?:isme|istes?)\b)(?=.*\bnational(?:isme|istes?)\b)/,
  imperialists: /^(?=.*\b(aider|aident|aide|soutenir|soutien|soutiennent|appuyer|appui|defendre|defense|proteger|protection|loyaute|devoir|solidarite)\b).*\b(royaume uni|angleterre|grande bretagne|empire|britanniques?|mere patrie)\b/,
  nationalists: /\b(aucun interet|interet.{0,12}nul|ne (sert|concerne|menace).{0,8}pas.{0,55}canada)\b|\b(aucun controle|absence de controle|autonomie|independance de decision)\b|\b(defendre|defende|defendent|defense).{0,40}(propre territoire|territoire canadien|canada seulement)\b/,
};

// Reconnaissance locale des idées, distincte des mots que l’élève recopie d’un titre.
const WOMEN_RULES: Record<string, RegExp> = {
  object: /\b(feminisme|feministes?|suffragettes?|mouvement suffragiste)\b|\b(luttes?|mouvement).{0,35}femmes.{0,45}(droits|egalite|reconnaissance)\b/,
  politicalDemand: /\b(droit (de |du |au )?vote|suffrage feminin|eligibilite|droit d etre elu(?:e|es)?|droit de se presenter|pouvoir voter|pouvoir etre elues|voter|se presenter aux elections)\b/,
  action: /\b(petitions?|delegations?)\b|\b(ecri(?:re|vent|t)|lettres?|courriers?).{0,65}(ministre|gouvernement|autorites|deputes?|parlement)\b/,
  opposition: /^(?=.*\b(femmes?|epouses?|meres?)\b).*\b(foyer|famille|enfants|menage|domestique|maternite)\b/,
  legalStatus: /\b(incapacite (?:juridique|civile)|dependance (?:juridique|civile)|mineures? (?:juridiques?|legalement|civiles?))\b|\b(soumises?|dependantes?|tutelle).{0,35}(mari|epoux)\b/,
  restriction: /^(?=.*\b(autorisation|consentement|accord|permission|concours)\b)(?=.*\b(mari|epoux)\b).*\b(contrat|contrats|contracter|donation|donations|justice|tribunal|plaider|vendre|vente|disposer).{0,80}/,
  civilGain: /^(?=.*\b(administrer|administrent|administre|administration|gerer|gerent|gere|gestion|disposer|disposent|controle|controler|controlent)\b).*\b(salaire|salaires|revenus?|gains?|argent gagne|argent (?:de|du|qu elles gagnent)|travail personnel)\b/,
};

const WAR_RULES: Record<string, RegExp> = {
  object: /\b(premiere guerre mondiale|grande guerre|guerre (de )?1914 1918|1(?:e?re) guerre mondiale)\b/,
  recruitment: /\b(conscription|service militaire obligatoire|enrolement obligatoire)\b/,
  reason: /\b(manque|insuffisan|peu|penurie).{0,55}(volontaires?|soldats?|recrues?|renforts?|enrolements?)|\b(volontaires?|enrolements?).{0,45}(insuffisants?|manquent|trop peu)/,
  tension: /^(?=.*\b(francophones?|francais(?:es)?)\b)(?=.*\b(anglophones?|anglais(?:es)?)\b).*\b(tensions?|divisions?|divise|divisee|divisent|conflits?|desaccords?|differends?|oppositions?|opposent)\b/,
  finance: /\b(emprunts? de guerre|emprunt de la victoire|obligations?|impot sur le revenu)\b/,
  participation: /\b(achet|achat|acheter|souscri|souscription|prete|pret).{0,50}(obligations?|emprunt|gouvernement)|\bobligations? de guerre\b/,
  fundingUse: /\b(depenses? militaires?|materiel (de guerre|militaire)|munitions?|obus|armes)\b|\b(entretien|approvisionnement|equipement|equiper|nourrir|nourriture|soutenir|payer|solde).{0,45}(troupes?|soldats?|armee)\b/,
};

/** Variantes de sens et inversions que les anciens correcteurs à mots-clés
 * distinguaient mal. Ces règles ne modifient aucun document du dossier. */
function recognizeSectionBVariation(template: SectionBTemplate, id: string, text: string): boolean | undefined {
  if (template === "industrialisation") {
    if (id === "central1" && /\b(form|cre|fond|regroup|reuni|organis)\w*.{0,45}(syndicats?|organisations? ouvrieres?)\b/.test(text)) return true;
    if (id === "detail1" && /\bsalaires?.{0,55}(faibles?|bas|insuffisants?)\b/.test(text)) return true;
    if (id === "detail3" && /\b(rural|rurale|campagnes?)\b/.test(text)) return false;
  }
  if (template === "politique-nationale") {
    if (id === "industrial" && /\b(usines?|manufactures?|etablissements? industriels?).{0,35}(se multiplient|se multiplie|s agrandissent|s agrandit|plus nombreux)\b/.test(text)) return true;
    if (id === "tariff" && /\b(augmente|augmentent|augmenter|hausse).{0,40}(taxes? (?:a l |sur les? )?importation|droits? de douane)\b/.test(text)) return true;
    if (id === "trade") {
      const westToEast = /\b(?:de l |l |depuis l )?ouest (?:vers|a|jusqu a) l est\b/.test(text);
      const eastToWest = /\b(?:de l |l |depuis l )?est (?:vers|a|jusqu a) l ouest\b/.test(text);
      const agricultural = /\b(ble|grain|cereales|produits agricoles)\b/.test(text);
      const manufactured = /\b(produits manufactures|biens manufactures)\b/.test(text);
      if (westToEast || eastToWest) return (westToEast && agricultural && !manufactured) || (eastToWest && manufactured && !agricultural);
    }
  }
  if (template === "eglise-catholique") {
    if (id === "ultramontanism") return /\bultramontanisme\b/.test(text) && !/\b(etat|pouvoir civil).{0,25}(superieur|domine|au dessus)/.test(text)
      || /\b(eglise|pape|autorite religieuse).{0,40}(superieur|suprematie|prime|au dessus|domine).{0,40}(etat|civil)\b/.test(text)
      || /\b(etat|pouvoir civil).{0,35}(soumis|subordonne|inferieur).{0,30}(eglise|pape|religieu)/.test(text);
    if (id === "anticlericalism") return /\banticlericalisme\b/.test(text) || /\b(libert[eé] de pensee)\b/.test(text)
      || /\b(contest|oppos|limit|retir|separ)\w*.{0,65}(clerge|eglise|religieu)/.test(text)
      || /\b(clerge|eglise).{0,45}(ecarte|limite|separe)/.test(text);
    if (id === "confessional_dualism") return /\bdualisme confessionnel\b/.test(text)
      || /^(?=.*\bcatholiques?\b)(?=.*\bprotestantes?\b).*\b(deux|distinct|distincts|distinctes|separe|separes|separees|chacun|propres)\b/.test(text);
    if (id === "education") return /\b(dirig|administr|enseign|ger|encadr|form|instru)\w*/.test(text) && /\b(ecoles?|colleges?|eleves?|enseignement|education)\b/.test(text);
    if (id === "social_works") return /\b(soign|aid|accueill|administr|dirig|ger|prenn|prend|prendre|s occup)\w*/.test(text) && /\b(hopitaux?|malades?|orphelins?|pauvres?|hospices?|personnes agees|necessiteux)\b/.test(text);
  }
  if (template === "premiere-guerre-mondiale" && id === "fundingUse"
    && /\b(soldats?|troupes?|armee)\b/.test(text) && /\b(vivres|uniformes?|nourriture|equipements?|munitions?)\b/.test(text)) return true;
  return undefined;
}

function reviewFragment(template: SectionBTemplate, id: string, value: string, allAnswers: Readonly<Record<string, string>>): Omit<SectionBAnswerReview, "elements"> {
  const answers = (SECTION_B_ACCEPTED_ANSWERS[template] as Record<string, readonly string[]>)[id];
  if (!answers) throw new Error("Case de section B inconnue.");
  const text = normalizeSectionBAnswer(template === "deuxieme-industrialisation" ? value.replace(/2ᵉ/g, "2e") : value);
  // Une négation peut décrire justement une limite : on ne supprime pas toutes
  // les négations, seulement ces tournures reconnues dans leur case précise.
  const affirmativeText = text
    .replace(template === "boers" && id === "recruitment" ? /\bsans (?:la )?conscription\b/g : /$^/g, "")
    .replace(template === "boers" && id === "recruitment" ? /\b(?:ne sont|n etaient) pas (?:obliges|forces|contraints) de (?:partir|s engager|s enroler|combattre)\b/g : /$^/g, "sont volontaires")
    .replace(template === "revendications-femmes" && id === "civilGain" ? /\bsans (?:l )?(?:autorisation|consentement|accord) (?:de leur |du |de son )?mari\b/g : /$^/g, "")
    .replace(template === "eglise-catholique" && id === "anticlericalism" ? /\bne (?:veulent|souhaitent) pas\b/g : /$^/g, "contestent");
  const validBoerOpposition = template === "boers" && id === "nationalists" && BOER_RULES.nationalists.test(text)
    && !/\b(?:pas|jamais) (?:a |de )?defendr?e\b/.test(text);
  const validWomenRestriction = template === "revendications-femmes" && id === "restriction" && WOMEN_RULES.restriction.test(text)
    && /\b(ne|n)\b.{0,25}\b(?:peu(?:t|vent)|pouvai(?:t|ent))\b.{0,90}\bsans\b/.test(text);
  const hasUncertainty = text.length > 400 || /\b(peut etre|sais pas)\b/.test(text)
    || (!validBoerOpposition && !validWomenRestriction && (/\b(ne|non|aucun|aucune|jamais|contraire)\b/.test(affirmativeText)
      || (/\b(n|pas)\b/.test(affirmativeText) && !(template === "premiere-guerre-mondiale" && id === "reason" && /pas assez/.test(text)))));
  let correct = Boolean(text) && !hasUncertainty && answers.some(answer => normalizeSectionBAnswer(answer) === text);
  if (text && !hasUncertainty && !correct) {
    if (template === "deuxieme-industrialisation") correct = describesSecondIndustrialization(id, text);
    if (template === "industrialisation") correct = assessIndustrialisationAnswer(id as SchemaFieldId, value).status === "recognized";
    if (template === "politique-nationale") correct = assessPolitiqueNationaleAnswer(id as PolitiqueNationaleSchemaFieldId, value).status === "recognized";
    if (template === "eglise-catholique") correct = assessEgliseCatholiqueAnswer(id as EgliseCatholiqueSchemaFieldId, value).status === "recognized";
    if (template === "migrations") correct = MIGRATION_RULES[id].test(text);
    if (template === "boers") correct = BOER_RULES[id].test(affirmativeText);
    if (template === "revendications-femmes") correct = WOMEN_RULES[id].test(text);
    if (template === "premiere-guerre-mondiale") correct = WAR_RULES[id].test(id === "reason" ? text.replace(/\bpas assez de\b/g, "manque de") : text);
  }
  const variant = recognizeSectionBVariation(template, id, affirmativeText);
  if (variant !== undefined) correct = Boolean(text) && !hasUncertainty && variant;
  if (template === "boers" && (id === "recruitment" || id === "decision") && /\b(conscription|obligatoires?|obliges?|forces|forcees?|contraints?)\b/.test(affirmativeText)) correct = false;
  if (template === "boers" && id === "expenses" && /\b(toute la guerre|toutes les depenses|totalite|integralite)\b/.test(text)) correct = false;
  if (template === "revendications-femmes") {
    if (id === "politicalDemand" && /\b(municipal(?:e|es|ite)?|feder(?:al|ale|ales)|canadien(?:ne)?|france|etats unis)\b/.test(text)) correct = false;
    if (id === "action" && /\b(guerre|violence|armee)\b/.test(text)) correct = false;
    if (id === "opposition" && /\b(doivent|devraient|doit).{0,15}(quitter|abandonner|negliger).{0,20}(foyer|enfants|famille)\b|\bhommes.{0,20}(foyer|famille)\b/.test(text)) correct = false;
    if (id === "legalStatus" && /\b(pleine|complete|egalite|autonomes?)\b/.test(text)) correct = false;
    if (id === "restriction" && /\b(sans (?:l )?(autorisation|consentement|accord|permission|concours)).*\b(mari|epoux)\b/.test(text) && !validWomenRestriction) correct = false;
    if (id === "civilGain" && /\b(pleine|complete|tous les droits|tous leurs droits|1964|mari (?:peut |doit )?(?:gere|administre|controle)|mari(?:s)? gerent)\b/.test(text)) correct = false;
  }
  if (template === "migrations" && id === "colonization" && /\b(etats unis|nouvelle angleterre|afrique|ouest canadien|colonies britanniques)\b/.test(text)) correct = false;
  if (template === "migrations" && id === "quarantine" && /\b(expuls|renvoy|deport|punir|punition|emprisonn)/.test(text)) correct = false;
  if (template === "premiere-guerre-mondiale" && id === "reason" && /\b(assez|suffisamment|trop) de volontaires\b/.test(text) && !/\b(pas assez|pas suffisamment|trop peu)\b/.test(text)) correct = false;
  // Une simple proximité de mots ne suffit pas à identifier un réseau ou un autre conflit.
  if (template === "politique-nationale" && id === "railway") correct = correct && /\b(canadien pacifique|canadian pacific|cpr)\b/.test(text);
  if (template === "premiere-guerre-mondiale") {
    if (id === "object" && /\b(seconde|deuxieme|1939|1945)\b/.test(text)) correct = false;
    if (id === "participation") {
      const tax = /impot/.test(normalizeSectionBAnswer(allAnswers.finance ?? ""));
      correct = !hasUncertainty && (tax ? /\b(paie(?:nt)?|paye(?:nt)?|paiement|payer|versent?|acquitte(?:nt)?).{0,30}(impot|taxe)/.test(text) : WAR_RULES.participation.test(text));
      if (/\bdons?\b/.test(text)) correct = false;
    }
  }
  let hint = (SECTION_B_HINTS[template] as Record<string, string>)[id];
  if (!correct && template === "deuxieme-industrialisation" && id === "turbines") {
    const { terrain, motion } = shawiniganRelief(text);
    if (motion && !terrain) hint = "Tu as repéré le mouvement des machines. Sur la photo du document 6, quelle caractéristique du terrain donne sa force à l’eau ?";
    if (terrain && !motion) hint = "Relis le document 1. Quand l’eau descend, quelles pièces de la centrale met-elle en mouvement ?";
  }
  return { correct, answers, message: correct ? "" : hint };
}

const CONTRADICTIONS: Partial<Record<`${SectionBTemplate}:${string}`, { wrong: RegExp; anchor: RegExp; applies?: RegExp; message: string }>> = {
  "premiere-guerre-mondiale:recruitment": {
    wrong: /\bvolontaire\b/iu, anchor: /conscription/iu,
    applies: /conscription\s+(?:(?:est|reste|serait|sera)\s+)?(?:une mesure\s+)?volontaire/iu,
    message: "La mesure est bien nommée. Dans le document 2, les hommes concernés ont-ils le choix de s’enrôler? Revois ce que tu affirmes à ce sujet.",
  },
  "premiere-guerre-mondiale:finance": {
    wrong: /\bdons?\b/iu, anchor: /emprunt(?: de la victoire)?|obligations?/iu,
    message: "Dans le document 9, que signifie « souscrire »? Ce geste correspond-il à ce que tu appelles un don?",
  },
  "premiere-guerre-mondiale:participation": {
    wrong: /\bdons?\b/iu, anchor: /(?:ach[eè]t\p{L}*|achat|souscri\p{L}*|souscription)\s+(?:(?:des?|les?|aux?)\s+)?(?:obligations?|emprunt)/iu,
    message: "Dans la description du document 9, comment le geste des souscripteurs est-il expliqué? Revois le mot « don » à partir de cet indice.",
  },
  "politique-nationale:tariff": {
    wrong: /\b(?:baiss\p{L}*|diminu\p{L}*|supprim\p{L}*)\b/iu, anchor: /droits? de douane|tarifs? douaniers?/iu,
    applies: /(?:droits? de douane|tarifs? douaniers?)\s+(?:(?:sont|seront|ont été|doivent être)\s+)?(?:baiss\p{L}*|diminu\p{L}*|supprim\p{L}*)|(?:baisse|diminution|suppression)\s+(?:(?:des?|les?)\s+)?(?:droits? de douane|tarifs? douaniers?)/iu,
    message: "Les droits de douane sont bien identifiés. Relis le document 2 : leur évolution correspond-elle au sens que tu indiques?",
  },
};

/** Repérage local : une idée reconnue n’efface pas une autre partie à vérifier. */
export function reviewSectionBAnswer(template: SectionBTemplate, id: string, value: string, allAnswers: Readonly<Record<string, string>> = {}): SectionBAnswerReview {
  const full = reviewFragment(template, id, value, allAnswers);
  const fragments = value.split(/(?<=[.!?;])\s+|\r?\n+|\s+(?:mais|puis|tandis que)\s+|\s+et\s+(?=(?:ce\b|cela\b|c['’]|ils?\b|elles?\b))/iu).map(part => part.trim()).filter(Boolean);
  const elements: SectionBElementReview[] = [];
  // Limite la fragmentation d’une réponse longue sans en masquer la fin.
  // Le relief et son effet sur les machines peuvent être expliqués en deux phrases.
  const linkedExplanation = template === "deuxieme-industrialisation" && id === "turbines";
  const parts = linkedExplanation ? [value] : fragments.length > 8 ? [...fragments.slice(0, 7), value.slice(value.indexOf(fragments[7]))] : fragments;
  for (const quote of parts) {
    const conflict = CONTRADICTIONS[`${template}:${id}`];
    const wrong = conflict?.wrong.exec(quote);
    if (conflict && wrong && (!conflict.applies || conflict.applies.test(quote))) {
      const anchor = conflict.anchor.exec(quote);
      // Le crochet ne valide ici que l’élément nommé, jamais la proposition contradictoire.
      if (anchor && !/\b(ne|pas|jamais|aucun)\b/.test(normalizeSectionBAnswer(quote))) elements.push({ correct: true, quote: anchor[0], message: "Cet élément est bien identifié." });
      elements.push({ correct: false, quote: wrong[0], message: conflict.message });
    } else {
      const result = reviewFragment(template, id, quote, allAnswers);
      elements.push({ correct: result.correct, quote, message: result.message });
    }
  }
  if (!elements.length) elements.push({ correct: false, quote: "", message: (SECTION_B_HINTS[template] as Record<string, string>)[id] });
  const correct = elements.every(element => element.correct);
  return { ...full, correct, message: correct ? "" : full.message || "Une partie de la réponse reste à vérifier.", elements };
}

/** Ne révèle une formulation qu’après l’unique correction, selon le moyen choisi. */
export function sectionBExpectedAnswer(template: SectionBTemplate, id: string, allAnswers: Readonly<Record<string, string>> = {}) {
  if (template === "premiere-guerre-mondiale" && id === "participation" && /impot|fiscal|taxe/.test(normalizeSectionBAnswer(allAnswers.finance ?? ""))) return "La population paie l’impôt sur le revenu.";
  if (template === "migrations" && id === "famine" && allAnswers.transatlantic && !/irland/i.test(allAnswers.transatlantic))
    return "Exemple pour l’Irlande : la Grande Famine liée à la destruction des récoltes de pommes de terre. Pour un autre pays, l’événement doit correspondre au pays choisi dans les années 1840.";
  const answers = (SECTION_B_ACCEPTED_ANSWERS[template] as Record<string, readonly string[]>)[id];
  if (!answers) throw new Error("Case de section B inconnue.");
  return answers[0];
}
