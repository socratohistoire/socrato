import { sectionAGuide } from "../pedagogical-reference/section-a/index.ts";

export const difficulties = ["none", "fact", "missing", "source", "cause", "time", "proof", "task", "unclear"] as const;
export type Difficulty = typeof difficulties[number];

export const statuses = ["accepted", "partial", "incorrect", "missing"] as const;
export type Status = typeof statuses[number];
export type SectionAReview = {
  questionId: string;
  items: { status: Status; evidence: string; error: string; level: 0 | 1 | 2 }[];
  target: number;
  clarify: boolean;
  difficulty?: Difficulty;
  // Une idée connexe peut être reconnue dans le dialogue sans devenir un acquis.
  refocus?: string;
};

export function validReview(value: unknown, questionId: string): value is SectionAReview {
  if (!value || typeof value !== "object") return false;
  const review = value as SectionAReview;
  const parts = sectionAGuide(questionId);
  return !!parts && review.questionId === questionId && typeof review.clarify === "boolean"
    && Object.keys(review).every(key => ["questionId", "items", "target", "clarify", "refocus", "difficulty"].includes(key))
    && (review.difficulty === undefined || difficulties.includes(review.difficulty))
    && (review.refocus === undefined || (typeof review.refocus === "string" && review.refocus.length <= 160
      && /^Tu évoques [^.!?\n]+\.$/u.test(review.refocus) && !review.clarify && review.target >= 0))
    && Array.isArray(review.items) && review.items.length === parts.length
    && Number.isInteger(review.target) && review.target >= -1 && review.target < parts.length
    && review.items.every(item => item && statuses.includes(item.status) && [0,1,2].includes(item.level)
      && typeof item.evidence === "string" && item.evidence.length <= 350
      && typeof item.error === "string" && item.error.length <= 350
      && Object.keys(item).every(key => ["status", "evidence", "error", "level"].includes(key))
      && (item.status === "incorrect" ? !!item.error.trim() : !item.error)
      && (item.status === "missing" ? !item.evidence : item.status === "incorrect" || !!item.evidence.trim()))
    && (review.target === -1
      ? review.items.every(item => item.status === "accepted")
      : review.items[review.target].status !== "accepted");
}
