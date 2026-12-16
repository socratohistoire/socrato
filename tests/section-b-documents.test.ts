import test from "node:test";
import assert from "node:assert/strict";
import { sectionBReadingOrder, sectionBReference } from "../lib/section-b-documents.ts";
import { reviewSectionBAnswer, type SectionBTemplate } from "../lib/section-b-validation.ts";
import { BOERS_B_ACTIVITY } from "../lib/boers-partie-b.ts";
import { SECOND_INDUSTRIALIZATION_B_ACTIVITY } from "../lib/deuxieme-industrialisation-partie-b.ts";
import { WOMEN_B_ACTIVITY } from "../lib/revendications-femmes-partie-b.ts";
import { PGM_B_DOCUMENTS } from "../lib/premiere-guerre-mondiale-partie-b.ts";
import { INDUSTRIALISATION_DOCUMENTS, expectedDocumentChoice } from "../lib/industrialisation-partie-b.ts";
import { MIGRATIONS_DOCUMENTS } from "../lib/migrations-partie-b.ts";
import { MIGRATIONS_DOCUMENT_FEEDBACK } from "../lib/migrations-partie-b-correction.ts";
import { EGLISE_CATHOLIQUE_DOCUMENTS, EGLISE_CATHOLIQUE_SCHEMA_FIELDS } from "../lib/eglise-catholique-partie-b.ts";
import { POLITIQUE_NATIONALE_DOCUMENTS, POLITIQUE_NATIONALE_ANSWERS } from "../lib/politique-nationale-partie-b.ts";

const dossiers: Record<SectionBTemplate, readonly { number: number; supports?: unknown }[]> = {
  boers: BOERS_B_ACTIVITY.documents,
  "deuxieme-industrialisation": SECOND_INDUSTRIALIZATION_B_ACTIVITY.documents,
  "revendications-femmes": WOMEN_B_ACTIVITY.documents,
  "premiere-guerre-mondiale": PGM_B_DOCUMENTS,
  industrialisation: INDUSTRIALISATION_DOCUMENTS,
  migrations: MIGRATIONS_DOCUMENTS,
  "eglise-catholique": EGLISE_CATHOLIQUE_DOCUMENTS,
  "politique-nationale": POLITIQUE_NATIONALE_DOCUMENTS,
};

for (const template of Object.keys(dossiers) as SectionBTemplate[]) {
  test(template + " — notices de provenance et répartition des documents à écarter", () => {
    const documents = sectionBReadingOrder(template, dossiers[template]);
    assert.deepEqual(documents.map(d => d.number).sort((a,b) => a-b), [1,2,3,4,5,6,7,8,9,10]);
    const excluded = documents.map(({ number, supports }) => {
      const reference = sectionBReference(template, number);
      assert.ok(reference?.trim());
      assert.doesNotMatch(reference, /à écarter|utile|réponse|conscription|hydroélectricité|aluminium|pâtes et papiers|droit de vote|protectionnisme|ultramontanisme|anticléricalisme|emprunt de la victoire/i);
      if (template === "industrialisation") return expectedDocumentChoice(number) === "exclude";
      if (template === "migrations") return !MIGRATIONS_DOCUMENT_FEEDBACK[number].useful;
      return supports === null;
    });
    assert.ok(excluded.slice(0, 5).some(Boolean) && excluded.slice(5).some(Boolean));
    assert.doesNotMatch(excluded.map(Number).join(""), /111/);
  });
}

test("les indices et les corrigés suivent les nouveaux numéros affichés", () => {
  const eglise = sectionBReadingOrder("eglise-catholique", EGLISE_CATHOLIQUE_DOCUMENTS);
  for (const id of ["education", "anticlericalism"]) {
    const position = eglise.findIndex(doc => doc.supports === id) + 1;
    const reference = "document " + position;
    assert.ok(EGLISE_CATHOLIQUE_SCHEMA_FIELDS.find(field => field.id === id)?.answer.includes(reference));
    assert.ok(reviewSectionBAnswer("eglise-catholique", id, "autre").message.includes(reference));
  }
  const politique = sectionBReadingOrder("politique-nationale", POLITIQUE_NATIONALE_DOCUMENTS);
  assert.equal(politique[8].supports, "trade");
  assert.match(POLITIQUE_NATIONALE_ANSWERS.trade, /document 9/);
  assert.match(reviewSectionBAnswer("politique-nationale", "trade", "autre").message, /document 9/);
});
