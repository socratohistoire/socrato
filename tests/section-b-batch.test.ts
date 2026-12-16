import assert from "node:assert/strict";
import test from "node:test";
import { SECTION_B_ACCEPTED_ANSWERS, type SectionBTemplate } from "../lib/section-b-validation.ts";
import { restoreSectionBCorrectionProgress } from "../lib/section-b-correction.ts";
import { checkedReview, objectPoints, finishSectionBBatch, sectionBProgress, submissionFor } from "../lib/section-b-batch.ts";
import { analyzeSectionBBatch, validBatch } from "../lib/server/section-b-analysis.ts";
import { SECTION_B_RUBRICS } from "../lib/server/section-b-guides.ts";

const env = { ...process.env, SOCRATO_PEDAGOGICAL_ANALYZER: "openai", OPENAI_API_KEY: "unit-test" };
const response = (cells: object) => Response.json({ status: "completed", output: [{ content: [{type: "output_text", text: JSON.stringify(cells)}] }] });
const cell = (correct: boolean) => ({ verdict: correct ? "juste" : "errone", indice: correct ? "" : "Quelle information te manque ?", juste: "", erreur: "" });

for (const template of Object.keys(SECTION_B_ACCEPTED_ANSWERS) as SectionBTemplate[]) {
  test(template + " — sept cases, une reprise groupée et conservation des verdicts", async () => {
    const ids = Object.keys(SECTION_B_ACCEPTED_ANSWERS[template]);
    assert.equal(ids.length, 7);
    assert.deepEqual(new Set(Object.keys(SECTION_B_RUBRICS[template])), new Set(ids));
    const answers = Object.fromEntries(ids.map(id => [id, "exemple " + id]));
    const draft = { submitted: false, answers };
    answers.object = "   ";
    assert.equal(submissionFor(template, draft), null);
    assert.equal(sectionBProgress(template, draft).count, 6);
    answers.object = "première réponse";
    const initial = submissionFor(template, draft)!;
    assert.equal(initial.round, 1);
    let calls = 0;
    const mock: typeof fetch = async (_, init) => {
      calls++;
      const payload = JSON.parse(String(init?.body));
      const input = JSON.parse(payload.input);
      assert.equal(input.documents.length, 10);
      assert.equal(input.cases.length, calls === 1 ? 7 : 2);
      for (const item of input.cases) {
        assert.ok(item.exempleIncomplet && item.exempleErrone && item.facultatif && item.minimum && item.piste.includes("?") && item.question && item.variantes.length && item.exemples.length);
        assert.ok(item.documents.length && item.documents.every((n: number) => input.documents[n - 1].numero === n));
      }
      return response(Object.fromEntries(payload.text.format.schema.required.map((id: string) =>
        [id, cell(id !== ids[1] && (calls === 2 || id !== ids[0]))])));
    };
    const reviews = await analyzeSectionBBatch(initial, "test", env, mock);
    const corrections = finishSectionBBatch(draft, ids, reviews);
    const restored = restoreSectionBCorrectionProgress(JSON.parse(JSON.stringify(corrections)), true, answers);
    assert.deepEqual(restored.corrections, corrections);
    const second = { ...restored, answers: { ...answers, object: " première    réponse " } as Record<string, string> };
    assert.equal(sectionBProgress(template, second).count, 0);
    second.answers.object = "Autre réponse";
    assert.equal(sectionBProgress(template, second).count, 1);
    assert.equal(submissionFor(template, second), null);
    second.answers[ids[1]] = "Autre tentative";
    const retry = submissionFor(template, second)!;
    assert.equal(retry.round, 2);
    assert.deepEqual(Object.keys(retry.answers), ids.slice(0, 2));
    const result = await analyzeSectionBBatch(retry, "test", env, mock);
    const final = finishSectionBBatch(second, Object.keys(retry.answers), result);
    assert.equal(calls, 2);
    assert.equal(final[ids[1]].retryUsed, true);
    assert.equal(final[ids[1]].review?.correct, false);
    assert.equal(final.object.review?.correct, true);
    assert.deepEqual(final[ids[2]], corrections[ids[2]]);
    assert.equal(submissionFor(template, { ...second, corrections: final }), null);
    const selfCheck = finishSectionBBatch(second, Object.keys(retry.answers), null);
    assert.equal(selfCheck[ids[2]].review?.correct, true);
    assert.equal(selfCheck.object.selfCheck, true);
    assert.equal(sectionBProgress(template, { ...second, corrections: selfCheck }).complete, true);
  });
}

test("une panne ou une réponse tronquée ne consomme pas la tentative et le corrigé reste neutre", async () => {
  const answers = Object.fromEntries(Object.keys(SECTION_B_ACCEPTED_ANSWERS.boers).map(id => [id, "exemple"]));
  const draft = { submitted: false, answers };
  const request = submissionFor("boers", draft)!;
  assert.equal(validBatch({ ...request, answers: { object: "exemple" } }), false);
  assert.equal(validBatch({ ...request, answers: { ...answers, object: " " } }), false);
  assert.equal(validBatch({ ...request, answers: { ...answers, autre: "test" } }), false);
  await assert.rejects(analyzeSectionBBatch(request, "test", env, async () => new Response(null, {status: 503})));
  await assert.rejects(analyzeSectionBBatch(request, "test", env, async () => response({ object: cell(true) })));
  assert.deepEqual(submissionFor("boers", draft), request);
  const manual = finishSectionBBatch(draft, Object.keys(answers), null);
  const restored = restoreSectionBCorrectionProgress(manual, true, answers);
  assert.equal(checkedReview("boers", "object", restored.corrections.object, answers), null);
  assert.equal(sectionBProgress("boers", { ...restored, answers }).selfCheck, true);
  assert.equal(submissionFor("boers", { ...restored, answers }), null);
});

test("une précision corrigée garde le contexte de sa case centrale sans la recorriger", async () => {
  for (const [template, central, detail, value, hint] of [
    ["premiere-guerre-mondiale", "finance", "participation", "Impôt sur le revenu", /contribuables/],
    ["migrations", "transatlantic", "famine", "Écosse", /pays/],
  ] as const) {
    const ids = Object.keys(SECTION_B_ACCEPTED_ANSWERS[template]);
    const answers = Object.fromEntries(ids.map(id => [id, id === central ? value : "texte"]));
    const reviews = Object.fromEntries(ids.map(id => [id, {correct: id !== detail, elements: [], message: ""}]));
    const corrections = finishSectionBBatch({ submitted: false, answers }, ids, reviews);
    const retry = submissionFor(template, { answers: { ...answers, [detail]: "essai" }, submitted: true, corrections })!;
    assert.deepEqual(retry.context, { [central]: value });
    assert.deepEqual(Object.keys(retry.answers), [detail]);
    await analyzeSectionBBatch(retry, "test", env, async (_, init) => {
      const input = JSON.parse(JSON.parse(String(init?.body)).input);
      assert.match(input.cases[0].piste, hint);
      return response({ [detail]: cell(true) });
    });
  }
});

test("les indices ne demandent pas de lire un nom absent de la carte et gardent le bon élément", async () => {
  const answers = Object.fromEntries(Object.keys(SECTION_B_ACCEPTED_ANSWERS.migrations).map(id => [id, "exemple"]));
  answers.us_causes = "Des dettes et le manque de neige";
  const cells = Object.fromEntries(Object.keys(answers).map(id => [id, cell(true)]));
  cells.us_destination = { ...cell(false), indice: "Lis la légende du document 2 ?" };
  cells.us_causes = { ...cell(false), indice: "Que dit le document 9 ?", juste: "Des dettes", erreur: "le manque de neige" };
  const reviews = await analyzeSectionBBatch({ template: "migrations", answers, round: 1 }, "test", env, async () => response(cells));
  assert.match(reviews.us_destination.message, /appris en classe/);
  assert.match(reviews.us_causes.message, /document 5/);
  assert.deepEqual(reviews.us_causes.elements.map(e => [e.quote, e.correct]), [["Des dettes", true], ["le manque de neige", false]]);
});

test("une idée à conserver ne valide pas une case incomplète et seul l’objet reçoit un point partiel", async () => {
  const template = "premiere-guerre-mondiale";
  const ids = Object.keys(SECTION_B_ACCEPTED_ANSWERS[template]);
  const answers = Object.fromEntries(ids.map(id => [id, "texte"]));
  answers.object = "La guerre contre l’Allemagne";
  answers.tension = "Ça crée des conflits au Canada.";
  answers.recruitment = "La conscription est volontaire.";
  const draft = { submitted: false, answers };
  const cells = Object.fromEntries(ids.map(id => [id, cell(true)]));
  cells.object = { ...cell(false), verdict: "incomplet", juste: "" };
  cells.tension = { ...cell(false), verdict: "incomplet", juste: "des conflits", erreur: "au Canada" };
  cells.recruitment = { ...cell(false), erreur: answers.recruitment };
  const reviews = await analyzeSectionBBatch(submissionFor(template, draft)!, "test", env, async () => response(cells));
  assert.equal(reviews.tension.correct, false);
  assert.equal(objectPoints("tension", reviews.tension), null);
  assert.equal(objectPoints("object", reviews.object), 1);
  assert.equal(objectPoints("object", null), null);
  assert.equal(objectPoints("object", { ...reviews.object, verdict: "errone", correct: false }), 0);
  assert.deepEqual(reviews.tension.elements.map(e => [e.correct, e.quote]), [[true, "des conflits"], [false, ""]]);
  assert.match(reviews.tension.message, /document 4/);
  assert.deepEqual(reviews.object.elements.map(e => e.quote), [answers.object, ""]);
  assert.deepEqual(reviews.recruitment.elements.map(e => e.quote), ["conscription", "volontaire"]);
  const first = finishSectionBBatch(draft, ids, reviews);
  const saved = restoreSectionBCorrectionProgress(JSON.parse(JSON.stringify(first)), true, answers);
  const second = { ...saved, answers };
  assert.equal(saved.corrections.object.review?.verdict, "incomplet");
  assert.deepEqual(new Set(sectionBProgress(template, second).pending), new Set(["object", "tension", "recruitment"]));
  assert.equal(submissionFor(template, second), null);
  answers.object = "La Grande Guerre";
  answers.tension = "Les tensions s’accentuent entre les Canadiens français et les Canadiens anglais.";
  answers.recruitment = "Le service militaire obligatoire";
  const retry = submissionFor(template, second)!;
  const final = await analyzeSectionBBatch(retry, "test", env, async () => response({object: cell(true), tension: cell(true), recruitment: cell(true)}));
  assert.equal(objectPoints("object", final.object), 2);
  assert.equal(sectionBProgress(template, { ...second, corrections: finishSectionBBatch(second, Object.keys(retry.answers), final) }).allCorrect, true);
});

test("une réponse incomplète au deuxième tour reste incomplète et épuise la reprise", async () => {
  const template = "boers";
  const answers = { ideologies: "L’impérialisme" };
  const result = await analyzeSectionBBatch({ template, round: 2, answers }, "test", env, async () =>
    response({ ideologies: { ...cell(false), verdict: "incomplet", juste: "L’impérialisme", indice: "Quel autre courant ?" } }));
  const entry = finishSectionBBatch({ submitted: true, answers }, ["ideologies"], result).ideologies;
  assert.equal(entry.retryUsed, true);
  assert.equal(entry.review?.correct, false);
  assert.equal(entry.review?.message, "");
  assert.equal(entry.review?.verdict, "incomplet");
});
