import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { WOMEN_B_ACTIVITY, WOMEN_B_DIFFICULTY_REVIEW } from "../lib/revendications-femmes-partie-b.ts";
import { reviewSectionBAnswer, sectionBExpectedAnswer } from "../lib/section-b-validation.ts";
import { emptySectionBSchemaDraft, restoreSectionBSchemaDraft } from "../lib/section-b-schema-activity.ts";
import { applySectionBCorrection, createSectionBCorrections } from "../lib/section-b-correction.ts";
import { getSectionBActivity } from "../lib/section-b-activities.ts";

const review = (id: string, value: string) => reviewSectionBAnswer("revendications-femmes", id, value);

test("le dossier contient dix documents, six pertinents, quatre à discriminer et trois visuels", () => {
  const docs = WOMEN_B_ACTIVITY.documents;
  assert.deepEqual(docs.map(doc => doc.number), [1,2,3,4,5,6,7,8,9,10]);
  assert.deepEqual(docs.filter(doc => doc.supports === null).map(doc => doc.number), [2,5,7,10]);
  assert.equal(docs.filter(doc => "image" in doc).length, 3);
  assert.equal(docs.filter(doc => "image" in doc && doc.supports !== null).length, 2);
  // Le point de vue hostile doit être lu; il ne rend pas la source hors sujet.
  assert.deepEqual(docs[5].supports, ["opposition"]);
  for (const doc of docs) {
    assert.ok(doc.author && doc.date && doc.urls.length);
    assert.match(doc.source, /Source primaire/);
    if ("image" in doc) {
      assert.ok(readFileSync(new URL(`../public${doc.image.src}`, import.meta.url)).length > 10000);
      assert.doesNotMatch(doc.image.caption, /À écarter|Utile|réponse|incapacité|féminisme/);
    }
  }
  for (const field of WOMEN_B_ACTIVITY.fields) assert.ok(docs.some(doc => doc.supports !== null && (doc.supports as readonly string[]).includes(field.id)), field.id);
});

test("les sept cases exigent des idées distinctes et possèdent un corrigé recevable", () => {
  assert.equal(WOMEN_B_ACTIVITY.fields.length, 7);
  assert.equal(WOMEN_B_ACTIVITY.branches.length, 2);
  assert.deepEqual(new Set(WOMEN_B_ACTIVITY.fields.map(f => f.id)), new Set(["object", ...WOMEN_B_ACTIVITY.branches.flatMap(b => [b.central,...b.details])]));
  for (const f of WOMEN_B_ACTIVITY.fields) assert.equal(review(f.id, sectionBExpectedAnswer("revendications-femmes", f.id)).correct, true, f.id);
  assert.ok(WOMEN_B_DIFFICULTY_REVIEW.length >= 4);
  assert.equal(review("politicalDemand", "1940").correct, false);
  assert.equal(review("politicalDemand", "Thérèse Casgrain").correct, false);
  assert.equal(review("restriction", "L’incapacité juridique").correct, false);
  assert.equal(review("civilGain", "La pleine capacité juridique en 1964").correct, false);
});

test("les variantes sont acceptées, sans accepter les confusions de palier ou de capacité", () => {
  for (const [id, answer] of [
    ["object", "Le féminisme"], ["object", "Les suffragettes"], ["politicalDemand", "Voter aux élections du Québec"], ["politicalDemand", "Se présenter aux élections provinciales"], ["politicalDemand", "Le suffrage féminin provincial"],
    ["politicalDemand", "Le droit d’être élues au Parlement québécois"],
    ["action", "Les militantes envoient une lettre au premier ministre"],
    ["action", "Elles déposent une pétition"],
    ["opposition", "La politique détournerait les femmes de leurs enfants"],
    ["legalStatus", "Une dépendance juridique envers leur mari"],
    ["restriction", "Elles ne peuvent pas conclure de contrats sans l’autorisation du mari"],
    ["restriction", "Elles doivent avoir le consentement de leur mari pour recevoir une donation"],
    ["civilGain", "Elles peuvent gérer leur salaire sans autorisation du mari"], ["civilGain", "Elles gèrent elles-mêmes leurs revenus"],
  ]) assert.equal(review(id, answer).correct, true, `${id}: ${answer}`);
  for (const [id, answer] of [
    ["politicalDemand", "Le droit de vote municipal"], ["politicalDemand", "Le droit de vote aux élections fédérales"],
    ["object", "Ce n’est pas le féminisme"], ["legalStatus", "Une pleine capacité juridique"],
    ["restriction", "Signer un contrat sans l’autorisation du mari"],
    ["civilGain", "Le mari administre les revenus de sa femme"],
    ["civilGain", "Elles ne peuvent pas gérer leur salaire"],
    ["civilGain", "Elles gèrent tous leurs biens avec une capacité juridique complète"],
  ]) assert.equal(review(id, answer).correct, false, `${id}: ${answer}`);
});

test("deux erreurs sont corrigées indépendamment, avec un seul nouvel essai par case", () => {
  const draft = emptySectionBSchemaDraft(WOMEN_B_ACTIVITY);
  for (const f of WOMEN_B_ACTIVITY.fields) draft.answers[f.id] = sectionBExpectedAnswer("revendications-femmes", f.id);
  draft.answers.politicalDemand = "Le droit de vote municipal";
  draft.answers.civilGain = "La pleine capacité juridique en 1964";
  assert.deepEqual(Object.entries(draft.answers).filter(([id,a]) => !review(id,a).correct).map(([id])=>id), ["politicalDemand","civilGain"]);
  draft.submitted = true;
  draft.corrections = createSectionBCorrections(draft.answers);
  draft.answers.politicalDemand = "Le droit de vote aux élections provinciales";
  draft.corrections = applySectionBCorrection(draft.corrections, "politicalDemand", draft.answers.politicalDemand);
  assert.equal(review("politicalDemand", draft.answers.politicalDemand).correct, true);
  assert.equal(draft.corrections.civilGain.retryUsed, false);
  draft.answers.civilGain = "1940";
  draft.corrections = applySectionBCorrection(draft.corrections, "civilGain", draft.answers.civilGain);
  const restored = restoreSectionBSchemaDraft(WOMEN_B_ACTIVITY, JSON.parse(JSON.stringify(draft)));
  assert.equal(restored.corrections?.politicalDemand.retryUsed, true);
  assert.equal(restored.corrections?.civilGain.retryUsed, true);
  assert.equal(restored.corrections?.restriction.retryUsed, false);
  assert.match(sectionBExpectedAnswer("revendications-femmes", "civilGain"), /revenus/);
});

test("la section B est accessible, assignable et rattachée à la notion du programme", () => {
  assert.equal(getSectionBActivity("section-b:revendications-femmes")?.notionId,"luttes-des-femmes");
  assert.equal(getSectionBActivity("section-b:revendications-femmes")?.periodId,"1896-1945");
  for (const p of ["app/activites/revendications-femmes-partie-b/page.tsx","app/teacher/activities/revendications-femmes-partie-b/page.tsx","app/eleve/activite/[activityId]/page.tsx"]) assert.match(readFileSync(new URL(`../${p}`,import.meta.url),"utf8"),/RevendicationsFemmesPartieB/);
});
