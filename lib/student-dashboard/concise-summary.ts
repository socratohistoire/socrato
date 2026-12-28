import { getConsolidationStrategyAdvice } from "./selection.ts";

const sentences = new Intl.Segmenter("fr-CA", { granularity: "sentence" });

function firstSentence(text: string) {
  const segments = sentences.segment(text.trim());
  return segments.containing(0)?.segment.trim() ?? "";
}

export function conciseStrengths(entries: string[]) {
  const titles = entries.map(entry => firstSentence(entry.trim().split("\n")[0])).filter(Boolean);
  return [...new Set(titles)].slice(0, 3);
}

export function conciseStrategy(entry: string) {
  const advice = getConsolidationStrategyAdvice(entry) ?? entry.trim().split("\n")[0];
  const sentence = firstSentence(advice.replace(/^Pour réaliser cette opération,\s*/iu, ""));
  return sentence.charAt(0).toLocaleUpperCase("fr-CA") + sentence.slice(1);
}

const tips: Record<string, string> = {
  changes_and_continuities: "Compare le même aspect. Qu’est-ce qui change ou reste pareil ?",
  differences_and_similarities: "Compare le même aspect. Qu’est-ce qui rapproche ou distingue les deux cas ?",
  causes_and_consequences: "Pars de l’événement. Cherche ce qui l’explique, puis ce qu’il provoque.",
  establish_facts: "Nomme le fait demandé. Précise qui, où ou quand si nécessaire.",
  relationships_between_facts: "Associe les faits à partir d’un indice qui les relie.",
  causal_connections: "Explique comment un premier fait en entraîne un autre.",
  time_and_space: "Choisis une date ou un lieu pour situer les autres faits.",
  characterize_period: "Choisis un aspect de la période et décris-le à l’aide d’un fait précis.",
};

export function operationTip(id: string, withSequence = false) {
  if (withSequence && id === "changes_and_continuities") {
    return "Avant → Élément déclencheur → Après. " + tips[id];
  }
  return tips[id] ?? "Repère le verbe de la consigne et l’information demandée.";
}
