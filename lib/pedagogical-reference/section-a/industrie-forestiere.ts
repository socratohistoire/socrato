import type { GuideBank } from "./types.ts";

export default {
  "question:industrie-forestiere:villes-americaines-bois-sciage": [
    ["Besoin lié à la croissance urbaine", ["FOR-CITIES-RECORD"], "Que faut-il construire quand une ville grandit?", "Quel matériau les chantiers américains doivent-ils commander davantage?"],
    ["Effet sur la production ou les débouchés des scieries québécoises. La seule demande de planches aux États-Unis reste insuffisante.", ["FOR-CITIES-GERIN"], "Comment les besoins de construction influencent-ils les commandes aux scieries du Québec ?", "Quand les commandes augmentent, que doivent faire les scieries du Québec ?"],
  ],
  "question:industrie-forestiere:scieries-villages-saguenay": [
    ["Attraction des familles par le travail", ["FOR-VILLAGES-PAPINEAU", "FOR-VILLAGES-PILOTE"], "Pourquoi des familles se déplaceraient-elles vers les scieries?", "Quel moyen de gagner sa vie peut les inciter à s’y installer?"],
    ["Effet des installations sur le peuplement", ["FOR-VILLAGES-PILOTE", "FOR-VILLAGES-MAP"], "Comment la présence des scieries amène-t-elle de nouveaux habitants dans les villages ?", "Quel lien fais-tu entre ces installations et les localités que tu repères sur la carte ?"],
  ],
  "question:industrie-forestiere:scieries-cours-eau": [
    ["Arrivée des billots par l’eau", ["FOR-WATER-CARON"], "Comment le bois arrive-t-il au moulin?", "Suis le trajet des billots depuis la forêt. Quel avantage offre cet emplacement ?"],
    ["Énergie fournie au moulin", ["FOR-WATER-EDDY"], "À quoi peut servir le courant une fois le bois arrivé?", "Quelle partie de la scierie l’eau peut-elle mettre en mouvement?"],
  ],
  "question:industrie-forestiere:bois-equarri-bois-de-sciage": [
    ["Une transformation entre deux moments", ["FOR-I-001", "FOR-T-002"], "Que remarques-tu en comparant les produits ou leurs acheteurs?", "Choisis une seule caractéristique. Comment évolue-t-elle du début à la fin de la période ?"],
  ],
  "question:industrie-forestiere:facteurs-regions-exploitation": [
    ["Aménagement facilitant le transport", ["FOR-I-003"], "Quel obstacle les installations permettent-elles de franchir?", "Comment l’un des aménagements du cours d’eau facilite-t-il la circulation du bois ?"],
    ["Demande extérieure de bois", ["FOR-T-004"], "D’où viennent les commandes de bois?", "Pourquoi les besoins de ce marché poussent-ils les exploitants à étendre les coupes?"],
  ],
} satisfies GuideBank;
