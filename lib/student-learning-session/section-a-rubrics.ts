// MEQ, Précisions sur les outils d’évaluation, HQC, section A, p. 5–9.
// https://cdn-contenu.quebec.ca/cdn-contenu/education/evaluation-epreuves-ministerielles/documents-information/HQC_Precisions_outils_evaluation.pdf
// Repères formatifs, sans effet sur la correction. Les QCM, faits simples et formats
// non décrits par le MEQ sont des adaptations Socrato. Aucun corrigé dans le client.
export type RubricColumn = { points: number; criterion: string };
type Grid = readonly RubricColumn[];

function binary(points: 1 | 2, full: string, missed: string): Grid {
  return [{ points, criterion: full }, { points: 0, criterion: missed }];
}

function written(full: string, partial: string, missed = "Réponse inexacte ou absente."): Grid {
  return [{ points: 2, criterion: full }, { points: 1, criterion: partial }, { points: 0, criterion: missed }];
}

const choice = (topic: string) => binary(1, "Tu choisis la bonne réponse sur " + topic + ".", "Choix incorrect ou absent.");
const identify = (topic: string) => binary(1, "Tu identifies " + topic + ".", "Réponse inexacte ou absente.");
const locate = (target: string) => binary(2, "Tu places " + target + ".", "Au moins un placement est incorrect ou manquant.");
const order = (count: number, target = "dans le bon ordre") =>
  binary(2, "Tu classes les " + count + " éléments " + target + ".", "Au moins une erreur ou un oubli.");

// MEQ p. 7 : seuils 2/2 et 4/4. Pour les séries maison, au moins la moitié pour 1 point.
function match(n: number, subject: string): Grid {
  const min = Math.ceil(n / 2);
  return written(
    "Tu associes correctement les " + n + " " + subject + ".",
    (min === n - 1 ? String(min) : min + " à " + (n - 1)) + (n === 2 ? " association juste." : " associations justes."),
    min === 1 ? "Aucune association juste." : "Moins de " + min + " associations justes."
  );
}

// Les colonnes suivent les liens établis, et non le simple nombre de mots clés.
function chain(elements: string, evidence?: string): Grid {
  return [
    { points: 3, criterion: "Tu expliques les deux liens entre " + elements + (evidence ? " avec " + evidence : "") + "." },
    { points: 2, criterion: "Tu expliques un seul lien juste." },
    { points: 1, criterion: "Deux ou trois faits justes sans lien." },
    { points: 0, criterion: "Au plus un fait juste." },
  ];
}

export const changeWithTimeReference: Grid = [
  { points: 3, criterion: "Tu précises changement ou continuité avec des faits des deux époques et un repère de temps." },
  { points: 2, criterion: "Faits justes sans préciser le type, ou type juste avec faits imprécis. Repère exact." },
  { points: 1, criterion: "Faits imprécis sans préciser le type, avec repère exact." },
  { points: 0, criterion: "Faits inexacts ou absents." },
];

// La consigne et les appuis attendus déterminent la grille au sein de chaque opération.
const byQuestion: Record<string, Grid> = {
  // causal_connections
  "question:industrie-forestiere:scieries-villages-saguenay": chain("emploi, installation et peuplement"),
  "question:acte-union:001": chain("revendication, réponse et radicalisation"),
  "question:acte-union:document-interpretation-006": written("Tu expliques l’opposition avec une donnée sur la dette et une sur la population.", "Tu relies partiellement les données à l’opposition."),
  "question:acte-union:document-interpretation-009": written("Tu relies chacun des deux moyens à l’effet attendu.", "Tu expliques un seul moyen ou omets les effets."),
  "question:gouvernement-responsable:short-answer-007": written("Tu complètes les six étapes et leurs liens.", "Tu relies correctement une partie de la chaîne.", "Tu n’établis aucun lien juste."),
  "question:gouvernement-responsable:short-answer-008": written("Tu relies le principe à une décision précise d’Elgin.", "Tu cites une décision sans expliquer le lien."),
  "question:gouvernement-responsable:short-answer-005": chain("majorité, instabilité et coalition"),
  "question:economie-coloniale:document-interpretation-002": chain("tarifs, difficultés et marché"),
  "question:economie-coloniale:document-interpretation-003": chain("attitude britannique, relations et traité"),
  "question:affaires-indiennes:document-interpretation-001": written("Tu relies deux recommandations à leur application chez Ryerson.", "Tu établis un seul lien précis."),
  "question:gouvernement-responsable:document-interpretation-005": written("Tu expliques quel problème politique motive la coalition.", "Tu évoques les difficultés sans expliquer l’alliance."),
  "question:acte-de-l-amerique-du-nord-britannique:document-interpretation-004": chain("instabilité, coalition et Dominion", "un appui par document"),
  "question:relations-federales-provinciales:document-interpretation-004": chain("grief, recours et conflit"),
  "question:relations-federales-provinciales:document-interpretation-013": chain("ressources, dépenses et demande", "un indice par document"),
  "question:relations-federales-provinciales:document-interpretation-019": written("Tu expliques le motif de Mercier et précises deux revendications.", "Le motif ou les revendications sont incomplets."),
  "question:relations-federales-provinciales:document-interpretation-018": written("Tu expliques le dilemme avec deux indices visuels reliés aux extraits.", "Tu interprètes une seule pression ou le lien est incomplet."),
  "question:politique-nationale:document-interpretation-003": chain("tarif, chemin de fer et colonisation", "les trois documents"),
  "question:politique-nationale:document-interpretation-006": chain("rail, peuplement et marché", "un indice du texte"),
  "question:politique-nationale:document-interpretation-008": written("Tu relies la crise et les trois mesures en expliquant leur complémentarité.", "Tu établis certains liens sans expliquer tout le projet.", "Tu énumères les faits sans lien juste."),
  "question:migrations:short-answer-003": chain("départ, objectif et intervention"),
  "question:migrations:short-answer-004": chain("famine, migration et Grosse-Île"),
  "question:migrations:short-answer-007": written("Tu expliques deux liens avec les déplacements, un document par lien.", "Tu justifies un seul lien ou les appuis manquent."),
  "question:presence-de-l-eglise-catholique:short-answer-002": written("Tu relies deux actions de l’Église à leurs effets sur l’identité, documents à l’appui.", "Tu expliques une seule action ou les appuis manquent."),
  "question:presence-de-l-eglise-catholique:short-answer-004": written("Tu relies l’organisation scolaire à la population avec un indice par document.", "Tu présentes les faits sans bien établir ou appuyer le lien."),
  "question:manifestations-socioculturelles:short-answer-001": written("Tu relies le contexte aux œuvres patriotiques avec un appui par document.", "Tu décris les faits sans bien expliquer leur lien."),
  "question:premiere-phase-d-industrialisation:capitalisme-industriel": [
    { points: 3, criterion: "Tu relies l’investissement des bourgeois au travail des ouvriers, puis ce travail au profit." },
    { points: 2, criterion: "Tu expliques correctement un seul des deux liens." },
    { points: 1, criterion: "Tu précises deux ou trois faits justes sans expliquer les liens." },
    { points: 0, criterion: "Tu précises au plus un fait juste." },
  ],
  "question:premiere-phase-d-industrialisation:canal-lachine-manufactures": written("Tu expliques deux avantages distincts du canal pour les manufactures.", "Tu expliques un seul avantage, même si tu en donnes deux exemples.", "Tu n’expliques aucun avantage pour les manufactures."),
  "question:deuxieme-phase-d-industrialisation:hydroelectricite-implantation-industries": written("Tu expliques comment les besoins en énergie influencent l’emplacement d’une usine.", "Tu évoques l’énergie sans expliquer le choix du lieu."),
  "question:deuxieme-phase-d-industrialisation:causalite-hydroelectricite-aluminium": chain("ressources, électricité et alumineries"),
  "question:deuxieme-phase-d-industrialisation:causalite-industrie-guerre": chain("besoins, production et travail"),
  "question:premiere-guerre-mondiale:causalite-creation-sdn": chain("effet humain, objectif et SDN"),
  // causes_and_consequences
  "question:politique-interieure-canadienne:impot-revenu-cause-1917": written("Tu expliques pourquoi Ottawa crée cet impôt en 1917.", "Tu évoques le contexte sans préciser le besoin."),
  "question:exploitations-agricoles:transformation-lait-beurre-fromage": written("Tu expliques deux raisons de transformer le lait.", "Tu expliques une seule raison."),
  "question:exploitations-agricoles:machines-travail-cultivateurs": written("Tu précises comment les machines modifient le travail.", "Tu évoques un effet sans préciser ce qui change."),
  "question:industrie-forestiere:scieries-cours-eau": written("Tu expliques deux rôles des cours d’eau pour les scieries.", "Tu expliques un seul rôle."),
  "question:industrie-forestiere:facteurs-regions-exploitation": written("Tu nommes deux facteurs d’expansion de l’exploitation forestière.", "Tu nommes un seul facteur."),
  "question:acte-union:short-answer-003": written("Tu identifies la colonie avantagée et expliques pourquoi en comparant les deux tableaux.", "Tu relèves les écarts sans bien expliquer l’avantage."),
  "question:acte-union:document-interpretation-008": written("Tu expliques comment la proposition réduirait les tensions.", "Tu présentes la proposition sans expliquer son effet."),
  "question:acte-union:document-interpretation-015": written("Tu expliques l’utilité de deux avantages économiques.", "Tu expliques un seul avantage."),
  "question:acte-union:document-interpretation-011": written("Tu expliques un effet politique et un effet humain avec un fait par effet, tiré de deux documents différents.", "Un seul type est bien expliqué ou les appuis manquent."),
  "question:acte-union:multiple-choice-006": choice("la conclusion appuyée par les deux documents"),
  "question:gouvernement-responsable:short-answer-001": written("Tu expliques, à partir du dossier, ce qui rend l’alliance nécessaire.", "Tu relèves une contrainte sans la relier à l’alliance."),
  "question:gouvernement-responsable:multiple-choice-001": choice("la conséquence d’une perte de confiance"),
  "question:gouvernement-responsable:document-interpretation-001": written("Tu nommes la décision précise d’Elgin en 1849.", "Tu identifies la question en jeu, mais la décision reste vague."),
  "question:gouvernement-responsable:document-interpretation-002": written("Tu indiques deux conséquences distinctes de la loi.", "Tu indiques une seule conséquence."),
  "question:acte-union:short-answer-007": written("Tu distingues la valeur officielle des deux versions.", "Tu décris une version sans établir la différence."),
  "question:affaires-indiennes:document-interpretation-003": written("Tu justifies un effet sur les liens familiaux par un détail du document.", "Tu nommes un effet sans l’appuyer."),
  "question:affaires-indiennes:document-interpretation-004": written("Tu expliques un effet culturel durable avec un indice religieux par photo.", "Tu expliques partiellement l’effet ou un indice manque."),
  "question:affaires-indiennes:document-interpretation-005": written("Tu expliques les effets sur les biens et sur le statut, un fait par document.", "Tu précises un seul effet ou les appuis manquent."),
  "question:affaires-indiennes:document-interpretation-007": written("Tu relies la mesure de 1894 à son effet avec deux données du tableau.", "Tu décris une évolution sans bien établir ou appuyer le lien."),
  "question:acte-de-l-amerique-du-nord-britannique:document-interpretation-005": written("Tu justifies la cause et l’effet économique, avec deux données pour l’effet.", "Un seul aspect est juste ou la comparaison est incomplète."),
  "question:acte-de-l-amerique-du-nord-britannique:document-interpretation-006": written("Tu relies une crainte à la solution proposée avec deux documents.", "Tu précises un seul aspect ou le lien reste vague."),
  "question:relations-federales-provinciales:document-interpretation-003": written("Tu précises un effet politique sur le Canada avec un indice du document.", "Tu identifies l’effet sans l’appuyer."),
  "question:relations-federales-provinciales:document-interpretation-009": written("Tu indiques deux causes distinctes du soulèvement de 1885.", "Tu précises une seule cause."),
  "question:relations-federales-provinciales:document-interpretation-011": written("Tu expliques en quoi le désaveu touche les compétences provinciales.", "Tu décris le désaveu sans expliquer l’opposition."),
  "question:acte-de-l-amerique-du-nord-britannique:confederation-factors": written("Tu expliques un facteur politique et un économique à partir des documents.", "Tu expliques un seul facteur ou les liens restent vagues."),
  "question:politique-nationale:document-interpretation-005": written("Tu expliques deux raisons données par Macdonald dans l’extrait.", "Tu expliques une seule raison."),
  "question:migrations:interactive-association-001": written("Tu relies les cinq mouvements à leur trajet et à leur cause.", "Tu formes trois ou quatre paires trajet–cause justes.", "Tu formes moins de trois paires justes."),
  "question:migrations:short-answer-001": written("Tu nommes le mouvement et précises d’où partent les gens et où ils vont.", "Tu identifies le mouvement ou le trajet seulement."),
  "question:migrations:short-answer-002": written("Tu expliques deux raisons de partir à partir du document.", "Tu expliques une seule raison."),
  "question:migrations:short-answer-006": written("Tu relies un effet sur les Innus à la colonisation avec un indice.", "Tu nommes un effet sans bien établir ou appuyer le lien."),
  "question:premiere-phase-d-industrialisation:organisation-des-ouvriers": written("Tu expliques deux raisons distinctes de se regrouper.", "Tu expliques une seule raison, même si tu la formules deux fois.", "Tu n’expliques aucune raison de se regrouper."),
  "question:deuxieme-phase-d-industrialisation:facteurs-naturels-hydroelectricite": written("Tu nommes deux facteurs naturels favorables.", "Tu nommes un seul facteur naturel."),
  "question:deuxieme-phase-d-industrialisation:monopoles-consommateurs": written("Tu expliques un effet du monopole sur les consommateurs.", "Tu décris le monopole sans préciser son effet."),
  "question:deuxieme-phase-d-industrialisation:crise-1929-marche-americain": written("Tu relies un effet au Québec à la crise du marché américain.", "Tu évoques la crise sans préciser le lien avec le Québec."),
  "question:deuxieme-phase-d-industrialisation:demande-americaine-papier-journal": written("Tu expliques comment les besoins de la presse touchent les papetières.", "Tu évoques les deux industries sans préciser le lien."),
  "question:deuxieme-phase-d-industrialisation:aluminium-entreprises-americaines": written("Tu expliques pourquoi un avantage du Québec attire les alumineries.", "Tu nommes un avantage sans expliquer son intérêt."),
  "question:deuxieme-phase-d-industrialisation:essor-pates-papiers": written("Tu expliques l’effet de deux facteurs sur les papetières.", "Tu expliques un seul facteur ou énumères les deux."),
  "question:politique-interieure-canadienne:inuit-responsabilite-federale-1939": written("Tu précises ce que la décision confirme sur les responsabilités envers les Inuit.", "Tu évoques la décision sans préciser la responsabilité."),
  "question:statut-du-canada-dans-l-empire-britannique:imperialistes-soutien-guerres": written("Tu expliques la raison qui motive les impérialistes.", "Tu présentes leur position sans préciser leur motif."),
  "question:premiere-guerre-mondiale:causes-declenchement-1914": written("Tu expliques le rôle des trois éléments dans le déclenchement.", "Tu expliques le rôle d’un ou de deux éléments.", "Tu n’expliques le rôle d’aucun élément."),
  "question:premiere-guerre-mondiale:consequences-conscription-travail-femmes": written("Tu expliques comment la guerre entraîne deux effets sociaux distincts.", "Tu expliques un seul effet ou tu énumères les deux."),
  "question:premiere-guerre-mondiale:consequence-conscription-emeutes-quebec": written("Tu expliques deux conséquences distinctes.", "Tu expliques une seule conséquence.", "Tu n’expliques aucune conséquence."),
  "question:premiere-guerre-mondiale:difficulte-retour-vie-civile": written("Tu relies la situation des soldats au besoin de changer de métier.", "Tu décris leur situation sans expliquer le changement."),
  "question:acte-union:understand-causes-consequences": written("Tu expliques une cause et une conséquence des Rébellions à partir des sources.", "Tu expliques seulement la cause ou la conséquence."),
  "question:gouvernement-responsable:short-answer-006": written("Tu précises une conséquence de la sanction de la loi.", "Tu évoques un effet sans le préciser."),
  // changes_and_continuities
  "question:politique-interieure-canadienne:election-laurier-1896": written("Tu précises ce qui distingue Laurier de ses prédécesseurs.", "Tu donnes un indice sans préciser la nouveauté."),
  "question:politique-interieure-canadienne:financement-federal-guerre": written("Tu distingues ce qui change et ce qui demeure dans les revenus.", "Tu précises seulement le changement ou la continuité."),
  "question:role-des-femmes:short-answer-002": written("Tu compares le droit de vote avant et après 1849.", "Tu décris une seule des deux situations."),
  "question:exploitations-agricoles:abolition-seigneuriale-changement-continuite": written("Tu expliques une obligation modifiée et une qui demeure.", "Tu expliques un seul des deux aspects."),
  "question:industrie-forestiere:bois-equarri-bois-de-sciage": written("Tu décris une transformation à partir des deux documents.", "Tu décris un seul moment de la période."),
  "question:acte-union:document-interpretation-002": written("Tu compares le pouvoir de faire les lois avant et après l’Union.", "Tu décris seulement la situation après l’Union."),
  "question:acte-union:document-interpretation-014": written("Tu précises ce qui demeure et pourquoi.", "Tu relèves un fait sans montrer qu’il demeure."),
  "question:economie-coloniale:document-interpretation-001": written("Tu compares le traitement du blé avant et après la réforme.", "Tu décris une seule période."),
  "question:economie-coloniale:document-interpretation-004": written("Tu précises l’évolution avec une valeur avant et une après le traité.", "Tu repères la tendance, mais la comparaison est incomplète."),
  "question:economie-coloniale:document-interpretation-006": written("Tu précises ce qui change pour les produits visés par le traité.", "Tu cites les produits ou la règle sans préciser le changement."),
  "question:affaires-indiennes:document-interpretation-002": written("Tu relies un changement visible à l’objectif des écoles.", "Tu décris un changement sans en expliquer le sens."),
  "question:affaires-indiennes:document-interpretation-009": written("Tu montres un changement après 1851 avec un indice de la carte.", "Tu relèves un indice sans préciser le changement."),
  "question:acte-de-l-amerique-du-nord-britannique:document-interpretation-001": written("Tu expliques l’évolution avec deux changements territoriaux.", "Tu précises un seul changement."),
  "question:relations-federales-provinciales:document-interpretation-006": written("Tu expliques ce qui change et ce qui reste en place, avec un indice par texte.", "Un seul aspect est juste ou tes appuis sont incomplets."),
  "question:acte-de-l-amerique-du-nord-britannique:union-federation-change": written("Tu précises le changement politique entre les deux schémas.", "Tu décris un seul schéma sans préciser le changement."),
  "question:presence-de-l-eglise-catholique:short-answer-005": changeWithTimeReference,
  "question:manifestations-socioculturelles:short-answer-003": written("Tu montres comment le rôle littéraire des femmes change entre les deux documents.", "Tu décris un seul moment."),
  "question:deuxieme-phase-d-industrialisation:changement-sources-energie": written("Tu précises comment les sources d’énergie changent d’une phase à l’autre.", "Tu décris une seule phase."),
  "question:deuxieme-phase-d-industrialisation:localisation-industries": written("Tu compares la localisation des industries durant les deux phases.", "Tu situes les industries d’une seule phase."),
  "question:deuxieme-phase-d-industrialisation:provenance-investissements-etrangers": written("Tu compares l’origine des capitaux au début et à la fin de la période.", "Tu indiques une seule provenance sans montrer l’évolution."),
  "question:deuxieme-phase-d-industrialisation:hydro-quebec-1944": written("Tu précises comment le rôle de l’État change en 1944.", "Tu décris seulement la situation après 1944."),
  "question:politique-interieure-canadienne:territoire-quebec-1896-1912": written("Tu précises le changement territorial, sa direction et un repère de la carte.", "Tu décris le changement sans bien le situer."),
  "question:statut-du-canada-dans-l-empire-britannique:westminster-autonomie-1931": written("Tu distingues un pouvoir qui change et une limite qui demeure.", "Tu précises seulement le changement ou la continuité."),
  "question:premiere-guerre-mondiale:pouvoirs-mesures-guerre-1914": written("Tu expliques le changement de pouvoir avec un fait précis.", "Tu nommes un changement sans l’appuyer."),
  "question:premiere-guerre-mondiale:travail-femmes-usines-effort-guerre": written("Tu compares la main-d’œuvre avant et pendant la guerre.", "Tu décris un seul moment."),
  "question:gouvernement-responsable:short-answer-004": written("Tu compares les deux décisions et précises l’évolution du pouvoir.", "Tu décris une seule décision ou le changement reste vague."),
  // differences_and_similarities
  "question:politique-interieure-canadienne:reglement-17-positions": written("Tu précises ce qui oppose les deux camps sur le Règlement 17.", "Tu présentes leurs positions sans préciser le désaccord."),
  "question:acte-union:document-interpretation-003": written("Tu opposes les positions et donnes un argument par auteur.", "Une position ou un argument manque."),
  "question:acte-union:document-interpretation-004": written("Tu distingues, preuves à l’appui, une mesure appliquée et une non appliquée.", "Tu justifies une seule des deux réponses."),
  "question:economie-coloniale:document-interpretation-005": written("Tu compares la demande de Cobden à l’effet prévu, un indice par texte.", "Tu présentes les avis sans expliquer l’écart."),
  "question:affaires-indiennes:document-interpretation-008": written("Tu opposes les deux visions des relations, un indice par texte.", "Tu présentes les visions sans préciser ou appuyer la différence."),
  "question:acte-de-l-amerique-du-nord-britannique:document-interpretation-002": written("Tu compares les trois points de vue avec un indice par texte.", "Tu décris les avis sans les comparer, ou un appui manque.", "Tu ne dégages aucune différence juste."),
  "question:acte-de-l-amerique-du-nord-britannique:interactive-association-003": match(3, "conférences"),
  "question:relations-federales-provinciales:document-interpretation-001": written("Tu dégages une cause commune en précisant les deux contextes.", "Tu repères une ressemblance sans distinguer les contextes."),
  "question:relations-federales-provinciales:document-interpretation-002": written("Tu opposes les deux avis sur l’exécution, un détail par texte.", "Tu présentes les avis sans préciser ou appuyer l’opposition."),
  "question:relations-federales-provinciales:document-interpretation-007": written("Tu appuies une différence et un point commun entre les revenus.", "Tu relèves un seul aspect ou les appuis manquent."),
  "question:relations-federales-provinciales:document-interpretation-012": written("Tu compares les deux issues politiques avec un indice de chaque document.", "Tu évoques une seule issue ou la différence reste vague."),
  "question:relations-federales-provinciales:document-interpretation-020": written("Tu distingues les deux visions du fédéralisme avec un indice par texte.", "Tu présentes les visions sans préciser ou appuyer l’écart."),
  "question:relations-federales-provinciales:document-interpretation-022": written("Tu dégages une ressemblance et une différence entre les deux crises.", "Tu précises un seul aspect."),
  "question:relations-federales-provinciales:document-interpretation-015": written("Tu opposes les résultats politiques à partir des deux extraits.", "Tu décris une issue ou l’opposition reste vague."),
  "question:relations-federales-provinciales:document-interpretation-017": written("Tu distingues comment Ottawa agit dans chacune des crises.", "Tu décris une seule réaction ou la différence reste vague."),
  "question:politique-nationale:document-interpretation-001": written("Tu opposes les effets sur les deux groupes avec un appui par texte.", "Tu précises un seul effet ou la comparaison reste vague."),
  "question:politique-nationale:document-interpretation-007": written("Tu distingues les deux fonctions du chemin de fer avec les documents.", "Tu décris une fonction ou la différence reste vague."),
  "question:migrations:short-answer-005": written("Tu justifies une ressemblance et une différence avec les deux textes.", "Tu relèves un seul aspect ou un indice manque."),
  "question:presence-de-l-eglise-catholique:short-answer-001": written("Tu précises le désaccord sur la société avec un indice par extrait.", "Tu présentes les avis sans préciser ou appuyer le désaccord."),
  "question:manifestations-socioculturelles:short-answer-002": written("Tu relèves une similitude et une différence autre que la langue à partir des tableaux.", "Tu précises seulement l’un des deux aspects."),
  "question:premiere-phase-d-industrialisation:conditions-de-logement": written("Tu montres une différence entre les deux groupes sur un même aspect du logement.", "Tu décris correctement un seul groupe ou tu compares deux aspects différents.", "Tu ne donnes aucun élément de comparaison juste."),
  "question:deuxieme-phase-d-industrialisation:production-domestique-manufacturiere": written("Tu compares les façons de fabriquer le fil sur les deux photos.", "Tu décris un seul moyen de production."),
  "question:statut-du-canada-dans-l-empire-britannique:positions-imperialistes-nationalistes": written("Tu précises ce qui oppose les deux groupes sur la participation aux guerres.", "Tu présentes les avis sans dégager leur différence."),
  "question:statut-du-canada-dans-l-empire-britannique:marine-canadienne-desaccords-1910": written("Tu distingues le reproche de Borden et la crainte de Bourassa.", "Tu présentes une seule position ou la différence reste vague."),
  "question:seconde-guerre-mondiale:entree-en-guerre-1914-1939": written("Tu distingues la manière d’entrer en guerre en 1914 et en 1939.", "Tu décris une seule entrée en guerre ou la différence reste vague."),
  "question:acte-union:document-interpretation-007": written("Tu justifies un argument favorable et une injustice.", "Tu justifies un seul point de vue."),
  // establish_facts
  "question:role-des-femmes:short-answer-001": written("Tu relies une disposition juridique à une limite concrète.", "Tu cites une règle sans préciser son effet."),
  "question:role-des-femmes:short-answer-004": written("Tu associes un emploi à chacun des deux secteurs.", "Une seule association est juste."),
  "question:role-des-femmes:short-answer-007": written("Tu relies deux domaines à un service chacun.", "Un seul domaine est relié au bon service."),
  "question:role-des-femmes:short-answer-009": written("Tu appuies chacun des deux objectifs sur une action.", "Un seul objectif est appuyé ou les appuis manquent."),
  "question:acte-union:multiple-choice-002": choice("les trois recommandations de Durham"),
  "question:acte-union:multiple-choice-003": choice("la règle de représentation"),
  "question:acte-union:multiple-choice-004": choice("la mesure linguistique"),
  "question:acte-union:short-answer-002": written("Tu justifies ta réponse par un fait ou une date exacte.", "Ta réponse est juste, mais mal justifiée."),
  "question:acte-union:short-answer-004": written("Tu donnes deux motifs d’opposition de La Fontaine.", "Tu donnes un seul motif."),
  "question:acte-union:multiple-choice-007": choice("le rôle de Sydenham"),
  "question:economie-coloniale:multiple-choice-001": choice("les Corn Laws"),
  "question:economie-coloniale:multiple-choice-002": choice("le traité de réciprocité"),
  "question:economie-coloniale:interactive-association-001": match(4, "concepts"),
  "question:acte-de-l-amerique-du-nord-britannique:document-interpretation-003": identify("la condition commune aux deux auteurs"),
  "question:acte-de-l-amerique-du-nord-britannique:document-interpretation-007": written("Tu expliques la crainte territoriale par un détail de l’image.", "Tu repères la crainte sans l’appuyer."),
  "question:relations-federales-provinciales:interactive-association-001": match(7, "compétences"),
  "question:relations-federales-provinciales:document-interpretation-005": written("Tu identifies le changement scolaire et un indice de l’extrait.", "Tu évoques la réforme sans expliquer ce qui suscite l’opposition."),
  "question:relations-federales-provinciales:document-interpretation-010": written("Tu nommes une revendication politique et une financière.", "Tu nommes un seul type de revendication."),
  "question:politique-nationale:document-interpretation-002": written("Tu relèves deux signes de crise avec une comparaison chiffrée par tableau.", "Un seul signe est justifié ou les comparaisons manquent."),
  "question:politique-nationale:document-interpretation-004": written("Tu expliques une mesure à partir d’un indice de l’affiche.", "Tu nommes la mesure sans bien l’appuyer."),
  "question:politique-nationale:document-interpretation-009": written("Tu justifies les deux objectifs demandés avec un indice visuel chacun.", "Un seul objectif est justifié ou les indices manquent."),
  "question:migrations:document-interpretation-001": written("Tu décris une intervention et son rôle contre l’émigration avec un appui.", "Tu nommes une mesure sans préciser son rôle."),
  "question:presence-de-l-eglise-catholique:interactive-association-003": match(4, "documents"),
  "question:deuxieme-phase-d-industrialisation:role-etat-industries": written("Tu nommes deux interventions distinctes du gouvernement québécois.", "Tu nommes une seule intervention."),
  "question:premiere-phase-d-industrialisation:urbanisation-logement-ouvrier": written("Tu nommes une conséquence précise sur le logement des familles ouvrières.", "Tu évoques un effet pertinent, mais il reste imprécis.", "Tu ne donnes aucune conséquence pertinente."),
  "question:statut-du-canada-dans-l-empire-britannique:laurier-compromis-guerre-boers": written("Tu précises en quoi la décision de Laurier est un compromis.", "Tu décris un seul aspect de la décision."),
  "question:premiere-guerre-mondiale:identifier-conscription-1917": identify("la mesure de recrutement de 1917"),
  "question:premiere-guerre-mondiale:contributions-civiles-effort-guerre": written("Tu nommes deux moyens distincts utilisés par les civils.", "Tu nommes un seul moyen."),
  "question:acte-union:multiple-choice-001": choice("l’Acte d’Union"),
  "question:acte-union:short-answer-001": identify("le territoire créé en 1841"),
  // relationships_between_facts
  "question:industrie-forestiere:association-bois-marches": match(2, "types de bois"),
  "question:industrie-forestiere:villes-americaines-bois-sciage": written("Tu relies les besoins des villes à la production de bois.", "Tu décris les deux faits sans préciser leur lien."),
  "question:acte-union:interactive-association-001": match(5, "institutions"),
  "question:affaires-indiennes:document-interpretation-006": written("Tu relies la gestion prévue par les lois à deux traces sur le plan.", "Tu établis un seul lien ou décris le plan sans expliquer."),
  "question:acte-de-l-amerique-du-nord-britannique:interactive-association-005": match(11, "compétences"),
  "question:acte-de-l-amerique-du-nord-britannique:short-answer-001": written("Tu distingues la participation des deux colonies de leur adhésion.", "Tu évoques une seule colonie ou confonds les étapes."),
  "question:relations-federales-provinciales:document-interpretation-008": written("Tu relies deux indices au message de la caricature.", "Tu interprètes un seul indice ou le lien reste vague."),
  "question:relations-federales-provinciales:document-interpretation-021": written("Tu relies une ressource de chaque ordre de gouvernement à l’autonomie provinciale.", "Tu cites les ressources sans bien expliquer leur effet."),
  "question:politique-interieure-canadienne:pensionnats-assimilation-1896-1945": written("Tu relies une pratique des pensionnats au changement recherché.", "Tu nommes une pratique sans préciser son but."),
  "question:acte-union:document-interpretation-005": written("Tu relies représentation et dette avec un fait par document.", "Tu présentes les faits sans bien les relier."),
  "question:gouvernement-responsable:short-answer-003": written("Tu relies les rôles des quatre acteurs politiques.", "Tu ne relies qu’une partie des rôles."),
  "question:gouvernement-responsable:document-interpretation-003": written("Tu expliques la limite à la participation à partir de la loi.", "Tu relèves une condition sans expliquer son effet."),
  "question:gouvernement-responsable:document-interpretation-004": written("Tu relies une action d’Elgin au principe politique avec un indice du texte.", "Tu nommes son action sans bien la relier au principe."),
  // time_and_space
  "question:acte-union:timeline-001": order(6),
  "question:acte-union:document-interpretation-010": written("Tu nommes la colonie et associes chaque ancien territoire à sa section.", "Tu ne précises qu’une partie de la réorganisation."),
  "question:gouvernement-responsable:timeline-001": order(6),
  "question:acte-de-l-amerique-du-nord-britannique:interactive-association-001": locate("les quatre cartes à la bonne année"),
  "question:acte-de-l-amerique-du-nord-britannique:interactive-association-002": locate("les six groupes de provinces à la bonne date"),
  "question:acte-de-l-amerique-du-nord-britannique:interactive-association-004": locate("les huit dates au bon endroit"),
  "question:transversal:chronology-1867": order(4, "avant ou après 1867"),
  "question:acte-de-l-amerique-du-nord-britannique:map-choice-1867": choice("le territoire de 1867"),
  "question:politique-nationale:interactive-association-001": locate("les trois mesures dans les bonnes régions"),
  "question:migrations:interactive-association-002": locate("les trois mouvements à la bonne période"),
  "question:transversal:affaires-indiennes-aanb-relations-federales:timeline-001": order(6),
  "question:premiere-phase-d-industrialisation:reseaux-ferroviaires-1900": binary(2, "Tu associes chacun des trois chemins de fer à son tracé.", "Au moins un tracé est mal associé ou oublié."),
  "question:transversal:industrialisation:comparaison-deux-phases": binary(2, "Tu classes les quatre documents dans la bonne phase d’industrialisation.", "Au moins un document est mal classé ou oublié."),
  "question:deuxieme-phase-d-industrialisation:carte-regions-industrielles": locate("les quatre industries dans la bonne région"),
  "question:politique-interieure-canadienne:carte-ordre-provinces-territoire": locate("les quatre dates sur la carte"),
  "question:transversal:chronology-first-world-war": order(4, "avant ou après la guerre"),
  "question:acte-union:multiple-choice-005": choice("l’organisation territoriale de 1842"),
  "question:acte-union:multiple-choice-008": order(4),
};

export function sectionARubric(id: string): Grid | undefined {
  return Object.hasOwn(byQuestion, id) ? byQuestion[id] : undefined;
}
