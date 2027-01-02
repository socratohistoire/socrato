import type { Decision } from "../history-diagnostics/diagnosis.ts";
import { revisionTopic, topicTitle, type RevisionKey } from "./content/topics.ts";
import { questionTarget } from "./content/targets.ts";
import type { PrecisionCode } from "./content/program.ts";
import { partCode, precisionLabel, type RevisionEvidence } from "./evidence.ts";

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
function rank<K extends RevisionKey>(latest: Observation[], evidence: RevisionEvidence[] | undefined,
  keyFor: (questionId: string, code: PrecisionCode) => K) {
  const manual = new Map(latest.filter(o => o.verdict).map(o => [o.questionId, o]));
  const attempts = evidence ?? [...manual.values()].map(o => ({questionId:o.questionId, attempt:o.attempt, codes:[], guided:false}));
  const counts = new Map<K, number>();
  const unresolved = new Set<K>();
  for (const { questionId, attempt, codes, guided } of attempts) {
    const row = manual.get(questionId);
    const override = row && row.attempt === attempt;
    const selected = override ? validatedCodes(row) : codes;
    for (const code of new Set(selected)) {
      const key = keyFor(questionId, code);
      if (!guided || override) unresolved.add(key);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return [...counts.keys()].sort((a,b) => Number(unresolved.has(b)) - Number(unresolved.has(a)) || counts.get(b)! - counts.get(a)!).slice(0,3);
}

export function suggestedRevisions(latest: Observation[], evidence?: RevisionEvidence[]) {
  return rank(latest, evidence, (_, code) => code);
}

export function suggestedExercises(latest: Observation[], evidence?: RevisionEvidence[]) {
  return rank(latest, evidence, (id, code) => revisionTopic(id)?.id ?? code);
}

export function exerciseTitle(key: RevisionKey) {
  return topicTitle(key) ?? precisionLabel(key as PrecisionCode);
}
