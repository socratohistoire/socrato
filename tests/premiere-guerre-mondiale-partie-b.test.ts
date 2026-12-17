import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { PGM_B_FIELDS, PGM_B_BRANCHES, PGM_B_DOCUMENTS, PGM_B_EXPECTED, expectedPgmBDocumentChoice, emptyPgmBDraft, restorePgmBDraft, pgmBMissingCount, scorePgmBRelation } from "../lib/premiere-guerre-mondiale-partie-b.ts";
import { getSectionBActivity } from "../lib/section-b-activities.ts";

test("le schéma distingue l’objet et deux mises en relation de trois éléments", () => {
  assert.equal(PGM_B_FIELDS.length, 7);
  const fields = PGM_B_BRANCHES.flatMap(b => [b.central, ...b.details]);
  assert.equal(new Set(fields).size, 6);
  assert.deepEqual(new Set(PGM_B_FIELDS.map(f => f.id)), new Set(["object", ...fields]));
  assert.match(PGM_B_EXPECTED.object, /Première Guerre mondiale/);
  assert.match(PGM_B_EXPECTED.reason, /volontaires est insuffisant/);
  assert.match(PGM_B_EXPECTED.tension, /Canadiens français et Canadiens anglais/);
  assert.match(PGM_B_EXPECTED.participation, /achète des obligations/);
  assert.match(PGM_B_EXPECTED.fundingUse, /dépenses militaires/);
  assert.match(PGM_B_EXPECTED.finance, /obligations/);
  assert.equal(scorePgmBRelation(2, 2), 3);
  assert.equal(scorePgmBRelation(1, 2), 2);
  assert.equal(scorePgmBRelation(0, 2), 1);
  assert.equal(scorePgmBRelation(0, 1), 0);
});
test("dix documents, six utiles, quatre à discriminer dont exactement deux de la Seconde Guerre mondiale", () => {
  assert.deepEqual(PGM_B_DOCUMENTS.map(d => d.number), [1,2,3,4,5,6,7,8,9,10]);
  const poster = PGM_B_DOCUMENTS.find(d => d.number === 9)!.image!;
  assert.match(poster.caption, /soldat.*population canadienne/i);
  assert.match(poster.alt, /Souscrivez à l’Emprunt de la Victoire/);
  assert.doesNotMatch(poster.caption, /prêt|obligations|financement/i);
  const excluded = PGM_B_DOCUMENTS.filter(d => expectedPgmBDocumentChoice(d.number) === "exclude");
  assert.deepEqual(excluded.map(d => d.number), [3,6,8,10]);
  assert.deepEqual(excluded.filter(d => d.context === "seconde-guerre-mondiale").map(d => d.number), [3,8]);
  assert.equal(PGM_B_DOCUMENTS.filter(d => expectedPgmBDocumentChoice(d.number) === "direct").length, 6);
  for (const d of PGM_B_DOCUMENTS) {
    assert.ok(d.excerpt || d.image);
    assert.match(d.source, /Source primaire/);
    assert.ok(d.urls.length);
    assert.ok(d.urls.every(u => new URL(u).protocol === "https:"));
    if (d.image) assert.ok(readFileSync(new URL(`../public${d.image.src}`, import.meta.url)).length);
  }
  assert.throws(() => expectedPgmBDocumentChoice(100));
});
test("la restauration isole le brouillon, filtre les choix et ne termine pas un schéma incomplet", () => {
  const draft = emptyPgmBDraft();
  assert.equal(pgmBMissingCount(draft), 7);
  const restored = restorePgmBDraft({ answers: { object: "x".repeat(2000), reason: 1917, year: "1917", production: "Munitions", workers: "Femmes", finance: "Emprunt de la Victoire" }, choices: { 1: "direct", 3: "exclude", 4: "incorrect", 100: "direct" }, submitted: true });
  assert.equal(restored.answers.object.length, 1000);
  assert.equal(restored.answers.reason, "");
  assert.equal("year" in restored.answers, false);
  assert.equal("production" in restored.answers, false);
  assert.equal("workers" in restored.answers, false);
  assert.equal(restored.answers.finance, "Emprunt de la Victoire");
  assert.equal(restored.answers.participation, "");
  assert.equal(restored.answers.fundingUse, "");
  assert.deepEqual(restored.choices, { 1: "direct", 3: "exclude" });
  assert.equal(restored.submitted, false);
  assert.equal(draft.answers.object, "");
  for (const f of PGM_B_FIELDS) draft.answers[f.id] = "Réponse";
  assert.equal(restorePgmBDraft({ ...draft, submitted: true }).submitted, true);
});
test("l’activité est proposée pour 1896-1945 et dispose des routes enseignant et élève", () => {
  const activity = getSectionBActivity("section-b:premiere-guerre-mondiale");
  assert.equal(activity?.periodId, "1896-1945");
  assert.match(activity?.href ?? "", /premiere-guerre-mondiale-partie-b/);
  for (const path of ["../app/activites/premiere-guerre-mondiale-partie-b/page.tsx", "../app/teacher/activities/premiere-guerre-mondiale-partie-b/page.tsx", "../app/eleve/activite/[activityId]/page.tsx"]) {
    assert.match(readFileSync(new URL(path, import.meta.url), "utf8"), /PremiereGuerreMondialePartieB/);
  }
});
