import { level, scales, type Review } from "./model.ts";

export const axes = ["task", "development", "voice", "persuasion"] as const;
export const obstacles = ["none", "missing", "assertions", "offTopic", "contradiction"] as const;
export const grades = ["A", "B", "C", "D", "E"] as const;
export type Assessment = Record<typeof axes[number], typeof grades[number]> & {
  excerpt: string;
  observation: string;
  obstacle: typeof obstacles[number];
  borderline: boolean;
};
export type Moderation = { assessment?: Assessment; alerts: string[]; contentAlerts?: string[] };

// Repères pédagogiques de Socrato. Les quatre observations ne sont pas des sous-points.
export const calibration = [
  "Avant les scores, remplis assessment. Évalue séparément de A à E : task (réponse à la consigne et aux exigences explicites), development (profondeur de la démonstration), voice (appropriation personnelle des idées), persuasion (efficacité des procédés auprès du destinataire). Apprécie ensuite C1 globalement, sans moyenne ni quota.",
  "Pour départager les profils : A fait réfléchir par une lecture personnelle qui dépasse ses exemples. Une expérience vécue qui éclaire un enjeu collectif et une interpellation qui implique vraiment le lecteur peuvent avoir cette force. Ne rétrograde pas en B pour une limite ponctuelle ou un élargissement pertinent. B convainc généralement en expliquant le mécanisme et en exploitant les appuis, sans le même approfondissement. C répond convenablement mais illustre ou affirme souvent le résultat au lieu d’en montrer le mécanisme. Un exemple très réussi ne suffit pas à passer en B si le reste juxtapose des activités ou saute à de grandes conclusions. D s’écarte largement du sujet ou développe très peu. E traite à peine la tâche. Un texte fluide et bien découpé n’est pas pour autant convaincant.",
  "Juge la portée des séquences entières. Un récit, une explication ou une description peuvent à eux seuls démontrer une idée. Ne demande pas une chaîne causale explicite ni une preuve de retombées futures si la consigne ne le demande pas. Si le texte approfondit une valeur en croisant le vécu, la réflexion et l’interaction avec le lecteur par des procédés variés, retiens A même si une partie est plus générale. Si plusieurs exemples sont interprétés et que le lecteur peut faire le dernier pas sans inventer de justification, retiens B. Réserve C aux développements qui décrivent adéquatement le sujet mais laissent souvent à construire le raisonnement. Distingue un résultat simplement annoncé d’une démonstration dont la conclusion est implicite.",
  "Avant les cotes, repère qui doit agir, à propos de quoi et dans quel but. Identifie les passages entiers qui traitent d’un autre enjeu ou d’un autre acteur sans revenir à la question. Pour ces seules ruptures majeures de pertinence ET de progression, examine les deux critères. Repères de vigilance : un développement important hors propos (C au mieux), la majeure partie hors propos (D au mieux), tout le développement hors propos (E). Signale offTopic pour ces cas. Ne confonds pas une digression sans retour avec une analogie, un élargissement pertinent, une preuve fragile, un lien implicite ou un argument exigé absent.",
  "Dans excerpt, cite 4 à 12 mots consécutifs de la copie sans guillemets (vide seulement si impossible). Dans observation, indique en une phrase en français ce que ce passage montre à l’échelle de la copie et ce qui justifie le palier face au palier voisin. Pour A, établis l’effet produit. Pour écarter A, identifie une limite réelle qui ne se réduit pas à un détail isolé. Aucun lien évident ne doit être répété.",
  "Vérifie la concordance avant de noter. obstacle = missing pour un argument exigé absent ou redondant, assertions si les appuis restent généralement inexpliqués, offTopic pour les ruptures majeures de pertinence et de progression, contradiction pour un renversement non résolu de la thèse, sinon none. Écarte les objections réfutées, l’implicite clair et les options de style. Si une exigence centrale manque, reconsidère un A ou B en C1. Si la conclusion se contredit, vérifie C2. Ne pénalise pas automatiquement les deux. Aligne notes et interventions sur ces constats. Mets borderline à vrai si deux niveaux restent réellement défendables, jamais pour la seule absence du dossier. Garde ces repères internes hors des messages à l’élève.",
].join("\n");

export function isAssessment(value: unknown): value is Assessment {
  const a = value as Assessment;
  return !!a && axes.every(k => grades.includes(a[k])) && obstacles.includes(a.obstacle)
    && typeof a.borderline === "boolean" && typeof a.excerpt === "string" && a.excerpt.length <= 500
    && typeof a.observation === "string" && !!a.observation.trim() && a.observation.length <= 600;
}

// Contrôle local de cohérence. Un doute déclenche une relecture humaine,
// jamais un retrait automatique de points fondé sur une simple étiquette.
export function moderate(review: Review, raw: unknown, text: string) {
  const alerts: string[] = [];
  if (!isAssessment(raw)) {
    review.moderation = {alerts:["Les repères d’argumentation sont incomplets."]};
    return;
  }
  const excerpt = raw.excerpt.trim();
  const a = {...raw, excerpt: excerpt && text.includes(excerpt) ? excerpt : ""};
  if (!a.excerpt) alerts.push("Le passage justifiant le niveau n’a pas pu être retrouvé.");
  const c1 = level(0, review.scores[0]), c2 = level(1, review.scores[1]);
  const dimensions = axes.map(k=>grades.indexOf(a[k]));
  if (a.borderline) alerts.push("Deux niveaux sont plausibles pour l’adaptation.");
  if (c1 < Math.min(...dimensions) || c1 > Math.max(...dimensions) ||
      (c1 === 0 && (dimensions[1] > 1 || dimensions[3] > 1)) ||
      (c1 === 1 && dimensions[1] === 0 && dimensions[2] === 0 && dimensions[3] === 0)) {
    alerts.push("La cote C1 et les quatre observations divergent.");
  }
  const sections = review.stages?.structure?.sections;
  const issues = sections?.flatMap(s=>s.parts.filter(p=>p.status === "improve"));
  const missing = issues?.some(p=>p.role === "argument" && !p.quote);
  if (c1 <= 1 && (a.obstacle === "missing" || missing)) alerts.push("Un argument exigé semble manquer malgré une cote élevée en C1.");
  if (c1 <= 1 && a.obstacle === "assertions") alerts.push("Vérifier si les exemples sont suffisamment expliqués pour cette cote.");
  // Guide 2021-2022, p. 56-57 et 93-94. Le modèle peut reconnaître une rupture
  // majeure et noter malgré tout le fil d'un autre sujet. Ne rapprocher les
  // deux critères que si des observations indépendantes corroborent le constat.
  if (a.obstacle === "offTopic") {
    const total = c1 === 4 && dimensions.every(d=>d === 4);
    const developments = sections?.filter(s=>s.kind === "argument");
    const widespread = c2 >= 3 && dimensions.every(d=>d >= 2)
      && developments?.length && developments.every(s=>s.parts.some(p=>
        p.status === "improve" && !p.source && (p.role === "link" || p.role === "argument")));
    if (a.excerpt && !a.borderline && total && c2 < 4) {
      review.scores[1] = scales[1][12];
      a.observation = "La copie peut avoir une suite logique tout en répondant à une autre question. Vérifier si le hors-sujet touche vraiment tout le développement.";
      review.notes[1] = "Même si les idées s’enchaînent, elles ne font pas progresser une réponse au sujet demandé.";
      alerts.push("Hors-sujet complet présumé. Confirmer la cote E en cohérence.");
    } else if (a.excerpt && !a.borderline && widespread && c1 < 3) {
      review.scores[0] = scales[0][9];
      a.observation = "Les quatre repères décrivent les qualités du texte. La proposition tient aussi compte des ruptures avec le sujet dans chaque développement.";
      alerts.push("La progression est très compromise et le hors-sujet semble majeur. Confirmer la cote D proposée en C1.");
    } else alerts.push("Vérifier la portée du hors-sujet sur l’adaptation et la progression.");
  }
  if (a.obstacle === "assertions" && c1 === 2 && a.task === "A" && dimensions[2] <= 1)
    alerts.push("Vérifier si les exemples suffisent à convaincre malgré des liens implicites entre les idées.");
  if (c2 <= 1 && a.obstacle === "contradiction") alerts.push("Vérifier la cohérence entre la thèse et la conclusion.");
  if (issues && !issues.length && a.obstacle !== "none") alerts.push("Une difficulté majeure est signalée sans piste de correction.");
  review.moderation = {assessment:a, alerts};
}

export function forStudent(review: Review | null) {
  if (!review?.moderation) return review;
  const copy = {...review};
  delete copy.moderation;
  return copy;
}
