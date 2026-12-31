import { SOCRATO_INITIAL_RESPONSE_PROMPT } from "./initial-message.ts";

export const SECTION_C_PLANNING_GREETING = "Bonjour ! Consulte le dossier documentaire, puis prépare chaque élément avec la méthode ARP : une affirmation, une raison qui l’explique et une preuve appuyée sur un fait du dossier.";
export const SECTION_C_PLAN_FIELDS = ["firstElement", "firstExplanation", "secondElement", "secondExplanation", "firstEvidence", "secondEvidence"] as const;
export type SectionCPlanField = typeof SECTION_C_PLAN_FIELDS[number];
export type SectionCPlan = Record<SectionCPlanField, string>;

export type SectionCMethod = "arp" | "schema";
export type SectionCSchema = {
  elements: readonly [string, string];
  explanations: readonly [string, string];
};

// Deux volets propres à la consigne. Ces notes restent séparées de la rédaction.
export const sectionCSchemas: Readonly<Record<string, SectionCSchema>> = {
  "question:acte-de-l-amerique-du-nord-britannique:causes-politiques-economiques-development": {
    elements: ["Une cause politique", "Une cause économique"],
    explanations: ["Explique comment cette cause favorise l’union des colonies.", "Explique comment cette cause favorise l’union des colonies."],
  },
  "question:premiere-guerre-mondiale:developpement-consequences": {
    elements: ["Une difficulté du retour des soldats à la vie civile", "Un changement dans la place du Canada sur la scène internationale"],
    explanations: ["Explique pourquoi les soldats rencontrent cette difficulté.", "Explique pourquoi ce changement se produit."],
  },
  "question:milieux-urbains:developpement-services": {
    elements: ["Une transformation des infrastructures sanitaires", "Une transformation du transport en commun"],
    explanations: ["Explique comment cette transformation améliore les conditions de vie des Montréalais.", "Explique comment cette transformation améliore les conditions de vie des Montréalais."],
  },
  "question:deuxieme-phase-d-industrialisation:developpement-consequences": {
    elements: ["Une conséquence sur la production industrielle", "Une conséquence sur le développement des villes"],
    explanations: ["Explique pourquoi cela se produit.", "Explique pourquoi cela se produit."],
  },
  "question:premiere-phase-d-industrialisation:developpement-economie": {
    elements: ["Un changement dans la production des biens", "Une différence entre le travail à la campagne et en manufacture"],
    explanations: ["Explique l’effet de ce changement sur les quantités produites.", "Explique pourquoi ces emplois attirent des travailleurs de la campagne."],
  },
  "question:politique-nationale:developpement-manufactures-peuplement": {
    elements: ["Une mesure concernant les produits importés", "Une mesure concernant le transport"],
    explanations: ["Explique comment cette mesure favorise les manufactures canadiennes.", "Explique comment cette mesure facilite l’installation de familles dans l’Ouest."],
  },
  "question:migrations:developpement-causes-migrations": {
    elements: ["Une difficulté vécue en Irlande", "Un type d’emploi offert en Nouvelle-Angleterre"],
    explanations: ["Explique comment cette difficulté pousse des familles à quitter l’Irlande.", "Explique pourquoi cet emploi attire des familles canadiennes-françaises."],
  },
  "question:acte-union:development-003": {
    elements: ["Un changement politique", "Une continuité politique"],
    explanations: ["Explique la différence entre la situation avant et après l’Union.", "Explique ce qui demeure semblable avant et après l’Union."],
  },
  "question:acte-union:development-004": {
    elements: ["Une raison politique", "Une raison économique"],
    explanations: ["Explique en quoi cette raison suscite une opposition à l’Union.", "Explique en quoi cette raison suscite une opposition à l’Union."],
  },
  "question:acte-union:development-005": {
    elements: ["Le raisonnement de lord Durham", "Une objection de Louis-Hippolyte La Fontaine"],
    explanations: ["Explique comment l’Union devait favoriser l’assimilation selon Durham.", "Explique pourquoi La Fontaine s’oppose à l’Union proposée."],
  },
};

const archivedSchemas: Readonly<Record<string, SectionCSchema>> = {
  "question:acte-union:development-002": {
    elements: ["Une cause politique", "Une conséquence des soulèvements"],
    explanations: ["Explique comment cette cause contribue aux soulèvements.", "Explique comment les soulèvements entraînent cette conséquence."],
  },
  "question:gouvernement-responsable:development-001": {
    elements: ["L’obtention du gouvernement responsable", "Les crises politiques et la formation de la Grande Coalition"],
    explanations: ["Explique comment l’alliance La Fontaine–Baldwin contribue à ce changement après l’Union.", "Explique comment les crises politiques mènent à la Grande Coalition."],
  },
};

export function sectionCSchema(questionId: string): SectionCSchema {
  return sectionCSchemas[questionId] ?? archivedSchemas[questionId] ?? {
    elements: sectionCPlanColumns(questionId),
    explanations: ["Explique le premier élément à l’aide de faits.", "Explique le deuxième élément à l’aide de faits."],
  };
}

export function sectionCOpeningMessage(format: string | undefined, original: string, method?: SectionCMethod) {
  if (method === "schema" && format === "development-150" && original === SOCRATO_INITIAL_RESPONSE_PROMPT) {
    return "Consulte le dossier documentaire. Tu peux organiser tes idées dans ton plan avant de rédiger ton texte. Seul ton texte sera évalué.";
  }
  return format === "development-150" && original === SOCRATO_INITIAL_RESPONSE_PROMPT ? SECTION_C_PLANNING_GREETING : original;
}

export function sectionCPlanColumns(questionId: string): readonly [string, string] {
  const columns: Record<string, readonly [string, string]> = {
    "question:gouvernement-responsable:development-001": ["L’obtention du gouvernement responsable", "Les crises et la Grande Coalition"],
    "question:acte-union:development-001": ["Une cause de l’Union", "Un effet sur les réformistes"],
    "question:acte-union:development-002": ["Une cause politique", "Une conséquence des Rébellions"],
    "question:acte-union:development-003": ["Un changement politique", "Une continuité politique"],
    "question:acte-union:development-004": ["Une raison politique", "Une raison économique"],
    "question:acte-union:development-005": ["L’objectif de Durham", "L’opposition de La Fontaine"],
    "question:milieux-urbains:developpement-services": ["Les infrastructures sanitaires", "Le transport en commun"],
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
