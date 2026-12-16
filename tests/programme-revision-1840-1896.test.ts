import assert from "node:assert/strict";
import test from "node:test";
import { PROGRAMME_REVISION_NOTIONS, PROGRAMME_REVISION_PAGES } from "../lib/programme-revision-1840-1896-content.ts";
import { assessProgrammeRevisionPage, emptyProgrammeRevisionState, programmeRevisionFields, programmeRevisionPageNumber, programmeRevisionProgress, programmeRevisionResponseText, restoreProgrammeRevisionState, placeProgrammeRevisionWord, programmeRevisionWordUsage, returnProgrammeRevisionWord, updateProgrammeRevisionAnswer } from "../lib/programme-revision-1840-1896.ts";

test("les 12 pages couvrent les 14 notions et chacune des 52 précisions officielles", () => {
  assert.equal(PROGRAMME_REVISION_PAGES.length, 12);
  assert.equal(PROGRAMME_REVISION_NOTIONS.length, 14);
  const expected = PROGRAMME_REVISION_NOTIONS.flatMap(notion => notion.precisions.map((_, index) => `${notion.id}:${index + 1}`));
  const actual = PROGRAMME_REVISION_PAGES.flatMap(page => page.sections.flatMap(section => section.precisionIds));
  assert.equal(expected.length, 52);
  assert.deepEqual([...new Set(actual)].sort(), expected.sort());
  const fields = PROGRAMME_REVISION_PAGES.flatMap(programmeRevisionFields);
  assert.equal(new Set(fields.map(field => field.id)).size, fields.length);
  for (const page of PROGRAMME_REVISION_PAGES) {
    assert.deepEqual(page.bank.map(word => word.id).sort(), programmeRevisionFields(page).map(field => field.id).sort());
    for (const section of page.sections) for (const paragraph of section.paragraphs) {
      assert.deepEqual([...paragraph.template.matchAll(/\[\[([^\]]+)\]\]/g)].map(match => match[1]), paragraph.fields.map(field => field.id));
    }
  }
});

test("placer un mot dans n’importe quelle case marque son utilisation sans valider la réponse", () => {
  const page = PROGRAMME_REVISION_PAGES[0];
  const initial = emptyProgrammeRevisionState(); initial.verifiedPages = [1, 2];
  const placed = placeProgrammeRevisionWord(initial, page, "p01-02", "p01-01");
  assert.equal(placed.answers["p01-01"], "assimilation");
  assert.deepEqual(programmeRevisionWordUsage(page, placed.answers), { "p01-02": ["p01-01"] });
  assert.equal(assessProgrammeRevisionPage(page, placed.answers).review, 1);
  assert.deepEqual(placed.verifiedPages, [2]);
  assert.equal(initial.answers["p01-01"], "");
  assert.strictEqual(placeProgrammeRevisionWord(initial, page, "inconnu", "p01-01"), initial);
  assert.strictEqual(placeProgrammeRevisionWord(initial, page, "p01-02", "p02-01"), initial);
});

test("un déplacement échange les mots d’une case occupée sans dupliquer ni perdre de réponse", () => {
  const page = PROGRAMME_REVISION_PAGES[0];
  let state = placeProgrammeRevisionWord(emptyProgrammeRevisionState(), page, "p01-02", "p01-01");
  state = placeProgrammeRevisionWord(state, page, "p01-01", "p01-02");
  state = placeProgrammeRevisionWord(state, page, "p01-02", "p01-02");
  assert.equal(state.answers["p01-01"], "rapport Durham");
  assert.equal(state.answers["p01-02"], "assimilation");
  assert.deepEqual(programmeRevisionWordUsage(page, state.answers), { "p01-01": ["p01-01"], "p01-02": ["p01-02"] });
  const moved = placeProgrammeRevisionWord(state, page, "p01-02", "p01-03");
  assert.equal(moved.answers["p01-02"], ""); assert.equal(moved.answers["p01-03"], "assimilation");
  assert.strictEqual(placeProgrammeRevisionWord(moved, page, "p01-02", "p01-03"), moved);
});

test("remplacer ou retirer un mot le rend automatiquement disponible dans la banque", () => {
  const page = PROGRAMME_REVISION_PAGES[0];
  let state = placeProgrammeRevisionWord(emptyProgrammeRevisionState(), page, "p01-02", "p01-01");
  state = placeProgrammeRevisionWord(state, page, "p01-01", "p01-01");
  assert.deepEqual(programmeRevisionWordUsage(page, state.answers), { "p01-01": ["p01-01"] });
  state = returnProgrammeRevisionWord(state, page, "p01-01");
  assert.equal(state.answers["p01-01"], ""); assert.deepEqual(programmeRevisionWordUsage(page, state.answers), {});
  state = placeProgrammeRevisionWord(state, page, "p01-02", "p01-03");
  state = updateProgrammeRevisionAnswer(state, "p01-03", "");
  assert.deepEqual(programmeRevisionWordUsage(page, state.answers), {});
});

test("la restauration conserve les réponses et déduit les mots utilisés des placements réels", () => {
  const restored = restoreProgrammeRevisionState({ answers: { "p01-01": "Élève", "p02-01": 12, "p12-12": "x".repeat(500), inconnu: "non" }, usedWords: ["p01-01", "p01-01", "inconnu", 42], verifiedPages: [1, 1, 12, 13, 0, "2"] });
  assert.equal(restored.answers["p01-01"], "Élève");
  assert.equal(restored.answers["p02-01"], "");
  assert.equal(restored.answers["p12-12"].length, 250);
  assert.equal("inconnu" in restored.answers, false);
  assert.deepEqual(programmeRevisionWordUsage(PROGRAMME_REVISION_PAGES[0], restored.answers), {});
  const savedPlacement = restoreProgrammeRevisionState(placeProgrammeRevisionWord(emptyProgrammeRevisionState(), PROGRAMME_REVISION_PAGES[0], "p01-12", "p01-01"));
  assert.deepEqual(programmeRevisionWordUsage(PROGRAMME_REVISION_PAGES[0], savedPlacement.answers), { "p01-12": ["p01-01"] });
  assert.deepEqual(restored.verifiedPages, [1, 12]);
  assert.deepEqual(restoreProgrammeRevisionState(null), emptyProgrammeRevisionState());
  assert.deepEqual(restoreProgrammeRevisionState([]), emptyProgrammeRevisionState());
});

test("chaque correction accepte les mots de la banque et leurs variantes sans les accents", () => {
  for (const page of PROGRAMME_REVISION_PAGES) {
    const answers = Object.fromEntries(programmeRevisionFields(page).map(field => [field.id, field.answer.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase()]));
    assert.equal(assessProgrammeRevisionPage(page, answers).correct, page.bank.length);
    for (const field of programmeRevisionFields(page)) for (const alias of field.aliases) {
      answers[field.id] = alias;
      assert.equal(assessProgrammeRevisionPage(page, answers).results.find(result => result.id === field.id)?.status, "correct");
    }
  }
});

test("les réponses vides et les mots incorrects restent distingués pendant la vérification par page", () => {
  const state = emptyProgrammeRevisionState();
  assert.equal(assessProgrammeRevisionPage(PROGRAMME_REVISION_PAGES[0], state.answers).missing, 12);
  state.answers["p01-01"] = "rapport Durham";
  state.answers["p01-02"] = "non assimilation";
  state.answers["p02-01"] = "Royaume-Uni";
  const result = assessProgrammeRevisionPage(PROGRAMME_REVISION_PAGES[0], state.answers);
  assert.deepEqual({ correct: result.correct, review: result.review, missing: result.missing }, { correct: 1, review: 1, missing: 10 });
  assert.deepEqual(programmeRevisionProgress(state.answers, PROGRAMME_REVISION_PAGES[0]), { filled: 2, total: 12 });
  assert.equal(programmeRevisionProgress(state.answers).filled, 3);
});

test("les liens de page sont bornés et l’export produit un cahier lisible sans afficher le corrigé", () => {
  for (let n = 1; n <= 12; n++) assert.equal(programmeRevisionPageNumber(String(n)), n);
  for (const invalid of ["0", "13", "01", "-1", "1.5", "1e1", "../teacher", ""]) assert.equal(programmeRevisionPageNumber(invalid), null);
  const state = emptyProgrammeRevisionState(); state.answers["p01-01"] = "rapport Durham";
  const text = programmeRevisionResponseText(state);
  assert.match(text, /PAGE 1 -/); assert.match(text, /PAGE 12 -/); assert.match(text, /rapport Durham/);
  assert.match(text, /\[À compléter\]/); assert.doesNotMatch(text, /\[\[p\d/);
  assert.doesNotMatch(text, /non assimilation|Réponse attendue/);
});
