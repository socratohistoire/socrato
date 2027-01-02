import assert from "node:assert/strict";
import test from "node:test";
import { revisionBank } from "../lib/history-revisions/bank.ts";
import { readingNotes } from "../lib/history-revisions/vocabulary.ts";

test("chaque fiche conserve son texte et présente des définitions numérotées sans doublons", () => {
  for(const r of revisionBank) {
    const {parts, notes, bank} = readingNotes(r);
    assert.deepEqual(parts.map(p=>p.map(t=>t.text).join("")),r.fragments);
    assert.ok(notes.length === 2 || notes.length === 3, r.id);
    for (const { term } of notes) {
      assert.ok(!r.title.toLowerCase().includes(term.toLowerCase()), r.id + " — " + term);
    }
    assert.equal(new Set(notes.map(n=>n.term)).size, notes.length);
    assert.ok(notes.every((n,i)=>n.number===i+1 && n.definition.trim().length));
    assert.deepEqual([...bank.keys()], r.words);
    const completed = readingNotes({...r,words:r.answers});
    assert.ok(completed.notes.every(n => notes.some(old=>old.term===n.term)));
  }
});

test("les numéros suivent la banque visible et ne révèlent pas l’ordre des réponses", () => {
  const r = { id:"precision-13a",fragments:[""," et ","."],words:["aval","draveurs"] };
  const {bank,notes} = readingNotes(r);
  assert.equal(bank.get("aval")?.number,1);
  assert.equal(notes[1].term,"draveurs");
  assert.equal(readingNotes({...r,words:["draveurs"]}).notes.length,1);
});

test("respect du contexte et des limites de mots", () => {
  const r = { id:"precision-13a", fragments:["La relève, le front, les centrales et les cavaliers."], words:[] };
  assert.ok(!readingNotes(r).notes.some(n=>["front","relève","centrales","aval"].includes(n.term)));
  assert.ok(readingNotes({...r,id:"conscription-1917"}).notes.some(n=>n.term==="front"));
});

test("la conscription garde trois aides à la lecture avant et après validation", () => {
  const r = revisionBank.find(r => r.id === "conscription-1917");
  assert.ok(r);
  for (const words of [r.words, r.answers]) {
    const { notes, bank, parts } = readingNotes({...r, words});
    assert.deepEqual(notes.map(n => n.term), ["front", "exemption", "renforts"]);
    assert.equal(bank.get("renforts")?.number, 3);
    assert.deepEqual(parts.flatMap(p => p.flatMap(t => t.note?.number ?? [])), [1, 2]);
  }
});

test("les mots sont sélectionnés pour la fiche et seuls les mots visibles sont définis", () => {
  const r = { id:"conscription-1917", fragments:["Au front, le FRONT, les frontières et la conscription."], words:[] };
  assert.deepEqual(readingNotes(r).notes.map(n=>n.term),["front"]);
  assert.deepEqual(readingNotes({...r,id:"precision-50b"}).notes,[]);
});
