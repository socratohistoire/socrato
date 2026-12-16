import type { ARPPart, StructuredResponseAnalysis } from "./types.ts";

const WORDS = /[\p{L}\p{M}]+/gu;
const NON_LATIN_LETTER = /(?!\p{Script_Extensions=Latin}|\p{Script_Extensions=Common})\p{L}/u;

/** Détecte un changement d’écriture inexpliqué, pas la langue d’un mot latin. */
export function hasUnexpectedFeedbackScript(text: string, sourceTexts: readonly string[] = []) {
  const sourceWords = new Set(sourceTexts.flatMap(source => source.normalize("NFC").match(WORDS) ?? []));
  return (text.normalize("NFC").match(WORDS) ?? []).some(word => NON_LATIN_LETTER.test(word) && !sourceWords.has(word));
}

type Role = "affirmation" | "reason" | "evidence";

function partFallback(role: Role, part: ARPPart, documentCount: number) {
  const reference = /\b(?:document|doc\.?)\s*(\d{1,2})\b/iu.exec(part.comment);
  const number = reference ? Number(reference[1]) : 0;
  const source = number > 0 && number <= documentCount ? `le document ${number}` : "le dossier documentaire";
  if (part.status === "present") return "";
  const target = { affirmation: "cette affirmation", reason: "cette raison", evidence: "ce fait" }[role];
  if (part.status === "missing") return `Cet élément manque dans ta réponse. Quel fait dans ${source} peux-tu utiliser pour le compléter?`;
  if (part.status === "incorrect") return `Cet élément doit être corrigé. Quel passage dans ${source} permet de vérifier ${target}?`;
  return `Cet élément reste à compléter. Quel fait dans ${source} permet de préciser ${target}?`;
}

/** Ne touche jamais aux citations, statuts, acquis ni décisions pédagogiques. Aucun appel réseau. */
export function sanitizeGeneratedFeedbackLanguage(
  analysis: StructuredResponseAnalysis,
  sourceTexts: readonly string[],
  documentCount = 0,
): StructuredResponseAnalysis {
  const clean = (text: string, fallback: string) => hasUnexpectedFeedbackScript(text, sourceTexts) ? fallback : text;
  return {
    ...analysis,
    observedStrengths: analysis.observedStrengths.map(text => clean(text, "J’ai examiné ta réponse à partir du dossier documentaire.")),
    missingElements: analysis.missingElements.map(text => clean(text, analysis.pedagogicalOutcome === "satisfactory"
      ? "Les éléments demandés sont présents dans ta réponse."
      : "Quel fait du dossier documentaire permet de vérifier l’élément à revoir?")),
    ...(analysis.correctionPassages ? { correctionPassages: analysis.correctionPassages.map(passage => ({
      ...passage, explanation: clean(passage.explanation, "Vérifie ce passage à l’aide du dossier documentaire."),
    })) } : {}),
    ...(analysis.arpAnalysis ? { arpAnalysis: analysis.arpAnalysis.map((element, index) => {
      const part = (role: Role): ARPPart => ({ ...element[role], comment: clean(element[role].comment, partFallback(role, element[role], documentCount)) });
      return {
        ...element,
        label: clean(element.label, `Élément de réponse ${index + 1}`),
        affirmation: part("affirmation"), reason: part("reason"), evidence: part("evidence"),
        coherence: { ...element.coherence, comment: clean(element.coherence.comment, element.coherence.status === "sound"
          ? "Les éléments sont bien reliés."
          : "Le lien entre ces éléments reste à vérifier. Quels faits du dossier relient ton affirmation, ta raison et ta preuve?") },
      };
    }) } : {}),
  };
}
