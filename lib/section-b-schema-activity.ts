import { restoreSectionBCorrectionProgress, type SectionBCorrections } from "./section-b-correction.ts";
import type { SectionBTemplate } from "./section-b-validation.ts";

export type SectionBSchemaDocument = {
  number: number; title: string; date: string; author: string; source: string; urls: string[];
  excerpt?: string;
  table?: { headers: readonly string[]; rows: readonly (readonly (string | number)[])[] };
  note?: string;
  image?: { src: string; alt: string; caption: string; width?: number; height?: number; viewBox?: string };
  supports: readonly string[] | null; context: string; correction: string;
};
export type SectionBSchemaActivityDefinition = {
  id: string; template: SectionBTemplate; title: string; prompt: string; instruction: string;
  periodLabel: string;
  fields: readonly { id: string; prompt: string }[];
  branches: readonly { central: string; details: readonly string[] }[];
  documents: readonly SectionBSchemaDocument[];
};
export type SectionBSchemaDraft = {
  answers: Record<string, string>; choices: Record<string, "" | "direct" | "exclude">;
  corrections?: SectionBCorrections; submitted: boolean;
};
export function emptySectionBSchemaDraft(activity: Pick<SectionBSchemaActivityDefinition, "fields">): SectionBSchemaDraft {
  return { answers: Object.fromEntries(activity.fields.map(field => [field.id, ""])), choices: {}, corrections: {}, submitted: false };
}
export function restoreSectionBSchemaDraft(activity: Pick<SectionBSchemaActivityDefinition, "fields" | "documents">, raw: unknown): SectionBSchemaDraft {
  const draft = emptySectionBSchemaDraft(activity);
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return draft;
  const record = (value: unknown): Record<string, unknown> => value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
  const value = raw as Record<string, unknown>;
  for (const field of activity.fields) {
    const answer = record(value.answers)[field.id];
    if (typeof answer === "string") draft.answers[field.id] = answer.slice(0, 1000);
  }
  for (const document of activity.documents) {
    const choice = record(value.choices)[document.number];
    if (choice === "direct" || choice === "exclude") draft.choices[document.number] = choice;
  }
  Object.assign(draft, restoreSectionBCorrectionProgress(value.corrections, value.submitted, draft.answers, 1000));
  return draft;
}
