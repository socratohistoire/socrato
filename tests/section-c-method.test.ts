import assert from "node:assert/strict";
import test from "node:test";
import { chooseSectionCOnce, teacherSectionCChoice } from "../lib/server/section-c-method.ts";

test("le premier choix vaut pour toutes les activités C du même enseignant et ne modifie aucun autre compte", async () => {
  const cache = globalThis as typeof globalThis & { socratoDatabaseUnprepared?: unknown; socratoDatabasePoolVersion?: number };
  const oldDb = cache.socratoDatabaseUnprepared;
  const oldVersion = cache.socratoDatabasePoolVersion;
  const oldUrl = process.env.DATABASE_URL;
  const choices = new Map<string, string>();
  cache.socratoDatabasePoolVersion = 2;
  cache.socratoDatabaseUnprepared = async (parts: TemplateStringsArray, id: string, method?: string) => {
    const query = parts.join("?");
    assert.match(query, /teacher_section_c_preferences/);
    if (method) {
      assert.match(query, /on conflict .teacher_id. do nothing/i);
      if (!choices.has(id)) choices.set(id, method);
      return [];
    }
    assert.match(query, /where teacher_id = /);
    return choices.has(id) ? [{ method: choices.get(id) }] : [];
  };
  process.env.DATABASE_URL = "postgres://test.invalid/socrato";
  try {
    assert.equal(await teacherSectionCChoice("a"), undefined);
    assert.equal(await chooseSectionCOnce("a", "schema"), "schema");
    assert.equal(await chooseSectionCOnce("a", "arp"), "schema");
    assert.equal(await teacherSectionCChoice("b"), undefined);
    assert.equal(await chooseSectionCOnce("b", "arp"), "arp");
    assert.equal(await teacherSectionCChoice("a"), "schema");
    await assert.rejects(chooseSectionCOnce("c", "other" as never), /invalide/);
    assert.equal(choices.size, 2);
  } finally {
    cache.socratoDatabaseUnprepared = oldDb;
    cache.socratoDatabasePoolVersion = oldVersion;
    if (oldUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = oldUrl;
  }
});
