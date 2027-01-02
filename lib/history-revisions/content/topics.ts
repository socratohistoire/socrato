// Une précision du programme peut couvrir plusieurs événements. Ne charger les
// exercices eux-mêmes qu’à l’ouverture de la révision dans l’aperçu.
const topics = {
  "urbanisation": ["milieux-urbains", "La croissance des villes du Québec", "repartition-1901-1921", "croissance-villes", "causalite-expansion"],
  "villes": ["milieux-urbains", "Quatre villes du Québec", "carte-villes"],
  "logement": ["milieux-urbains", "Le logement et la santé en ville", "maladies-infectieuses", "conditions-sanitaires"],
  "nourrissons": ["milieux-urbains", "La Goutte de lait et la mortalité infantile", "mortalite-infantile", "goutte-de-lait", "causalite-goutte-de-lait"],
  "filtration": ["milieux-urbains", "La filtration de l’eau à Montréal", "filtration-atwater"],
  "egouts": ["milieux-urbains", "Les égouts et la santé publique", "consequence-egouts"],
  "tramways": ["milieux-urbains", "Le développement du tramway", "tramways-quebec", "causalite-transport"],
  "arvida": ["milieux-urbains", "La création d’Arvida", "arvida-aluminerie"],
  "bains": ["milieux-urbains", "Les bains publics montréalais", "bains-publics", "construction-bains-publics"],
  "prevention": ["milieux-urbains", "Deux services de prévention", "objectif-commun"],
  "services": ["milieux-urbains", "Les services urbains", "services-urbains"],
  "syndicats": ["mouvement-syndical", "Le rôle des syndicats", "regroupement-travailleurs"],
  "eglise": ["mouvement-syndical", "La religion et les syndicats", "principes-syndicats", "objectif-eglise"],
  "majorite": ["mouvement-syndical", "La place des syndicats internationaux", "continuite-internationaux"],
  "pression": ["mouvement-syndical", "La grève comme moyen de pression", "pression-greve"],
  "textile": ["mouvement-syndical", "Le conflit à la Dominion Textile en 1937", "dominion-textile-1937"],
  "midinettes": ["mouvement-syndical", "La grève des midinettes de 1937", "causalite-midinettes-1937"],
  "aluminium": ["mouvement-syndical", "La grève d’Arvida en 1941", "arvida-1941"],
  "chomage": ["mouvement-syndical", "Faire grève pendant la crise des années 1930", "mobilisation-crise-1930"],
  "accidents": ["mouvement-syndical", "Les accidents du travail et la loi de 1909", "accidents-travail-1909"],
  "salaires": ["mouvement-syndical", "Le salaire minimum de 1919 à 1937", "salaires-1919-1937"],
  "origines": ["flux-migratoires", "La diversification des origines des immigrants", "origines-1901-1921"],
  "prairies": ["flux-migratoires", "L’immigration et le peuplement des Prairies", "encourager-immigration", "causalite-peuplement-ouest"],
  "port": ["flux-migratoires", "L’accueil au port de Québec", "port-quebec"],
  "accueil": ["flux-migratoires", "Les agents d’immigration et les organismes d’entraide", "agents-organismes"],
  "traitement": ["flux-migratoires", "Les mesures selon l’origine des immigrants", "traitement-immigrants"],
  "exclusion": ["flux-migratoires", "La loi de 1923 et l’immigration chinoise", "causalite-exclusion-1923"],
  "rejet": ["flux-migratoires", "Le rejet des immigrants d’origine asiatique", "attitude-entre-deux-guerres"],
  "enfants": ["flux-migratoires", "L’accueil des enfants juifs réfugiés", "enfants-refugies-1938-1939"],
  "navire": ["flux-migratoires", "Les passagers du Saint Louis en 1939", "saint-louis-1939"],
  "xenophobie": ["flux-migratoires", "La xénophobie et l’admission des réfugiés juifs", "antisemitisme-immigration-1939"],
} as const;

export type TopicId = keyof typeof topics;
export const revisionTopics = (Object.keys(topics) as TopicId[]).map(id => {
  const [notion, title, ...keys] = topics[id];
  return {id, title, questionIds: keys.map(key => "question:" + notion + ":" + key)};
});
const byQuestion = new Map(revisionTopics.flatMap(topic => topic.questionIds.map(id => [id, topic] as const)));
export function revisionTopic(questionId: string) { return byQuestion.get(questionId); }

export type RevisionKey = TopicId | import("./program.ts").PrecisionCode;
export function topicTitle(key: RevisionKey) {
  return Object.hasOwn(topics, key) ? topics[key as TopicId][1] : undefined;
}
