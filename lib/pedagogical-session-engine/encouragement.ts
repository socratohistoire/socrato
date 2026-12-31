import type { PedagogicalFeedback, StructuredResponseAnalysis } from "./types.ts";

const first = ["Bon début !", "Bonne piste !", "Bien vu !", "Tu pars du bon pied !", "Voilà un bon point de départ !"];
const progress = ["Ça se précise !", "Bien vu !", "Tu avances !", "Un pas de plus !", "Tu es sur la bonne voie !"];
const success = [
  "Bravo ! Ta réponse est complète. 🎉",
  "Bien joué ! Tu as répondu à tout ce qui était demandé.",
  "Exactement ! C’est la bonne réponse.",
  "Beau travail ! Tu as trouvé tous les éléments attendus.",
  "C’est réussi ! Ta réponse est juste.",
  "Très bien ! Ta réponse est juste et complète.",
];

// Une banque par séance, jamais d’état partagé entre élèves.
export function createEncouragements() {
  const last = { partial: "", success: "" };
  function pick(bank: string[], type: keyof typeof last) {
    const choices = bank.filter(text => text !== last[type]);
    return last[type] = choices[Math.floor(Math.random() * choices.length)];
  }
  return (feedback: PedagogicalFeedback, analysis: StructuredResponseAnalysis | undefined, followUp: boolean) => {
    const text = feedback.studentFacingText;
    if (!analysis?.sectionA || analysis.sectionA.clarify || feedback.technicalNotice) return text;
    if (analysis.pedagogicalOutcome === "satisfactory") return pick(success, "success");
    if (analysis.pedagogicalOutcome !== "partially_satisfactory") return text;
    // Varier seulement la formule générique. Garder « Bon début ! » suivi de l’acquis.
    if (!text.startsWith("Bon début!")) return text;
    return pick(followUp ? progress : first, "partial") + " " + text.replace(/^Bon début!\s*/u, "");
  };
}
