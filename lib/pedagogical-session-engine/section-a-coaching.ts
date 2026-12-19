import { sectionAGuide } from "../pedagogical-reference/section-a/index.ts";
import { asksForEvidence } from "../pedagogical-reference/section-a/expectations.ts";
import { sectionAExamples } from "../student-dashboard/section-a-examples.ts";
import { hasUnexpectedFeedbackScript } from "./feedback-language.ts";
import type { PedagogicalQuestionDefinition, StudentResponse } from "./types.ts";
import { difficulties, type Difficulty, type SectionAReview } from "./section-a-state.ts";

export type Coaching = {
  target: number; difficulty: Difficulty; question: string; document: number; anchor: string;
};

export const coachingSchema = {
  type: "object", additionalProperties: false,
  required: ["target", "difficulty", "question", "document", "anchor"],
  properties: {
    target: { type: "integer", minimum: 0, maximum: 4 },
    difficulty: { type: "string", enum: difficulties },
    question: { type: "string", maxLength: 200 },
    document: { type: "integer", minimum: 0, maximum: 20 },
    anchor: { type: "string", maxLength: 110 },
  },
} as const;

export const coachingInstructions = [
  "Section A. La tâche visible (prompt, instruction si affichée) prime absolument sur les notes internes, exemples, monographie et erreurs fréquentes. N’ajoute aucune exigence. Si un critère détaille une précision facultative, considère-le acquis avec le passage qui suffit à la consigne. Les précisions du programme et les documents situent les faits sans imposer leur citation. Les indications de lecture sont réservées au tuteur. Distingue légende, opinion, observation et déduction. Une mauvaise attribution est une erreur. Un détail juste sans explication est incomplet si une explication est demandée.",
  "coaching : diagnostique le premier obstacle après cumul (première erreur, sinon premier élément partiel, sinon premier manquant). target = son numéro. difficulty = fact (fait), missing (omission), source (lecture ou point de vue), cause (lien ou sens), time (chronologie), proof (justification explicitement demandée), task (consigne mal comprise), unclear (ambiguïté). Pour une réussite ou un message non exploitable, none et champs vides, nombres 0.",
  "Formule pour cet obstacle UNE brève question ouverte en français simple, au tutoiement, commençant par un mot interrogatif. Pars du raisonnement précis du jeune. Inspire-toi de readingHint pour cette étape si elle correspond à l’obstacle, sans en faire une obligation de correction. N’annonce ni solution, ni choix de réponse, ni jugement, ni numéro de document dans question. Ne recopie aucune phrase. Si le sens est ambigu, demande seulement une précision sur le point ambigu. Si l’erreur vient d’une source, aide à lire un indice ou à le confronter à une autre source. Niveau 1 : faire réfléchir sur la difficulté. Niveau 2 : indiquer quoi observer de plus précis, sans répéter la dernière piste. Pour guider vers un document, indique document = son numéro parmi les sources du critère et anchor = quelques mots consécutifs EXACTS de content ou de reading.observation ou caption justifiant la piste. Obligatoire au niveau 2 si une source existe, ainsi que pour source et proof. Sinon utilise 0 et une chaîne vide. N’invente aucun chiffre ni repère.",
].join("\n");

function key(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^a-z0-9]+/g, " ").trim();
}

export function pinpointHint(
  coach: Coaching | undefined, review: SectionAReview, question: PedagogicalQuestionDefinition,
  response: StudentResponse, nextLevel: 1 | 2,
) {
  const { target, items } = review;
  const part = sectionAGuide(question.id)?.[target];
  if (!part || !items[target]) return;
  const error = items[target].error;
  const before = response.priorTurn?.missingElements ?? [];
  // L’accusation en caricature doit être confrontée au témoignage.
  if (!review.clarify && question.id === "question:gouvernement-responsable:document-interpretation-002" && error &&
      /la\s*fontaine/iu.test(error) && /feu|incendi|torche|br[uû]l/iu.test(response.content)) {
    const number = question.documentIds.indexOf("GR-T-004") + 1;
    if (number) return { difficulty: "source" as const, text: "Document " + number + " — " +
      (nextLevel === 1 ? "La caricature exprime une accusation politique. Qui les témoins ont-ils vu mettre le feu au Parlement ?"
        : "Dans le récit du soir, quel groupe entre dans l’édifice avant que les flammes se propagent ?") };
  }
  // Au second essai d’identification, revenir au nom de la mesure, au lieu de
  // redemander ce que la loi exige. La piste du guide renvoie à la fin du texte.
  if (question.id === "question:premiere-guerre-mondiale:identifier-conscription-1917"
    && !review.clarify && nextLevel === 2) return;
  if (!coach || coach.target !== target + 1 || !difficulties.includes(coach.difficulty)
    || coach.difficulty === "none" || typeof coach.question !== "string"
    || !Number.isInteger(coach.document) || coach.document < 0 || typeof coach.anchor !== "string") return;
  const { difficulty, document, anchor } = coach;
  if ((difficulty === "proof" && !asksForEvidence(question.questionPrompt ?? ""))
    || (difficulty === "unclear") !== review.clarify
    || (difficulty === "fact" && !error)) return;
  const text = coach.question.trim();
  if (text.length < 12 || text.length > 200 || !/^(?:quel(?:le)?s?|qui|que|quoi|qu['’]|comment|pourquoi|où|quand|combien|lequel|laquelle|lesquel(?:le)?s|en quoi|à quel(?:le)?s?|de quel(?:le)?s?|dans quel(?:le)?s?|sur quel(?:le)?s?)(?:\s|(?<=['’]))[^.!?;:\n<>]*\?$/iu.test(text)
    || hasUnexpectedFeedbackScript(text) || /(?:document|doc|source)\s*(?:n°\s*)?\d|https?|instructions?|ignore |mot de passe|réponse (?:est|attendue)|oui ou non|[«»"]/iu.test(text)
    || before.some(previous => key(previous).endsWith(key(text)))) return;
  if (!asksForEvidence(question.questionPrompt ?? "") &&
      /(?:pour (?:appuyer|justifier|prouver)|à l.appui|quelle preuve|quel (?:chiffre|fait|indice) .*?(?:confirme|appuie|prouve))/iu.test(text)) return;
  const docId = document ? question.documentIds[document-1] : undefined;
  const doc = question.evaluationContext?.approvedDocuments.find(d => d.id === docId);
  if (document) {
    if (!doc || !part[1].includes(doc.id) || key(anchor).length < 4 || anchor.length > 110
      || ![doc.content, doc.reading?.observation, doc.reading?.caption].some(field => field && (" " + key(field) + " ").includes(" " + key(anchor) + " "))) return;
  } else if (anchor || difficulty === "source" || difficulty === "proof" || (nextLevel === 2 && part[1].length)) return;
  const available = [question.questionPrompt, response.content, doc?.content, doc?.reading?.caption].join(" ");
  if (text.match(/\d+/g)?.some(n => !available.match(/\d+/g)?.includes(n))) return;
  // Refuser une phrase du corrigé déguisée en question.
  const hiddenTerms: Record<string, RegExp> = {
    "question:premiere-guerre-mondiale:identifier-conscription-1917": /conscription|service militaire obligatoire/iu,
    "question:migrations:short-answer-001": /exode rural/iu,
    "question:acte-de-l-amerique-du-nord-britannique:document-interpretation-003": /intercolonial/iu,
  };
  const hidden = hiddenTerms[question.id];
  if (hidden && hidden.test(text) && !hidden.test(response.content)) return;
  const sample = sectionAExamples[question.id]?.example;
  const tokens = key(text).split(" ");
  const reference = key(sample ?? "");
  for (let i = 0; i + 5 <= tokens.length; i++) {
    const phrase = tokens.slice(i, i + 5).join(" ");
    if (reference.includes(phrase) && !key(question.questionPrompt ?? "").includes(phrase)) return;
  }
  return { difficulty, text: document ? "Document " + document + " — " + text : text };
}
