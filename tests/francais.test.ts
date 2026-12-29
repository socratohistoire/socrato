import { test } from "node:test";
import assert from "node:assert/strict";
import {
  allowed,
  languageScores,
  words,
  blank,
  validDraft,
  validReview,
  plans,
  fourthGenres,
  scales,
  level,
  type Task,
  type Review,
} from "../lib/francais/model.ts";
import { evaluate } from "../lib/francais/correction.ts";

const task: Task = {
  id: "1",
  title: "Un titre",
  instructions: "Défends ton idée",
  genre: "opinion",
  kind: "formative",
  pdf: false,
};
const text = "Il aime la pluie.";
const grid: Review = {
  marks: [],
  priority: "Relis.",
  scores: [24, 16, 4, 24, 19],
  notes: Array(5).fill("OK"),
};
test("Interdiction de toute aide sommative, même après remise", () => {
  for (const sent of [false, true])
    for (const approved of [false, true]) {
      assert.equal(allowed("sommative", sent, approved, false), false);
      assert.equal(
        allowed("sommative", sent, approved, true),
        sent && !approved,
      );
      assert.equal(allowed("formative", sent, approved, true), false);
      assert.equal(
        allowed("formative", sent, approved, false),
        !sent && !approved,
      );
    }
});
test("Trois parcours de 4e et plan à deux arguments", () => {
  assert.deepEqual(Object.values(fourthGenres), [
    "Tâche d’écriture personnalisée",
    "Nouvelle ou récit",
    "Texte d’opinion argumentée",
  ]);
  assert.equal(plans.opinion.length, 8);
  assert.equal(plans.recit[1], "Élément déclencheur");
  assert.ok(validDraft(blank()));
  assert.ok(!validDraft({ ...blank(), plan: [] }));
  assert.equal(words("L’arc-en-ciel à Magog !"), 3);
});
test("Barèmes indicatifs de la grille de 4e secondaire", () => {
  assert.deepEqual(languageScores([2, 2, 3], 401), [4, 24, 19]);
  assert.deepEqual(languageScores([0, 0, 0], 450), [5, 25, 20]);
  assert.deepEqual(languageScores([8, 22, 24], 415), [0, 0, 0]);
  assert.equal(languageScores([2, 2, 3], 400), null);
  assert.equal(languageScores([0, 0, 0], 451), null);
  assert.deepEqual(
    scales.map((s, i) => level(i, s[0])),
    [0, 0, 0, 0, 0],
  );
  assert.equal(
    grid.scores.reduce((x, y) => x + y),
    87,
  );
});
test("Aucun fournisseur par défaut et aucun envoi d’identifiants", async () => {
  await assert.rejects(evaluate(task, text), /pas encore activée/);
  const r = await evaluate({ ...task, genre: "recit" }, text, async (input) => {
    assert.deepEqual(Object.keys(input), [
      "rules",
      "title",
      "instructions",
      "text",
    ]);
    assert.ok(input.rules.some((x) => x.includes("intrigue")));
    assert.ok(input.rules.some((x) => x.includes("aucune reformulation")));
    return structuredClone(grid);
  });
  assert.ok(validReview(r, text));
});
test("Grille incompréhensible ou citation inventée refusées", async () => {
  assert.ok(!validReview({ ...grid, scores: [44, 16, 4, 24, 19] }, text));
  await assert.rejects(
    evaluate(task, text, async () => ({
      ...grid,
      marks: [{ criterion: 2, quote: "absent", hint: "test" }],
    })),
    /invalide/,
  );
});

import { audience, ALL_GROUPS } from "../lib/francais/model.ts";
test("Tous les groupes dénombre chaque élève une seule fois et exclut les groupes vides", () => {
  const groups = [
    { id: "401", name: "401", pupils: [{ id: "a", name: "A." }] },
    {
      id: "402",
      name: "402",
      pupils: [
        { id: "a", name: "A." },
        { id: "b", name: "B." },
      ],
    },
    { id: "403", name: "403", pupils: [] },
  ];
  assert.deepEqual(audience(groups, ALL_GROUPS, ""), { groups: 2, count: 2 });
  assert.equal(audience(groups, "401", "b").count, 0);
  assert.equal(audience(groups, "402", "b").count, 1);
  assert.equal(audience(groups, ALL_GROUPS, "a").count, 0);
});

import { writingSections, writingStatus } from "../lib/francais/model.ts";
test("Une grille en préparation ne déclenche jamais le retour d’une correction", () => {
  const fresh = {
    ...task,
    kind: "sommative" as const,
    version: 0,
    submitted: false,
    approved: false,
    reviewed: false,
    eventAt: 1,
  };
  const draft = { ...fresh, version: 1 };
  const pending = { ...draft, submitted: true, reviewed: true };
  const returned = { ...pending, approved: true, eventAt: 3 };
  const checked = {
    ...draft,
    kind: "formative" as const,
    reviewed: true,
    eventAt: 2,
  };
  assert.deepEqual(
    [fresh, draft, pending, returned, checked].map(writingStatus),
    ["new", "draft", "pending", "returned", "checked"],
  );
  assert.equal(writingStatus({ ...checked, reviewed: false }), "draft");
  assert.deepEqual(writingSections([fresh, pending, checked, returned]), {
    active: [fresh],
    pending: [pending],
    done: [returned, checked],
  });
});
