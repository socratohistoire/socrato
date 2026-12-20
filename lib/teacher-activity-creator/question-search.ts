import type { IndividualQuestion } from "./individual.ts";

function normalize(text: string) {
  return text.toLowerCase().normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/œ/g, "oe")
    .replace(/\b[ld]['’]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

const searchAliases = {
  choice: "QCM choix multiples",
  operation: "opération intellectuelle",
  interactive: "",
};

export function filterIndividualQuestions(questions: IndividualQuestion[], query: string) {
  const keywords = normalize(query).split(" ").filter(Boolean);
  if (!keywords.length) return questions;
  return questions.filter(({ notion, prompt, label, icon, format }) => {
    const aliases = icon ? searchAliases[icon] : "";
    const formatName = icon !== "operation" ? ""
      : format === "short-answer" ? "réponse courte" : "interprétation de documents";
    const text = normalize([notion, prompt, label, aliases, formatName].join(" "));
    return keywords.every(word => text.includes(word));
  });
}

// Tirage sans remise sur une copie pour conserver l’ordre des cartes à l’écran.
export function drawQuestions(available: readonly IndividualQuestion[], count: number) {
  if (!Number.isInteger(count) || count < 1 || count > available.length) return [];
  const pool = [...available];
  for (let i = 0; i < count; i++) {
    const j = i + Math.floor(Math.random() * (pool.length - i));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}
