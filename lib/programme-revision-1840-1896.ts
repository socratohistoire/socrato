import { PROGRAMME_REVISION_PAGES, type ProgrammeRevisionPage } from "./programme-revision-1840-1896-content.ts";

export const PROGRAMME_REVISION_STORAGE_KEY = "socrato:revision-programme-1840-1896:v1";
export const PROGRAMME_REVISION_BASE_PATH = "/activites/revision-programme-1840-1896";
export type ProgrammeRevisionState = { answers: Record<string, string>; verifiedPages: number[] };
export type ProgrammeRevisionResult = { id: string; status: "correct" | "missing" | "review"; expected: string; explanation: string };
export const programmeRevisionFields = (page: ProgrammeRevisionPage) => page.sections.flatMap(section => section.paragraphs.flatMap(paragraph => paragraph.fields));
const allFields = PROGRAMME_REVISION_PAGES.flatMap(programmeRevisionFields);
const validIds = new Set(allFields.map(field => field.id));

export function emptyProgrammeRevisionState(): ProgrammeRevisionState {
  return { answers: Object.fromEntries(allFields.map(field => [field.id, ""])), verifiedPages: [] };
}

export function restoreProgrammeRevisionState(input: unknown): ProgrammeRevisionState {
  const state = emptyProgrammeRevisionState();
  if (!input || typeof input !== "object" || Array.isArray(input)) return state;
  const saved = input as Record<string, unknown>;
  if (saved.answers && typeof saved.answers === "object" && !Array.isArray(saved.answers)) {
    for (const field of allFields) {
      const value = (saved.answers as Record<string, unknown>)[field.id];
      if (typeof value === "string") state.answers[field.id] = value.slice(0, 250);
    }
  }
  if (Array.isArray(saved.verifiedPages)) state.verifiedPages = [...new Set(saved.verifiedPages.filter((n): n is number => Number.isInteger(n) && n >= 1 && n <= PROGRAMME_REVISION_PAGES.length))];
  return state;
}

export function normalizeProgrammeRevisionAnswer(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/[^a-z0-9]+/g, " ").trim();
}

export function programmeRevisionWordForAnswer(page: ProgrammeRevisionPage, value: string) {
  const normalized = normalizeProgrammeRevisionAnswer(value);
  if (!normalized) return null;
  const field = programmeRevisionFields(page).find(candidate => [candidate.answer, ...candidate.aliases].some(answer => normalizeProgrammeRevisionAnswer(answer) === normalized));
  return field ? page.bank.find(word => word.id === field.id)! : null;
}

export function programmeRevisionWordUsage(page: ProgrammeRevisionPage, answers: Record<string, string>): Record<string, string[]> {
  const usage: Record<string, string[]> = {};
  for (const field of programmeRevisionFields(page)) {
    const word = programmeRevisionWordForAnswer(page, answers[field.id] ?? "");
    if (word) (usage[word.id] ??= []).push(field.id);
  }
  return usage;
}

export function updateProgrammeRevisionAnswer(state: ProgrammeRevisionState, id: string, value: string): ProgrammeRevisionState {
  if (!validIds.has(id) || state.answers[id] === value) return state;
  const page = PROGRAMME_REVISION_PAGES.find(page => programmeRevisionFields(page).some(field => field.id === id))!;
  return { ...state, answers: { ...state.answers, [id]: value.slice(0, 250) }, verifiedPages: state.verifiedPages.filter(number => number !== page.number) };
}

export function placeProgrammeRevisionWord(state: ProgrammeRevisionState, page: ProgrammeRevisionPage, wordId: string, targetId: string): ProgrammeRevisionState {
  const word = page.bank.find(word => word.id === wordId);
  if (!word || !programmeRevisionFields(page).some(field => field.id === targetId)) return state;
  const sources = programmeRevisionWordUsage(page, state.answers)[wordId] ?? [];
  if (sources.length === 1 && sources[0] === targetId && state.answers[targetId] === word.label) return state;
  const answers = { ...state.answers };
  const displaced = answers[targetId] ?? "";
  const source = sources.find(id => id !== targetId);
  for (const id of sources) answers[id] = "";
  // Moving onto an occupied case exchanges the two responses instead of losing one.
  if (source && !sources.includes(targetId) && displaced.trim()) answers[source] = displaced;
  answers[targetId] = word.label;
  return { ...state, answers, verifiedPages: state.verifiedPages.filter(number => number !== page.number) };
}

export function returnProgrammeRevisionWord(state: ProgrammeRevisionState, page: ProgrammeRevisionPage, wordId: string): ProgrammeRevisionState {
  const sources = programmeRevisionWordUsage(page, state.answers)[wordId];
  if (!sources?.length) return state;
  const answers = { ...state.answers };
  for (const id of sources) answers[id] = "";
  return { ...state, answers, verifiedPages: state.verifiedPages.filter(number => number !== page.number) };
}

export function assessProgrammeRevisionPage(page: ProgrammeRevisionPage, answers: Record<string, string>) {
  const results: ProgrammeRevisionResult[] = programmeRevisionFields(page).map(field => {
    const value = normalizeProgrammeRevisionAnswer(answers[field.id] ?? "");
    const status = !value ? "missing" : [field.answer, ...field.aliases].some(answer => normalizeProgrammeRevisionAnswer(answer) === value) ? "correct" : "review";
    return { id: field.id, status, expected: field.answer, explanation: field.explanation };
  });
  return { results, correct: results.filter(result => result.status === "correct").length, missing: results.filter(result => result.status === "missing").length, review: results.filter(result => result.status === "review").length };
}

export function programmeRevisionProgress(answers: Record<string, string>, page?: ProgrammeRevisionPage) {
  const fields = page ? programmeRevisionFields(page) : allFields;
  return { total: fields.length, filled: fields.filter(field => answers[field.id]?.trim()).length };
}

export function programmeRevisionPageNumber(value: string): number | null {
  if (!/^[1-9]\d*$/.test(value)) return null;
  const number = Number(value);
  return number >= 1 && number <= PROGRAMME_REVISION_PAGES.length ? number : null;
}

export function programmeRevisionResponseText(state: ProgrammeRevisionState) {
  return ["SOCRATO - RÉVISION DU PROGRAMME 1840-1896", "La formation du régime fédéral canadien", "", ...PROGRAMME_REVISION_PAGES.flatMap(page => [
    `PAGE ${page.number} - ${page.title}`, ...page.sections.flatMap(section => [section.title, ...section.paragraphs.map(paragraph => paragraph.template.replace(/\[\[([^\]]+)\]\]/g, (_, id: string) => state.answers[id]?.trim() || "[À compléter]"))]), "",
  ])].join("\n");
}
