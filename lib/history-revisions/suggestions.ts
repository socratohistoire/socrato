import type { Decision } from "../history-diagnostics/diagnosis.ts";
import { questionTarget } from "./content/targets.ts";
import type { PrecisionCode } from "./content/program.ts";
import { partCode, type RevisionEvidence } from "./evidence.ts";

export type Observation = {
  questionId: string;
  topics: string[];
  quotes?: string[];
  attempt?: number;
  verdict?: Decision | null;
};

function validatedCodes(row: Observation): PrecisionCode[] {
  const target = questionTarget(row.questionId);
  const { verdict, topics } = row;
  if (!target || !verdict || verdict.context !== "none" || verdict.facts.length !== topics.length
    || (target.parts && target.parts.length !== topics.length)) return [];
  return verdict.facts.flatMap((level, i) => {
    if (level !== "error" && level !== "partial") return [];
    const code = partCode(target, i, row.quotes?.[i] ?? topics[i]);
    return code ? [code] : [];
  });
}

// Un verdict humain sur le dernier essai remplace la suggestion automatique.
// Aucune réponse brute n'est nécessaire pour classer les priorités du bilan.
export function suggestedRevisions(latest: Observation[], evidence?: RevisionEvidence[]) {
  const manual = new Map(latest.filter(o => o.verdict).map(o => [o.questionId, o]));
  const attempts = evidence ?? [...manual.values()].map(o => ({questionId:o.questionId, attempt:o.attempt, codes:[]}));
  const counts = new Map<PrecisionCode, number>();
  for (const { questionId, attempt, codes } of attempts) {
    const row = manual.get(questionId);
    const selected = row && row.attempt === attempt ? validatedCodes(row) : codes;
    for (const code of new Set(selected)) counts.set(code, (counts.get(code) ?? 0) + 1);
  }
  return [...counts.keys()].sort((a,b) => counts.get(b)! - counts.get(a)!).slice(0,3);
}
