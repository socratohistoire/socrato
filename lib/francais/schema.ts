import type { Sql, TransactionSql } from "postgres";

// Une installation partielle doit être examinée avant toute nouvelle migration.
export async function writingSchema(sql: Sql | TransactionSql) {
  const [row] = await sql<{ tables: number; secured: boolean; backups: boolean; fields: number }[]>`
    select count(*)::int as tables, bool_and(c.relrowsecurity) as secured,
      exists (select 1 from pg_trigger where tgrelid = to_regclass('socrato.writing_copies')
        and tgname = 'save_writing_versions' and tgenabled in ('O', 'A')) as backups,
      (select count(*)::int from pg_attribute where attrelid = to_regclass('socrato.writing_copies')
        and attname in ('saved_at','device_key') and not attisdropped) as fields
    from pg_class c where c.relnamespace = 'socrato'::regnamespace
      and c.relname in ('writing_tasks','writing_copies','writing_recipients','writing_versions')
  `;
  if (!row.tables) return "missing";
  return row.tables === 4 && row.secured && row.backups && row.fields === 2 ? "ready" : "partial";
}
