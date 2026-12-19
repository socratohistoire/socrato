import type { LearningSessionQuestion } from "./types.ts";

export const unverifiableAnswer = "Socrato ne peut pas vérifier cette réponse pour le moment. Ton essai est conservé.";

export function checkChoice(options: LearningSessionQuestion["answerOptions"], selected: string | null) {
  const choice = options?.find(option => option.label === selected);
  if (!choice || !options?.some(option => option.correct)
      || new Set(options.map(option => option.label)).size !== options.length) return undefined;
  // Deux choix visuellement identiques ne justifient jamais un refus.
  return options.some(option => option.correct && option.imageUrl === choice.imageUrl
    && option.text.trim().normalize() === choice.text.trim().normalize());
}

/** Avant de corriger, vérifier que le corrigé est réalisable avec les éléments affichés. */
export function checkPlacements(slots: readonly string[], options: readonly string[],
  expected: Record<string,string>, answers: Record<string,string>, reusable = false) {
  const available = new Set(options);
  if (!slots.length || new Set(slots).size !== slots.length || available.size !== options.length
    || Object.keys(expected).length !== slots.length) return false;
  return [expected, answers].every(values =>
    slots.every(id => !!values[id] && available.has(values[id]))
    && (reusable || new Set(slots.map(id => values[id])).size === slots.length));
}
