import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { BOERS_B_ACTIVITY } from "../lib/boers-partie-b.ts";
import { emptySectionBSchemaDraft, restoreSectionBSchemaDraft } from "../lib/section-b-schema-activity.ts";
import { createSectionBCorrections, applySectionBCorrection } from "../lib/section-b-correction.ts";
import { reviewSectionBAnswer, sectionBExpectedAnswer } from "../lib/section-b-validation.ts";
import { getSectionBActivity } from "../lib/section-b-activities.ts";
import { PGM_B_FIELDS, PGM_B_DOCUMENTS, restorePgmBDraft } from "../lib/premiere-guerre-mondiale-partie-b.ts";

test("la guerre des Boers possède un objet et deux mises en relation avec des précisions cohérentes", () => {
  assert.equal(BOERS_B_ACTIVITY.fields.length, 7);
  assert.equal(BOERS_B_ACTIVITY.branches.length, 2);
  assert.deepEqual(new Set(BOERS_B_ACTIVITY.fields.map(field => field.id)), new Set(["object", ...BOERS_B_ACTIVITY.branches.flatMap(branch => [branch.central, ...branch.details])]));
  for (const field of BOERS_B_ACTIVITY.fields) assert.equal(reviewSectionBAnswer("boers", field.id, sectionBExpectedAnswer("boers", field.id)).correct, true, field.id);
  assert.equal(BOERS_B_ACTIVITY.fields.find(field => field.id === "decision")?.prompt, "Décris la décision du gouvernement canadien concernant sa participation à ce conflit.");
  for (const answer of ["Envoyer un contingent canadien en Afrique du Sud.", "L’envoi de soldats pour soutenir le Royaume-Uni.", "Envoyer des volontaires militaires."]) assert.equal(reviewSectionBAnswer("boers", "decision", answer).correct, true, answer);
  for (const answer of ["Wilfrid Laurier.", "Robert Borden.", "Instaurer la conscription.", "Envoyer des soldats obligatoires."]) assert.equal(reviewSectionBAnswer("boers", "decision", answer).correct, false, answer);
  assert.match(reviewSectionBAnswer("boers", "decision", "Laurier").message, /document 4/);
  assert.match(reviewSectionBAnswer("boers", "object", "Autre conflit").message, /document 6/);
  assert.equal(reviewSectionBAnswer("boers", "recruitment", "La conscription obligatoire").correct, false);
  assert.equal(reviewSectionBAnswer("boers", "recruitment", "L’envoi de volontaires").correct, true);
  assert.equal(reviewSectionBAnswer("boers", "recruitment", "Les volontaires sont forcés de partir").correct, false);
  assert.equal(reviewSectionBAnswer("boers", "ideologies", "Les impérialistes et les nationalistes canadiens-français").correct, true);
  assert.equal(reviewSectionBAnswer("boers", "ideologies", "Les impérialistes").correct, false);
  assert.equal(reviewSectionBAnswer("boers", "nationalists", "Le Canada n’a aucun intérêt dans cette guerre").correct, true);
  assert.equal(reviewSectionBAnswer("boers", "expenses", "Le Canada finance toute la guerre").correct, false);
});

test("le schéma accepte les reformulations sans accepter le recrutement imposé ou les réponses inversées", () => {
  for (const [field, answer] of [
    ["recruitment", "Ils s’enrôlent de leur plein gré."],
    ["recruitment", "Ils sont libres de s’engager."],
    ["recruitment", "Les Canadiens ne sont pas obligés de partir."],
    ["expenses", "Ottawa paie le déplacement des soldats."],
    ["imperialists", "Ils veulent soutenir les Britanniques en Afrique du Sud."],
    ["imperialists", "Appuyer la Grande-Bretagne."],
    ["nationalists", "Ils veulent que le Canada défende seulement son propre territoire."],
  ]) assert.equal(reviewSectionBAnswer("boers", field, answer).correct, true, answer);
  for (const [field, answer] of [
    ["recruitment", "Les volontaires sont obligés de partir."],
    ["recruitment", "Ils ne partent pas de leur plein gré."],
    ["expenses", "Ottawa ne paie pas le déplacement des soldats."],
    ["imperialists", "Ils veulent soutenir les Boers."],
    ["nationalists", "Ils ne veulent pas défendre leur propre territoire."],
  ]) assert.equal(reviewSectionBAnswer("boers", field, answer).correct, false, answer);
});

test("les dix documents incluent quatre visuels, dont deux pertinents, et quatre documents à écarter répartis dans le dossier", () => {
  const documents = BOERS_B_ACTIVITY.documents;
  assert.deepEqual(documents.map(document => document.number), [1,2,3,4,5,6,7,8,9,10]);
  assert.equal(documents.filter(document => "image" in document).length, 4);
  assert.equal(documents.filter(document => "image" in document && document.supports !== null).length, 2);
  assert.deepEqual(documents.filter(document => document.supports === null).map(document => document.number), [2,5,7,9]);
  for (const document of documents) {
    assert.ok(document.author);
    assert.match(document.source, /Source primaire/);
    assert.ok(document.urls.length);
    if ("image" in document && document.image) assert.ok(readFileSync(new URL(`../public${document.image.src}`, import.meta.url)).length > 10000);
  }
  const bourassa = documents.find(document => document.author === "Henri Bourassa")!;
  assert.match(bourassa.correction, /1903/);
  assert.ok(bourassa.supports !== null);
  const borden = documents.find(document => document.number === 7)!;
  assert.equal(borden.supports, null);
  assert.match(borden.source, /1915/);
  assert.equal(borden.image?.caption, "Portrait de Robert Borden.");
  const poster = documents.find(document => document.number === 9)!;
  assert.doesNotMatch(poster.image?.caption ?? "", /Première Guerre mondiale|1918/);
  assert.doesNotMatch(JSON.stringify(documents), /laurier-1897/);
});

test("le brouillon partagé garde la correction unique et restaure les anciens brouillons de la Première Guerre mondiale", () => {
  const draft = emptySectionBSchemaDraft(BOERS_B_ACTIVITY);
  assert.equal(Object.keys(draft.answers).length, 7);
  for (const field of BOERS_B_ACTIVITY.fields) draft.answers[field.id] = "Une erreur";
  draft.submitted = true;
  draft.corrections = createSectionBCorrections(draft.answers);
  draft.answers.object = "Une autre erreur";
  draft.corrections = applySectionBCorrection(draft.corrections, "object", draft.answers.object);
  const restored = restoreSectionBSchemaDraft(BOERS_B_ACTIVITY, JSON.parse(JSON.stringify(draft)));
  assert.equal(restored.corrections?.object.retryUsed, true);
  assert.equal(restored.submitted, true);
  assert.equal(restored.corrections?.decision.retryUsed, false);
  assert.deepEqual(restoreSectionBSchemaDraft({fields: PGM_B_FIELDS, documents: PGM_B_DOCUMENTS}, {answers:{object:"La Grande Guerre"}, choices:{2:"direct"}, submitted:false}), restorePgmBDraft({answers:{object:"La Grande Guerre"}, choices:{2:"direct"}, submitted:false}));
  assert.equal(restoreSectionBSchemaDraft(BOERS_B_ACTIVITY, {answers:{object:"x".repeat(1500)},choices:{100:"direct"},submitted:true}).answers.object.length,1000);
});

test("l’activité apparaît dans le catalogue et est accessible en aperçu et pour une assignation", () => {
  assert.equal(getSectionBActivity("section-b:boers")?.periodId, "1896-1945");
  for (const path of ["app/activites/boers-partie-b/page.tsx", "app/teacher/activities/boers-partie-b/page.tsx", "app/eleve/activite/[activityId]/page.tsx"]) assert.match(readFileSync(new URL(`../${path}`, import.meta.url), "utf8"), /BoersPartieB/);
});
