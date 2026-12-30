import type { SectionCMethod } from "../student-learning-session/section-c-writing-plan.ts";
import { getSocratoDatabase } from "./database.ts";

export async function teacherSectionCChoice(teacherId: string): Promise<SectionCMethod | undefined> {
  if (!process.env.DATABASE_URL) return undefined;
  const sql = getSocratoDatabase();
  try {
    const [row] = await sql<{ method: SectionCMethod }[]>`
      select method from socrato.teacher_section_c_preferences where teacher_id = ${teacherId}
    `;
    return row?.method;
  } catch (error) {
    if ((error as { code?: string }).code === "42P01") return undefined;
    throw error;
  }
}

export async function chooseSectionCOnce(teacherId: string, method: SectionCMethod) {
  if (method !== "schema" && method !== "arp") throw new Error("Méthode invalide.");
  const sql = getSocratoDatabase();
  // Un autre onglet ne doit jamais remplacer le premier choix.
  await sql`insert into socrato.teacher_section_c_preferences (teacher_id, method)
    values (${teacherId}, ${method}) on conflict (teacher_id) do nothing`;
  const saved = await teacherSectionCChoice(teacherId);
  if (!saved) throw new Error("Choix non enregistré.");
  return saved;
}
