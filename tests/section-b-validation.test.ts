import { SECOND_INDUSTRIALIZATION_B_ACTIVITY } from "../lib/deuxieme-industrialisation-partie-b.ts";
import { WOMEN_B_ACTIVITY } from "../lib/revendications-femmes-partie-b.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { SECTION_B_ACCEPTED_ANSWERS, SECTION_B_HINTS, reviewSectionBAnswer, type SectionBTemplate } from "../lib/section-b-validation.ts";
import { SCHEMA_FIELDS, emptyIndustrialisationDraft, restoreIndustrialisationDraft } from "../lib/industrialisation-partie-b.ts";
import { EGLISE_CATHOLIQUE_SCHEMA_FIELDS, emptyEgliseCatholiqueDraft, restoreEgliseCatholiqueDraft } from "../lib/eglise-catholique-partie-b.ts";
import { POLITIQUE_NATIONALE_SCHEMA_FIELDS } from "../lib/politique-nationale-partie-b.ts";
import { MIGRATIONS_SCHEMA_FIELDS } from "../lib/migrations-partie-b.ts";
import { BOERS_B_ACTIVITY } from "../lib/boers-partie-b.ts";
import { PGM_B_FIELDS } from "../lib/premiere-guerre-mondiale-partie-b.ts";

test("chaque schéma possède un corrigé pour chacune de ses sept cases", () => {
  const fields = { "deuxieme-industrialisation": SECOND_INDUSTRIALIZATION_B_ACTIVITY.fields, "revendications-femmes": WOMEN_B_ACTIVITY.fields, boers: BOERS_B_ACTIVITY.fields, industrialisation: SCHEMA_FIELDS, "eglise-catholique": EGLISE_CATHOLIQUE_SCHEMA_FIELDS, "politique-nationale": POLITIQUE_NATIONALE_SCHEMA_FIELDS, migrations: MIGRATIONS_SCHEMA_FIELDS, "premiere-guerre-mondiale": PGM_B_FIELDS };
  for (const template of Object.keys(fields) as SectionBTemplate[]) {
    assert.deepEqual(new Set(fields[template].map(f => f.id)), new Set(Object.keys(SECTION_B_ACCEPTED_ANSWERS[template])));
    for (const field of fields[template]) assert.ok(reviewSectionBAnswer(template, field.id, "").answers.length);
  }
});
test("reconnaît les variantes usuelles sans exiger la formulation du corrigé", () => {
  for (const [id, value] of [["object", "La Grande Guerre"], ["recruitment", "Le service militaire obligatoire"], ["reason", "Il n’y a pas assez de volontaires pour les renforts"], ["tension", "Des tensions entre francophones et anglophones"], ["finance", "Emprunt de la Victoire"], ["participation", "Les citoyens achètent des obligations"], ["fundingUse", "Nourrir les soldats"]]) {
    assert.equal(reviewSectionBAnswer("premiere-guerre-mondiale", id, value).correct, true, value);
  }
  assert.equal(reviewSectionBAnswer("migrations", "us_destination", "New England").correct, true);
  assert.equal(reviewSectionBAnswer("migrations", "quarantine", "La mise en quarantaine à Grosse-Île").correct, true);
});
test("ne valide pas les mots attendus dans une négation ou une contradiction évidente", () => {
  assert.equal(reviewSectionBAnswer("premiere-guerre-mondiale", "object", "La Seconde Guerre mondiale").correct, false);
  assert.equal(reviewSectionBAnswer("premiere-guerre-mondiale", "object", "Ce n’est pas la Première Guerre mondiale").correct, false);
  assert.equal(reviewSectionBAnswer("premiere-guerre-mondiale", "participation", "Les obligations sont des dons").correct, false);
  assert.equal(reviewSectionBAnswer("politique-nationale", "railway", "Le chemin de fer transcontinental").correct, false);
  assert.equal(reviewSectionBAnswer("politique-nationale", "railway", "Le Canadien Pacifique").correct, true);
  assert.equal(reviewSectionBAnswer("migrations", "us_destination", "La Californie").correct, false);
});
test("le financement alternatif demande une participation cohérente", () => {
  const answers = { finance: "L’impôt sur le revenu" };
  assert.equal(reviewSectionBAnswer("premiere-guerre-mondiale", "finance", answers.finance).correct, true);
  assert.equal(reviewSectionBAnswer("premiere-guerre-mondiale", "participation", "Le paiement de l’impôt", answers).correct, true);
  assert.equal(reviewSectionBAnswer("premiere-guerre-mondiale", "participation", "Les gens achètent des obligations", answers).correct, false);
});
test("une formulation inconnue reste à vérifier et les réponses de l’élève restent intactes", () => {
  const answers = { object: "Une formulation personnelle à relire" };
  const before = structuredClone(answers);
  const result = reviewSectionBAnswer("premiere-guerre-mondiale", "object", answers.object, answers);
  assert.equal(result.correct, false);
  assert.match(result.message, /document 1/);
  assert.deepEqual(answers, before);
  assert.throws(() => reviewSectionBAnswer("migrations", "inconnue", "Réponse"));
});
test("une validation de schéma peut être restaurée sans classer les documents", () => {
  const industry = emptyIndustrialisationDraft();
  for (const f of SCHEMA_FIELDS) industry.answers[f.id] = "Réponse";
  industry.submitted = true;
  assert.equal(restoreIndustrialisationDraft(industry).submitted, true);
  const church = emptyEgliseCatholiqueDraft();
  for (const f of EGLISE_CATHOLIQUE_SCHEMA_FIELDS) church.answers[f.id] = "Réponse";
  church.submitted = true;
  assert.equal(restoreEgliseCatholiqueDraft(church).submitted, true);
});

test("une même case conserve un élément juste et signale séparément l’autre à revoir", () => {
  const response = "Nourrir les soldats. Construire des écoles.";
  const result = reviewSectionBAnswer("premiere-guerre-mondiale", "fundingUse", response);
  assert.equal(result.correct, false);
  assert.deepEqual(result.elements.map(e => e.correct), [true, false]);
  assert.deepEqual(result.elements.map(e => e.quote), ["Nourrir les soldats.", "Construire des écoles."]);
  assert.ok(result.elements.every(e => response.includes(e.quote)));
});

test("une précision fausse ne reçoit pas le crochet du terme juste qu’elle accompagne", () => {
  const result = reviewSectionBAnswer("premiere-guerre-mondiale", "recruitment", "La conscription est volontaire.");
  assert.equal(result.correct, false);
  assert.deepEqual(result.elements.map(e => [e.quote, e.correct]), [["conscription", true], ["volontaire", false]]);
  assert.match(result.elements[1].message, /document 2/);
  assert.doesNotMatch(result.elements[1].message, /service obligatoire/);
  const loan = reviewSectionBAnswer("premiere-guerre-mondiale", "participation", "La population achète des obligations, qui sont des dons.");
  assert.equal(loan.correct, false);
  assert.deepEqual(loan.elements.map(e => e.correct), [true, false]);
  assert.match(loan.elements[1].message, /document 9/);
  assert.doesNotMatch(loan.elements[1].message, /prêt remboursable/);
  assert.equal(reviewSectionBAnswer("premiere-guerre-mondiale", "recruitment", "La conscription remplace le recrutement volontaire.").correct, true);
  assert.equal(reviewSectionBAnswer("politique-nationale", "tariff", "Une augmentation des droits de douane pour diminuer les importations.").correct, true);
});

test("le repérage détaillé reste disponible pour toutes les activités sans demander plusieurs réponses", () => {
  for (const [template, fields] of Object.entries(SECTION_B_ACCEPTED_ANSWERS)) {
    for (const [id, answers] of Object.entries(fields)) {
      const result = reviewSectionBAnswer(template as SectionBTemplate, id, answers[0]);
      assert.ok(result.elements.length, `${template}/${id}`);
      assert.equal(result.correct, true, `${template}/${id}`);
    }
  }
});

test("chaque case reçoit un indice ciblé sans liste de réponses proposées", () => {
  for (const [template, fields] of Object.entries(SECTION_B_ACCEPTED_ANSWERS)) {
    assert.deepEqual(Object.keys(SECTION_B_HINTS[template as SectionBTemplate]), Object.keys(fields));
    for (const [id, answers] of Object.entries(fields)) {
      const result = reviewSectionBAnswer(template as SectionBTemplate, id, "Je ne sais pas");
      assert.equal(result.correct, false);
      assert.ok(result.elements[0].message.includes("?"), `${template}/${id}`);
      assert.doesNotMatch(result.message, /formulations proposées|Cette réponse est à vérifier/);
      for (const answer of answers) assert.notEqual(result.elements[0].message, answer);
    }
  }
});


test("la conséquence sur l’unité du Canada exige les deux groupes en tension", () => {
  assert.equal(PGM_B_FIELDS.find(field => field.id === "tension")?.prompt, "Indique une conséquence de cette mesure sur l’unité du Canada.");
  for (const answer of ["Des tensions entre francophones et anglophones.", "La conscription accentue les tensions entre les Canadiens français et les Canadiens anglais.", "La conscription divise les Canadiens français et anglais."]) {
    assert.equal(reviewSectionBAnswer("premiere-guerre-mondiale", "tension", answer).correct, true, answer);
  }
  for (const answer of ["Il y a des morts.", "Des personnes meurent dans des manifestations.", "La conscription renforce l’unité du Canada.", "La conscription divise la population canadienne.", "Le Canada est divisé.", "L’unité du Canada est fragilisée.", "Des tensions parmi les Canadiens anglais."]) {
    assert.equal(reviewSectionBAnswer("premiere-guerre-mondiale", "tension", answer).correct, false, answer);
  }
});
