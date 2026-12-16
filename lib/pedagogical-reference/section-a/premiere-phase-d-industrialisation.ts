import type { GuideBank } from "./types.ts";

export default {
  "question:premiere-phase-d-industrialisation:capitalisme-industriel": [
    ["Investissement des bourgeois et capital", ["IND-CAP-CENSUS"], "À quoi sert l’argent des propriétaires?", "Relie le capital des bourgeois aux moyens de production."],
    ["Rôle des ouvriers", ["IND-CAP-UNION"], "Qui transforme les matières en produits?", "Quelle contribution les ouvriers apportent-ils à la manufacture?"],
    ["Origine du profit", ["IND-CAP-DOMINION"], "Que rapportent les produits vendus?", "Comment les ventes peuvent-elles laisser un gain aux propriétaires après les dépenses?"],
  ],
  "question:premiere-phase-d-industrialisation:conditions-de-logement": [
    ["Détail du logement bourgeois", ["IND-HOUSING-MCDOUGALL"], "Quel aspect de la pièce peux-tu décrire?", "Repère un détail concret sur l’espace ou l’aménagement."],
    ["Comparaison ouvrière sur le même aspect", ["IND-HOUSING-AMES"], "Que dit le texte du logement ouvrier?", "Compare le même aspect à ton observation de la résidence bourgeoise."],
  ],
  "question:premiere-phase-d-industrialisation:organisation-des-ouvriers": [
    ["Première revendication expliquée", ["IND-KNIGHTS-1886", "IND-I-004"], "Qu’espèrent obtenir les travailleurs en s’unissant?", "Relie une revendication à une amélioration de leur quotidien."],
    ["Autre motif distinct expliqué", ["IND-KNIGHTS-1886", "IND-I-004"], "Quelle autre condition veulent-ils changer?", "Choisis un deuxième enjeu et explique l’intérêt de le défendre ensemble."],
  ],
  "question:premiere-phase-d-industrialisation:canal-lachine-manufactures": [
    ["Transport et effet sur les manufactures", ["IND-LACHINE-CORRIDOR-MAP"], "Quel avantage le transport par le canal offre-t-il aux manufactures?", "Comment les quais facilitent-ils l’approvisionnement ou les expéditions des usines?"],
    ["Énergie et effet sur la production", ["IND-LACHINE-WATERPOWER-1887"], "À quoi l’eau peut-elle servir sur place?", "Comment le mouvement de l’eau aide-t-il les machines à fonctionner?"],
  ],
  "question:premiere-phase-d-industrialisation:urbanisation-logement-ouvrier": [
    ["Conséquence sur le logement", ["IND-URBANIZATION-AMES", "IND-URBANIZATION-NOTMAN"], "Que devient l’espace disponible par famille?", "Compare le nombre de personnes à la place dont elles disposent."],
  ],
} satisfies GuideBank;
