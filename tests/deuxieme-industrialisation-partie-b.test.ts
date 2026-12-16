import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { SECOND_INDUSTRIALIZATION_B_ACTIVITY as activity } from "../lib/deuxieme-industrialisation-partie-b.ts";
import { getSectionBActivity } from "../lib/section-b-activities.ts";
import { SECOND_INDUSTRIALIZATION_HISTORICAL_RECORD as record } from "../lib/pedagogical-reference/records/second-industrialization.ts";
import { reviewSectionBAnswer, SECTION_B_ACCEPTED_ANSWERS } from "../lib/section-b-validation.ts";

test("le dossier de la deuxième phase comporte six sources utiles et quatre à écarter", () => {
  const { documents, template, fields, branches } = activity;
  const registered = getSectionBActivity("section-b:" + template);
  assert.equal(registered?.notionId, "deuxieme-phase-d-industrialisation");
  assert.equal(registered?.periodId, "1896-1945");
  assert.ok(registered && "historicalRecordId" in registered);
  assert.equal(registered.historicalRecordId, record.id);
  assert.deepEqual(documents.map(d => d.number), [1,2,3,4,5,6,7,8,9,10]);
  assert.deepEqual(documents.filter(d => !d.supports).map(d => d.number), [3,5,7,10]);
  assert.equal(documents.filter(d => "image" in d).length, 4);
  for (const doc of documents) {
    assert.ok(doc.author && doc.date && doc.urls.length && doc.source.includes("domaine public"));
    if ("image" in doc) assert.ok(readFileSync("public" + doc.image.src).length > 10000);
  }
  assert.deepEqual(fields.map(f => f.id), ["object", ...branches.flatMap(b => [b.central, ...b.details])]);
  for (const { id } of fields) {
    assert.ok(documents.some(d => d.supports?.some(field => field === id)), id);
    for (const answer of SECTION_B_ACCEPTED_ANSWERS[template][id]) {
      assert.ok(reviewSectionBAnswer(template, id, answer).correct, answer);
    }
  }
});

test("les variantes de réponses sont admises et une confusion entraîne une relance", () => {
  const pairs = [
    ["object", "la 2ᵉ phase", "la première phase d’industrialisation"],
    ["energy", "hydro-électricité", "de la vapeur"],
    ["turbines", "La chute d’eau actionne une turbine", "L’eau refroidit les turbines"],
    ["metal", "de l'alu", "l’oxyde d’aluminium"],
    ["sector", "pâtes et papiers", "les scieries"],
    ["transport", "La drave", "le train"],
    ["market", "USA", "la Belgique"],
  ];
  for (const [id, good, mistake] of pairs) {
    assert.ok(reviewSectionBAnswer(activity.template, id, good).correct, good);
    const feedback = reviewSectionBAnswer(activity.template, id, mistake);
    assert.equal(feedback.correct, false, mistake);
    assert.match(feedback.message, /\?/);
  }
});

test("le document à écarter est québécois et le tableau permet de comparer les destinations", () => {
  const mine = activity.documents[4];
  assert.equal(mine.supports, null);
  assert.match(mine.image.caption, /mine d’or Siscoe.*Abitibi/);
  assert.equal(mine.date, "Septembre 1936");
  assert.match(mine.urls[0], /idnumber=3375129/);
  assert.match(mine.correction, /1936/);
  const sales = activity.documents[8];
  assert.ok(!("excerpt" in sales));
  assert.match(sales.table.headers[1], /Papier journal.*1927/);
  const tons = (s: string) => Number(s.replace(/\s/g, ""));
  const [buyer] = [...sales.table.rows].sort((a,b) => tons(b[1]) - tons(a[1]))[0];
  assert.equal(buyer, "États-Unis");
  assert.ok(reviewSectionBAnswer(activity.template, "market", buyer).correct);
});

test("le relief doit être relié à la production, y compris en deux phrases", () => {
  const review = (value: string) => reviewSectionBAnswer(activity.template, "turbines", value);
  assert.ok(review("Le terrain est en pente. En descendant, l’eau fait tourner les turbines.").correct);
  assert.ok(review("Le dénivelé donne à l’eau la force nécessaire pour produire de l’électricité.").correct);
  assert.equal(review("L’eau actionne une turbine").correct, false);
  assert.match(review("L’eau actionne une turbine").message, /terrain/);
  assert.equal(review("Il y a une pente.").correct, false);
  assert.equal(review("La chute d’eau refroidit les turbines.").correct, false);
});

test("on distingue le secteur, le procédé, le métal et les mots simplement repérés", () => {
  for (const [id, value] of [
    ["object", "La deuxième"], ["metal", "La Northern Aluminum Company"], ["metal", "L’or"],
    ["sector", "Le papier journal"], ["transport", "Le courant emporte les billots"],
  ]) assert.equal(reviewSectionBAnswer(activity.template, id, value).correct, false, value);
  assert.ok(reviewSectionBAnswer(activity.template, "metal", "La Northern Aluminum Company produit de l’aluminium.").correct);
  assert.ok(reviewSectionBAnswer(activity.template, "transport", "Le flottage des billots").correct);
});
