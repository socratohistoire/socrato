import "server-only";
import { createHash } from "node:crypto";
import { getSocratoDatabase } from "./database";
import { historyFor, type Diagnostic, type Entry } from "../history-diagnostics/diagnosis";

export async function pilotEnabled(activityId: string) {
  if (!process.env.DATABASE_URL) return false;
  try {
    const sql = getSocratoDatabase();
    const rows = await sql`select 1 from socrato.activities a join socrato.diagnostic_pilots p on p.teacher_id=a.teacher_id
      where a.id=${activityId}`;
    return rows.length > 0;
  } catch { return false; } // Une migration absente ne doit pas bloquer la correction.
}

export async function recordDiagnostic(student: string, activity: string, d: Diagnostic) {
  try {
    const sql = getSocratoDatabase();
    const fingerprint = createHash("sha256").update(JSON.stringify([d.attempt,d.answer])).digest("hex");
    await sql`insert into socrato.diagnostic_observations (student_id,activity_id,question_id,diagnostic,fingerprint)
      select ${student},a.id,${d.questionId},${sql.json(d)},${fingerprint}
      from socrato.activities a join socrato.diagnostic_pilots p on p.teacher_id=a.teacher_id
      where a.id=${activity} on conflict do nothing`;
  } catch { console.warn("Observation pédagogique non enregistrée."); }
}

export async function readPilot(teacher: string) {
  try {
    const sql = getSocratoDatabase();
    const settings = await sql`select 1 from socrato.diagnostic_pilots where teacher_id=${teacher}`;
    const rows = await sql<(Entry & {student_id:string})[]>`
      select o.id,o.student_id,o.diagnostic,o.verdict,o.observed_at::text as date
      from socrato.diagnostic_observations o join socrato.activities a on a.id=o.activity_id
      where a.teacher_id=${teacher} order by o.observed_at desc limit 300`;
    const byStudent = new Map<string, Entry[]>();
    for (const row of [...rows].reverse()) {
      const previous = byStudent.get(row.student_id) ?? [];
      previous.push(row);
      byStudent.set(row.student_id,previous);
    }
    return { status:settings.length ? "active" : "paused", rows:rows.map(({student_id,...row}) =>
      ({...row,history:historyFor(row.diagnostic,byStudent.get(student_id) ?? [])})) } as const;
  } catch { return { status:"offline", rows:[] as Entry[] } as const; }
}
