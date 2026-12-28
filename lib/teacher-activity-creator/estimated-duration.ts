import type { IndividualQuestion } from "./individual.ts";

type TimedQuestion = Pick<IndividualQuestion, "section" | "format" | "icon">;

// Repères de planification en minutes, sans incidence sur le temps accordé aux élèves.
export function questionMinutes(question: TimedQuestion) {
  if (question.section === "B") return 15;
  if (question.section === "C") return 25;
  if (question.icon === "interactive") return 3;
  switch (question.format) {
    case "multiple-choice": return 2;
    case "interactive-association":
    case "interactive-timeline": return 3;
    case "document-interpretation": return 5;
    default: return 4;
  }
}

export function estimatedMinutes(questions: readonly TimedQuestion[]) {
  return questions.reduce((total, question) => total + questionMinutes(question), 0);
}
