type Accompaniment = { criteria: readonly string[]; hint: string };
const GUIDES: Readonly<Record<string, Accompaniment>> = {
  "document-interpretation-001": {
    criteria: ["Décrire le financement ou l’aménagement gouvernemental d’un chemin de colonisation qui facilite l’établissement de familles dans une région québécoise plutôt que leur émigration aux États-Unis. L’exemple de Kenogami ou d’une route vers le Lac-Saint-Jean suffit comme appui; nom exact, montant de 40 000 dollars et commentaire des deux textes sont facultatifs. L’intervention cherche à freiner les départs, elle n’interdit pas légalement d’émigrer."],
    hint: "Dans le texte sur le Lac-Saint-Jean, quelle infrastructure le gouvernement finance-t-il et quelle destination offre-t-elle aux familles?",
  },
  "short-answer-001": {
    criteria: ["Identifier l’exode rural et son sens campagne vers villes du Québec suffit. Une description équivalente du déplacement suffit même sans l’étiquette exode rural; ne pas imposer une phrase modèle. Ne pas exiger les pourcentages, le nom de Montréal ou toutes les causes de l’urbanisation. Urbanisation seule sans sens du déplacement reste partielle. Les proportions ne prouvent pas une baisse absolue du nombre d’habitants ruraux."],
    hint: "Quel déplacement entre campagnes et villes contribue à faire augmenter la part de la population urbaine?",
  },
  "short-answer-002": {
    criteria: ["Expliquer deux facteurs distincts du rapport : dettes qui forcent la vente des biens; récoltes ou agriculture qui procurent trop peu de ressources; accès difficile aux marchés qui empêche de tirer profit du travail. Deux liens au départ suffisent sans les trois facteurs, toutes les conséquences ou une citation. Marchés éloignés et absence de routes peuvent exprimer le même problème. Les emplois américains sont une attraction historiquement recevable mais ne sont pas décrits dans ce rapport; ne pas les attribuer faussement à son texte. Le document sur les communautés établies ne prouve pas les causes et n’a pas à être discuté."],
    hint: "Choisis deux difficultés différentes dans le rapport. Comment chacune réduit-elle les possibilités de vivre de l’agriculture?",
  },
  "short-answer-003": {
    criteria: ["Relier les départs vers les États-Unis au but gouvernemental de les freiner, puis l’aménagement des chemins à l’accès aux terres et à une installation au Québec. Ces deux liens suffisent; l’exemple de Kenogami/Lac-Saint-Jean peut soutenir le mécanisme. Ne pas exiger tous les facteurs ruraux, tous les documents, le coût des travaux ou une preuve que toute émigration cesse. Les routes offrent une destination interne, elles ne ferment pas la frontière."],
    hint: "Pourquoi financer des chemins vers des régions québécoises lorsqu’on veut freiner les départs vers les États-Unis? Explique ce que ces chemins rendent possible.",
  },
  "short-answer-004": {
    criteria: ["Expliquer que la famine pousse à quitter l’Irlande et traverser l’Atlantique vers le Québec, puis relier l’arrivée à UNE fonction sanitaire de Grosse-Île : inspection, quarantaine/isolement ou soins. Une seule fonction précise suffit. Ne pas réclamer l’ensemble des fonctions, les chiffres, le typhus, les détails du voyage ou une attraction agricole vers le Canada après cette chaîne juste. Le simple mot sanitaire sans fonction reste vague. Grosse-Île n’est pas un projet d’interdiction de toute immigration et les attentes des passagers ne prouvent pas que tous les soins sont immédiatement fournis. Le journal est celui de l’immigrant Robert Whyte, pas du médecin inspecteur qu’il décrit."],
    hint: "Quel problème pousse les familles à traverser l’Atlantique? À l’arrivée, que fait précisément la station pour la santé des voyageurs?",
  },
  "short-answer-005": {
    criteria: ["Donner une similitude (départs de familles rurales pour mieux vivre ou travailler dans un milieu industriel) et une différence (Montréal au Québec/Canada, Nouvelle-Angleterre aux États-Unis donc frontière internationale). Un détail fidèle de chaque texte suffit sans tous les facteurs de départ, les réseaux de parenté ou les dates exactes. Des faits déjà intégrés à la comparaison sont les appuis : ne pas en exiger une répétition ni une citation séparée."],
    hint: "Compare d’abord ce que les familles cherchent dans leur destination, puis la frontière qu’elles franchissent ou non.",
  },
  "short-answer-006": {
    criteria: ["Expliquer UNE conséquence pour les Innus et son lien avec la colonisation, appuyée sur un élément de l’un des textes : accès réduit ou appauvrissement des ressources de chasse/pêche, contestation des ventes de terres, ou concentration/sédentarisation d’une partie de la population à Mashteuiatsh. Ne pas exiger les trois conséquences ni le commentaire des deux textes. Noms des cantons, dates exactes et vocabulaire Nitassinan sont facultatifs si le sens est juste. Ne pas affirmer disparition totale de la chasse/pêche, cession volontaire générale des terres ou arrivée des Innus après les colons."],
    hint: "Choisis un effet de l’occupation des terres sur les activités ou les lieux de vie innus. Quel passage des documents permet de le relier à la colonisation?",
  },
  "short-answer-007": {
    criteria: ["Expliquer deux mécanismes distincts : emplois rémunérés des filatures qui attirent des familles vers les États-Unis; train qui facilite ou accélère le déplacement vers ces centres. Un appui de chaque document suffit : travail d’un ou plusieurs membres de la famille, destination ferroviaire ou trajet dans la journée. Ne pas exiger tous les membres, les deux horaires, Portland ET Boston ou un calcul de durée. Le train facilite le voyage sans garantir à lui seul un emploi."],
    hint: "Distingue la raison économique qui attire les familles du moyen de transport qui leur permet de rejoindre les villes industrielles.",
  },
  "developpement-causes-migrations": {
    criteria: ["Repérer deux ensembles ARP. Pour l’Irlande : affirmation d’une difficulté de subsistance comme la famine, raison montrant que le manque de nourriture pousse au départ, et fait précis pertinent, notamment les funérailles de Skibbereen dans la gravure. Pour la Nouvelle-Angleterre : affirmation d’emplois dans les filatures, raison reliant leur salaire aux besoins familiaux et fait du témoignage de Lemay, tel le départ familial pour Lowell ou son explication sur l’argent nécessaire pour vivre. Un fait précis par mouvement suffit sans année exacte ni citation; ne pas demander d’utiliser les quatre documents. Ne pas exiger la quarantaine ou le rapport rural en plus des deux mécanismes complets. Une maladie à Grosse-Île après le départ ne prouve pas la cause du départ d’Irlande. Chaque quote doit reproduire un extrait exact et continu du texte de l’élève, et des fonctions peuvent se chevaucher. Conserver les composantes justes dans une correction locale et demander seulement la pièce ou le lien erroné, sans réécrire tout le texte. La cible de 150 mots est indicative et ARP reste réservé à ce développement."],
    hint: "Pour chaque mouvement, vérifie ce que tu affirmes, pourquoi cela provoque le déplacement et quel fait du dossier appuie ton explication.",
  },
};
const PREFIX = "question:migrations:";
export function migrationsAccompaniment(questionId: string): Accompaniment | undefined {
  return questionId.startsWith(PREFIX) ? GUIDES[questionId.slice(PREFIX.length)] : undefined;
}
const REQUIRED_DOCUMENTS: Readonly<Record<string, readonly string[]>> = {
  "document-interpretation-001": ["MIG-T-001"],
  "short-answer-002": ["MIG-T-003"],
  "short-answer-003": ["MIG-T-001"],
  "short-answer-004": ["MIG-I-002", "MIG-T-006"],
  "short-answer-006": [],
  "developpement-causes-migrations": [],
};
export function migrationsRequiredDocuments(questionId: string): readonly string[] | undefined {
  return questionId.startsWith(PREFIX) ? REQUIRED_DOCUMENTS[questionId.slice(PREFIX.length)] : undefined;
}
export const MIGRATIONS_ACCEPTANCE_RULES = [
  "Évaluer la consigne réelle et accepter les formulations équivalentes de quatrième secondaire, les synonymes et les données arrondies fidèles. Un fait documentaire peut être paraphrasé sans citation ni numéro de document; les exemples du corrigé ne sont pas tous obligatoires.",
  "Distinguer départ, attraction, moyen de déplacement et conséquence. Respecter l’origine et la destination de chaque mouvement. Les précisions historiques facultatives ne doivent pas bloquer une réponse complète qui ne les contredit pas; ne pas demander de justifier le rejet d’un distracteur.",
  "Conserver les acquis des tours précédents, cibler une seule correction essentielle à la fois et orienter vers les documents réellement associés. Ne pas fournir immédiatement toute la réponse ni faire recopier le texte. Ne pas féliciter un fait faux; les questions courtes n’utilisent pas ARP.",
] as const;
