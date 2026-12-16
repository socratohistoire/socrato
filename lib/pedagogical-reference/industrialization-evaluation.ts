import type { ARPElement } from "../pedagogical-session-engine/types.ts";

type Accompaniment = { criteria: readonly string[]; hint: string };
const GUIDES: Readonly<Record<string, Accompaniment>> = {
  "capitalisme-industriel": {
    criteria: ["Expliquer le mécanisme capital investi par les bourgeois/propriétaires → équipements et ouvriers salariés → fabrication et vente de biens → profit si les recettes dépassent les coûts. Un appui documentaire pertinent intégré au lien suffit, comme les capitaux et salaires recensés ou les dividendes aux actionnaires. Ne pas exiger les trois documents, tous les chiffres, le taux de dividende, la dépendance familiale ou une citation. La consigne demande capital, bourgeois et ouvriers; si un synonyme juste remplace un terme, ne pas en faire une erreur historique. Ne pas confondre salaire, valeur de production et profit : la valeur des biens moins les seuls salaires ne donne pas le bénéfice net, car il existe d’autres coûts. L’ouvrier reçoit un salaire; un actionnaire peut recevoir une part des bénéfices, sans dividende garanti."],
    hint: "Que permet d’acheter le capital? Qui fabrique les biens et reçoit un salaire? Que reste-t-il à l’entreprise lorsque les ventes couvrent ses coûts?",
  },
  "conditions-de-logement": {
    criteria: ["Comparer UN même aspect du logement avec un détail juste de chaque document : salon bourgeois aménagé et réservé à la détente/réception, visible sur la photo, contre quelques pièces pour toute la famille dans les logements ouvriers les plus exigus décrits par Ames. Une opposition claire entre espace consacré à une fonction et espace familial limité suffit. Accepter une autre comparaison réellement étayée, sans exiger tous les meubles, les noms, les dates, des chiffres exacts ou les installations sanitaires. La photo ne montre ni toutes les pièces ni les toilettes de la résidence; ne pas en déduire qu’elle possède nécessairement des sanitaires modernes. Le secteur le plus exigu n’est pas l’ensemble des logements ouvriers."],
    hint: "Observe l’usage de la pièce bourgeoise, puis combien de pièces certaines familles ouvrières partagent. Que peux-tu comparer sur l’espace disponible?",
  },
  "organisation-des-ouvriers": {
    criteria: ["Expliquer DEUX éléments distincts : deux revendications reliées au problème qu’elles cherchent à résoudre (santé/sécurité contre risques; huit heures contre longues journées; salaire égal pour un même travail contre inégalités), OU une revendication expliquée et le regroupement/l’action collective qui donne du poids pour la faire entendre. Deux revendications peuvent venir du seul texte des Chevaliers du travail : ne pas rendre l’image obligatoire. Une phrase concise peut expliquer les deux éléments. Ne pas exiger les trois revendications, une date exacte ou une citation. La gravure permet de reconnaître un rassemblement ou une grève, pas d’attribuer aux grévistes de 1878 la déclaration de 1886 ni de prouver que les demandes ont déjà été obtenues. Sécurité et santé comptent normalement comme un même objectif de protection, sans multiplier artificiellement les éléments."],
    hint: "Choisis deux problèmes que les travailleurs veulent résoudre, ou un problème et l’avantage de se regrouper pour agir. Relie chaque demande à son objectif.",
  },
  "canal-lachine-manufactures": {
    criteria: ["Expliquer DEUX mécanismes : transport par voie navigable/quais permettant d’approvisionner les manufactures ou d’expédier leurs produits; force de l’eau/chutes permettant d’actionner les roues et les machines. Un indice de la carte et un fait du rapport peuvent être intégrés directement à ces explications. Ne pas imposer les noms de bassins, des écluses ou des entreprises, une citation ou les deux flux de marchandises. L’arrivée des matières premières et l’envoi des produits sont deux usages d’un même mécanisme de transport, pas les deux mécanismes attendus. L’eau actionne directement des machines; le document ne décrit pas la production d’électricité. Si un mécanisme est expliqué, conserver cet acquis et demander seulement l’autre."],
    hint: "La carte montre une voie navigable et des quais; le rapport décrit des roues entraînées par l’eau. Qu’apporte chacun aux manufactures?",
  },
  "urbanisation-logement-ouvrier": {
    criteria: ["Identifier UNE conséquence sur le logement : surpeuplement, entassement, promiscuité ou plusieurs personnes dans peu de pièces. Une courte phrase, voire le terme surpeuplement, suffit pour cette question qui demande d’indiquer un fait. Ne pas réclamer une explication causale développée, un chiffre, une citation ou un indice de chacun des deux documents; la photo seule ne prouve pas le nombre d’habitants par logement. Bâtiments rapprochés sans conséquence pour l’habitation reste partiel. Ne pas substituer une cause de l’urbanisation à la conséquence demandée ni généraliser les exemples de l’enquête à toutes les familles."],
    hint: "Que montrent les exemples du nombre de personnes qui partagent seulement quelques pièces? Nomme la conséquence pour le logement.",
  },
  "developpement-economie": {
    criteria: ["Repérer DEUX ensembles ARP, pas davantage : 1. transformation de la production par mécanisation et/ou répartition en tâches, raison expliquant comment cela permet de produire davantage ou plus vite, preuve précise du dossier (machine qui coud, découpe une semelle ou pose un talon, ou estimation de la hausse de production associée à cette description). Une machine ou une opération précise suffit; ne pas exiger toute la liste ni le pourcentage. 2. transformation de l’emploi : travail agricole rural comparé aux emplois salariés en manufacture, raison expliquant l’attraction possible d’un revenu industriel ou de postes disponibles, preuve précise du dossier (emplois/salaires de la chaussure recensés, recrutement au-delà de Magog et origine des travailleurs, ou situation agricole précise reliée à la comparaison). Le contraste rural/ville doit être présent dans l’ensemble A-R-P; ne pas forcer sa répétition dans chaque case. Un fait peut être intégré à sa raison. Les deux volets doivent avoir chacun un fait pertinent, mais les quatre documents et tous les chiffres ne sont pas obligatoires. Ne pas dire que tous les cultivateurs partent, que le salaire industriel est garanti supérieur, que toute la production est un profit ou que les machines expliquent à elles seules toute la croissance. La cible de 150 mots est indicative. Les quotes doivent reproduire exactement le texte de l’élève; conserver les six composantes justes et ne demander qu’une correction locale à la fois. Lorsqu’un seul fait est corrigé, ne pas réévaluer comme absents les autres acquis. ARP concerne uniquement cette question de développement."],
    hint: "Pour chaque volet, vérifie ton affirmation, la raison qui explique le changement et un fait précis : une machine ou une tâche pour la production; un emploi, un recrutement ou un salaire pour l’attraction des manufactures.",
  },
};
const SECOND_PHASE_QUESTION = "question:deuxieme-phase-d-industrialisation:developpement-consequences";
const HYDRO_QUESTION = "question:deuxieme-phase-d-industrialisation:facteurs-naturels-hydroelectricite";
const LOCATION_QUESTION = "question:deuxieme-phase-d-industrialisation:hydroelectricite-implantation-industries";
const ENERGY_QUESTION = "question:deuxieme-phase-d-industrialisation:changement-sources-energie";
const GEOGRAPHY_QUESTION = "question:deuxieme-phase-d-industrialisation:localisation-industries";
const INDUSTRIAL_POLICY_ID = "question:deuxieme-phase-d-industrialisation:role-etat-industries";
const INDUSTRIAL_POLICY_GUIDE: Accompaniment = {
  hint: "Quel changement le Québec impose-t-il aux entreprises dans le document 1 ? Dans le document 2, que permet l’argent versé par le gouvernement ?",
  criteria: [
    "Deux moyens distincts suffisent, même en quelques mots et dans n’importe quel ordre. Accepter par exemple « Il oblige à transformer le bois ici et il aide à former des ouvriers qualifiés ». Ne pas exiger de date, de pourcentage, de citation, de nom d’école ni d’explication des effets.",
    "Le document 1 vise le bois à pâte des terres publiques à transformer au Canada avant exportation. Accepter une formulation abrégée si la restriction sur le bois brut ou la transformation locale est claire. Ne compter qu’une fois la règle et son effet. Une baisse des exportations seule est un résultat. Une interdiction de toute exportation de bois est fausse.",
    "Pour le document 2, accepter le financement ou la création d’écoles techniques, ou le soutien à la formation de travailleurs pour l’industrie. La mécanique et l’électricité ne constituent pas deux interventions. Accepter aussi une autre mesure provinciale exacte de l’époque, comme accorder aux entreprises des droits d’exploitation des chutes d’eau.",
    "Si un seul moyen est juste, confirme-le et pose une seule question sur l’autre document. Pour le bois, demande ce qu’une entreprise doit faire avant l’exportation. Pour l’atelier, demande à quoi sert l’aide du Québec à l’école. Souligne seulement un passage factuellement faux. Distingue le gouvernement provincial du gouvernement fédéral et le début du siècle de la nationalisation de 1944.",
  ],
};

const NEWSPRINT_ID = "question:deuxieme-phase-d-industrialisation:demande-americaine-papier-journal";
const NEWSPRINT_GUIDE: Accompaniment = {
  hint: "Dans le document 1, comment la consommation de papier journal aux États-Unis évolue-t-elle entre 1921 et 1929 ?",
  criteria: [
    "Accepter une réponse courte qui relie la hausse de la demande américaine de papier journal à l’essor des papetières québécoises. « Les usines du Québec fabriquent plus de papier pour répondre aux besoins grandissants des journaux américains » suffit. Le lien peut être implicite. Ne pas exiger le mot « commandes », de chiffre, de citation ni de mention de la publicité.",
    "Un seul effet expliqué suffit. Accepter une hausse de la production ou des ventes, l’agrandissement ou l’ouverture d’usines, l’achat de machines ou l’embauche pour répondre aux besoins américains. Ne pas exiger à la fois une hausse de production et un agrandissement.",
    "Distinguer la consommation aux États-Unis, la hausse de 10,2 % de la production québécoise de papier journal entre 1928 et 1929 et la part américaine des exportations canadiennes de papier journal (environ 87 % en 1929). Souligner uniquement un passage factuellement faux, par exemple si le 87 % est attribué à la production québécoise. Renvoyer alors au document 2.",
    "Si la réponse est incomplète, confirmer brièvement ce qui est juste et poser une seule question sur le premier élément manquant, sans souligner une omission. Choisir parmi les relances suivantes selon la réponse de l’élève.",
    "Cause manquante (document 1) — Comment la consommation de papier journal aux États-Unis évolue-t-elle entre 1921 et 1929 ?",
    "Lien manquant (documents 1 et 2) — Quel effet les besoins des journaux américains peuvent-ils avoir sur les commandes reçues par les papetières québécoises ?",
    "Conséquence manquante (document 2) — Comment les papetières québécoises peuvent-elles répondre à cette augmentation des commandes ?",
  ],
};

const HYDRO_1944_ID = "question:deuxieme-phase-d-industrialisation:hydro-quebec-1944";
const HYDRO_1944_GUIDE: Accompaniment = {
  hint: "Compare la légende du document 3 et la mission que la loi confie à Hydro-Québec dans le document 2. Qu’est-ce qui change dans la façon de fournir l’électricité ?",
  criteria: [
    "Un seul changement suffit. Accepter une phrase qui indique que l’État québécois intervient directement dans le secteur de l’électricité. Exemples acceptables : « L’État prend en charge une partie du secteur de l’électricité », « Le gouvernement nationalise une partie de l’industrie hydroélectrique » ou « L’État devient propriétaire d’une entreprise qui fournit de l’électricité ». Le contraste avec le privé peut être implicite. Ne pas exiger à la fois production et distribution, le mot nationalisation, un lieu ou le nom d’une compagnie.",
    "Distinguer la première nationalisation de 1944 de son élargissement en 1963. Accepter une mention générale de la nationalisation. Si l’élève affirme que toutes les compagnies sont nationalisées en 1944, souligner uniquement la généralisation et préciser que la mesure ne touche alors qu’une partie du secteur. Le document 2 ne nomme aucune entreprise privée et ne précise pas l’étendue du transfert.",
    "Pour une réponse incomplète, confirmer ce qui est juste puis poser une seule question sur le point manquant. Ne pas souligner une omission. Souligner uniquement une erreur de fait et conserver le reste de la réponse.",
    "Si l’élève écrit seulement « le gouvernement intervient davantage », demander : « D’après le document 2, quelle activité économique le gouvernement exerce-t-il désormais grâce à Hydro-Québec ? »",
    "Si l’élève mentionne seulement une baisse des tarifs, reconnaître qu’il s’agit d’un objectif de la loi puis demander : « D’après les documents 2 et 3, qui se charge désormais de fournir l’électricité à la place de la compagnie privée ? »",
    "Si l’élève répète qu’Hydro-Québec est créée, demander : « Dans le document 2, quel lien vois-tu entre le gouvernement qui nomme les dirigeants et la mission confiée à la commission ? » Si l’élève décrit seulement la mission, lui demander qui nomme les dirigeants.",
  ],
};

const TEXTILE_PRODUCTION_ID = "question:deuxieme-phase-d-industrialisation:production-domestique-manufacturiere";
const TEXTILE_PRODUCTION_GUIDE: Accompaniment = {
  hint: "Observe ce que la femme et les ouvrières utilisent pour fabriquer le fil. Qu’est-ce qui change d’une photo à l’autre ?",
  criteria: [
    "Une seule différence entre les moyens de production des deux milieux suffit. Accepter une comparaison brève des outils (« un rouet à la maison, des machines à l’usine ») ou des procédés (« travail artisanal au foyer, mécanisé en manufacture »). Accepter aussi « la production est plus mécanisée en usine qu’à la maison ». Ne pas exiger le mot rouet, une quantité produite, une date, une citation ou une deuxième différence.",
    "Une comparaison limitée aux lieux, au nombre de personnes ou aux quantités produites est incomplète. Si l’élève compare seulement les lieux, réponds « Tu as bien distingué les lieux de production. En observant les équipements des deux photos, quelle différence remarques-tu dans la manière de fabriquer le fil ? »",
    "Si la réponse est incomplète, confirme ce qui est juste puis pose une seule question sur ce qui manque. Si l’élève décrit seulement le rouet, demande « Avec quoi les ouvrières du document 2 fabriquent-elles le fil ? » S’il décrit seulement les machines, demande « Comment la femme du document 1 fabrique-t-elle le fil ? »",
    "Souligne uniquement le passage factuellement faux, jamais une omission. Le travail manuel peut utiliser un outil. Si l’élève affirme qu’il n’y a aucun outil à la maison, demande « Que vois-tu devant la femme du document 1 ? » Si l’élève affirme que les machines remplacent toutes les ouvrières, invite-le à observer les personnes du document 2. Ne pas déduire le salaire, le volume exact, le rôle de l’enfant ou la date de la seconde photo.",
  ],
};

const MARKET_CRISIS_ID = "question:deuxieme-phase-d-industrialisation:crise-1929-marche-americain";
const MARKET_CRISIS_GUIDE: Accompaniment = {
  hint: "D’après le document 1, pourquoi les papetières du Québec sont-elles particulièrement sensibles à ce qui se passe aux États-Unis ?",
  criteria: [
    "Une seule conséquence expliquée au Québec suffit. Accepter une phrase courte comme « Les usines d’ici produisent moins parce que les Américains commandent moins de papier ». La dépendance peut être implicite si le lien est clair. Ne pas exiger le chômage, un secteur précis, des chiffres, une citation ou une référence aux deux documents.",
    "Accepter toute conséquence plausible reliée à la baisse des achats américains, par exemple une diminution des exportations, des ventes, de la production, des heures de travail ou des revenus, une fermeture, des pertes d’emplois ou une hausse de la pauvreté. Valider dès que le lien est expliqué, sans réclamer un autre effet.",
    "Dans le document 1, 85 % désigne la part des États-Unis dans le marché du papier journal canadien. La baisse de 30 % concerne la consommation américaine de papier journal entre 1929 et 1933. Le document 2 montre une file devant un refuge. Accepter une interprétation liée au chômage ou à la pauvreté sans affirmer que la photo établit le statut d’emploi, le métier ou la cause des difficultés de chaque homme.",
    "Si la réponse est incomplète, confirmer brièvement ce qui est juste puis poser une seule question ciblée. Ne pas révéler la conséquence à déduire. Souligner uniquement le passage factuellement faux, jamais une omission. Pour un pourcentage mal interprété, demander ce que mesure ce chiffre dans le document 1.",
    "Si l’élève nomme seulement le chômage, demander « Pourquoi la diminution des commandes américaines pourrait-elle entraîner des pertes d’emplois au Québec ? » S’il décrit seulement la baisse des achats américains, demander « Quelle conséquence cette situation peut-elle avoir sur les entreprises québécoises ? »",
    "Si l’élève mentionne seulement la pauvreté, demander « Comment la baisse des commandes américaines pourrait-elle réduire les revenus des familles au Québec ? » S’il décrit seulement la file, demander « Que pourrait-il arriver aux travailleurs d’une usine qui reçoit moins de commandes des États-Unis ? »",
  ],
};

const FOREIGN_CAPITAL_QUESTION = "question:deuxieme-phase-d-industrialisation:provenance-investissements-etrangers";
const FOREIGN_CAPITAL_GUIDE: Accompaniment = {
  hint: "Dans le tableau, quel pays affiche le montant le plus élevé en 1900 ? Et en 1929 ?",
  criteria: [
    "Accepter une comparaison même très brève qui montre que les États-Unis dépassent le Royaume-Uni comme principale source de capitaux étrangers au Canada. « D’abord britanniques, puis surtout américains » ou « Les investissements américains dépassent ceux du Royaume-Uni » suffisent. Dans ces cas, valide les deux critères avec la même comparaison, même en réponse à une relance. Elle remplace une erreur de classement ou de montant du tour précédent si cette erreur n’est pas répétée. Accepter aussi une hausse de la part américaine au détriment de la part britannique. Ne pas exiger de chiffres, de dates, de cause ni de citation.",
    "Le tableau donne des totaux, tandis que le document 1 évoque des moyennes annuelles et une hausse en pourcentage. Les investissements britanniques augmentent entre les deux extrémités de la période, mais leur part diminue. Ils reculent en valeur de 1914 à 1929. Le dépassement a déjà eu lieu en 1929, le tableau ne donne pas son année exacte. Si l’élève relève une hausse américaine et une baisse britannique sans préciser d’intervalle, conserve la hausse américaine comme observation juste mais partielle et cible seulement la baisse britannique comme erreur. Ne confonds pas cette erreur avec la baisse de la part britannique ou le recul après 1914.",
    "Si la réponse est incomplète, confirme ce qui est juste et pose une seule question sur le pays ou la comparaison qui manque. Si l’élève relève seulement la hausse des investissements américains, demande quel pays les États-Unis ont dépassé. En cas d’inversion, invite à comparer les deux montants sur la ligne concernée. Souligne uniquement le passage factuellement faux.",
  ],
};
const MONOPOLY_QUESTION_ID = "question:deuxieme-phase-d-industrialisation:monopoles-consommateurs";
const MONOPOLY_GUIDE: Accompaniment = {
  hint: "Imagine qu’une famille de Joliette trouve sa facture trop élevée. D’après le document 1, quelles possibilités a-t-elle de changer de fournisseur sans déménager ?",
  criteria: [
    "Une seule conséquence expliquée suffit. Accepter une phrase courte qui relie le fournisseur unique au manque de choix, à l’impossibilité de profiter d’une offre concurrente ou au risque de prix élevés faute de concurrence. Par exemple, « Comme il y a une seule compagnie, les familles ne peuvent pas aller ailleurs ». Ne pas exiger de montant, de ville, de date, de citation ni de deuxième effet.",
    "Accepter aussi un avantage possible et expliqué selon la commission, par exemple un service moins coûteux pour les clients si le réseau unique évite des dépenses en double et que les économies leur profitent. Ne pas confondre l’économie pour l’entreprise et le bénéfice pour le consommateur.",
    "Accepter dès le premier essai toute formulation qui attribue les écarts de tarifs entre villes aux monopoles locaux. « Les consommateurs ne paient pas le même prix d’une ville à l’autre à cause du monopole » suffit pour accepted. Ce lien est une interprétation recevable des deux documents. Ne demande pas de détailler le mécanisme ou de préciser en plus le manque de choix.",
    "Le tableau de 1930 illustre les écarts à consommation égale. Il ne prouve ni une hausse dans le temps ni que les monopoles expliquent à eux seuls tous les écarts. Un constat de prix différents sans aucun lien avec le monopole est partial, error vide. Un complément qui relie le constat au monopole ou indique que les familles ne peuvent pas aller ailleurs suffit pour accepted.",
    "Réserve incorrect à une affirmation explicitement fausse, par exemple que le tableau montre une hausse dans le temps ou que le monopole fait toujours monter les prix. Ne demande aucune réserve explicite pour un risque de prix élevés lié au manque de concurrence.",
    "Si l’élève propose de contacter un organisme, il suggère un recours, sans expliquer l’effet du monopole. Reconnais cette piste avec « Tu évoques la protection des consommateurs. » sans la valider comme conséquence ni la marquer fausse. La commission recommande une surveillance, sans attester l’existence d’un service de plaintes.",
  ],
};
const ALUMINUM_QUESTION = "question:deuxieme-phase-d-industrialisation:causalite-hydroelectricite-aluminium";
const WAR_INDUSTRY_ID = "question:deuxieme-phase-d-industrialisation:causalite-industrie-guerre";
const WAR_INDUSTRY_GUIDE: Accompaniment = {
  hint: "D’après le document 1, que doivent fournir les usines canadiennes aux Alliés ?",
  criteria: [
    "Vérifier les deux liens de causalité. Les besoins des Alliés en équipement ou en matériel militaire poussent les usines canadiennes à se reconvertir, à s’agrandir ou à produire davantage pour la guerre. Cette transformation exige de la main-d’œuvre et entraîne l’embauche de davantage de femmes dans l’industrie.",
    "Accepter une réponse courte si les deux liens sont clairs, même implicites. Par exemple, pour livrer plus de matériel aux Alliés, les usines canadiennes augmentent leur production et recrutent plus d’ouvrières pour y arriver. Ne pas exiger le départ des hommes au front, un chiffre, un exemple précis ou un numéro de document. Une liste ne suffit pas.",
    "Si c’est incomplet, confirme le lien compris et pose une seule question. Si le premier lien manque, demande pourquoi les usines du document 1 sont transformées. Si le second manque, demande comment l’évolution de la production entre 1941 et 1943 au document 2 peut expliquer celle du nombre de salariées au document 3.",
    "Le document 2 montre la valeur estimée en millions de dollars, construction comprise. Accepter la forte hausse de 1941 à 1943 ou sur l’ensemble de la période, ainsi que le recul en 1944 par rapport à 1943. Ne pas en déduire une baisse du nombre de biens produits ni exiger une analyse chiffrée.",
    "Le document 3 estime les effectifs féminins des industries de guerre, y compris les emplois indirects. L’absence de donnée en 1942 ne signifie pas zéro. Accepter la hausse entre 1941 et 1943 et le recul en 1944. Ne pas déduire un chiffre pour 1942 ni exiger un calcul.",
    "Souligne seulement une affirmation fausse. Si l’élève dit qu’aucune femme ne travaillait avant la guerre, demande si le tableau couvre tous les emplois féminins avant 1939. Accepter que des femmes entrent sur le marché du travail sans généraliser à toutes les femmes.",
  ],
};
const PULP_PAPER_QUESTION_ID = "question:deuxieme-phase-d-industrialisation:essor-pates-papiers";
const PULP_PAPER_GUIDE: Accompaniment = {
  hint: "Observe les billots du document 1. Comment arrivent-ils à l’usine et à quoi servent-ils ?",
  criteria: [
    "Accepter deux facteurs distincts expliqués, même en une phrase. Les forêts fournissent le bois nécessaire à la fabrication de la pâte. L’accès à l’hydroélectricité répond aux grands besoins des papeteries pour actionner les machines ou produire de la vapeur. Ne pas exiger le prix de l’électricité. Accepter aussi le faible coût du courant s’il est relié à une baisse des dépenses de production.",
    "Accepter aussi le flottage si l’élève relie la présence des rivières au transport du bois vers les usines. Distinguer cette fonction de la production d’énergie. Ne pas compter deux fois la même idée, comme le bois et les arbres. Ne pas exiger de lieu précis, de date ou de citation.",
    "Si la réponse est incomplète, confirme ce qui est juste et pose une seule question sur le lien manquant. Pour le bois, demande à quoi servent les billots du document 1. Pour l’énergie, demande ce que les achats d’électricité du document 2 révèlent sur les besoins des papeteries. Souligne uniquement un passage factuellement faux, jamais une omission.",
  ],
};
const INVESTMENT_QUESTION = "question:deuxieme-phase-d-industrialisation:aluminium-entreprises-americaines";
const INVESTMENT_GUIDE: Accompaniment = {
  hint: "Dans le document 2, quel avantage du site permet à l’entreprise de réduire ses dépenses ou de recevoir son minerai ?",
  criteria: [
    "Une seule cause expliquée suffit. Accepter l’électricité peu coûteuse qui réduit les coûts de production ou l’abondance d’hydroélectricité qui permet d’alimenter les alumineries très énergivores. Accepter une phrase brève comme « Les usines s’installent ici parce qu’elles paient moins cher l’électricité pour fabriquer l’aluminium ». Ne pas exiger les deux avantages, le nom de l’entreprise, une date ou une citation.",
    "Accepter aussi la navigation sur le Saguenay si l’élève explique qu’elle permet d’acheminer le minerai importé par bateau jusqu’à l’usine. Le document 1 montre Shawinigan en Mauricie. Le document 2 évoque une nouvelle usine au Saguenay. Ne pas prétendre que les centrales photographiées alimentent cette seconde usine.",
    "Si l’élève nomme seulement les rivières ou l’électricité, confirme son idée puis demande quel intérêt une aluminerie a à payer son courant moins cher. S’il mentionne seulement les bateaux, demande ce qu’ils apportent à l’usine. Si l’élève situe la bauxite au Québec, souligne uniquement cette erreur et demande d’où arrivent les navires d’après la dernière phrase du document 2. Une seule relance, sans souligner une omission.",
  ],
};
const ALUMINUM_GUIDE: Accompaniment = {
  hint: "Quel avantage les chutes de Shawinigan offrent-elles pour produire de l’électricité?",
  criteria: [
    "Évaluer trois éléments précisés et deux liens logiques. Premier lien : la force ou l’abondance de l’eau des rivières, des rapides ou des chutes permet de produire beaucoup d’électricité. Second lien : cette énergie disponible attire ou permet de développer les alumineries parce que leurs cuves ou la fabrication du métal exigent beaucoup de courant. Accepter aussi l’avantage d’une énergie abordable relié aux besoins de ces usines.",
    "Une ou deux phrases peuvent suffire. Accepter les reformulations et les deux liens exprimés implicitement s’ils sont clairs. Ne pas exiger turbines, chiffres, entreprise, lieu précis, date ou citation. Une simple liste ou des flèches reprenant les mots de la consigne ne suffisent pas.",
    "Reconnaître les liens déjà compris. Si le premier manque, inviter à observer la chute du document 1 et sa hauteur dans le document 2. Si seul le second manque, demander quel avantage une usine qui fonctionne sans arrêt trouve à s’installer près de la centrale du document 3. Poser une seule question à la fois. Souligner uniquement une affirmation fausse.",
  ],
};
const GEOGRAPHY_GUIDE: Accompaniment = {
  hint: "Repère la ville du premier document. Où se trouvent les usines du deuxième document par rapport à cette ville ?",
  criteria: [
    "Un seul changement de localisation suffit. Accepter une comparaison ordonnée, même brève, entre la concentration dans les grands centres, notamment Montréal, et le développement accru en région. Par exemple, « Au début, surtout à Montréal, puis aussi au Saguenay ». Une formulation comme « les industries se répartissent davantage en région qu’avant » suffit si le changement est clair. Ne pas exiger une cause, un nom de ville, un pourcentage, une date ou une citation.",
    "Distinguer essor régional et déménagement. Accepter que les usines s’installent davantage près des ressources en deuxième phase si le contraste géographique est établi. Montréal demeure un centre industriel et des industries existent déjà en région durant la première phase. Le 15 % concerne la valeur de la production canadienne, pas le nombre d’usines au Québec.",
    "Pour une réponse incomplète, reconnais le repère juste puis pose une seule question sur ce qui manque. Pour la première phase, demande quelle ville se démarque au recensement du document 1. Pour la deuxième, demande ce que révèlent les lieux cités dans le document 2. Si l’élève énumère les lieux, demande ce qui change dans la répartition des usines. Souligne uniquement un passage faux. Si l’élève affirme que toutes les usines quittent Montréal, demande si le document 2 indique la fermeture des usines montréalaises.",
  ],
};
const ENERGY_GUIDE: Accompaniment = {
  hint: "Quelle machine est décrite à la fin du premier texte? Dans le deuxième, que transportent les câbles jusqu’aux cuves?",
  criteria: [
    "Accepter une comparaison brève et ordonnée, par exemple « On passe de la vapeur à l’hydroélectricité ». Accepter aussi le charbon comme combustible des machines à vapeur ou la force mécanique directe de l’eau pour la première phase, et l’essor de l’électricité pour la seconde. Ne pas imposer les deux sources de la première phase, une explication technique, une citation ou des dates. Ne pas attribuer un combustible précis à la manufacture Gravel.",
    "Un passage de la vapeur à l’électricité ne signifie pas en soi que la vapeur disparaît. Corriger uniquement une exclusivité explicite ou une autre erreur réelle. Si une seule phase est traitée, reconnaître l’acquis puis poser une seule question sur l’autre phase. Orienter vers la dernière phrase du document 1 ou le rôle des câbles du document 2. Si l’élève écrit seulement « l’eau » pour la deuxième phase, lui demander ce que les génératrices produisent.",
  ],
};
const LOCATION_GUIDE: Accompaniment = {
  hint: "Que faut-il pour faire fonctionner les fours du document 2? Quel avantage la centrale du document 1 offre-t-elle à une entreprise qui choisit où s’installer?",
  criteria: [
    "Accepter un lien clair entre l’accès à une électricité abondante ou peu coûteuse et le choix de s’installer dans une région pour y faire fonctionner une usine ou réduire ses dépenses. Une phrase suffit. Accepter le cas du carbure, de l’aluminium ou une explication générale. Ne pas imposer à la fois quantité et prix, un exemple, un chiffre, une citation ou une distance précise.",
    "Si l’élève parle seulement de la centrale, confirme son idée et demande ce dont les fours du document 2 ont besoin. Si l’avantage énergétique est identifié sans lien avec l’implantation, demande en quoi cet avantage influence le choix du lieu. Une seule relance ciblée. En cas d’erreur, relève seulement le passage fautif. Les lignes transportent le courant et l’usine peut se trouver à distance de la centrale.",
  ],
};
const HYDRO_GUIDE: Accompaniment = {
  hint: "D’après le texte, qu’est-ce qui alimente les grandes rivières? Sur la photo, que remarques-tu en suivant le trajet de l’eau?",
  criteria: [
    "Deux idées suffisent, même dans une courte liste. Accepter les nombreux cours d’eau, l’abondance de l’eau ou le fort débit pour le premier facteur. Accepter le relief accidenté, les cascades, les chutes, les rapides, les fortes pentes ou le dénivelé pour le second. Les deux facteurs peuvent être déduits du texte seul. Aucune explication technique, citation, date ou localisation précise à exiger.",
    "Si un seul facteur est présent, confirme-le et pose une seule question sur l’autre. Pour le document 1, demande ce qui alimente les grandes rivières. Pour le document 2, demande ce que l’on remarque en suivant l’eau du haut au bas de la photo. Une répétition est une réponse incomplète. En cas d’erreur, cible seulement le passage erroné et invite à distinguer la nature des installations humaines.",
  ],
};
const populationPrompt = "Tes données montrent bien que la population augmente. Pourquoi les nouvelles usines attirent-elles des habitants dans ces villes ?";
const productionPrompt = "Tes chiffres montrent que la production augmente. Comment les machines du document 1 permettent-elles de produire davantage ?";

// Ne raccourcir que la relance, sans réévaluer les acquis ni masquer une erreur.
export function simplifyIndustrializationReasons(questionId: string, elements: ARPElement[]): ARPElement[] {
  if (questionId !== SECOND_PHASE_QUESTION) return elements;
  return elements.map(element => {
    const { affirmation, evidence, reason } = element;
    if (reason.status !== "missing" || affirmation.status !== "present" || evidence.status !== "present") return element;

    const fact = evidence.quote;
    let comment: string;
    if (/1911|1921/.test(fact) && /population|habitants|démographique/i.test(affirmation.quote + " " + fact)) {
      comment = populationPrompt;
    } else if (/1924|1929/.test(fact) && /pâte|tonnes/i.test(fact + " " + affirmation.quote)) {
      comment = productionPrompt;
    } else {
      const question = reason.comment.match(/[^.!?]+[?]/u)?.[0].trim();
      if (!question) return element;
      comment = "Ton affirmation et ta preuve sont justes. " + question;
    }
    return { ...element, reason: { ...reason, comment } };
  });
}

const SECOND_PHASE_GUIDE: Accompaniment = {
  hint: "Qu’est-ce qui change dans les usines et dans les villes ? Pour chaque changement, explique pourquoi et donne un fait du dossier.",
  criteria: [
    "Deux volets ARP, chacun avec une conséquence, une raison reliant les industries à cette conséquence et un fait du dossier. Une phrase peut couvrir plusieurs éléments. Environ 150 mots est une indication. Ne pas exiger tous les documents, leur numéro ni une citation.",
    "Production industrielle : accepter la hausse de la production liée aux machines et aux ressources ou la diversification grâce à l’hydroélectricité. Preuves possibles : rangée de machines de la papetière (document 1), quantités de pâte de bois produites au Québec, et non exportations ou papier fini (document 4), aluminerie ou machines de la Belgo (document 5). Une photo seule ne mesure pas une hausse.",
    "Développement des villes : accepter la croissance démographique, la création d’une ville industrielle ou l’aménagement de quartiers pour loger les travailleurs attirés par les emplois. Preuves possibles : évolution de la population (document 2), terrains destinés aux habitations à Shawinigan Falls (document 3), maisons en chantier à Arvida (document 6). Une hausse démographique seule n’en indique pas la cause.",
    "En cas d’erreur de fait, viser seulement la preuve concernée. Selon l’erreur, faire vérifier la ville et les années au document 2, l’usage des terrains au document 3 ou les quantités au document 4. Les 500 acres représentent une superficie, pas un nombre de maisons.",
    "Quand la raison manque, conserve les acquis. Dans reason.comment et dans la relance prioritaire, reconnais brièvement ce qui est juste, puis pose une seule question simple sur le lien manquant. Deux phrases courtes maximum, sans jargon ni réponse donnée. Ne réclame pas une nouvelle preuve si elle est juste. Adapte la relance au changement choisi.",
    "Pour une hausse de population bien chiffrée, utilise « " + populationPrompt + " » Pour des maisons, demande « Pourquoi construit-on des maisons près des usines ? » (documents 3 ou 6).",
    "Pour une hausse de production bien chiffrée, utilise « " + productionPrompt + " » Pour la diversification, demande « Quel rôle joue l’électricité dans la fabrication de l’aluminium au document 5 ? »",
  ],
};
const PREFIX = "question:premiere-phase-d-industrialisation:";
export function industrializationAccompaniment(questionId: string): Accompaniment | undefined {
  if (questionId === WAR_INDUSTRY_ID) return WAR_INDUSTRY_GUIDE;
  if (questionId === PULP_PAPER_QUESTION_ID) return PULP_PAPER_GUIDE;
  if (questionId === INDUSTRIAL_POLICY_ID) return INDUSTRIAL_POLICY_GUIDE;
  if (questionId === NEWSPRINT_ID) return NEWSPRINT_GUIDE;
  if (questionId === HYDRO_1944_ID) return HYDRO_1944_GUIDE;
  if (questionId === MARKET_CRISIS_ID) return MARKET_CRISIS_GUIDE;
  if (questionId === TEXTILE_PRODUCTION_ID) return TEXTILE_PRODUCTION_GUIDE;
  if (questionId === FOREIGN_CAPITAL_QUESTION) return FOREIGN_CAPITAL_GUIDE;
  if (questionId === MONOPOLY_QUESTION_ID) return MONOPOLY_GUIDE;
  if (questionId === INVESTMENT_QUESTION) return INVESTMENT_GUIDE;
  if (questionId === ALUMINUM_QUESTION) return ALUMINUM_GUIDE;
  if (questionId === ENERGY_QUESTION) return ENERGY_GUIDE;
  if (questionId === GEOGRAPHY_QUESTION) return GEOGRAPHY_GUIDE;
  if (questionId === LOCATION_QUESTION) return LOCATION_GUIDE;
  if (questionId === HYDRO_QUESTION) return HYDRO_GUIDE;
  if (questionId === SECOND_PHASE_QUESTION) return SECOND_PHASE_GUIDE;
  return questionId.startsWith(PREFIX) ? GUIDES[questionId.slice(PREFIX.length)] : undefined;
}
const REQUIRED_DOCUMENTS: Readonly<Record<string, readonly string[]>> = {
  "capitalisme-industriel": [],
  "organisation-des-ouvriers": [],
  "urbanisation-logement-ouvrier": [],
  "developpement-economie": [],
};
export function industrializationRequiredDocuments(questionId: string): readonly string[] | undefined {
  if (questionId === WAR_INDUSTRY_ID) return [];
  if (questionId === PULP_PAPER_QUESTION_ID) return [];
  if (questionId === INDUSTRIAL_POLICY_ID) return [];
  if (questionId === NEWSPRINT_ID) return [];
  if (questionId === HYDRO_1944_ID) return [];
  if (questionId === MARKET_CRISIS_ID) return [];
  if (questionId === TEXTILE_PRODUCTION_ID) return [];
  if (questionId === FOREIGN_CAPITAL_QUESTION) return [];
  if (questionId === MONOPOLY_QUESTION_ID) return [];
  if (questionId === INVESTMENT_QUESTION) return [];
  if (questionId === HYDRO_QUESTION || questionId === LOCATION_QUESTION || questionId === ENERGY_QUESTION || questionId === GEOGRAPHY_QUESTION || questionId === ALUMINUM_QUESTION) return [];
  if (questionId === SECOND_PHASE_QUESTION) return [];
  return questionId.startsWith(PREFIX) ? REQUIRED_DOCUMENTS[questionId.slice(PREFIX.length)] : undefined;
}
const SECTIONS: Readonly<Record<string, readonly string[]>> = {
  "capitalisme-industriel": ["ind-capital", "ind-division"],
  "conditions-de-logement": ["ind-conditions", "ind-city"],
  "organisation-des-ouvriers": ["ind-workers", "ind-conditions"],
  "canal-lachine-manufactures": ["ind-transport", "ind-capital"],
  "reseaux-ferroviaires-1900": ["ind-transport"],
  "developpement-economie": ["ind-capital", "ind-production", "ind-division", "ind-city"],
  "urbanisation-logement-ouvrier": ["ind-city", "ind-conditions"],
};
export function industrializationMonographSections(questionId: string): readonly string[] | undefined {
  if (questionId === WAR_INDUSTRY_ID) return ["mono:deuxieme-phase-d-industrialisation:guerre"];
  if (questionId === PULP_PAPER_QUESTION_ID) return ["mono:deuxieme-phase-d-industrialisation:ressources"];
  if (questionId === INDUSTRIAL_POLICY_ID) return ["mono:deuxieme-phase-d-industrialisation:etat"];
  if (questionId === NEWSPRINT_ID) return ["mono:deuxieme-phase-d-industrialisation:echanges"];
  if (questionId === HYDRO_1944_ID) return ["mono:deuxieme-phase-d-industrialisation:etat"];
  if (questionId === MARKET_CRISIS_ID) return ["mono:deuxieme-phase-d-industrialisation:echanges"];
  if (questionId === TEXTILE_PRODUCTION_ID) return ["mono:deuxieme-phase-d-industrialisation:production"];
  if (questionId === FOREIGN_CAPITAL_QUESTION) return ["mono:deuxieme-phase-d-industrialisation:investissements"];
  if (questionId === MONOPOLY_QUESTION_ID) return ["mono:deuxieme-phase-d-industrialisation:monopole"];
  if (questionId === INVESTMENT_QUESTION) return ["mono:deuxieme-phase-d-industrialisation:ressources", "mono:deuxieme-phase-d-industrialisation:investissements"];
  if (questionId === "question:deuxieme-phase-d-industrialisation:carte-regions-industrielles") return ["mono:deuxieme-phase-d-industrialisation:ressources"];
  if (questionId === HYDRO_QUESTION || questionId === LOCATION_QUESTION || questionId === ALUMINUM_QUESTION) return ["mono:deuxieme-phase-d-industrialisation:ressources"];
  if (questionId === SECOND_PHASE_QUESTION || questionId === ENERGY_QUESTION || questionId === GEOGRAPHY_QUESTION) return ["mono:deuxieme-phase-d-industrialisation:ressources", "mono:deuxieme-phase-d-industrialisation:production"];
  return questionId.startsWith(PREFIX) ? SECTIONS[questionId.slice(PREFIX.length)] : undefined;
}
export const INDUSTRIALIZATION_ACCEPTANCE_RULES = [
  "Évaluer le nombre d’éléments effectivement demandé et accepter les formulations équivalentes de quatrième secondaire, les faits paraphrasés et les arrondis fidèles. Les exemples du corrigé sont des alternatives; ne pas les exiger tous. Un appui peut être intégré dans l’explication sans citation ni numéro de document.",
  "Conserver les acquis des tours précédents et guider une correction essentielle à la fois vers un document pertinent, sans faire recopier toute la réponse ni donner d’emblée le corrigé. Ne pas confondre demande syndicale et gain obtenu, exemple local et situation de tous les ouvriers, source d’époque et synthèse contemporaine. Les questions courtes n’utilisent pas ARP.",
  "Distinguer précisément ce qui est visible dans une image et ce qu’un texte permet d’établir. Ne pas réclamer tous les documents lorsqu’ils fournissent des exemples alternatifs; ne pas inventer de détail visuel. Les identifiants IND ne sont pas les numéros affichés : orienter par le type, l’auteur ou le contenu du document.",
] as const;
