import test from "node:test";
import assert from "node:assert/strict";
import { PEDAGOGICAL_QUESTION_CATALOG } from "../lib/pedagogical-reference/question-catalog.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { ACTE_UNION_DURHAM_PRESENTATIONS } from "../lib/pedagogical-reference/historical-document-presentations.ts";
import { ACTE_UNION_OFFICIAL_EXCERPT_DOCUMENT, ACTE_UNION_LAFONTAINE_DOCUMENT_DRAFT, ACTE_UNION_EXECUTIVE_COUNCIL_DOCUMENT, ACTE_UNION_LANGUAGE_ARTICLE_DOCUMENT } from "../lib/pedagogical-reference/historical-document-needs.ts";

const questions = PEDAGOGICAL_QUESTION_CATALOG.filter(q => q.knowledgeHeadingId === "acte-union");
const session = createCatalogLearningSessionQuestions(questions.map(q => q.id));

test("chaque document demandé par les questions de l’Acte d’Union parvient à l’écran élève", () => {
  assert.equal(questions.length, 34);
  for (const question of questions) {
    const displayed = session.questions.find(q => q.id === question.id)!;
    assert.deepEqual(displayed.documentRelations.map(d => d.documentId), question.historicalDocumentIds, question.id);
    assert.ok(displayed.requiredDocumentIds?.every(id => question.historicalDocumentIds.includes(id)), question.id);
    for (const id of question.historicalDocumentIds) assert.ok(session.documents.some(d => d.id === id), `${question.id}: ${id}`);
  }
});

test("les extraits adaptés gardent leur attribution et sont distingués d’une citation mot à mot", () => {
  const excerpts = session.documents.filter(d => d.content.kind === "historical_excerpt");
  assert.ok(excerpts.length >= 20);
  for (const doc of excerpts) {
    assert.ok(doc.authorLabel && doc.sourceLabel && doc.sourceUrls?.length, doc.id);
    assert.match(doc.editorialNote ?? "", /adapt|français actuel/i, doc.id);
    assert.equal(doc.content.kind === "historical_excerpt" && doc.content.adapted, true, doc.id);
  }
  // Le relevé des prisonniers est une synthèse institutionnelle, pas un témoignage de 1838.
  assert.match(session.documents.find(d=>d.id==="AU-T-009")?.editorialNote ?? "", /contemporain|pas un témoignage/);
});

test("les simplifications gardent les faits nécessaires sans élargir la portée de la loi", () => {
  assert.match(ACTE_UNION_OFFICIAL_EXCERPT_DOCUMENT.transcription, /Haut-Canada et le Bas-Canada/);
  assert.match(ACTE_UNION_OFFICIAL_EXCERPT_DOCUMENT.transcription, /Province du Canada/);
  assert.doesNotMatch(ACTE_UNION_OFFICIAL_EXCERPT_DOCUMENT.transcription, /expédient|les dites|Législation/);
  assert.match(ACTE_UNION_EXECUTIVE_COUNCIL_DOCUMENT.transcription, /reine peut nommer ce conseil/);
  assert.doesNotMatch(ACTE_UNION_EXECUTIVE_COUNCIL_DOCUMENT.transcription, /conseil.*élu/);
  assert.match(ACTE_UNION_LANGUAGE_ARTICLE_DOCUMENT.transcription, /officiellement en anglais/);
  assert.match(ACTE_UNION_LANGUAGE_ARTICLE_DOCUMENT.transcription, /permet cependant d’en préparer des traductions/);
  assert.match(ACTE_UNION_LAFONTAINE_DOCUMENT_DRAFT.transcription, /sans notre accord/);
  assert.match(ACTE_UNION_LAFONTAINE_DOCUMENT_DRAFT.transcription, /nombre de représentants/);
  assert.match(ACTE_UNION_LAFONTAINE_DOCUMENT_DRAFT.transcription, /usage de notre langue/);
  assert.match(ACTE_UNION_LAFONTAINE_DOCUMENT_DRAFT.transcription, /dette que nous n’avons pas contractée/);
});

test("Durham conserve sa voix, ses recommandations et l’analogie historique avec la Louisiane", () => {
  const find = (suffix:string) => ACTE_UNION_DURHAM_PRESENTATIONS.find(p=>p.id.endsWith(suffix))!;
  assert.match(find("union-legislative").studentText, /un seul Parlement fait les lois/);
  assert.match(find("responsabilite").studentText, /confiance, c’est-à-dire l’appui/);
  assert.match(find("anglicisation").studentText, /immigration anglaise/);
  assert.match(find("anglicisation-avancement").studentText, /Louisiane/);
  assert.match(find("anglicisation-avancement").studentText, /apprenaient donc l’anglais/);
  assert.match(find("anglicisation-avancement").studentText, /Selon moi/);
  assert.match(find("finances").studentText, /intérêts de sa dette/);
  assert.match(find("continuites").studentText, /garanties déjà accordées à l’Église catholique/);
});
