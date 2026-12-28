import type { GuideBank } from "./types.ts";

const housingId = "question:premiere-phase-d-industrialisation:conditions-de-logement";
const sanitation = /toilett|latrine|sanitaire|chasse d.eau|salles? de bains?|cabinet d.aisance|\bwc\b/iu;

// Rétracter une déduction sur la photo ne suffit pas à comparer les logements.
// Les réponses qui ajoutent une comparaison restent évaluées dans leur ensemble.
export function retractsHousingInference(id: string, oldError: string, answer: string) {
  if (id !== housingId || !sanitation.test(oldError)) return false;
  const text = answer.trim().toLowerCase().replace(/[.!…]+$/u, "").replace(/\s+/gu, " ");
  return /^(?:(?:sur |dans )la photo,? )?(?:(?:on|je) (?:ne )?(?:voit|vois) pas|la photo (?:ne )?montre pas) (?:les |de |des )?(?:toilettes?|latrines?|installations sanitaires)(?: à chasse d’eau)?(?: sur la photo| dans le salon)?$/u.test(text);
}

// Une piste de lecture doit ramener à un indice observable. On ne modifie
// ni le verdict ni les acquis de l’élève en choisissant la relance.
export function industrialSourceHint(
  id: string, documents: readonly string[], answer: string, error: string,
  target: number, level: 1 | 2, proposed = "",
) {
  const source = (ref: string, text: string) => {
    const number = documents.indexOf(ref) + 1;
    return number ? { difficulty: "source" as const, text: "Document " + number + " — " + text } : undefined;
  };
  if (id === housingId) {
    if (sanitation.test(answer) || sanitation.test(error) || sanitation.test(proposed)) {
      const photo = documents.indexOf("IND-HOUSING-MCDOUGALL") + 1;
      const survey = documents.indexOf("IND-HOUSING-AMES") + 1;
      if (!photo || !survey) return;
      const absent = /salles? de bains?/iu.test(answer) ? "La photo ne montre pas de salle de bain." : "La photo ne montre pas les toilettes.";
      const text = level === 1
        ? absent + " Compare le salon du document " + photo + " au nombre de pièces indiqué dans le document " + survey + ". Quelle différence observes-tu dans l’espace disponible ?"
        : "Observe les fauteuils du document " + photo + " et relis la première phrase du document " + survey + ". En quoi l’usage des pièces diffère-t-il entre les deux familles ?";
      return { difficulty: "source" as const, text };
    }
  }
  if (id === "question:premiere-phase-d-industrialisation:urbanisation-logement-ouvrier"
      && /photo|bâtiment|batiment|immeuble|maisons|côte à côte|collées|rapproch/iu.test(answer)) {
    return source("IND-URBANIZATION-AMES", level === 1
      ? "La photo montre seulement l’extérieur. Que révèle l’enquête sur l’espace disponible dans un logement ?"
      : "Compare le nombre de personnes au nombre de pièces dans un exemple de l’enquête. Comment décrirais-tu leurs conditions de logement ?");
  }
  if (id === "question:premiere-phase-d-industrialisation:organisation-des-ouvriers" && error
      && /gagn|obtenu|accordé|victoire|acquis/iu.test(answer)) {
    return source("IND-KNIGHTS-1886", level === 1
      ? "Relis les verbes de la déclaration. Que cherchent à obtenir les ouvriers ?"
      : "Relis les verbes au début des phrases. Quels problèmes les travailleurs veulent-ils régler en se regroupant ?");
  }
  if (id === "question:premiere-phase-d-industrialisation:canal-lachine-manufactures" && target === 1
      && error && /électri|electri/iu.test(error)) {
    return source("IND-LACHINE-WATERPOWER-1887", level === 1
      ? "Dans le rapport, comment la force de la chute est-elle transmise aux machines ?"
      : "Suis le mouvement de l’eau jusqu’aux roues. Que font tourner ces roues ?");
  }
}

export default {
  "question:premiere-phase-d-industrialisation:capitalisme-industriel": [
    ["Utilisation du capital pour équiper la manufacture ou embaucher", ["IND-CAP-CENSUS"], "À quoi sert l’argent que les propriétaires investissent ?", "Dans le recensement, quelle dépense permet de faire travailler des ouvriers ?"],
    ["Travail des ouvriers rendu possible par cet investissement", ["IND-CAP-CENSUS"], "Que font les ouvriers grâce à cet investissement ?", "Quel lien peux-tu faire entre les personnes employées et les biens recensés ?"],
    ["Lien entre la vente des biens produits, les coûts et le profit", ["IND-CAP-CENSUS", "IND-CAP-DOMINION"], "À quelle condition la vente des biens laisse-t-elle un gain aux propriétaires ?", "Que faut-il comparer aux recettes de la vente avant de pouvoir verser un dividende ?"],
  ],
  [housingId]: [
    ["Logement bourgeois sur l’aspect comparé. Les sanitaires ne sont pas visibles. Décrire le salon à la place corrige la déduction antérieure, même sans la nier explicitement.", ["IND-HOUSING-MCDOUGALL"], "Que permet de faire la pièce que tu vois sur la photo ?", "Que t’apprennent les meubles sur l’usage de cette pièce dans la résidence ?"],
    ["Logement ouvrier sur le même aspect. Le nombre de pièces complète le salon déjà décrit, même en deux messages. Les latrines seules ne permettent pas la comparaison.", ["IND-HOUSING-AMES"], "Sur ce même aspect, en quoi le logement ouvrier diffère-t-il ?", "Comment l’espace de toute une famille dans l’enquête se compare-t-il à celui réservé au salon sur la photo ?"],
  ],
  "question:premiere-phase-d-industrialisation:organisation-des-ouvriers": [
    ["Objectif concret du regroupement", ["IND-KNIGHTS-1886"], "Quel problème les ouvriers souhaitent-ils régler ?", "Quelle difficulté au travail peux-tu déduire d’une demande des Chevaliers du travail ?"],
    ["Autre objectif distinct ou avantage d’agir ensemble", ["IND-KNIGHTS-1886", "IND-I-004"], "Quelle autre raison peut pousser un ouvrier à rejoindre le groupe ?", "Quel avantage les travailleurs réunis sur la gravure peuvent-ils avoir face au patron, ou quelle autre demande lis-tu dans le texte ?"],
  ],
  "question:premiere-phase-d-industrialisation:canal-lachine-manufactures": [
    ["Utilité de la voie navigable pour les manufactures", ["IND-LACHINE-CORRIDOR-MAP"], "Que gagne une usine à s’installer près des quais ?", "Quel trajet les marchandises peuvent-elles faire entre le port et les manufactures de la carte ?"],
    ["Effet direct de la force de l’eau sur la production", ["IND-LACHINE-WATERPOWER-1887"], "Comment les usines utilisent-elles l’eau sur place ?", "D’après le rapport, que mettent en mouvement les roues entraînées par la chute ?"],
  ],
  "question:premiere-phase-d-industrialisation:urbanisation-logement-ouvrier": [
    ["Une conséquence précise pour les occupants du logement", ["IND-URBANIZATION-AMES"], "Que remarques-tu à l’intérieur des logements des familles ouvrières ?", "Dans l’enquête, que peux-tu déduire du nombre de personnes par rapport au nombre de pièces ?"],
  ],
} satisfies GuideBank;
