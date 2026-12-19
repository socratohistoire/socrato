import { SOCRATO_INITIAL_RESPONSE_PROMPT } from "./initial-message.ts";

export const SECTION_C_PLANNING_GREETING = "Bonjour ! Consulte le dossier documentaire, puis prépare chaque élément avec la méthode ARP : une affirmation, une raison qui l’explique et une preuve appuyée sur un fait du dossier.";
export const SECTION_C_PLAN_FIELDS = ["firstElement", "firstExplanation", "secondElement", "secondExplanation", "firstEvidence", "secondEvidence"] as const;
export type SectionCPlanField = typeof SECTION_C_PLAN_FIELDS[number];
export type SectionCPlan = Record<SectionCPlanField, string>;

export function sectionCOpeningMessage(format: string | undefined, original: string) {
  return format === "development-150" && original === SOCRATO_INITIAL_RESPONSE_PROMPT ? SECTION_C_PLANNING_GREETING : original;
}

export function sectionCPlanColumns(questionId: string): readonly [string, string] {
  const columns: Record<string, readonly [string, string]> = {
    "question:gouvernement-responsable:development-001": ["L’obtention du gouvernement responsable", "Les crises et la Grande Coalition"],
    "question:acte-union:development-001": ["Des Rébellions à l’Union", "Des réformistes au gouvernement responsable"],
    "question:acte-union:development-002": ["Une cause des Rébellions", "Les conséquences politiques et humaines"],
    "question:acte-union:development-003": ["Une similitude", "Une différence"],
    "question:acte-union:development-004": ["Le partage des dettes", "La représentation politique"],
    "question:acte-union:development-005": ["L’objectif de Durham", "L’opposition de La Fontaine"],
    "question:deuxieme-phase-d-industrialisation:developpement-consequences": ["La production industrielle", "Le développement des villes"],
    "question:premiere-guerre-mondiale:developpement-consequences": ["Le retour à la vie civile", "La place du Canada dans le monde"],
    "question:acte-de-l-amerique-du-nord-britannique:causes-politiques-economiques-development": ["Une cause politique", "Une cause économique"],
    "question:premiere-phase-d-industrialisation:developpement-economie": ["La production des biens", "Les emplois en manufacture"],
    "question:politique-nationale:developpement-manufactures-peuplement": ["Le développement des manufactures", "Le peuplement de l’Ouest"],
    "question:migrations:developpement-causes-migrations": ["Le départ des familles irlandaises", "Le départ des familles canadiennes-françaises"],
  };
  return columns[questionId] ?? ["Premier élément de réponse", "Deuxième élément de réponse"];
}

// Les notes restent un brouillon distinct de la réponse envoyée pour analyse.
export function parseSectionCPlan(raw: string | null): SectionCPlan {
  const empty: SectionCPlan = { firstElement: "", firstExplanation: "", secondElement: "", secondExplanation: "", firstEvidence: "", secondEvidence: "" };
  if (!raw) return empty;
  try {
    const candidate: unknown = JSON.parse(raw);
    if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) return empty;
    const record = candidate as Record<string, unknown>;
    for (const field of SECTION_C_PLAN_FIELDS) {
      if (typeof record[field] === "string") empty[field] = record[field].slice(0, 2000);
    }
  } catch { /* Un brouillon invalide n’empêche pas de rédiger. */ }
  return empty;
}
