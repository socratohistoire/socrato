import type { RevisionKey } from "./content/topics.ts";
import { createCatalog, createTopicCatalog } from "./catalog.ts";

export type Question = {
  prompt: string;
  choices: [string, string, string, string];
  answer: number;
  explanation: string;
  feedback?: string[];
};

export type Revision = {
  id: string;
  title: string;
  period: string;
  notion: string;
  takeaway: string;
  questionIds: string[];
  // Chaque réponse s'insère entre deux fragments successifs.
  fragments: string[];
  answers: string[];
  hints: string[];
  words: string[];
  questions: Question[];
  retryQuestions: Question[];
  photo?: { src: string; caption: string; credit: string; href: string };
  source: { label: string; href: string };
};

const originals: Revision[] = [
  {
    id: "statut-de-westminster",
    takeaway: "En 1931, le Canada obtient son autonomie législative. Il ne peut pas encore modifier seul toute sa Constitution.",
    title: "Le Statut de Westminster",
    period: "1896–1945",
    notion: "Statut du Canada dans l’Empire britannique",
    questionIds: [],
    fragments: [
      "En ", ", le Parlement du ", " adopte le Statut de Westminster. Une loi canadienne peut désormais contredire une loi britannique. C’est l’autonomie ",
      ". Pour qu’une nouvelle loi de Londres s’étende au Canada, le pays doit en faire la demande et donner son ",
      ". Londres intervient encore pour modifier certaines parties de la ", " canadienne.",
    ],
    answers: ["1931", "Royaume-Uni", "législative", "consentement", "Constitution"],
    hints: [
      "La déclaration Balfour de 1926 précède de cinq ans l’adoption du Statut.",
      "Le Parlement qui adopte le Statut siège à Londres.",
      "Quel adjectif désigne le pouvoir de faire des lois ?",
      "En plus de faire une demande, le Canada doit donner son accord.",
      "Cherche le texte fondamental qui organise les pouvoirs de l’État.",
    ],
    words: ["consentement", "1926", "législative", "Canada", "Constitution", "1931", "constitutionnelle", "Royaume-Uni"],
    photo: {
      src: "/historical-documents/conference-imperiale-1926.jpg",
      caption: "George V et les premiers ministres à Londres en 1926. Les conférences impériales de 1926 et de 1930 préparent le Statut de Westminster de 1931.",
      credit: "Bibliothèque et Archives Canada · C-000964",
      href: "https://commons.wikimedia.org/wiki/File:ImperialConference.jpg",
    },
    retryQuestions: [
      {
        prompt: "Quelle institution donne force de loi au principe d’autonomie des dominions en 1931 ?",
        choices: ["Le Parlement canadien.", "La Conférence impériale de 1926.", "Le Parlement britannique.", "La Société des Nations."],
        answer: 2,
        explanation: "C’est le Parlement britannique qui reconnaît par cette loi l’autonomie législative du Canada.",
      },
      {
        prompt: "Pourquoi le Statut de Westminster marque-t-il une étape dans l’autonomie du Canada ?",
        choices: [
          "Une loi canadienne peut rester valide même si elle contredit une loi britannique.",
          "Les provinces obtiennent leur propre assemblée législative.",
          "Le Canada peut désormais modifier seul toute sa Constitution.",
          "Le gouvernement canadien devient responsable devant les députés élus.",
        ],
        answer: 0,
        explanation: "Après 1931, une incompatibilité avec le droit britannique ne suffit plus à invalider une nouvelle loi canadienne.",
      },
      {
        prompt: "En 1933, Ottawa souhaite modifier un élément de la Constitution qui exige encore l’intervention de Londres. Que peut-on en conclure ?",
        choices: [
          "Les lois canadiennes ordinaires nécessitent aussi un vote à Londres.",
          "Les provinces peuvent désormais remplacer Londres par un vote unanime.",
          "Le gouvernement responsable reste à obtenir avant de modifier la Constitution.",
          "L’autonomie législative et le pouvoir de modifier toute la Constitution sont distincts.",
        ],
        answer: 3,
        explanation: "Le Canada fait ses lois, mais certaines modifications constitutionnelles requièrent encore une intervention britannique.",
      },
    ],
    questions: [
      {
        prompt: "Quel changement le Statut de Westminster apporte-t-il au Canada en 1931 ?",
        choices: [
          "Il crée le régime fédéral canadien.",
          "Il reconnaît l’autonomie législative du Canada.",
          "Il instaure le gouvernement responsable.",
          "Il rapatrie la Constitution au Canada.",
        ],
        answer: 1,
        explanation: "Le Parlement canadien peut adopter des lois qui restent valides même si elles contredisent une loi britannique.",
      },
      {
        prompt: "En 1932, Londres adopte une nouvelle loi sur le commerce. À quelle condition peut-elle s’appliquer au Canada ?",
        choices: [
          "Si le gouvernement britannique obtient la sanction royale, sans consulter Ottawa.",
          "Si la majorité des dominions approuve la loi en conférence.",
          "Si les législatures de sept provinces donnent leur accord.",
          "Si la loi précise que le Canada le demande et y consent.",
        ],
        answer: 3,
        explanation: "Pour que la loi britannique s’applique aussi au Canada, celui-ci doit en faire la demande et donner son accord.",
      },
      {
        prompt: "Quelle limite demeure après l’adoption du Statut de Westminster ?",
        choices: [
          "Certaines modifications de la Constitution exigent encore l’intervention de Londres.",
          "Les lois ordinaires du Canada doivent rester compatibles avec les lois britanniques.",
          "Le Canada doit faire ratifier ses lois commerciales par le cabinet britannique.",
          "Chaque province doit demander à Londres de modifier ses lois scolaires.",
        ],
        answer: 0,
        explanation: "En 1931, le Canada gagne son autonomie législative. Il ne peut toutefois pas encore modifier seul toute sa Constitution.",
      },
    ],
    source: {
      label: "Statut de Westminster (1931), articles 2, 4 et 7",
      href: "https://justice.gc.ca/fra/pr-rp/sjc-csj/constitution/loireg-lawreg/p1t171.html",
    },
  },
  {
    id: "conscription-1917",
    takeaway: "En 1917, les volontaires ne suffisent plus. Le service devient obligatoire pour les hommes visés, sauf exemption.",
    title: "La conscription de 1917",
    period: "1896–1945",
    notion: "Première Guerre mondiale",
    questionIds: [],
    fragments: [
      "En 1917, après de lourdes pertes en Europe, le recrutement ", " ne fournit plus assez de ", " pour remplacer les soldats tombés au front. À Ottawa, le gouvernement de ",
      " fait adopter la Loi du service militaire. Le service devient ", " pour les hommes appelés qui n’obtiennent pas d’exemption. La conscription suscite une forte ",
      " au Québec, où des manifestations éclatent.",
    ],
    answers: ["volontaire", "renforts", "Robert Borden", "obligatoire", "opposition"],
    hints: [
      "Au début de la guerre, les Canadiens choisissent de s’enrôler.",
      "Quel mot désigne les soldats qui viennent soutenir les troupes déjà au front ?",
      "Le chef conservateur a succédé à Laurier après les élections de 1911.",
      "Avec la conscription, les hommes appelés n’ont plus le choix de servir.",
      "Pense aux manifestations contre la conscription au Québec.",
    ],
    words: ["obligatoire", "réservistes", "Robert Borden", "opposition", "volontaire", "Wilfrid Laurier", "renforts", "adhésion"],
    photo: {
      src: "/historical-documents/pgm-manifestation-montreal-1917.jpg",
      caption: "Manifestation contre la conscription au square Victoria, à Montréal, en 1917.",
      credit: "Bibliothèque et Archives Canada · C-006859",
      href: "https://commons.wikimedia.org/wiki/File:Anti-conscription_parade_at_Victoria_Square.jpg",
    },
    retryQuestions: [
      {
        prompt: "Quel gouvernement fait adopter la Loi du service militaire en 1917 ?",
        choices: ["Le gouvernement canadien de Wilfrid Laurier.", "Le gouvernement canadien de Robert Borden.", "Le gouvernement britannique de David Lloyd George.", "Le gouvernement québécois de Lomer Gouin."],
        answer: 1,
        explanation: "Au Canada, c’est le gouvernement fédéral de Robert Borden qui fait adopter la loi en 1917.",
      },
      {
        prompt: "Pourquoi la mesure de 1917 suscite-t-elle une opposition au Québec ?",
        choices: [
          "Elle supprime les unités de volontaires de langue française.",
          "Elle confie aux provinces la sélection des recrues à envoyer au front.",
          "Elle impose le service à des hommes qui n’ont pas choisi de s’enrôler.",
          "Elle remplace le service au front par un travail obligatoire en usine.",
        ],
        answer: 2,
        explanation: "De nombreux opposants refusent que le gouvernement force des hommes à participer à la guerre.",
      },
      {
        prompt: "Louis se porte volontaire en 1916. En 1918, son frère est appelé en vertu de la loi et ne bénéficie d’aucune exemption. Qui est conscrit ?",
        choices: ["Son frère seulement.", "Louis seulement.", "Les deux frères, car ils servent pendant la guerre.", "Aucun des deux, car la loi date de 1917."],
        answer: 0,
        explanation: "Le frère de Louis doit servir en vertu de la loi. Louis avait choisi de s’engager.",
      },
    ],
    questions: [
      {
        prompt: "Pendant la Première Guerre mondiale, lequel de ces hommes est un conscrit ?",
        choices: [
          "Émile s’engage de son plein gré pour rejoindre son frère.",
          "Joseph s’inscrit à une campagne de recrutement après un appel du maire.",
          "Arthur doit se présenter pour servir dans l’armée en vertu de la loi.",
          "Henri prolonge de son plein gré son engagement après sa convalescence.",
        ],
        answer: 2,
        explanation: "La loi oblige Arthur à servir. C’est cette obligation qui distingue la conscription de l’enrôlement volontaire.",
      },
      {
        prompt: "Pourquoi le gouvernement canadien impose-t-il la conscription en 1917 ?",
        choices: [
          "Les volontaires ne suffisent plus à remplacer les soldats perdus au front.",
          "Londres exige que les dominions appliquent la loi britannique sur le recrutement.",
          "Les usines canadiennes manquent de travailleurs pour fabriquer des armes.",
          "Ottawa veut limiter le service obligatoire à la défense du territoire canadien.",
        ],
        answer: 0,
        explanation: "L’armée canadienne subit de lourdes pertes. Le gouvernement de Robert Borden cherche à envoyer davantage de renforts en Europe.",
      },
      {
        prompt: "Quel effet le débat sur la conscription a-t-il sur la société canadienne ?",
        choices: [
          "Il rassemble les libéraux et les conservateurs derrière la position de Laurier.",
          "Il entraîne la tenue d’un plébiscite pour libérer Ottawa d’une promesse.",
          "Il suscite surtout une opposition au Québec anglophone et un soutien francophone.",
          "Il accentue les tensions entre francophones et anglophones.",
        ],
        answer: 3,
        explanation: "De nombreux Canadiens français contestent la conscription. Les avis varient au sein de chaque groupe. Le plébiscite sur la promesse d’Ottawa appartient à la Seconde Guerre mondiale, en 1942.",
      },
    ],
    source: {
      label: "Musée canadien de la guerre — Conscription, 1917",
      href: "https://www.museedelaguerre.ca/premiereguerremondiale/histoire/la-vie-au-pays-pendant-la-guerre/recrutement-et-conscription/conscription-1917/",
    },
  },
  {
    id: "guerre-des-boers",
    takeaway: "Laurier accepte d’envoyer des volontaires. Les soldats choisissent de partir.",
    title: "La guerre des Boers",
    period: "1896–1945",
    notion: "Statut du Canada dans l’Empire britannique",
    questionIds: [],
    fragments: [
      "En ", ", la guerre éclate entre les Britanniques et les républiques boers en ", ". Les impérialistes canadiens réclament un appui militaire au ",
      ". Des nationalistes craignent que chaque guerre de l’Empire n’engage le Canada. Le premier ministre ",
      " accepte de fournir l’équipement et le transport d’un premier contingent de ", ". Chacun reste libre de s’enrôler.",
    ],
    answers: ["1899", "Afrique du Sud", "Royaume-Uni", "Wilfrid Laurier", "volontaires"],
    hints: [
      "Distingue le début du conflit de sa fin, trois ans plus tard.",
      "Le conflit se déroule à la pointe sud du continent africain.",
      "Quel pays est à la tête de l’Empire britannique ?",
      "Le premier ministre est arrivé au pouvoir en 1896. Son nom de famille commence par L.",
      "Quel mot désigne des soldats qui choisissent librement de partir ?",
    ],
    words: ["Wilfrid Laurier", "conscrits", "1902", "Afrique du Sud", "volontaires", "1899", "Robert Borden", "Royaume-Uni"],
    photo: {
      src: "/historical-documents/boers-section-b/artillerie-cap-1900.jpg",
      caption: "L’artillerie canadienne traverse Le Cap, en Afrique du Sud, vers 1900.",
      credit: "Australian War Memorial · P00653.096",
      href: "https://www.awm.gov.au/collection/C47773",
    },
    retryQuestions: [
      {
        prompt: "Quel premier ministre canadien autorise le départ du premier contingent en 1899 ?",
        choices: ["Robert Borden.", "John A. Macdonald.", "Wilfrid Laurier.", "William Lyon Mackenzie King."],
        answer: 2,
        explanation: "Laurier dirige le gouvernement fédéral lorsque la guerre des Boers éclate en Afrique du Sud.",
      },
      {
        prompt: "Pourquoi peut-on parler d’un compromis dans la décision de Laurier ?",
        choices: [
          "Il laisse à Londres le choix des Canadiens qui devront partir.",
          "Il accepte une aide canadienne sans obliger les soldats à partir.",
          "Il permet des départs individuels sans organiser de contingent canadien.",
          "Il accepte de financer le conflit sans envoyer de contingent.",
        ],
        answer: 1,
        explanation: "Les impérialistes obtiennent une aide pour le Royaume-Uni. La participation des Canadiens au contingent reste volontaire.",
      },
      {
        prompt: "Quel témoignage fictif correspond au départ du premier contingent canadien pour la guerre des Boers ?",
        choices: [
          "« La loi me force à partir même si je n’ai pas voulu m’enrôler. »",
          "« Je m’engage, mais je dois payer seul ma traversée et mon équipement. »",
          "« Je me porte volontaire et Londres organise seule mon départ du Canada. »",
          "« Je me porte volontaire. Le Canada fournit mon équipement et organise la traversée. »",
        ],
        answer: 3,
        explanation: "En 1899, le gouvernement équipe et transporte des volontaires. Le service obligatoire étudié pour la Première Guerre mondiale date de 1917.",
      },
    ],
    questions: [
      {
        prompt: "Quelle décision illustre le compromis de Laurier pendant la guerre des Boers ?",
        choices: [
          "Laisser les volontaires s’enrôler directement à leurs frais dans l’armée britannique.",
          "Rendre le service militaire obligatoire pour les jeunes Canadiens.",
          "Financer les troupes britanniques sans constituer de contingent canadien.",
          "Organiser le départ de Canadiens qui choisissent de combattre.",
        ],
        answer: 3,
        explanation: "Laurier accepte d’aider le Royaume-Uni tout en laissant aux soldats le choix de participer.",
      },
      {
        prompt: "Pourquoi les impérialistes canadiens souhaitent-ils participer à cette guerre en Afrique du Sud ?",
        choices: [
          "Ils veulent faire reconnaître la neutralité militaire du Canada dans l’Empire.",
          "Ils estiment que le Canada doit soutenir l’Empire britannique.",
          "Ils souhaitent soutenir les républiques boers dans leur lutte contre Londres.",
          "Ils estiment qu’une loi britannique oblige déjà les Canadiens à servir en Afrique.",
        ],
        answer: 1,
        explanation: "Les impérialistes voient l’aide militaire au Royaume-Uni comme un devoir envers l’Empire britannique.",
      },
      {
        prompt: "Quelle aide le gouvernement canadien fournit-il au premier contingent envoyé en Afrique du Sud ?",
        choices: [
          "Il paie uniquement la solde des soldats après leur arrivée.",
          "Il finance le transport, mais laisse les soldats payer leur équipement.",
          "Il prend en charge l’équipement et le transport des soldats.",
          "Il fournit les uniformes mais laisse Londres organiser la traversée.",
        ],
        answer: 2,
        explanation: "Le gouvernement organise le transport et l’équipement du premier contingent, mais la participation à l’expédition reste volontaire.",
      },
    ],
    source: {
      label: "Musée canadien de la guerre — Les Canadiens et la guerre d’Afrique du Sud (1899–1902)",
      href: "https://www.warmuseum.ca/articles/for-queen-and-country-canadians-and-the-south-african-war-1899-1902",
    },
  },
];

export const revisionBank = createCatalog(originals);
export const revisionExercises = [...revisionBank, ...createTopicCatalog()];
export function exercisesFor(keys: readonly RevisionKey[]) {
  return keys.map(key => revisionExercises.find(r => r.id === "sujet-" + key || r.code === key)!);
}

// L'appelant fournit uniquement les questions dont la difficulté de connaissance est établie.
export function selectRevisions(questionIds: string[]) {
  return revisionBank.filter(entry => entry.questionIds.some(id => questionIds.includes(id)));
}
