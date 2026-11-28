import type { ResponseCorrectionPassage, StructuredResponseAnalysis } from "../pedagogical-session-engine/types.ts";

export type ResponseRevision = {
  sourceText: string;
  passage: ResponseCorrectionPassage;
  start: number;
  end: number;
};

// Une citation approximative ou ambiguë ne doit jamais souligner le mauvais texte.
export function createResponseRevision(sourceText: string, analysis: Pick<StructuredResponseAnalysis, "responseDisposition" | "pedagogicalOutcome" | "correctionPassages"> | undefined): ResponseRevision | undefined {
  if (!analysis || analysis.responseDisposition !== "substantive" || analysis.pedagogicalOutcome === "non_exploitable") return undefined;
  const passage = analysis.correctionPassages?.[0];
  if (!passage?.quote.trim() || !passage.explanation.trim()) return undefined;
  const start = sourceText.indexOf(passage.quote);
  if (start < 0 || sourceText.indexOf(passage.quote, start + 1) !== -1) return undefined;
  return { sourceText, passage, start, end: start + passage.quote.length };
}
