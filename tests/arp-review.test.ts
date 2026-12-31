import test from "node:test";
import assert from "node:assert/strict";
import { schemaAppuiText, schemaReviewRoles, schemaReviewStatus, arpTextSegments, arpChangedTextRange, applyARPRevision, arpPartDisplayText, arpRelationMarkerSuggestion, ARP_SYMBOLS, type ARPReview } from "../lib/student-learning-session/arp-review.ts";
import type { ARPElement } from "../lib/pedagogical-session-engine/types.ts";
const element: ARPElement = {
  label: "Cause politique", affirmation: { quote: "Les gouvernements changent.", status: "present", comment: "" },
  reason: { quote: "Les gouvernements changent. Cela favorise l’union.", status: "incorrect", comment: "Un lien à vérifier." },
  evidence: { quote: "", status: "missing", comment: "Ajoute un fait précis." },
  coherence: { status: "incomplete", comment: "Preuve absente." },
};
test("le schéma garde deux cases par élément et cible uniquement le fait erroné dans l’appui", () => {
  const item: ARPElement = {
    ...element,
    reason: { status: "present", quote: "Les majorités sont fragiles.", comment: "" },
    evidence: { status: "incorrect", quote: "Il y a 18 gouvernements.", comment: "Revérifie le nombre." },
  };
  const sourceText = [item.affirmation.quote, item.reason.quote, item.evidence.quote].join(" ");
  const review = { sourceText, elements: [item] };
  assert.equal(schemaReviewStatus("affirmation", "present"), "juste");
  assert.equal(schemaReviewStatus("evidence", "missing"), "fait manquant");
  assert.equal(schemaReviewStatus("reason", "missing"), "explication manquante");
  assert.deepEqual(schemaReviewRoles(item), ["affirmation", "evidence"]);
  assert.equal(schemaAppuiText(review, 0), "Les majorités sont fragiles. Il y a 18 gouvernements.");
  assert.equal(applyARPRevision(review, 0, "evidence", "Les gouvernements se succèdent rapidement."),
    "Les gouvernements changent. Les majorités sont fragiles. Les gouvernements se succèdent rapidement.");
  assert.deepEqual(schemaReviewRoles(element), ["affirmation", "reason"]);
  assert.equal(schemaAppuiText({ sourceText, elements: [{ ...item, evidence: item.reason }] }, 0), item.reason.quote);
});

test("annote le texte intégral sans changer un caractère ni dupliquer les passages partagés", () => {
  const sourceText = "Les gouvernements changent. Cela favorise l’union.\n\nMa conclusion.";
  const segments = arpTextSegments({ sourceText, elements: [element] });
  assert.equal(segments.map(({ text }) => text).join(""), sourceText);
  assert.deepEqual(segments[0].roles, ["affirmation", "reason"]);
  assert.equal(segments[0].needsReview, true);
  assert.ok(segments.every(({ roles }) => !roles.includes("evidence")));
  assert.deepEqual(segments.at(-1)?.roles, []);
});
test("ne surligne jamais une citation inventée ou ambiguë", () => {
  const review: ARPReview = { sourceText: "Les gouvernements changent. Les gouvernements changent.", elements: [element] };
  assert.ok(arpTextSegments(review).every(({ roles }) => roles.length === 0));
});
test("donne un symbole distinct aux acquis, aux absences et aux erreurs", () => {
  assert.equal(ARP_SYMBOLS.present, "✓");
  assert.equal(ARP_SYMBOLS.missing, "!");
  assert.equal(ARP_SYMBOLS.incorrect, "!");
});

test("signale une erreur située hors des passages ARP et conserve le texte", () => {
  const sourceText = "Les gouvernements changent. Un marché complètement fermé.";
  const segments = arpTextSegments({ sourceText, elements: [element], correctionQuote: "Un marché complètement fermé." });
  assert.equal(segments.map(({ text }) => text).join(""), sourceText);
  assert.ok(segments.some((segment) => segment.text === "Un marché complètement fermé." && segment.needsReview && segment.roles.length === 0));
});

test("ajoute une preuve au bon élément en conservant le reste du texte", () => {
  const sourceText = "Les gouvernements changent. Cela favorise l’union. Ensuite, la cause économique.";
  const result = applyARPRevision({ sourceText, elements: [element] }, 0, "evidence", "Le ministère tombe après quatre jours.");
  assert.equal(result, "Les gouvernements changent. Cela favorise l’union. Le ministère tombe après quatre jours. Ensuite, la cause économique.");
});
test("remplace seulement la composante choisie et refuse un passage ambigu", () => {
  const sourceText = "Les gouvernements changent. Cela favorise l’union. Ma conclusion.";
  assert.equal(applyARPRevision({ sourceText, elements: [element] }, 0, "reason", "La difficulté de gouverner encourage une réforme."), "La difficulté de gouverner encourage une réforme. Ma conclusion.");
  assert.throws(() => applyARPRevision({ sourceText: "Les gouvernements changent. Les gouvernements changent.", elements: [element] }, 0, "affirmation", "Une autre idée."), /certitude/);
  assert.throws(() => applyARPRevision({ sourceText, elements: [element] }, 0, "evidence", "  "), /Écris/);
});

test("suggère des marqueurs pour la raison et le fait, sans modifier leur évaluation", () => {
  const review: ARPReview = { sourceText: "Les gouvernements changent. Cela favorise l’union.", elements: [structuredClone(element)] };
  assert.equal(arpRelationMarkerSuggestion(review, 0, "affirmation"), null);
  assert.ok(arpRelationMarkerSuggestion(review, 0, "reason")?.examples.includes("En effet, …"));
  assert.ok(arpRelationMarkerSuggestion(review, 0, "evidence")?.examples.includes("Par exemple, …"));
  assert.equal(review.elements[0].reason.status, "incorrect");
});
test("reconnaît un marqueur déjà présent même lorsqu’il précède la citation ARP", () => {
  const item = structuredClone(element);
  item.reason = { quote: "les décisions sont difficiles", status: "present", comment: "" };
  item.evidence = { quote: "le ministère tombe quatre jours après sa formation", status: "present", comment: "" };
  const review: ARPReview = { sourceText: "En effet, les décisions sont difficiles. Par exemple, le ministère tombe quatre jours après sa formation.", elements: [item] };
  assert.equal(arpRelationMarkerSuggestion(review, 0, "reason"), null);
  assert.equal(arpRelationMarkerSuggestion(review, 0, "evidence"), null);
  review.sourceText = "Les décisions sont difficiles. Dans le document 1, le ministère tombe quatre jours après sa formation.";
  assert.equal(arpRelationMarkerSuggestion(review, 0, "evidence"), null);
});

test("reconnaît les marqueurs avec élision française", () => {
  const item = structuredClone(element);
  for (const quote of ["parce qu’ils cherchent une solution", "puisqu’ils cherchent une solution"]) {
    item.reason = { quote, status: "present", comment: "" };
    assert.equal(arpRelationMarkerSuggestion({ sourceText: quote, elements: [item] }, 0, "reason"), null);
  }
});

test("affiche le marqueur écrit par l’élève devant le passage repéré", () => {
  const item = structuredClone(element);
  item.reason = { quote: "les décisions sont difficiles.", status: "present", comment: "" };
  const review: ARPReview = { sourceText: "En effet, les décisions sont difficiles.", elements: [item] };
  assert.equal(arpPartDisplayText(review, 0, "reason"), review.sourceText);
});

test("modifie la réponse affichée sans doubler son marqueur de relation", () => {
  const item = structuredClone(element);
  item.reason = { quote: "les décisions sont difficiles.", status: "partial", comment: "" };
  const review: ARPReview = { sourceText: "En effet, les décisions sont difficiles. Une autre partie reste inchangée.", elements: [item] };
  assert.equal(applyARPRevision(review, 0, "reason", "En effet, les décisions sont difficiles à maintenir."), "En effet, les décisions sont difficiles à maintenir. Une autre partie reste inchangée.");
});

test("limite la nouvelle animation au passage ajouté ou remplacé", () => {
  assert.deepEqual(arpChangedTextRange(null, "ABC"), { start: 0, end: 3 });
  assert.deepEqual(arpChangedTextRange("Une raison. Un fait faux. Fin.", "Une raison. Un fait juste. Fin."), { start: 20, end: 25 });
  assert.deepEqual(arpChangedTextRange("ABC", "ABC"), { start: 3, end: 3 });
  assert.deepEqual(arpChangedTextRange("AB", "AXB"), { start: 1, end: 2 });
});

test("les amorces de rédaction restent facultatives et distinguent les deux idées du texte", () => {
  const items = [structuredClone(element), structuredClone(element)];
  for (const item of items) item.affirmation = { quote: "", status: "missing", comment: "" };
  const review: ARPReview = { sourceText: "", elements: items };
  assert.ok(arpRelationMarkerSuggestion(review, 0, "affirmation")?.examples.includes("D’abord, …"));
  assert.ok(arpRelationMarkerSuggestion(review, 1, "affirmation")?.examples.includes("Par ailleurs, …"));
  items[1].affirmation = { quote: "Ensuite, la compagnie prolonge deux lignes.", status: "present", comment: "" };
  assert.equal(arpRelationMarkerSuggestion(review, 1, "affirmation"), null);
  assert.equal(review.sourceText, "");
});
