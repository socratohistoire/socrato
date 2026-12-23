import assert from "node:assert/strict";
import test from "node:test";
import {
  pack,
  unpack,
  restoreFields,
  schemaFields,
  sectionBScope,
  validContent,
} from "../lib/history-draft.ts";
import { SECTION_B_ACCEPTED_ANSWERS } from "../lib/section-b-validation.ts";
import { SECTION_C_PLAN_FIELDS } from "../lib/student-learning-session/section-c-writing-plan.ts";
import { validLocalDraft } from "../lib/francais/model.ts";
import { same } from "../lib/francais/autosave.ts";

for (const [template, schema] of Object.entries(SECTION_B_ACCEPTED_ANSWERS)) {
  test(
    template +
      " — restauration des cases et du classement sans revenir sur la correction",
    () => {
      const ids = Object.keys(schema);
      const answers = Object.fromEntries(ids.map((k) => [k, "Réponse " + k]));
      const choices = { "1": "direct", "4": "exclude" };
      const copy = pack(schemaFields(answers, choices));
      assert.ok(validLocalDraft(copy));
      assert.ok(validContent("section-b:" + template, copy.text));
      const current = {
        answers: { ...answers, object: "Déjà validé", [ids[2]]: "" },
        submitted: true,
        corrections: { object: { retryUsed: true } },
        choices: {},
      };
      const result = restoreFields(current, unpack(copy), ids.slice(1));
      assert.deepEqual(result.answers, { ...answers, object: "Déjà validé" });
      assert.deepEqual(result.choices, choices);
      assert.equal(result.corrections, current.corrections);
      assert.equal(result.submitted, true);
      assert.equal(current.answers[ids[2]], "");
    },
  );
}
test("les trois types d’assignation B isolent les élèves et excluent les aperçus", () => {
  for (const kind of ["section-b", "personal", "group"]) {
    const activity =
      "activity-" + kind + "-11111111-1111-1111-1111-111111111111";
    assert.deepEqual(sectionBScope(activity + "-student-2", "boers"), {
      activity,
      pupil: "student-2",
      question: "section-b:boers",
    });
  }
  for (const scope of [
    "practice",
    "evaluation",
    "preview",
    "classroom",
    "activity-personal-1-x",
  ])
    assert.equal(sectionBScope(scope, "boers"), null);
});
test("la réponse et les six notes ARP sont conservées même à la longueur maximale", () => {
  const plan = Object.fromEntries(
    SECTION_C_PLAN_FIELDS.map((k) => [k, "é".repeat(2000)]),
  );
  const response = "Réponse\navec guillemets « été »";
  const d = pack({ response, ...plan });
  assert.ok(validLocalDraft(d));
  assert.ok(validContent("question:c", d.text));
  assert.deepEqual(unpack(d), { response, ...plan });
  assert.ok(same(d, pack({ ...plan, response })));
  assert.equal(pack({ response: "", firstEvidence: "" }).text, "");
});
test("le brouillon ne transporte ni résultat, ni validation, ni code de session", () => {
  for (const bad of [
    "submitted",
    "corrections",
    "attemptNumber",
    "pupil",
    "__proto__",
    "studentId",
    "review",
  ]) {
    const content = pack({ [bad]: "faux" }).text;
    for (const question of ["question:c", "section-b:boers"])
      assert.equal(validContent(question, content), false);
  }
  assert.equal(
    validContent("section-b:boers", pack({ "d:1": "invalid" }).text),
    false,
  );
  assert.equal(
    validContent("question:c", pack({ firstEvidence: "a".repeat(2001) }).text),
    false,
  );
  assert.equal(
    validContent("question:c", pack({ response: "a".repeat(30001) }).text),
    false,
  );
});
