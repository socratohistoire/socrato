import assert from "node:assert/strict";
import test from "node:test";
import { explicitHelpRequestKind } from "../lib/pedagogical-session-engine/help-request.ts";

test("un raisonnement historique n'est pas une demande de réponse", () => {
  for (const text of [
    "La fédération apparaît donc comme une solution pour sortir de cette impasse. Par exemple, le document 1 montre que le ministère Brown-Dorion est formé le 2 août 1860.",
    "Le document montre une solution aux difficultés commerciales des colonies.",
    "Brown donne une réponse aux difficultés économiques des colonies.",
    "Cartier dit que le système fédéral est une solution aux intérêts locaux.",
  ]) assert.equal(explicitHelpRequestKind(text), null, text);
});

test("les demandes directes de réponse restent reconnues", () => {
  for (const text of [
    "Donne-moi la réponse", "Montre-moi la solution", "Svp, écris la réponse",
    "Peux-tu me donner la réponse?", "Je voudrais la solution", "C’est quoi la réponse?",
    "Quelle est la solution?", "Réponse svp, je veux la réponse", "Fais-le pour moi",
    "Une cause est l’instabilité politique. Donne-moi la réponse complète.",
  ]) assert.equal(explicitHelpRequestKind(text), "asks_for_answer", text);
});

test("les demandes de méthode et d'aide gardent leur accompagnement", () => {
  assert.equal(explicitHelpRequestKind("Je ne sais pas comment commencer"), "needs_method");
  assert.equal(explicitHelpRequestKind("Je ne me souviens plus"), "forgotten");
  assert.equal(explicitHelpRequestKind("Peux-tu m’aider?"), "general");
});
