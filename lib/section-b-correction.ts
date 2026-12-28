import type { SectionBAnswerReview } from "./section-b-validation.ts";
export type SectionBVerdict = "juste" | "incomplet" | "errone";
export type SectionBReview = Omit<SectionBAnswerReview, "answers"> & { verdict?: SectionBVerdict; clarify?: boolean; numericMismatch?: boolean };
export type SectionBCorrection = { answer: string; retryUsed: boolean; firstVerdict?: SectionBVerdict | null; retryPending?: boolean; review?: SectionBReview; selfCheck?: boolean };
export type SectionBCorrections = Record<string, SectionBCorrection>;

export function createSectionBCorrections(answers: Readonly<Record<string, string>>): SectionBCorrections {
  return Object.fromEntries(Object.entries(answers).map(([id, answer]) => [id, { answer, retryUsed: false }]));
}

/** Une seule soumission de correction par case; la saisie seule ne compte pas. */
export function applySectionBCorrection(corrections: SectionBCorrections | undefined, id: string, answer: string): SectionBCorrections {
  const current = corrections?.[id];
  if (!current || current.retryUsed || !answer.trim() || answer === current.answer) return corrections ?? {};
  return { ...corrections, [id]: { answer, retryUsed: true } };
}

/** Le brouillon et le compteur de correction sont restaurés ensemble. */
export function restoreSectionBCorrectionProgress(raw: unknown, submitted: unknown, answers: Readonly<Record<string, string>>, maxLength = 2000) {
  if (submitted !== true) return { submitted: false, corrections: {} as SectionBCorrections };
  const value = raw && typeof raw === "object" && !Array.isArray(raw) ? raw as Record<string, unknown> : {};
  const corrections: SectionBCorrections = {};
  for (const id of Object.keys(answers)) {
    const candidate = value[id];
    if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) continue;
    const entry = candidate as Record<string, unknown>;
    if (typeof entry.answer !== "string" || !entry.answer.trim() || typeof entry.retryUsed !== "boolean") continue;
    const restored: SectionBCorrection = { answer: entry.answer.slice(0, maxLength), retryUsed: entry.retryUsed };
    if (entry.firstVerdict === null || entry.firstVerdict === "juste" || entry.firstVerdict === "incomplet" || entry.firstVerdict === "errone") {
      restored.firstVerdict = entry.firstVerdict;
    }
    if (entry.retryPending === true) restored.retryPending = true;
    const review = entry.review as SectionBReview | undefined;
    if (entry.selfCheck === true) restored.selfCheck = true;
    else if (review && typeof review.correct === "boolean" && typeof review.message === "string"
      && (review.verdict === undefined || (["juste", "incomplet", "errone"].includes(review.verdict) && review.correct === (review.verdict === "juste")))
      && Array.isArray(review.elements) && review.elements.length >= 1 && review.elements.length <= 2
      && review.elements.every(e => e && typeof e.correct === "boolean" && typeof e.quote === "string" && typeof e.message === "string")
      && review.correct === review.elements.every(e => e.correct)) restored.review = review;
    corrections[id] = restored;
  }
  // Une case temporairement vidée pendant la correction ne réinitialise pas les essais.
  const complete = Object.keys(answers).every(id => corrections[id] || answers[id].trim());
  return complete ? { submitted: true, corrections: { ...createSectionBCorrections(answers), ...corrections } } : { submitted: false, corrections: {} };
}
