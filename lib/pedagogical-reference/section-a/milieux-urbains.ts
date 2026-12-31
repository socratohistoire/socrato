import type { GuideBank } from "./types.ts";

export default {
  "question:milieux-urbains:aqueduc-egouts": [
    ["L’aqueduc fournit l’eau aux habitants ou l’achemine jusqu’aux robinets.", ["MU-AQUEDUC-1918"], "Et l’aqueduc, à quoi sert-il pour les habitants?", "Suis le tuyau relié au robinet. Quand on l’ouvre, quel trajet fait l’eau?"],
    ["Les égouts emportent l’eau après usage. Accepter un exemple concret ou un sens de circulation clair.", ["MU-EGOUTS-1918"], "Quel est le rôle des égouts quand on vide la baignoire?", "Observe les tuyaux sous le plancher. Où va l’eau après avoir servi?"],
  ],
  "question:milieux-urbains:conditions-sanitaires": [
    ["Milieu ouvrier ou bas de la ville. Une comparaison juste inclut implicitement les deux milieux.", ["MU-AMES-LOGEMENTS", "MU-AMES-MORTALITE"], "Que constates-tu dans le milieu ouvrier sur l’aspect que tu compares?", "Repère le secteur ouvrier dans le tableau. Que disent les documents sur ses installations ou son taux de mortalité?"],
    ["Milieu bourgeois ou haut de la ville sur le même aspect. Accepter un comparatif bref qui situe les deux milieux.", ["MU-AMES-LOGEMENTS", "MU-AMES-MORTALITE"], "Sur ce même aspect, qu’en est-il dans le milieu bourgeois?", "Quel secteur correspond au milieu bourgeois et que remarques-tu en y observant le même aspect?"],
  ],
  "question:milieux-urbains:consequence-egouts": [
    ["Un seul effet expliqué de l’évacuation des eaux usées sur la vie quotidienne suffit. Accepter notamment un milieu plus propre, moins d’odeurs ou une diminution des risques de contamination.", ["MU-RUE-ROY-1910", "MU-COUR-MONTREAL-1914"], "Qu’est-ce que l’évacuation de ces eaux change pour les habitants?", "Relis le passage sur la rue Roy. Quel problème les passants évitent-ils si ces eaux passent par les égouts?"],
  ],
  "question:milieux-urbains:arvida-aluminerie": [
    ["Un seul but à expliquer : loger la main-d’œuvre. Accepter « pour loger ses ouvriers » ou tout équivalent, même implicite. La proximité, la construction et l’entreprise sont déjà données. Ne demander que ce qui manque.", ["MU-ARVIDA-BLANCHARD-1937", "MU-ARVIDA-AERIENNE-1928"], "À quel besoin des ouvriers le nouveau quartier répond-il?", "Au début du document 1, les campements sont temporaires. De quoi les ouvriers ont-ils besoin pour rester sur place?"],
  ],
  "question:milieux-urbains:filtration-atwater": [
    ["L’eau pouvait transmettre une maladie, ou la Ville voulait prévenir ce risque. Une seule de ces formulations suffit. Les soupçons seuls ne précisent pas le risque.", ["MU-TYPHOIDE-TRIBUNE-1909", "MU-ATWATER-CHANTIER"], "Quel risque la Ville cherche-t-elle à réduire pour les gens qui boivent cette eau?", "Relis le début de l’article. Que veut éviter la Ville en agissant sur l’eau de l’aqueduc?"],
  ],
  "question:milieux-urbains:goutte-de-lait": [
    ["Une raison de créer les dispensaires. Accepter le problème (forte mortalité infantile) ou le but (réduire les décès ou prévenir les maladies chez les nourrissons). Les services offerts seuls ne suffisent pas.", ["MU-RAPPORT-LACHAPELLE"], "Quel effet cherche-t-on à obtenir pour les bébés grâce à ces services?", "En consultant un médecin dès les premiers signes de maladie, que veut-on éviter chez les nourrissons?"],
  ],
  "question:milieux-urbains:mortalite-infantile": [
    ["Un facteur de mortalité infantile, comme la mauvaise conservation du lait", ["MU-LAIT-1914", "MU-GUIDE-ENFANTS-1912"], "Qu’est-ce qui peut nuire à la qualité du lait pendant le trajet?", "Quel risque la précaution recommandée en été cherche-t-elle à éviter?"],
  ],
  "question:milieux-urbains:maladies-infectieuses": [
    ["Une condition de vie et son effet sur la transmission d’une maladie", ["MU-RAPPORT-1910", "MU-COUR-BARRE"], "Quelle condition de logement pourrait faciliter la transmission d’une maladie?", "Si une personne tombe malade, comment les conditions décrites à la fin du rapport exposent-elles les autres occupants?"],
  ],
  "question:milieux-urbains:causalite-goutte-de-lait": [
    ["Du lait de mauvaise qualité peut rendre les nourrissons malades.", ["MU-LACHAPELLE-ALIMENTATION"], "Quel problème le médecin observe-t-il dans l’alimentation des bébés?", "À la fin du rapport, que reproche le médecin au lait donné à certains bébés?"],
    ["En réponse à ce risque, les dispensaires offrent un lait plus sûr ou des conseils adaptés à l’alimentation.", ["MU-DISPENSAIRE-SAINTE-JUSTINE", "MU-LACHAPELLE-ALIMENTATION"], "Comment les dispensaires interviennent-ils face à ce risque?", "Au début du rapport, quelle intervention peut protéger les bébés du problème que tu as relevé?"],
    ["L’intervention contribue à réduire les décès de nourrissons. Une baisse des maladies seule ne précise pas l’évolution de la mortalité.", ["MU-MORTALITE-MONTREAL", "MU-LACHAPELLE-ALIMENTATION"], "Comment cette intervention peut-elle contribuer à la tendance observée dans le tableau?", "Compare le taux de 1912, vers l’époque de la photo, à celui de 1936. Comment les interventions décrites dans le rapport ont-elles pu contribuer à ce changement ?"],
  ],
  "question:milieux-urbains:causalite-expansion": [
    ["Nouvelles usines et emplois", ["MU-ARVIDA-USINE"], "Qu’est-ce qui change à Arvida en 1926?", "De quoi l’entreprise a-t-elle besoin pour faire fonctionner sa nouvelle usine?"],
    ["Les emplois attirent des travailleurs et leurs familles en ville", ["MU-ARVIDA-USINE", "MU-FAMILLES"], "Qu’est-ce qui peut inciter une famille à s’installer près d’une nouvelle usine?", "Quel espoir du chef de famille peut se réaliser là où une usine ouvre ses portes?"],
    ["Le besoin de loger les nouveaux arrivants étend l’espace bâti", ["MU-ARVIDA-OERSTED"], "Comment l’arrivée de nouvelles familles transforme-t-elle l’espace autour de l’usine?", "À quel besoin des nouveaux arrivants répond ce qu’on voit au premier plan de la photo?"],
  ],
  "question:milieux-urbains:croissance-villes": [
    ["Installation en ville de personnes venues des campagnes pour travailler ou autre cause expliquée", ["MU-CAMPAGNES", "MU-VALLEYFIELD"], "Pourquoi les personnes du premier extrait changent-elles de milieu de vie?", "Où vont les artisans et les jeunes femmes pour trouver du travail, et quel effet cela a-t-il sur la population de cet endroit?"],
    ["Installation en ville de personnes venues de l’étranger ou autre cause distincte expliquée", ["MU-IMMIGRATION"], "Que font les travailleurs du deuxième extrait une fois les travaux terminés?", "Où s’installent ces travailleurs et quel effet leur arrivée a-t-elle sur la population de cet endroit?"],
  ],
  "question:milieux-urbains:objectif-commun": [
    ["Un seul objectif partagé, par exemple protéger la santé ou prévenir les maladies. Accepter une formulation brève et implicite sans exiger un exemple par service.", ["MU-BOUCHER-BAINS-1928", "MU-LACHAPELLE-PREVENTION"], "Au-delà des moyens utilisés, quel résultat ces deux services recherchent-ils?", "Que cherche-t-on à éviter en recommandant des bains réguliers ou en surveillant la qualité du lait des bébés?"],
  ],
  "question:milieux-urbains:causalite-transport": [
    ["La population des villes augmente.", ["MU-POPULATION-TRANSPORT"], "Quelle tendance les deux villes ont-elles en commun?", "Que remarques-tu en comparant les deux recensements pour une même ville?"],
    ["La croissance urbaine augmente le nombre de voyageurs ou allonge les trajets quotidiens.", ["MU-OUVRIERS-TRAMWAYS-1916", "MU-POPULATION-TRANSPORT"], "Comment la croissance de la ville modifie-t-elle les déplacements quotidiens?", "Quand la population augmente, que se passe-t-il à la sortie des ateliers si les travailleurs rentrent chez eux en même temps?"],
    ["Les besoins accrus amènent à prévoir ou à réaliser une extension du réseau ou une augmentation du service. Accepter les travaux projetés.", ["MU-TRAMWAYS-MONTREAL-1918", "MU-OUVRIERS-TRAMWAYS-1916"], "Comment le réseau peut-il s’adapter à ces besoins?", "Comment les nouvelles voies de la rue Iberville pourraient-elles faciliter le retour des ouvriers chez eux?"],
  ],
  "question:milieux-urbains:construction-bains-publics": [
    ["Un objectif précis de la municipalité. Accepter notamment la possibilité de se laver ou une meilleure hygiène. Distinguer le besoin de départ du résultat recherché.", ["MU-BAIN-TURCOT", "MU-SAINT-LOUIS-1908"], "Que veut rendre possible la municipalité pour ces familles?", "Compare ce qui manque dans les maisons aux installations du bain Turcot. Quel geste du quotidien devient plus facile?"],
  ],
  "question:milieux-urbains:bains-publics": [
    ["Au départ, les bains permettent aux habitants de se laver ou de faire leur toilette. Accepter une formulation implicite claire. Le manque de baignoires seul donne un contexte.", ["MU-BAIN-MAISONNEUVE-1916"], "Au début du siècle, à quoi servaient les bains publics pour les familles?", "Relis la légende de la photo. Que pouvait-on faire au bain public quand on n’avait pas de baignoire chez soi?"],
    ["Les bains servent aussi à nager, à plonger, à pratiquer un loisir ou un sport, ou à tenir des compétitions. Un seul exemple suffit. Distinguer la possibilité de tenir des concours de la tenue réelle d’un concours. Ne pas exiger de cours de natation. Si l’élève exclut la toilette, demander à quoi servent les baignoires du bain Hogan.", ["MU-BAIN-HOGAN-1931"], "Dans les années 1930, que peut-on aussi faire dans un bain public?", "D’après l’article, que peut-on faire dans cette piscine équipée de tremplins?"],
  ],
  "question:milieux-urbains:tramways-quebec": [
    ["Au départ, les chevaux tirent les tramways. Accepter la traction animale ou un changement qui implique clairement le remplacement de l’ancien mode de traction, comme l’électrification des tramways.", ["MU-TRAM-QUEBEC-1894"], "À la fin du XIXᵉ siècle, qu’est-ce qui faisait avancer le tramway?", "Observe l’avant de la voiture de 1894. Qu’est-ce qui la tire sur les rails?"],
    ["Ensuite, les tramways avancent grâce à l’électricité. Accepter le courant, même en réponse brève à une relance, ou l’électrification des tramways. Si l’élève mentionne uniquement la disparition des chevaux ou l’ajout d’une perche, le nouveau mode de traction reste à préciser.", ["MU-TRAM-QUEBEC-1900"], "Qu’est-ce qui fait avancer le tramway sur la deuxième photo?", "Relis la légende. Que capte la perche pour faire avancer le tramway?"],
  ],
  "question:milieux-urbains:repartition-1901-1921": [
    ["Évolution de la part rurale ou urbaine, ou changement du milieu majoritaire", ["MU-RECENSEMENTS"], "Quel milieu regroupe le plus de Québécois au début de la période et à la fin?", "Compare les deux pourcentages de chaque ligne. Que remarques-tu en passant de 1901 à 1921?"],
  ],
} satisfies GuideBank;
