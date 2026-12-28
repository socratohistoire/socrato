import { getSocratoDatabase } from "../server/database.ts";

export type Subject = "histoire" | "francais";

// Ne lire que les matières des enseignants des groupes actifs de cet élève.
export async function studentSubjects(studentId: string): Promise<Subject[]> {
  const sql = getSocratoDatabase();
  try {
    const rows = await sql<{ subjects: unknown }[]>`
      select distinct u.raw_user_meta_data -> 'socrato_subjects' as subjects
      from socrato.group_memberships m
      join socrato.students s on s.id = m.student_id and s.archived_at is null
      join socrato.groups g on g.id = m.group_id and g.archived_at is null
      join socrato.teachers t on t.id = g.teacher_id
      join auth.users u on u.id::text = t.identity_provider_subject
      where m.student_id = ${studentId} and m.active = true
    `;
    return rows.flatMap(({ subjects }) => Array.isArray(subjects)
      ? subjects.filter((subject): subject is Subject => subject === "histoire" || subject === "francais")
      : []);
  } catch (error) {
    // Certaines installations n’exposent pas le schéma Auth au compte de l’application.
    if (["42501", "42P01", "3F000"].includes((error as { code: string }).code)) return [];
    throw error;
  }
}

export function resolveStudentSpace(subjects: Subject[], historyCount: number, writingCount: number, requested?: string) {
  // Les activités déjà attribuées restent accessibles si un enseignant change de matières.
  const history = subjects.includes("histoire") || historyCount > 0;
  const french = subjects.includes("francais") || writingCount > 0;
  if (!french) return { subject: "histoire", both: false } as const;
  if (!history) return { subject: "francais", both: false } as const;
  if (requested === "histoire" || requested === "francais") return { subject: requested, both: true } as const;
  if (historyCount && !writingCount) return { subject: "histoire", both: true } as const;
  if (writingCount && !historyCount) return { subject: "francais", both: true } as const;
  return { subject: "choix", both: true } as const;
}
