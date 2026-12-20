import test from "node:test";
import assert from "node:assert/strict";
import { matchesCausalChainAnswer } from "../lib/student-learning-session/causal-chain-answers.ts";
import { RESPONSIBLE_GOVERNMENT_CAUSAL_CHAIN_QUESTION } from "../lib/pedagogical-reference/question-catalog.ts";
const steps = RESPONSIBLE_GOVERNMENT_CAUSAL_CHAIN_QUESTION.causalChainInteraction.steps;
const step = (id: string) => steps.find(s => s.id === id)!;

test("chaque corrigé de la chaîne et ses variantes approuvées sont acceptés", () => {
  for (const s of steps) {
    for (const answer of [...s.acceptedAnswers, s.expectedAnswer]) assert.equal(matchesCausalChainAnswer(s, answer), true, `${s.id}: ${answer}`);
  }
});

test("les fragments vides ou vagues ne valident aucun maillon", () => {
  for (const s of steps) for (const answer of ["", " ", "a", "la", "le", "du", "1849", "majorité"]) {
    assert.equal(matchesCausalChainAnswer(s, answer), false, `${s.id}: ${answer}`);
  }
  assert.equal(matchesCausalChainAnswer(step("gr-chain-1864"), "coalition"), false);
});

test("les accents et reformulations courtes restent recevables", () => {
  assert.equal(matchesCausalChainAnswer(step("gr-chain-1848"), "La responsabilité ministérielle"), true);
  assert.equal(matchesCausalChainAnswer(step("gr-chain-1849-law"), "Une loi qui indemnise les victimes des rébellions"), true);
  assert.equal(matchesCausalChainAnswer(step("gr-chain-instability"), "Une instabilite politique"), true);
  assert.equal(matchesCausalChainAnswer(step("gr-chain-cause"), "Ils perdent la confiance des élus"), true);
  assert.equal(matchesCausalChainAnswer(step("gr-chain-cause"), "Ils n’ont pas de majorité"), true);
  assert.equal(matchesCausalChainAnswer(step("gr-chain-1864"), "C’est la Grande Coalition de 1864."), true);
});

test("la présence d’un mot du corrigé dans une négation ou un autre mot ne suffit pas", () => {
  assert.equal(matchesCausalChainAnswer(step("gr-chain-1848"), "Ce n’est pas le gouvernement responsable"), false);
  assert.equal(matchesCausalChainAnswer(step("gr-chain-instability"), "Il n’y a aucune instabilité ministérielle"), false);
  assert.equal(matchesCausalChainAnswer(step("gr-chain-1864"), "Ce n’est pas la Grande Coalition"), false);
  assert.equal(matchesCausalChainAnswer(step("gr-chain-1849-law"), "loisir indemnisation"), false);
});

test("chaîne en mode élève — distinguer absence et maintien de la majorité", () => {
  const cause = step("gr-chain-cause");
  for (const answer of ["Aucun parti n’obtient une majorité stable.", "Aucune coalition ne conserve la majorité", "Ils n’ont plus de double majorité"]) {
    assert.equal(matchesCausalChainAnswer(cause, answer), true, answer);
  }
  for (const answer of ["Ils conservent la double majorité", "Ils ne perdent pas la majorité", "Ils ont une majorité stable", "Aucun changement de majorité"]) {
    assert.equal(matchesCausalChainAnswer(cause, answer), false, answer);
  }
});

test("une date erronée associée directement au maillon est refusée, une date facultative peut être omise",()=>{
  assert.equal(matchesCausalChainAnswer(step("gr-chain-1864"),"La Grande Coalition de 1964."),false);
  assert.equal(matchesCausalChainAnswer(step("gr-chain-1864"),"La Grande Coalition."),true);
  assert.equal(matchesCausalChainAnswer(step("gr-chain-1849-law"),"La loi d’indemnisation des victimes des rébellions de 1837."),true);
});
