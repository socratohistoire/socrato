import { branches, linkedAnswers } from "./section-b-guidance.ts";
import type { SectionBCorrection, SectionBCorrections, SectionBReview, SectionBVerdict } from "./section-b-correction.ts";
import { reviewSectionBAnswer, SECTION_B_ACCEPTED_ANSWERS, type SectionBTemplate } from "./section-b-validation.ts";

type Answers = Readonly<Record<string, string>>;
export type SectionBBatchDraft = { answers: Answers; corrections?: SectionBCorrections; submitted: boolean };

// Les points des mises en relation dépendent de la branche entière, jamais d’une précision isolée.
export function objectPoints(id: string, review: SectionBReview | null) {
  if (id !== "object" || !review?.verdict) return null;
  return review.verdict === "juste" ? 2 : review.verdict === "incomplet" ? 1 : 0;
}

export function checkedReview(template: SectionBTemplate, id: string, entry: SectionBCorrection | undefined, answers: Answers): SectionBReview | null {
  if (!entry || entry.selfCheck) return null;
  // Les anciens brouillons ont été corrigés localement et ne contiennent aucun verdict enregistré.
  return entry.review ?? reviewSectionBAnswer(template, id, entry.answer, answers);
}

function normalized(value: string) {
  return value.normalize("NFC").trim().replace(/\s+/gu, " ");
}

export function sectionBProgress(template: SectionBTemplate, draft: SectionBBatchDraft) {
  const all = Object.keys(SECTION_B_ACCEPTED_ANSWERS[template]);
  const pending = all.filter(id => {
    const entry = draft.corrections?.[id];
    return !draft.submitted || (!entry?.retryUsed && !entry?.selfCheck && !checkedReview(template, id, entry, draft.answers)?.correct);
  });
  const missing = pending.filter(id => {
    const value = normalized(draft.answers[id] ?? "");
    return !value || (draft.submitted && value === normalized(draft.corrections?.[id]?.answer ?? ""));
  });
  const complete = pending.length === 0;
  return { pending, missing, complete, count: pending.length - missing.length,
    canSubmit: !complete && !missing.length, selfCheck: all.some(id => draft.corrections?.[id]?.selfCheck),
    allCorrect: complete && all.every(id => checkedReview(template, id, draft.corrections?.[id], draft.answers)?.correct) };
}

export function submissionFor(template: SectionBTemplate, draft: SectionBBatchDraft) {
  const progress = sectionBProgress(template, draft);
  if (!progress.canSubmit) return null;
  const context = Object.fromEntries(linkedAnswers(template, progress.pending).flatMap(id => {
    const entry = draft.corrections?.[id];
    return entry?.review?.correct ? [[id,entry.answer]] : [];
  }));
  return {
    template, round: draft.submitted ? 2 as const : 1 as const,
    answers: Object.fromEntries(progress.pending.map(id => [id, draft.answers[id]])),
    context: Object.keys(context).length ? context : undefined,
  };
}

export function finishSectionBBatch(draft: SectionBBatchDraft, ids: readonly string[], reviews: Record<string, SectionBReview> | null) {
  const corrections: SectionBCorrections = { ...draft.corrections };
  for (const id of ids) {
    if (reviews && !reviews[id]) throw new Error("Correction incomplète");
    const review = reviews?.[id];
    const previous = draft.corrections?.[id];
    // Une clarification ne consomme pas la reprise et ne réinitialise pas une première erreur.
    // null signale que la première copie ne pouvait pas encore recevoir de note.
    const firstVerdict = previous?.firstVerdict !== undefined ? previous.firstVerdict
      : previous?.review?.clarify ? null : previous?.review?.verdict;
    const hadAttempt = !!previous?.review?.verdict || !!previous?.firstVerdict || previous?.retryPending === true;
    const retryUsed = draft.submitted && !review?.clarify && (hadAttempt || !previous?.review?.clarify);
    corrections[id] = { answer: draft.answers[id], retryUsed, ...(firstVerdict !== undefined ? { firstVerdict } : {}),
      ...(review?.clarify && hadAttempt ? { retryPending: true } : {}),
      ...(review ? { review: retryUsed ? { ...review, message: "", elements: review.elements.map(e => ({ ...e, message: "" })) } : review } : { selfCheck: true }) };
  }
  return corrections;
}

// MEQ, Précisions sur les outils d’évaluation, p. 10-12. Les précisions
// incomplètes donnent un indice à l'élève mais ne comptent pas dans la grille.
export function relationPoints(central: SectionBVerdict, details: 0 | 1 | 2) {
  if (central === "juste") return 1 + details;
  if (central === "incomplet") return details;
  return details === 2 ? 1 : 0;
}

export function sectionBScore(template: SectionBTemplate, draft: SectionBBatchDraft) {
  if (!draft.submitted || !draft.corrections) return null;
  const corrections = draft.corrections;
  // On ne note jamais la saisie en cours, le classement ni une autocorrection.
  function score(first: boolean) {
    const verdict = (id: string) => {
      const entry = corrections[id];
      if (!entry || entry.selfCheck || entry.review?.clarify) return;
      return first && entry.firstVerdict !== undefined ? entry.firstVerdict : entry.review?.verdict;
    };
    const object = verdict("object");
    const objectScore = !object ? null : object === "juste" ? 2 : object === "incomplet" ? 1 : 0;
    const relations = branches[template].map(([id, a, b]) => {
      const central = verdict(id), left = verdict(a), right = verdict(b);
      if (!central || !left || !right) return null;
      const details = left === "juste" && right === "juste" ? 2 : left === "juste" || right === "juste" ? 1 : 0;
      return { central, details, points: relationPoints(central, details) };
    });
    const total = objectScore === null || !relations[0] || !relations[1] ? null
      : objectScore + relations[0].points + relations[1].points;
    return { objectScore, relations, total };
  }
  const current = score(false);
  const retried = Object.values(corrections).some(entry => entry.firstVerdict);
  return { ...current, initial: retried ? score(true).total : null };
}
