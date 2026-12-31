import type { GuideBank } from "./types.ts";

const foreignCapitalId = "question:deuxieme-phase-d-industrialisation:provenance-investissements-etrangers";

// Un dépassement exprime à lui seul les deux rangs. Une formulation plus
// complexe (date, négation, autre affirmation) reste soumise à l’analyse.
export function isForeignCapitalCrossover(id: string, answer: string) {
  if (id !== foreignCapitalId) return false;
  const text = answer.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/[-‑–—]/gu, " ").replace(/\s+/gu, " ").trim().replace(/[.!…]+$/u, "").trim();
  const sides = text.split(/ (?:depassent|ont depasse|surpassent|devancent|passent devant|sont passes devant) /u);
  if (sides.length !== 2) return false;
  const [subject, object] = sides;
  if (/^(?:les etats unis|les usa)$/u.test(subject)) {
    return /^(?:le royaume uni|la grande bretagne)$/u.test(object);
  }
  return /^les (?:investissements|capitaux) (?:americains|des etats unis|des usa)$/u.test(subject)
    && /^(?:ceux (?:du royaume uni|de la grande bretagne)|les (?:investissements|capitaux) britanniques)$/u.test(object);
}

// La baisse du montant britannique et la perte du premier rang sont deux idées distinctes.
export function foreignCapitalFollowUp(id: string, evidence: string[], error: string) {
  if (id !== foreignCapitalId || !/\b(diminu|baiss|recul|chut|décr[oû])/iu.test(error)) return;
  const americanRise = evidence.some(quote =>
    /(?:américains?|americains?|états[- ]unis|etats[- ]unis|usa)\s+(?:(?:ont|a|sont en)\s+)?(?:augment|progress|grimp|hausse)/iu.test(quote)
  );
  if (!americanRise) return;
  return {
    recognition: "Tu as bien relevé la hausse des investissements américains.",
    prompt: "Observe les investissements britanniques en 1900 et en 1929. Quelle différence remarques-tu dans le classement des deux pays entre ces deux années ?",
  };
}

export default {
  "question:deuxieme-phase-d-industrialisation:facteurs-naturels-hydroelectricite": [
    ["Réseau ou débit des cours d’eau", ["IND2-HYDRO-ADAMS"], "Que remarques-tu sur la quantité d’eau disponible pour les centrales?", "Que remarques-tu sur le nombre ou le débit des cours d’eau?"],
    ["Dénivellation du terrain", ["IND2-HYDRO-LIVERNOIS"], "Comment le terrain modifie-t-il le parcours de l’eau?", "Que se passe-t-il quand la hauteur du sol varie brusquement le long de la rivière?"],
  ],
  "question:deuxieme-phase-d-industrialisation:hydroelectricite-implantation-industries": [
    ["L’accès à beaucoup d’électricité ou à de l’électricité abordable, selon le besoin expliqué.", ["IND2-IMPLANTATION-CENTRALE", "IND2-IMPLANTATION-CARBURE"], "Quel avantage énergétique les centrales offrent-elles aux entreprises?", "Que peuvent obtenir les usines installées dans la région de Shawinigan?"],
    ["Cet avantage répond à un besoin de fabrication ou réduit les coûts et attire les entreprises. Une explication cohérente suffit.", ["IND2-IMPLANTATION-CARBURE"], "Pourquoi cet avantage influence-t-il le choix de l’emplacement?", "Comment les besoins de l’usine évoquée dans le texte peuvent-ils expliquer le choix de cette région?"],
  ],
  "question:deuxieme-phase-d-industrialisation:changement-sources-energie": [
    ["Énergie de la première phase", ["IND2-ENERGIE-GRAVEL"], "Qu’est-ce qui fait fonctionner les premières machines?", "Quelle force met en mouvement les machines qui travaillent le bois ?"],
    ["Évolution de la source d’énergie", ["IND2-ENERGIE-ALUMINERIE"], "Quelle énergie utilise ensuite l’aluminerie?", "En quoi l’énergie qui alimente cette machine diffère-t-elle de celle des premières machines ?"],
  ],
  "question:deuxieme-phase-d-industrialisation:localisation-industries": [
    ["Localisation initiale", ["IND2-LIEUX-RECENSEMENT"], "Où se concentrent les premières manufactures?", "Quel type de centre accueille ces établissements?"],
    ["Évolution de la localisation", ["IND2-LIEUX-METAUX"], "Où voit-on ensuite apparaître des industries?", "Où les nouvelles industries s’installent-elles par rapport aux premiers centres industriels ?"],
  ],
  "question:deuxieme-phase-d-industrialisation:monopoles-consommateurs": [
    ["Une conséquence liée au monopole. Écarts de prix entre villes attribués au monopole = accepted, même sans préciser le mécanisme. Simple constat des écarts sans lien = partial.", ["IND2-MONOPOLE-LAPOINTE", "IND2-MONOPOLE-FACTURES"], "D’après le début du rapport, quel choix ont les familles quand une seule compagnie distribue l’électricité dans leur ville?", "Une famille de Joliette voudrait payer moins cher. Comment l’absence de concurrence dans sa ville limite-t-elle son choix de fournisseur?"],
  ],
  [foreignCapitalId]: [
    ["Origine principale en 1900, aussi exprimée par le pays dépassé", ["IND2-CAPITAUX-TABLEAU"], "En 1900, quel pays investit le plus au Canada?", "Compare les deux montants sur la ligne de 1900. Quel pays occupe le premier rang?"],
    ["Nouvelle origine dominante en 1929, aussi exprimée par le pays qui dépasse l’autre", ["IND2-CAPITAUX-TABLEAU"], "Qui occupe le premier rang à la fin?", "Compare les montants sur la ligne de 1929. Quel pays occupe maintenant le premier rang?"],
  ],
  "question:deuxieme-phase-d-industrialisation:crise-1929-marche-americain": [
    ["Effet du recul de la demande américaine", ["IND2-CRISE-PAPIER"], "Que se passe-t-il si les acheteurs commandent moins de papier?", "Pourquoi les papetières québécoises sont-elles touchées par une crise à l’étranger?"],
    ["Conséquence au Québec", ["IND2-CRISE-PAPIER", "IND2-CRISE-MEURLING"], "Comment les entreprises ou les travailleurs sont-ils touchés?", "Comment la baisse des ventes se répercute-t-elle sur la production ou sur les travailleurs ?"],
  ],
  "question:deuxieme-phase-d-industrialisation:production-domestique-manufacturiere": [
    ["Moyen domestique", ["IND2-FILAGE-CAP"], "Quel outil reconnais-tu au foyer?", "Comment la personne actionne-t-elle cet outil?"],
    ["Différence en manufacture", ["IND2-FILAGE-SHAWINIGAN"], "Que remarques-tu du matériel de l’usine?", "Quelle place les machines occupent-elles dans chacune des deux façons de produire le fil ?"],
  ],
  "question:deuxieme-phase-d-industrialisation:hydro-quebec-1944": [
    ["Évolution du rôle de l’État", ["IND2-HQ-JOURNAL", "IND2-HQ-LOI"], "Comment le rôle de l’État dans le secteur de l’électricité change-t-il en 1944?", "Quelles activités l’État peut-il désormais exercer lui-même grâce à Hydro-Québec?"],
  ],
  "question:deuxieme-phase-d-industrialisation:demande-americaine-papier-journal": [
    ["Presse et demande de papier", ["IND2-JOURNAUX-USA"], "Qu’est-ce qui change dans les journaux américains?", "En quoi le contenu à imprimer influence-t-il la quantité de papier nécessaire?"],
    ["Retombées pour les papetières", ["IND2-PAPETIERES-QC"], "Quel effet les commandes des journaux américains ont-elles sur la production des papetières québécoises?", "Comment ces commandes influencent-elles l’activité des usines au Québec?"],
  ],
  "question:deuxieme-phase-d-industrialisation:role-etat-industries": [
    ["Intervention sur le bois", ["IND2-ETAT-BOIS"], "Quelle règle touche les entreprises forestières?", "Que leur impose-t-on pour le bois des terres publiques?"],
    ["Intervention en formation", ["IND2-ETAT-ECOLE"], "À quoi sert l’atelier photographié?", "Comment le gouvernement aide-t-il à préparer la main-d’œuvre?"],
  ],
  "question:deuxieme-phase-d-industrialisation:causalite-hydroelectricite-aluminium": [
    ["Ressources hydrauliques", ["IND2-ALU-CHUTES"], "Quel avantage naturel offre le site?", "Qu’arrive-t-il à l’eau lorsque la hauteur du terrain varie?"],
    ["Transformation en électricité", ["IND2-ALU-MAURICIE"], "Que fait la centrale avec la force de l’eau?", "Comment cette ressource permet-elle de produire l’énergie nécessaire aux usines?"],
    ["Choix d’implantation de l’aluminerie", ["IND2-ALU-USINE"], "Pourquoi cette production attire-t-elle une aluminerie?", "En quoi l’énergie disponible sur place répond-elle aux besoins de fabrication de l’aluminium ?"],
  ],
  "question:deuxieme-phase-d-industrialisation:aluminium-entreprises-americaines": [
    ["Un avantage expliqué au choix, énergie peu coûteuse ou acheminement de la bauxite importée par le Saguenay", ["IND2-IMPLANTATION-CENTRALE", "IND2-ALCOA-SAGUENAY"], "Quel avantage du Québec facilite la production d’aluminium?", "Comment le coût de l’énergie ou le transport de la matière première peut-il influencer le choix du site?"],
  ],
  "question:deuxieme-phase-d-industrialisation:essor-pates-papiers": [
    ["Première condition régionale et effet", ["IND2-PAPIER-BILLOTS", "IND2-PAPIER-ENERGIE"], "Qu’apportent les forêts aux papetières?", "Comment la disponibilité locale des billots facilite-t-elle la fabrication de la pâte?"],
    ["Autre condition et effet", ["IND2-PAPIER-BILLOTS", "IND2-PAPIER-ENERGIE"], "De quoi les machines ont-elles besoin?", "Quel avantage les papetières tirent-elles des ressources énergétiques de la région?"],
  ],
  "question:deuxieme-phase-d-industrialisation:causalite-industrie-guerre": [
    ["Besoins des Alliés", ["IND2-GUERRE-ALLIES"], "Que demandent les Alliés au Canada?", "Quel matériel devient prioritaire pendant le conflit?"],
    ["Adaptation de la production", ["IND2-GUERRE-PRODUCTION"], "Comment les usines répondent-elles à ces demandes?", "Quel lien fais-tu entre les commandes militaires et l’évolution de la production dans le tableau ?"],
    ["Effet sur l’emploi féminin", ["IND2-GUERRE-EMPLOI-FEMMES"], "Comment la hausse de la production se répercute-t-elle sur l’emploi des femmes?", "Comment le besoin de main-d’œuvre explique-t-il l’évolution des effectifs féminins?"],
  ],
} satisfies GuideBank;
