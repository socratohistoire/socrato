import type { SectionBCorrection, SectionBCorrections, SectionBReview } from "./section-b-correction.ts";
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
  return {
    template, round: draft.submitted ? 2 as const : 1 as const,
    answers: Object.fromEntries(progress.pending.map(id => [id, draft.answers[id]])),
    context: template === "premiere-guerre-mondiale" && progress.pending.includes("participation") && draft.corrections?.finance?.review?.correct
      ? { finance: draft.corrections.finance.answer } as Record<string, string>
      : template === "migrations" && progress.pending.includes("famine") && draft.corrections?.transatlantic?.review?.correct
        ? { transatlantic: draft.corrections.transatlantic.answer } as Record<string, string> : undefined,
  };
}

export function finishSectionBBatch(draft: SectionBBatchDraft, ids: readonly string[], reviews: Record<string, SectionBReview> | null) {
  const corrections: SectionBCorrections = { ...draft.corrections };
  for (const id of ids) {
    if (reviews && !reviews[id]) throw new Error("Correction incomplète");
    corrections[id] = { answer: draft.answers[id], retryUsed: draft.submitted,
      ...(reviews ? { review: reviews[id] } : { selfCheck: true }) };
  }
  return corrections;
}
