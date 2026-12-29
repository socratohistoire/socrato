// Les identifiants de genre sont propres au niveau. Une copie garde ainsi
// son programme même si l’enseignant change de matière dans son profil.
export const thirdNames = {
  explication3: "Article de vulgarisation",
  resume3: "Résumé d’un article",
  conte3: "Conte ou récit de création",
  poesie3: "Poème ou chanson lyrique",
  justification3: "Justification grammaticale",
  libre3: "Tâche personnalisée",
};
export type Third = keyof typeof thirdNames;
export const isThird = (genre:string): genre is Third => Object.hasOwn(thirdNames,genre);
export const thirdTitles = {
  explication3:"Explication", resume3:"Résumé", conte3:"Construction du récit",
  poesie3:"Écriture poétique", justification3:"Justification", libre3:"Contenu du texte",
};
export const thirdPrompts = {
  explication3:"Faire comprendre un phénomène à un public non spécialiste.",
  resume3:"Reformuler l’essentiel d’un article de presse.",
  conte3:"Inventer ou transformer un conte, imaginer les origines d’un phénomène.",
  poesie3:"Évoquer une émotion ou une atmosphère par les mots et le rythme.",
  justification3:"Expliquer la solution d’un problème de grammaire.",
  libre3:"Définissez le genre, la longueur et les consignes.",
};
export const thirdPlans = {
  explication3:["Public et phénomène","Question à expliquer","Cause","Conséquence","Exemple ou comparaison","Synthèse"],
  resume3:["Source et sujet","Idée principale","Idées essentielles","Ordre des idées","Reformulation"],
  conte3:["Univers et personnages","Événement déclencheur","Quête","Épreuves","Dénouement","Effet recherché"],
  poesie3:["Voix","Émotion ou atmosphère","Images","Sons et rythme","Progression"],
  justification3:["Problème","Solution","Règle","Manipulation ou exemple","Justification"],
  libre3:["But","Destinataire","Idées","Organisation","Révision"],
};
export const thirdCriteria = {
  explication3:["Question claire et explication adaptée au public. Des procédés comme l’exemple ou la comparaison rendent le phénomène accessible.",
    "La chaîne des causes et des conséquences progresse sans rupture. Les liens et les reprises sont clairs."],
  resume3:["Reformulation concise et neutre des idées essentielles. La fidélité à la source est à vérifier par l’enseignant.",
    "Les idées sont hiérarchisées et reliées sans contradiction ni commentaire personnel."],
  conte3:["Univers, personnages, actions et procédés créent l’effet attendu. Respect du projet de création ou de transformation.",
    "Les actions s’enchaînent de façon intelligible. Temps, lieux, voix et reprises demeurent cohérents dans l’univers imaginé."],
  poesie3:["La voix, les images, le rythme ou les sonorités donnent forme à l’émotion ou à l’atmosphère visée.",
    "Les images et les reprises construisent une unité. Respecter les ruptures intentionnelles, sans imposer rimes ni paragraphes."],
  justification3:["La solution est justifiée par une règle pertinente appliquée au cas étudié, par exemple avec une manipulation.",
    "Le raisonnement relie clairement le problème, les indices et la conclusion."],
  libre3:["Intention, destinataire, genre et contraintes de la consigne.", "Organisation, enchaînement, reprises et progression adaptés au texte."],
};
export const thirdLanguage = [
  "Vocabulaire précis et registre adapté au public. Distinguer impropriété, reprise cohérente et choix expressif.",
  "Construction des phrases, subordination, pronoms, ponctuation des groupes détachés et des paroles rapportées selon le genre.",
  "Graphie des mots, homophones, accords dans le groupe nominal et avec le sujet, conjugaison et participes dans les contextes étudiés.",
];
export const thirdRule = "Français du Québec, 3e secondaire. Respecte les choix expressifs intentionnels, notamment ellipses, répétitions et ponctuation en poésie ou langue des personnages. Pour la langue, cible les apprentissages de 3e et les acquis antérieurs. Accords avec être et règle générale avec avoir, manipulation du sujet et du complément direct, homophones usuels, accords de groupe. N’exige pas la maîtrise des cas particuliers des niveaux suivants (participe avec avoir suivi d’un infinitif, en ou le neutre, participes pronominaux et impersonnels). Ne présume pas avoir lu un texte source. Ne déduis aucun point pour la seule longueur.";
export const lengthGuide = {
  explication3:"Repère indicatif de la grille de langue · 301 à 350 mots",
  conte3:"Repère indicatif de la grille de langue · 351 à 400 mots",
  resume3:"Précisez la longueur souhaitée selon l’article à résumer.",
  poesie3:"Précisez la forme libre ou le nombre de vers ou de strophes souhaité.",
  justification3:"Précisez la tâche et la longueur selon le problème à résoudre.",
  libre3:"Précisez la longueur selon votre intention pédagogique.",
};
