import { questionTarget, type Target } from "./content/targets.ts";
import { program, type PrecisionCode } from "./content/program.ts";
import { SECONDARY_FOUR_KNOWLEDGE_HEADINGS } from "../pedagogical-reference/secondary-four.ts";
import type { StudentQuestionRuntimeProgress } from "../student-progress/types.ts";

export function precisionHeading(code: PrecisionCode) {
  return SECONDARY_FOUR_KNOWLEDGE_HEADINGS[parseInt(code, 10) - 1];
}

export function precisionLabel(code: PrecisionCode) {
  const titles: Partial<Record<PrecisionCode, string>> = {
    "15c": "La guerre des Boers", "15d": "Le Statut de Westminster", "26c": "La conscription de 1917",
  };
  return titles[code] ?? program[code][1];
}

// Ces indices départagent uniquement les critères à ordre libre, APRÈS un
// constat d'erreur factuelle. Une mention seule ne constitue jamais une erreur.
const anchors: Partial<Record<PrecisionCode, RegExp>> = {
  "7b": /tarifs? (?:protecteurs?|douaniers?)|droits? de douane|protectionnisme/iu,
  "7c": /ferroviaire|chemin de fer|canadien pacifique|train/iu,
  "7d": /peuplement|colons|colonisation|terres/iu,
  "26c": /conscription|service militaire|enrôlement|recrutement|émeutes|volontariat/iu,
  "26d": /usines?|munitions?|travail des femmes|ouvrières?|effort de guerre/iu,
  "8a": /exode rural|montréal|villes? du québec/iu,
  "8b": /émigration|états.unis|nouvelle.angleterre|américain/iu,
};

export function partCode(target: Target, index: number, quote = "") {
  if (!target.parts) return target.primary;
  const part = target.parts[index];
  if (part !== null) return part;
  const matches = target.alternatives?.filter(code => anchors[code]?.test(quote));
  return matches?.length === 1 ? matches[0] : undefined;
}

type Runtime = StudentQuestionRuntimeProgress & { result?: { status: string } };
export type RevisionEvidence = { questionId: string; attempt: number; codes: PrecisionCode[]; guided?: boolean };

// La dernière analyse conserve le niveau de relance de chaque critère.
// Un simple deuxième envoi, une demande d’aide ou une clarification ne suffit pas.
function guidedSuccess(state: Runtime, target: Target): PrecisionCode[] {
  const analysis = state.lastAnalysis;
  const review = analysis?.sectionA;
  // Dans les deux associations urbaines, la deuxième validation fait suite à des placements erronés.
  if (!analysis && ["question:milieux-urbains:carte-villes", "question:milieux-urbains:services-urbains"].includes(state.questionId)
    && state.attemptNumber > 1 && (state.resultStatus ?? state.result?.status) === "to_consolidate") return [target.primary];
  if (!review || review.questionId !== state.questionId || review.clarify || review.target !== -1
    || analysis.responseDisposition !== "substantive" || analysis.confidence === "low"
    || analysis.pedagogicalOutcome !== "satisfactory" || state.attemptNumber < 2
    || !review.items.every(item => item.status === "accepted")) return [];
  return review.items.flatMap((item, index) => {
    if (!item.level || !item.evidence.trim()) return [];
    const code = partCode(target, index, item.evidence);
    return code ? [code] : [];
  });
}

function finalErrors(state: Runtime, target: Target): PrecisionCode[] {
  const analysis = state.lastAnalysis;
  if (!analysis) {
    // Seules les cases encore fausses au corrigé final comptent, pas les essais.
    if ((state.resultStatus ?? state.result?.status) !== "to_work_on") return [];
    if (!Array.isArray(state.missedFields)) return [];
    return state.missedFields.flatMap(field => {
      if (target.fields) return Object.hasOwn(target.fields, field) ? [target.fields[field]] : [];
      return [target.primary];
    });
  }
  if (analysis.responseDisposition !== "substantive" || analysis.confidence === "low"
    || analysis.pedagogicalOutcome === "satisfactory"
    || !["partial", "not_demonstrated"].includes(analysis.historicalAccuracy)) return [];

  const review = analysis.sectionA;
  if (review) {
    if (review.questionId !== state.questionId || review.clarify || review.difficulty !== "fact") return [];
    const item = review.items?.[review.target];
    if (item?.status !== "incorrect" || typeof item.error !== "string" || !item.error.trim()) return [];
    const code = partCode(target, review.target, item.error + " " + item.evidence);
    return code ? [code] : [];
  }
  // Les deux axes du plan ARP ont un ordre fixe même si le texte est inversé.
  // Une justification absente ou un problème de cohérence ne suffit pas.
  if (Array.isArray(analysis.arpAnalysis) && analysis.arpAnalysis.length === 2 && target.parts?.length === 2) {
    return analysis.arpAnalysis.flatMap((axis, index) => {
      const wrong = [axis?.affirmation, axis?.reason, axis?.evidence].find(p => p?.status === "incorrect" && typeof p.quote === "string" && p.quote.trim());
      const code = wrong && partCode(target, index, wrong.quote);
      return code ? [code] : [];
    });
  }
  return [];
}

export function revisionEvidence(ids: readonly string[], states?: readonly Runtime[] | null): RevisionEvidence[] {
  const assigned = new Set(ids);
  return (states ?? []).flatMap(state => {
    const target = questionTarget(state.questionId);
    if (!target || !assigned.has(state.questionId) || state.status !== "completed" || state.skippedWithoutEvaluation) return [];
    const guided = guidedSuccess(state, target);
    return [{ questionId: state.questionId, attempt: state.attemptNumber,
      codes: [...new Set(guided.length ? guided : finalErrors(state, target))],
      ...(guided.length ? { guided: true } : {}) }];
  });
}
