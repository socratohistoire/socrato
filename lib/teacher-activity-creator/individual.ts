import { MIGRATIONS_INSTRUCTION } from "../migrations-partie-b.ts";
import { INDUSTRIALISATION_INSTRUCTION } from "../industrialisation-partie-b.ts";
import { EGLISE_CATHOLIQUE_INSTRUCTION } from "../eglise-catholique-partie-b.ts";
import { POLITIQUE_NATIONALE_INSTRUCTION } from "../politique-nationale-partie-b.ts";
import { WOMEN_B_ACTIVITY } from "../revendications-femmes-partie-b.ts";
import { PGM_B_PROMPT } from "../premiere-guerre-mondiale-partie-b.ts";
import { BOERS_B_ACTIVITY } from "../boers-partie-b.ts";
import { SECOND_INDUSTRIALIZATION_B_ACTIVITY } from "../deuxieme-industrialisation-partie-b.ts";
import { SECTION_B_ACTIVITIES } from "../section-b-activities.ts";
import { CAUSES_CONSEQUENCES_LEARNING_QUESTION_ID } from "./intellectual-operation-learning.ts";
import { getEligibleActivityQuestions } from "./preview.ts";
import type { ActivityCreatorCatalog } from "./types.ts";

export type PracticeSection = "A" | "B" | "C";
export type IndividualQuestion = {
  id: string;
  section: PracticeSection;
  notionId: string;
  notion: string;
  periodId: string;
  operation?: string;
  icon?: "choice" | "interactive" | "operation";
  format?: ActivityCreatorCatalog["questions"][number]["format"];
  label: string;
  prompt: string;
};

const schemaPrompts: Record<typeof SECTION_B_ACTIVITIES[number]["id"], string> = {
  migrations: MIGRATIONS_INSTRUCTION,
  industrialisation: INDUSTRIALISATION_INSTRUCTION,
  "eglise-catholique": EGLISE_CATHOLIQUE_INSTRUCTION,
  "politique-nationale": POLITIQUE_NATIONALE_INSTRUCTION,
  "premiere-guerre-mondiale": PGM_B_PROMPT,
  "revendications-femmes": WOMEN_B_ACTIVITY.prompt,
  boers: BOERS_B_ACTIVITY.prompt,
  "deuxieme-industrialisation": SECOND_INDUSTRIALIZATION_B_ACTIVITY.prompt,
};

function questionPresentation(q: ActivityCreatorCatalog["questions"][number], operations: Map<string, string>): Pick<IndividualQuestion, "icon" | "label"> {
  if (q.causalChainInteraction) return { icon: "interactive", label: "Activité interactive · Chaîne causale" };
  switch (q.format) {
    case "interactive-association": return { icon: "interactive", label: "Activité interactive · Association" };
    case "interactive-timeline": return { icon: "interactive", label: "Activité interactive · Ligne du temps" };
    case "multiple-choice": return { icon: "choice", label: "Choix de réponses" };
    case "development-150": return { label: "Développement · 150 mots" };
    case "short-answer":
    case "document-interpretation": {
      const operation = operations.get(q.operationId);
      return { icon: "operation", label: operation ?? "" };
    }
  }
}

export function individualQuestions(catalog: ActivityCreatorCatalog) {
  const result: IndividualQuestion[] = [];
  const operations = new Map(catalog.operations.map(op => [op.id, op.label]));
  for (const notion of catalog.notions) {
    const base = { notionId: notion.id, notion: notion.title, periodId: notion.periodId };
    for (const workType of ["revision", "development"] as const) {
      const eligible = getEligibleActivityQuestions({
        title: "", durationMinutes: null, questionCount: null, selectedGroupIds: [],
        workType, notionIds: [notion.id], operationId: null, questionValidated: false,
      }, catalog);
      for (const q of eligible) {
        if (q.knowledgeHeadingId !== notion.id || q.id === CAUSES_CONSEQUENCES_LEARNING_QUESTION_ID) continue;
        result.push({ ...base, id: q.id, section: workType === "revision" ? "A" : "C",
          operation: workType === "revision" ? operations.get(q.operationId) : undefined,
          ...questionPresentation(q, operations), format: q.format, prompt: q.prompt });
      }
    }
    for (const template of SECTION_B_ACTIVITIES.filter(t => t.notionId === notion.id)) {
      result.push({ ...base, id: "section-b:" + template.id, section: "B", label: "Schéma · " + template.title, prompt: schemaPrompts[template.id].split(/(?<=\.)\s/)[0] });
    }
  }
  return result;
}

export function individualSelection(bank: IndividualQuestion[], ids: string[], multiNotionTitle = "Pratique personnalisée") {
  if (!Array.isArray(ids) || !ids.length || ids.length > bank.length || new Set(ids).size !== ids.length) return null;
  const byId = new Map(bank.map(q => [q.id, q]));
  const questions = ids.flatMap(id => byId.get(id) ?? []);
  if (questions.length !== ids.length) return null;
  const notions = [...new Set(questions.map(q => q.notionId))];
  const sections = [...new Set(questions.map(q => q.section))].sort();
  const title = notions.length === 1 ? questions[0].notion : multiNotionTitle;
  return {
    title: title + " · " + (sections.length === 1 ? "Section " : "Sections ") + sections.join(", "),
    workType: sections.length === 1 && sections[0] === "C" ? "development" as const : "revision" as const,
    notionIds: notions, operationId: null, questionIds: ids,
  };
}

export function groupSelection(bank: IndividualQuestion[], ids: string[], groupIds: string[], title: string) {
  if (!Array.isArray(groupIds) || !groupIds.length || new Set(groupIds).size !== groupIds.length
    || groupIds.some(id => typeof id !== "string" || !/^[a-z0-9-]{1,100}$/.test(id))
    || typeof title !== "string" || title.trim().length > 150) return null;
  const selection = individualSelection(bank, ids, "Révision");
  if (!selection) return null;
  return { ...selection, targetedGroupIds: groupIds, title: title.trim() || selection.title };
}
