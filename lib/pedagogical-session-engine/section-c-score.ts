import type { ARPElement } from "./types.ts";

// MEQ, Précisions sur les outils d’évaluation, HQC, section 3, p. 13-14.
// Le plan ARP sert à accompagner. La note formative distingue indication et appui.
export const supportLevels = ["aucun", "partiel", "explique"] as const;
export type SupportLevel = typeof supportLevels[number];
type Points = 0 | 1 | 2;
type AxisScore = { indication: Points; appui: Points };
export type SectionCScore = { axes: [AxisScore, AxisScore]; total: number; aVerifier: boolean };

function scoreAxis(axis: ARPElement, support?: SupportLevel): AxisScore {
  const {affirmation: a, reason: r, evidence: p} = axis;
  const indication = a.status === "present" && a.quote ? 2 : a.status === "partial" && a.quote ? 1 : 0;
  const reason = r.status === "present" && !!r.quote;
  const fact = p.status === "present" && !!p.quote;
  // Un fait exact utilisé pour la mauvaise idée ne rapporte rien à cette idée.
  // Un autre passage pertinent et distinct peut toutefois soutenir un appui partiel.
  if (r.status === "unrelated" || p.status === "unrelated") {
    const other = r.status === "unrelated" ? p : r;
    const distinct = r.quote.trim() !== p.quote.trim();
    const relevant = other.status === "present" || (other.status === "partial" && support === "partiel" && indication > 0);
    return { indication, appui: distinct && relevant && other.quote.trim() ? 1 : 0 };
  }
  // Même sans élément identifiable, un fait juste et pertinent peut valoir un point.
  if (!indication) return { indication, appui: fact || (reason && !!support && support !== "aucun") ? 1 : 0 };
  if (reason && fact) return { indication, appui: 2 };
  // R et P peuvent être le même extrait. Une raison factuelle peut aussi suffire.
  // Une donnée citée sans aucun lien explicatif ne vaut jamais l'appui complet.
  const flawed = [r,p].some(part => part.status === "incorrect" || part.status === "partial");
  if (!flawed && support === "explique" && reason) return { indication, appui: 2 };
  return { indication, appui: fact || reason || (support === "partiel" &&
    [r,p].some(part => part.status === "partial" && part.quote)) ? 1 : 0 };
}

export function scoreSectionC(elements: ARPElement[], supports: (SupportLevel | undefined)[], uncertain: boolean): SectionCScore {
  if (elements.length !== 2) throw new Error("Deux éléments de réponse sont requis en section C.");
  const axes: SectionCScore["axes"] = [scoreAxis(elements[0],supports[0]), scoreAxis(elements[1],supports[1])];
  // Un fait reconnu peut contredire une autre phrase du même paragraphe.
  // Le calcul reste celui du barème, mais le classement entre A et R est à vérifier.
  const conflict = elements.some(axis => axis.affirmation.status === "incorrect"
    && axis.reason.status === "missing" && axis.evidence.status === "present");
  return { axes, total: axes.reduce((sum,a) => sum+a.indication+a.appui,0), aVerifier: uncertain || conflict };
}

export function validSectionCScore(value: unknown, elements: ARPElement[]): boolean {
  if (!value || typeof value !== "object" || elements.length !== 2) return false;
  const v = value as SectionCScore;
  return Object.keys(v).every(k=>["axes","total","aVerifier"].includes(k)) && typeof v.aVerifier === "boolean"
    && Array.isArray(v.axes) && v.axes.length === 2 && v.axes.every((a,i) => a &&
      Object.keys(a).every(k=>["indication","appui"].includes(k))
      && supportLevels.some(level=>{
        const allowed = scoreAxis(elements[i],level);
        return a.indication === allowed.indication && a.appui === allowed.appui;
      }))
    && v.total === v.axes.reduce((s,a)=>s+a.indication+a.appui,0);
}
