import type { Draft } from "./francais/model";
import { SECTION_C_PLAN_FIELDS } from "./student-learning-session/section-c-writing-plan.ts";

// Only pupil-authored fields cross the draft boundary. A restored version
// cannot carry a verdict, a submission, a hint or an attempt counter.
export type Fields = Record<string, string>;
export function pack(fields: Fields): Draft {
  const entries = Object.entries(fields)
    .filter(([, v]) => v !== "")
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return {
    text: entries.length ? JSON.stringify(Object.fromEntries(entries)) : "",
    html: "",
    plan: Array(8).fill(""),
  };
}
export function unpack(d: Draft): Fields {
  return d.text ? JSON.parse(d.text) : {};
}
export function validContent(
  question: string,
  content: unknown,
): content is string {
  if (typeof content !== "string" || content.length > 90000) return false;
  if (!content) return true;
  try {
    const data = JSON.parse(content);
    if (
      !data ||
      typeof data !== "object" ||
      Array.isArray(data) ||
      Object.keys(data).length > 60
    )
      return false;
    return (
      Object.entries(data).every(([k, v]) => {
        if (typeof v !== "string" || v.includes("\0")) return false;
        if (question.startsWith("section-b:"))
          return /^a:[a-zA-Z0-9_-]{1,60}$/.test(k)
            ? v.length <= 2000
            : /^d:\d{1,3}$/.test(k) && ["direct", "exclude"].includes(v);
        return k === "response"
          ? v.length <= 30000
          : SECTION_C_PLAN_FIELDS.some((field) => field === k) &&
              v.length <= 2000;
      }) && pack(data).text === content
    );
  } catch {
    return false;
  }
}
export function sectionBScope(scope: string, template: string) {
  const match =
    /^(activity-(?:section-b|personal|group)-[a-f0-9-]{36})-(.+)$/i.exec(scope);
  return match
    ? { activity: match[1], question: "section-b:" + template, pupil: match[2] }
    : null;
}
export function schemaFields(
  answers: Readonly<Fields>,
  choices: Readonly<Fields>,
) {
  return Object.fromEntries([
    ...Object.entries(answers).map(([k, v]) => ["a:" + k, v]),
    ...Object.entries(choices).map(([k, v]) => ["d:" + k, v]),
  ]);
}
export function restoreFields<
  T extends { answers: Readonly<Fields>; choices: Readonly<Fields> },
>(current: T, fields: Fields, pending: readonly string[]): T {
  const answers = { ...current.answers };
  for (const id of pending)
    if (Object.hasOwn(answers, id)) answers[id] = fields["a:" + id] ?? "";
  const choices = Object.fromEntries(
    Object.entries(fields)
      .filter(([k]) => k.startsWith("d:"))
      .map(([k, v]) => [k.slice(2), v]),
  );
  return { ...current, answers, choices };
}
