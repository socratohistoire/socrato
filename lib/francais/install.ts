import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Sql } from "postgres";
import { writingSchema } from "./schema.ts";

const migrations = [
  "20261223150000_francais",
  "20261223170000_francais_sauvegarde",
] as const;

// Les deux fichiers du projet partagent ici une transaction. Aucun SQL fourni par le client.
export async function installWriting(sql: Sql) {
  const scripts = await Promise.all(migrations.map(async version => {
    const source = await readFile(join(process.cwd(), "supabase/migrations", version + ".sql"), "utf8");
    const body = /^\s*begin;([\s\S]+)commit;\s*$/i.exec(source)?.[1];
    if (!body) throw new Error("Migration de français invalide.");
    return { version, body };
  }));
  await sql.begin(async tx => {
    await tx`set local lock_timeout = '5s'`;
    await tx`select pg_advisory_xact_lock(hashtext('socrato.writing_tasks'))`;
    const state = await writingSchema(tx);
    if (state === "ready") return;
    if (state !== "missing") throw new Error("Installation de français incomplète.");
    for (const { version, body } of scripts) {
      await tx.unsafe(body).simple();
      await tx`insert into socrato.schema_migrations(version) values (${version})`;
    }
    if (await writingSchema(tx) !== "ready") throw new Error("Installation de français non validée.");
  });
}
