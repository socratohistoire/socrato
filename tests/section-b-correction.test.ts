import assert from "node:assert/strict";
import test from "node:test";
import { applySectionBCorrection, createSectionBCorrections, restoreSectionBCorrectionProgress } from "../lib/section-b-correction.ts";
import { sectionBExpectedAnswer, reviewSectionBAnswer, SECTION_B_ACCEPTED_ANSWERS, type SectionBTemplate } from "../lib/section-b-validation.ts";
import { emptyPgmBDraft, restorePgmBDraft } from "../lib/premiere-guerre-mondiale-partie-b.ts";
import { emptyIndustrialisationDraft, restoreIndustrialisationDraft } from "../lib/industrialisation-partie-b.ts";
import { emptyMigrationsDraft, restoreMigrationsDraft } from "../lib/migrations-partie-b.ts";
import { emptyPolitiqueNationaleDraft, restorePolitiqueNationaleDraft } from "../lib/politique-nationale-partie-b.ts";
import { emptyEgliseCatholiqueDraft, restoreEgliseCatholiqueDraft } from "../lib/eglise-catholique-partie-b.ts";

test("une correction compte seulement à la soumission et une seconde soumission est refusée", () => {
  const initial = createSectionBCorrections({ object: "La Seconde Guerre mondiale", recruitment: "La conscription" });
  assert.equal(applySectionBCorrection(initial, "object", " "), initial);
  assert.equal(applySectionBCorrection(initial, "object", initial.object.answer), initial);
  const retried = applySectionBCorrection(initial, "object", "La guerre des Boers");
  assert.equal(retried.object.retryUsed, true);
  assert.equal(initial.object.retryUsed, false);
  assert.equal(retried.recruitment, initial.recruitment);
  assert.equal(applySectionBCorrection(retried, "object", "La Grande Guerre"), retried);
});

test("chaque case conserve son essai indépendamment des autres", () => {
  const first = createSectionBCorrections({ object: "erreur 1", recruitment: "erreur 2" });
  const second = applySectionBCorrection(first, "object", "La Grande Guerre");
  assert.equal(reviewSectionBAnswer("premiere-guerre-mondiale", "object", second.object.answer).correct, true);
  assert.equal(second.recruitment.retryUsed, false);
  const third = applySectionBCorrection(second, "recruitment", "Le service militaire obligatoire");
  assert.equal(third.object.retryUsed, true);
  assert.equal(third.recruitment.retryUsed, true);
});

test("le rechargement conserve une correction échouée et une saisie temporairement vide", () => {
  const answers = { object: "", recruitment: "La conscription" };
  const corrections = { object: { answer: "La guerre des Boers", retryUsed: true }, recruitment: { answer: "La conscription", retryUsed: false } };
  const restored = restoreSectionBCorrectionProgress(JSON.parse(JSON.stringify(corrections)), true, answers);
  assert.equal(restored.submitted, true);
  assert.deepEqual(restored.corrections, corrections);
  assert.equal(applySectionBCorrection(restored.corrections, "object", "La Grande Guerre"), restored.corrections);
  assert.deepEqual(restoreSectionBCorrectionProgress(null, true, { object: "" }), { submitted: false, corrections: {} });
  const malformed = restoreSectionBCorrectionProgress({ object: { answer: 9, retryUsed: "oui" }, unknown: { answer: "x", retryUsed: true } }, true, { object: "Réponse" });
  assert.deepEqual(malformed.corrections, { object: { answer: "Réponse", retryUsed: false } });
});

test("les cinq restaurateurs préservent les essais par case, sans réinitialiser un schéma soumis", () => {
  const cases = [
    [emptyPgmBDraft, restorePgmBDraft], [emptyIndustrialisationDraft, restoreIndustrialisationDraft],
    [emptyMigrationsDraft, restoreMigrationsDraft], [emptyPolitiqueNationaleDraft, restorePolitiqueNationaleDraft],
    [emptyEgliseCatholiqueDraft, restoreEgliseCatholiqueDraft],
  ] as const;
  for (const [empty, restore] of cases) {
    const draft = empty();
    for (const id of Object.keys(draft.answers)) (draft.answers as Record<string,string>)[id] = "Première réponse";
    draft.submitted = true;
    draft.corrections = createSectionBCorrections(draft.answers);
    draft.corrections = applySectionBCorrection(draft.corrections, "object", "Correction incorrecte");
    draft.answers.object = "";
    const saved = restore(JSON.parse(JSON.stringify(draft)));
    assert.equal(saved.submitted, true);
    assert.equal(saved.corrections!.object.retryUsed, true);
    assert.equal(saved.corrections!.object.answer, "Correction incorrecte");
  }
});

test("les réponses révélées restent recevables pour chaque modèle et respectent le financement choisi", () => {
  for (const [template, fields] of Object.entries(SECTION_B_ACCEPTED_ANSWERS)) {
    for (const id of Object.keys(fields)) {
      const answer = sectionBExpectedAnswer(template as SectionBTemplate, id);
      assert.equal(reviewSectionBAnswer(template as SectionBTemplate, id, answer).correct, true, `${template}/${id}`);
    }
  }
  const context = { finance: "L’impôt sur le revenu" };
  const answer = sectionBExpectedAnswer("premiere-guerre-mondiale", "participation", context);
  assert.match(answer, /impôt/);
  assert.equal(reviewSectionBAnswer("premiere-guerre-mondiale", "participation", answer, context).correct, true);
});
