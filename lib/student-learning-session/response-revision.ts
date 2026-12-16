import type { ResponseCorrectionPassage, StructuredResponseAnalysis } from "../pedagogical-session-engine/types.ts";

export type ResponseRevision = {
  fromEarlierAnswer?: boolean;
  sourceText: string;
  passage: ResponseCorrectionPassage;
  start: number;
  end: number;
};

// Une citation approximative ou ambiguë ne doit jamais souligner le mauvais texte.
export function createResponseRevision(sourceText: string, analysis: (Pick<StructuredResponseAnalysis, "responseDisposition" | "pedagogicalOutcome" | "correctionPassages"> & Partial<Pick<StructuredResponseAnalysis, "historicalAccuracy" | "primaryOperationPerformance" | "arpAnalysis" | "sectionA">>) | undefined): ResponseRevision | undefined {
  if (!analysis || analysis.responseDisposition !== "substantive" || ["non_exploitable", "satisfactory"].includes(analysis.pedagogicalOutcome)) return undefined;
  // Une justification ou un deuxième aspect peut manquer sans rendre faux
  // le fait et le lien déjà démontrés. Les cases ARP gardent leur propre analyse.
  if (!analysis.arpAnalysis?.length && analysis.historicalAccuracy === "demonstrated" && analysis.primaryOperationPerformance === "demonstrated") return undefined;
  const review = analysis.sectionA;
  const earlierError = review?.items[review.target]?.error;
  if (earlierError && !review?.clarify && !analysis.correctionPassages?.length && !sourceText.includes(earlierError)) {
    return {
      fromEarlierAnswer: true, sourceText: earlierError, start: 0, end: earlierError.length,
      passage: { quote: earlierError, explanation: "Ce passage reste à corriger. Garde les éléments déjà réussis." },
    };
  }
  const passage = analysis.correctionPassages?.[0];
  if (!passage?.quote.trim() || !passage.explanation.trim()) return undefined;
  const start = sourceText.indexOf(passage.quote);
  if (start < 0 || sourceText.indexOf(passage.quote, start + 1) !== -1) return undefined;
  return { sourceText, passage, start, end: start + passage.quote.length };
}
