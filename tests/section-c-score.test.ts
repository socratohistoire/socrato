import test from "node:test";
import assert from "node:assert/strict";
import { scoreSectionC, validSectionCScore, type SupportLevel } from "../lib/pedagogical-session-engine/section-c-score.ts";
import { ministryInterval } from "../lib/pedagogical-session-engine/section-c-numbers.ts";
import type { ARPElement, ARPPart } from "../lib/pedagogical-session-engine/types.ts";

function part(status: ARPPart["status"]): ARPPart {
  return { status, quote: status === "missing" ? "" : "un passage", comment:"" };
}
function axis(a: ARPPart["status"], r: ARPPart["status"], p: ARPPart["status"]): ARPElement {
  return {label:"Élément", affirmation:part(a), reason:part(r), evidence:part(p), coherence:{status:"sound",comment:""}};
}
const full = axis("present","present","present");
const empty = axis("missing","missing","missing");
const grade = (v:ARPElement, level:SupportLevel) => scoreSectionC([v,empty],[level,"aucun"],false).axes[0];
test("MEQ • l’indication et l’appui sont deux critères distincts",()=>{
  assert.equal(scoreSectionC([full,axis("incorrect","missing","present")],["explique","partiel"],false).aVerifier,true);
  assert.deepEqual(grade(empty,"aucun"),{indication:0,appui:0});
  assert.deepEqual(grade(axis("incorrect","present","present"),"explique"),{indication:0,appui:1});
  assert.deepEqual(grade(axis("missing","missing","present"),"partiel"),{indication:0,appui:1});
  assert.deepEqual(grade(axis("incorrect","missing","incorrect"),"aucun"),{indication:0,appui:0});
  assert.deepEqual(grade(axis("partial","present","present"),"explique"),{indication:1,appui:2});
  assert.deepEqual(grade(axis("present","missing","missing"),"aucun"),{indication:2,appui:0});
  assert.deepEqual(grade(axis("present","partial","missing"),"partiel"),{indication:2,appui:1});
  assert.deepEqual(grade(axis("present","present","missing"),"explique"),{indication:2,appui:2});
  assert.deepEqual(grade(axis("present","missing","present"),"partiel"),{indication:2,appui:1});
  assert.deepEqual(grade(axis("present","missing","present"),"explique"),{indication:2,appui:1});
  assert.deepEqual(grade(axis("present","present","incorrect"),"explique"),{indication:2,appui:1});
});
test("un fait exact hors sujet ne devient pas un demi-point et ne supprime pas un autre appui pertinent",()=>{
  for (const level of ["aucun","partiel","explique"] as const) {
    assert.equal(grade(axis("present","missing","unrelated"),level).appui,0);
    assert.equal(grade(axis("present","unrelated","missing"),level).appui,0);
    assert.equal(grade(axis("missing","unrelated","unrelated"),level).appui,0);
    assert.equal(grade(axis("present","present","unrelated"),level).appui,0); // même extrait
    const mixed = axis("present","present","unrelated");
    mixed.reason.quote = "Une autre explication qui convient.";
    assert.equal(grade(mixed,level).appui,1);
    const mismatch = axis("present","unrelated","unrelated");
    const score = scoreSectionC([mismatch,full],[level,"explique"],false);
    assert.equal(score.total,6);
    assert.equal(validSectionCScore(score,[mismatch,full]),true);
    score.axes[0].appui=1;
    score.total=7;
    assert.equal(validSectionCScore(score,[mismatch,full]),false);
  }
});
test("les points suivent les corrections sans additionner les tentatives",()=>{
  const wrong = axis("present","present","incorrect");
  const totals = [[wrong,wrong],[full,wrong],[full,full],[full,full]].map(elements=>{
    const score = scoreSectionC(elements,["explique","explique"],false);
    assert.ok(validSectionCScore(score,elements));
    assert.ok(!validSectionCScore({...score,total:9},elements));
    assert.ok(!validSectionCScore({...score,axes:[{indication:3,appui:1},score.axes[1]]},elements));
    return score.total;
  });
  assert.deepEqual(totals,[6,7,8,8]);
});
test("la durée entre ministères se calcule à partir des deux lignes du tableau",()=>{
  const doc={id:"AANB-S-002",content:"2 août 1858: G. Brown et A.-A. Dorion\n6 août 1858: G.-É. Cartier et J. A. Macdonald"};
  const text="Par exemple, le ministère de Brown et Dorion a été formé le 2 août 1858 et remplacé quatre jours après.";
  assert.equal(ministryInterval(text,doc),true);
  assert.equal(ministryInterval(text.replace("quatre","cinq"),doc),false);
  assert.equal(ministryInterval(text.replace("1858","1862"),doc),false);
  assert.equal(ministryInterval(text.replace("Brown","Taché"),doc),undefined);
  assert.equal(ministryInterval(text+" Autre fait.",doc),undefined);
  assert.equal(ministryInterval(text,{...doc,id:"autre"}),undefined);
});

import { sectionCHelpRequestKind } from "../lib/pedagogical-session-engine/help-request.ts";
test("une hésitation au milieu du développement ne court-circuite pas la correction",()=>{
  assert.equal(sectionCHelpRequestKind("Je ne sais pas."),"general");
  assert.equal(sectionCHelpRequestKind("Je ne sais pas comment commencer."),"needs_method");
  assert.equal(sectionCHelpRequestKind("Les familles quittent leur pays pour fuir la famine. Je ne sais pas quel fait ajouter."),null);
  assert.equal(sectionCHelpRequestKind("Les familles quittent leur pays pour fuir la famine. Donne-moi la réponse."),"asks_for_answer");
});
