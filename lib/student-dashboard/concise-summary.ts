import { getConsolidationStrategyAdvice } from "./selection.ts";

const sentences = new Intl.Segmenter("fr-CA", { granularity: "sentence" });

function firstSentence(text: string) {
  const segments = sentences.segment(text.trim());
  return segments.containing(0)?.segment.trim() ?? "";
}

export function conciseStrengths(entries: string[]) {
  const titles = entries.map(entry => firstSentence(entry.trim().split("\n")[0])).filter(Boolean);
  return [...new Set(titles)].slice(0, 2);
}

export function conciseStrategy(entry: string) {
  const advice = getConsolidationStrategyAdvice(entry) ?? entry.trim().split("\n")[0];
  const sentence = firstSentence(advice.replace(/^Pour réaliser cette opération,\s*/iu, ""));
  return sentence.charAt(0).toLocaleUpperCase("fr-CA") + sentence.slice(1);
}
