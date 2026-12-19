import type { SectionBTemplate } from "./section-b-validation.ts";

// Le contexte sert à vérifier les liens sans recorriger les cases déjà réussies.
export const branches: Record<SectionBTemplate, string[][]> = {
  "deuxieme-industrialisation": [["energy","turbines","metal"],["sector","transport","market"]],
  "revendications-femmes": [["politicalDemand","action","opposition"],["legalStatus","restriction","civilGain"]],
  "boers": [["decision","recruitment","expenses"],["ideologies","imperialists","nationalists"]],
  "premiere-guerre-mondiale": [["recruitment","reason","tension"],["finance","participation","fundingUse"]],
  "industrialisation": [["central1","detail1","detail2"],["central2","detail3","detail4"]],
  "migrations": [["us_destination","us_causes","colonization"],["transatlantic","famine","quarantine"]],
  "politique-nationale": [["tariff","context","industrial"],["railway","settlement","trade"]],
  "eglise-catholique": [["ultramontanism","anticlericalism","survival_nationalism"],["confessional_dualism","education","social_works"]],
};

export function linkedAnswers(template: SectionBTemplate, pending: string[]) {
  return branches[template].flatMap(([central,...details]) => pending.includes(central)
    ? details.filter(id => !pending.includes(id))
    : details.some(id => pending.includes(id)) ? [central] : []);
}

export const guidance: Record<SectionBTemplate, Record<string, { why: string; variant: string }>> = {
  "deuxieme-industrialisation": {
    object: { why: "Les machines et les usines transforment la production dans plusieurs secteurs.", variant: "Les usines se développent, c’est l’industrialisation." },
    energy: { why: "L’énergie prend son nom de la force qui produit le courant.", variant: "C’est du courant fait avec la force de l’eau." },
    turbines: { why: "La différence de hauteur permet à l’eau de faire tourner les turbines.", variant: "L’eau descend de haut et fait tourner les machines de la centrale." },
    metal: { why: "Le courant permet de transformer l’oxyde en métal.", variant: "Ils fabriquent de l’alu." },
    sector: { why: "La pulperie transforme les billots en pâte destinée au papier.", variant: "Ils font de la pâte à papier." },
    transport: { why: "Le courant transporte les troncs jusqu’à l’usine.", variant: "Ils laissent descendre les billots sur la rivière." },
    market: { why: "La valeur des ventes à ce pays dépasse celle des autres destinations.", variant: "Les USA." },
  },
  "revendications-femmes": {
    object: { why: "Le droit de vote et les droits civils font partie d’un mouvement plus large.", variant: "La lutte pour les droits des femmes." },
    politicalDemand: { why: "Ce droit permet de participer aux décisions politiques de la province.", variant: "Pouvoir voter aux élections du Québec." },
    action: { why: "Une démarche auprès du gouvernement fait connaître la revendication.", variant: "Elles vont porter une pétition au parlement." },
    opposition: { why: "Les opposantes craignent que la politique éloigne les femmes de leur foyer.", variant: "Elles pensent que les mères auront moins de temps pour leur famille." },
    legalStatus: { why: "Le mariage limite la possibilité d’agir seule en droit civil.", variant: "Elles perdent de l’autonomie légale en se mariant." },
    restriction: { why: "Une restriction précise montre ce qu’une épouse ne peut faire seule.", variant: "Elle doit avoir l’accord de son mari pour signer un contrat." },
    civilGain: { why: "La réforme concerne les revenus du travail et les biens acquis avec cet argent.", variant: "Elles peuvent gérer l’argent qu’elles gagnent." },
  },
  "boers": {
    object: { why: "Le conflit en Afrique du Sud oppose les républiques boers au Royaume-Uni.", variant: "La guerre sud-africaine." },
    decision: { why: "Un contingent canadien prend part aux combats.", variant: "Le Canada envoie des soldats là-bas." },
    recruitment: { why: "Le choix de s’engager appartient à chaque volontaire.", variant: "Ceux qui veulent y aller s’inscrivent." },
    expenses: { why: "Le Canada paie notamment le voyage du contingent.", variant: "Le gouvernement paye leur trajet." },
    ideologies: { why: "Ces courants divergent sur les devoirs du Canada envers l’Empire.", variant: "Les impérialistes et les nationalistes canadiens-français." },
    imperialists: { why: "Les impérialistes estiment que le Canada doit soutenir l’Empire dont il fait partie.", variant: "On fait partie de l’Empire, donc on doit l’aider." },
    nationalists: { why: "Les nationalistes veulent que le Canada décide selon ses propres intérêts.", variant: "C’est pas au Canada de se battre pour les intérêts de Londres." },
  },
  "premiere-guerre-mondiale": {
    object: { why: "L’annonce de Londres et la mobilisation se situent dans le conflit de 1914 à 1918.", variant: "La Grande Guerre." },
    recruitment: { why: "Les hommes visés doivent se présenter même sans s’être portés volontaires.", variant: "On oblige les hommes visés à servir." },
    reason: { why: "Les volontaires ne suffisent plus à remplacer les soldats au front.", variant: "Il manque du monde pour remplacer les soldats." },
    tension: { why: "Le désaccord sur le service obligatoire accentue les tensions entre les deux groupes linguistiques.", variant: "Ça divise les francophones et les anglophones." },
    finance: { why: "Les emprunts et les impôts procurent à l’État de l’argent pour la guerre.", variant: "Ottawa emprunte aux gens." },
    participation: { why: "Le geste doit correspondre au financement choisi. Acheter une obligation, c’est prêter de l’argent à l’État.", variant: "Les gens prêtent leur argent en achetant des obligations." },
    fundingUse: { why: "Entretenir et équiper les troupes entraîne des dépenses militaires.", variant: "Ça sert à acheter des munitions." },
  },
  "industrialisation": {
    object: { why: "Le travail en manufacture transforme la production et la vie ouvrière.", variant: "C’est l’industrialisation." },
    central1: { why: "Les travailleurs se regroupent pour défendre durablement leurs intérêts.", variant: "Ils forment des syndicats." },
    detail1: { why: "La durée du travail, la paie et les amendes touchent directement les ouvriers.", variant: "Ils font de très longues journées." },
    detail2: { why: "Une action commune sert à faire pression sur l’employeur.", variant: "Ils arrêtent le travail ensemble pour protester." },
    central2: { why: "La production en manufacture permet de répartir les tâches et d’utiliser des machines.", variant: "Chacun fait une partie du produit." },
    detail3: { why: "Les manufactures se concentrent dans les centres urbains.", variant: "En ville." },
    detail4: { why: "Ces aménagements facilitent le transport des matières premières ou des marchandises.", variant: "Le canal de Lachine." },
  },
  "migrations": {
    object: { why: "Le même phénomène englobe les départs, les arrivées et les déplacements internes.", variant: "Les mouvements de population." },
    us_destination: { why: "La carte situe la destination dans le nord-est des États-Unis. Il faut nommer cette région.", variant: "La Nouvelle-Angleterre." },
    us_causes: { why: "Des difficultés à vivre de la terre poussent des familles à partir.", variant: "Ils ont trop de dettes pour garder leur terre." },
    colonization: { why: "Donner accès à de nouvelles terres facilite l’établissement au Québec.", variant: "On ouvre des chemins vers les terres à cultiver." },
    transatlantic: { why: "La gravure illustre un lieu d’origine parmi plusieurs pays de départ possibles.", variant: "L’Irlande." },
    famine: { why: "L’événement doit toucher le groupe choisi au moment de son départ.", variant: "La Grande Famine en Irlande." },
    quarantine: { why: "La séparation des passagers limite la propagation des maladies.", variant: "On isole les malades quand ils arrivent." },
  },
  "politique-nationale": {
    object: { why: "Ce programme réunit la protection des industries, le chemin de fer et la colonisation de l’Ouest.", variant: "La politique nationale de Macdonald." },
    context: { why: "La baisse des prix et les faillites révèlent des difficultés économiques générales.", variant: "La crise économique des années 1870." },
    trade: { why: "Pour décrire un échange, précise ce qui voyage et dans quel sens.", variant: "Le blé des Prairies va vers l’Est." },
    industrial: { why: "Les établissements qui se multiplient montrent une croissance de la production en usine.", variant: "De plus en plus de manufactures ouvrent." },
    tariff: { why: "Les droits de douane plus élevés rendent les produits importés moins concurrentiels.", variant: "On taxe davantage les importations pour aider nos usines." },
    railway: { why: "Ce réseau relie les marchés de l’Est à la côte du Pacifique.", variant: "Le CPR." },
    settlement: { why: "L’offre de lots agricoles vise à attirer des familles dans l’Ouest.", variant: "On offre des terres aux colons." },
  },
  "eglise-catholique": {
    object: { why: "Cette institution intervient dans la religion, l’éducation et l’assistance.", variant: "L’Église catholique." },
    ultramontanism: { why: "Ce courant place l’autorité religieuse au-dessus du pouvoir civil.", variant: "Pour eux l’Église passe avant l’État." },
    anticlericalism: { why: "La critique vise l’influence du clergé dans la vie publique.", variant: "Ils veulent que les prêtres se mêlent moins de politique." },
    survival_nationalism: { why: "La foi catholique fait partie de l’identité que ce courant cherche à préserver.", variant: "Ils veulent garder leur identité canadienne-française en gardant leur foi." },
    confessional_dualism: { why: "L’organisation des institutions dépend de la confession religieuse.", variant: "Les catholiques et les protestants ont chacun leur comité." },
    education: { why: "Les communautés religieuses participent à la formation des élèves.", variant: "Les religieuses font la classe." },
    social_works: { why: "Les soins aux malades illustrent le rôle social des communautés.", variant: "Les sœurs s’occupent des malades à l’hôpital." },
  },
};

export function explainCase(template: SectionBTemplate, id: string, answers: Readonly<Record<string,string>>) {
  if (template === "premiere-guerre-mondiale" && id === "participation" && /imp[oô]t|fiscal|taxe/iu.test(answers.finance ?? ""))
    return "Le contribuable verse une part de son revenu à l’État pour l’aider à financer ses dépenses.";
  return guidance[template][id].why;
}
