import { thirdTitles } from "./third.ts";
import type { Genre, Mark } from "./model.ts";

// V, S, P, U et G sont aussi les préfixes des unités de correction du modèle.
export const contentCodes = ["A", "C"] as const;
export const languageCodes = ["V", "S", "P", "U", "G"] as const;
export const allCodes = [...contentCodes, ...languageCodes] as const;
export type Code = typeof allCodes[number];
export type Guidance = {
  structure: boolean; language: boolean; grid: boolean; showScore?: boolean;
  codes?: Code[];
};
export const defaults: Guidance = {structure:true, language:true, grid:true, showScore:false};
export const targets = {
  A:"Adaptation à la consigne", C:"Cohérence du texte", V:"Vocabulaire", S:"Syntaxe",
  P:"Ponctuation", U:"Orthographe d’usage", G:"Orthographe grammaticale",
};
export const contentTitle = {...thirdTitles,opinion:"Argumentation", recit:"Construction du récit", libre:"Contenu du texte"};
export const criteriaCodes: readonly (readonly Code[])[] = [["A"],["C"],["V"],["S","P"],["U","G"]];
export const selected = (g: Guidance, code: Code) => g.codes
  ? g.codes.includes(code) : (code==="A" || code==="C" ? g.structure : g.language);
export const includesCriterion = (g: Guidance, i: number) => criteriaCodes[i].some(c=>selected(g,c));
export const targeted = (g:Guidance) => !allCodes.every(c=>selected(g,c));
// Les anciennes copies peuvent avoir une grille enregistrée pour une seule étape.
export const displayOptions = (g:Guidance):Guidance => targeted(g) ? {...g,grid:false,showScore:false} : g;
export const fullArgument = (genre: Genre, g: Guidance) =>
  genre==="opinion" && selected(g,"A") && selected(g,"C");

export function withCodes(g: Guidance, codes: readonly Code[]): Guidance {
  return {...g, codes:allCodes.filter(c=>codes.includes(c)),
    structure:contentCodes.some(c=>codes.includes(c)), language:languageCodes.some(c=>codes.includes(c))};
}
export function toggleCodes(g: Guidance, group: readonly Code[]) {
  const all = allCodes.every(c=>selected(g,c));
  const remove = group.every(c=>selected(g,c));
  return withCodes(g, all ? group : allCodes.filter(c=>group.includes(c) ? !remove : selected(g,c)));
}
export function validGuidance(value: unknown): value is Guidance {
  const g = value as Guidance;
  if (!g || Object.keys(g).some(k=>k!=="codes" && !Object.hasOwn(defaults,k)) ||
    ![g.structure,g.language,g.grid].every(v=>typeof v === "boolean") ||
    (g.showScore!==undefined && typeof g.showScore!=="boolean") || !(g.structure || g.language)) return false;
  if (g.codes===undefined) return true;
  if (!Array.isArray(g.codes) || g.codes.length>allCodes.length ||
    new Set(g.codes).size!==g.codes.length || !g.codes.every(c=>allCodes.includes(c))) return false;
  const normalized = withCodes(g,g.codes);
  return normalized.structure===g.structure && normalized.language===g.language;
}
export function languageLabels(g: Guidance) {
  return languageCodes.filter(c=>selected(g,c) && !(c==="G" && selected(g,"U")))
    .map(c=>c==="U" && selected(g,"G") ? "Orthographe" : targets[c]);
}
export function allowedMark(g: Guidance, m: Mark) {
  if (m.criterion===2) return selected(g,"V");
  if (m.criterion===3) return selected(g,m.punctuation ? "P" : "S");
  if (m.criterion!==4) return false;
  if (selected(g,"U") && selected(g,"G")) return true;
  // Une orthographe non classée n'est jamais déduite dans un exercice ciblé.
  const code=m.unit?.[0];
  return (code==="G" || code==="U") && selected(g,code);
}
