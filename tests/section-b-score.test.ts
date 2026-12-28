import assert from "node:assert/strict";
import test from "node:test";
import { branches } from "../lib/section-b-guidance.ts";
import { SECTION_B_HINTS, type SectionBTemplate } from "../lib/section-b-validation.ts";
import { restoreSectionBCorrectionProgress, type SectionBReview, type SectionBVerdict } from "../lib/section-b-correction.ts";
import { finishSectionBBatch, sectionBScore, sectionBProgress, submissionFor } from "../lib/section-b-batch.ts";
import { sectionBCriterion } from "../lib/server/section-b-guides.ts";
import { safeQuestion } from "../lib/pedagogical-session-engine/guided-question.ts";

function review(verdict?: SectionBVerdict): SectionBReview {
  const correct = verdict === "juste";
  return { correct, verdict, clarify: !verdict, message: "", elements: [{ message: "", correct, quote: "essai" }] };
}
for (const template of Object.keys(branches) as SectionBTemplate[]) {
  const ids = ["object", ...branches[template].flat()];
  const answers = Object.fromEntries(ids.map(id => [id, "essai"]));
  const start = { submitted: false, answers };
  const full = Object.fromEntries(ids.map(id => [id, review("juste")]));

  test(template + " — les sept indices de secours posent une question ouverte sur le bon document", () => {
    for (const [id, hint] of Object.entries(SECTION_B_HINTS[template])) {
      assert.ok(safeQuestion(hint, sectionBCriterion(template, id).documents, true), hint);
    }
  });

  test(template + " — les deux mises en relation suivent chaque ligne du barème du MEQ", () => {
    assert.equal(sectionBScore(template, start), null);
    const rows = { juste: [1,2,3], incomplet: [0,1,2], errone: [0,0,1] };
    for (const [index, [center, a, b]] of branches[template].entries()) {
      for (const status of Object.keys(rows) as SectionBVerdict[]) {
        for (const count of [0,1,2]) {
          const reviews = { ...full, object: review("incomplet"), [center]: review(status),
            [a]: review(count ? "juste" : "incomplet"), [b]: review(count === 2 ? "juste" : "errone") };
          const corrections = finishSectionBBatch(start, ids, reviews);
          const result = sectionBScore(template, { answers, submitted: true, corrections })!;
          assert.equal(result.relations[index]?.points, rows[status][count]);
          assert.equal(result.total, 1 + rows[status][count] + 3);
        }
      }
    }
  });

  test(template + " — reprise ciblée, clarification et conservation de la grille", () => {
    const initial = { submitted: true, answers, corrections: finishSectionBBatch(start, ids, { ...full, object: review("errone") }) };
    assert.equal(sectionBScore(template, initial)?.total, 6);
    const edited = { ...initial, answers: { ...answers, object: "nouveau texte" } };
    assert.deepEqual(Object.keys(submissionFor(template, edited)!.answers), ["object"]);
    assert.equal(sectionBScore(template, edited)?.total, 6);
    const clarification = { ...edited, corrections: finishSectionBBatch(edited, ["object"], { object: review() }) };
    assert.equal(clarification.corrections.object.retryUsed, false);
    assert.equal(sectionBScore(template, clarification)?.total, null);
    const next = { ...clarification, answers: { ...answers, object: "précision" } };
    for (const verdict of ["juste","incomplet","errone"] as const) {
      const corrections = finishSectionBBatch(next, ["object"], { object: review(verdict) });
      const restored = { answers: next.answers, ...restoreSectionBCorrectionProgress(JSON.parse(JSON.stringify(corrections)), true, next.answers) };
      const score = sectionBScore(template, restored)!;
      assert.equal(score.initial, 6);
      assert.equal(score.total, verdict === "juste" ? 8 : verdict === "incomplet" ? 7 : 6);
      assert.equal(sectionBProgress(template, restored).complete, true);
    }
    const ungraded = { ...edited, corrections: finishSectionBBatch(edited, ["object"], null) };
    assert.equal(sectionBScore(template, ungraded)?.total, null);
  });
}

test("une précision en attente au premier tour empêche de reconstruire un faux résultat initial", () => {
  const ids = ["object", ...branches.boers.flat()];
  const answers = Object.fromEntries(ids.map(id => [id,"essai"]));
  const reviews = Object.fromEntries(ids.map(id => [id, review("juste")]));
  const corrections = finishSectionBBatch({answers,submitted:false}, ids, { ...reviews, object: review(), expenses: review("errone") });
  const draft = {answers,submitted:true,corrections};
  assert.equal(sectionBScore("boers", draft)?.total, null);
  const revised = finishSectionBBatch(draft, ["object","expenses"], reviews);
  const restored = restoreSectionBCorrectionProgress(JSON.parse(JSON.stringify(revised)),true,answers);
  const result = sectionBScore("boers", {answers,...restored});
  assert.equal(result?.total, 8);
  assert.equal(result?.initial,null);
});
