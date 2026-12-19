import { hasUnexpectedFeedbackScript } from "./feedback-language.ts";

// Une question ouverte, avec au plus une phrase de diagnostic.
// Les numéros sont ceux de la page, jamais les identifiants du catalogue.
export function safeQuestion(raw: string, allowed: readonly number[], requireReference = false) {
  const text = raw.trim();
  if (text.length > 280 || hasUnexpectedFeedbackScript(text)
      || /[<>]|https?:|ignore |instructions? |réponse (est|attendue)|oui ou non|\n/iu.test(text)
      || (text.match(/\?/g) ?? []).length !== 1) return false;
  const numbers = [...text.matchAll(/\b(?:documents?|docs?\.?)\s*(?:n[°o]\s*)?(\d+(?:\s*(?:,|et|ou|à|-)\s*\d+)*)/giu)]
    .flatMap(match => match[1].match(/\d+/g)!.map(Number));
  if ((requireReference && !numbers.length) || numbers.some(n => !allowed.includes(n))) return false;
  const question = text.replace(/^document\s+\d+\s*[—–-]\s*/iu, "").split(/[.!]\s+/u);
  return question.length <= 2 && /^(?:quel(?:le)?s?|qui|que|quoi|qu['’]|comment|pourquoi|où|quand|combien|en quoi|(?:à|de|dans|sur|avec|pour) quel(?:le)?s?|d['’]où)(?:\s|(?<=['’])).+\?$/iu.test(question.at(-1)!);
}
