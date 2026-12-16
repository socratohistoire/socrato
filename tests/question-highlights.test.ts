import test from "node:test";
import assert from "node:assert/strict";
import { toggleQuestionHighlight, normalizeQuestionHighlights, restoreQuestionHighlights, questionHighlightSegments } from "../lib/student-learning-session/question-highlights.ts";

test("sélectionner deux fois le même passage ajoute puis retire son surlignage",()=>{
  const selected={start:8,end:24};
  const added=toggleQuestionHighlight([],selected,100);
  assert.deepEqual(added,[selected]);
  assert.deepEqual(toggleQuestionHighlight(added,selected,100),[]);
});
test("retirer une partie d’un passage conserve ses deux côtés et les autres passages",()=>{
  const ranges=[{start:2,end:20},{start:30,end:40}];
  assert.deepEqual(toggleQuestionHighlight(ranges,{start:8,end:12},50),[{start:2,end:8},{start:12,end:20},{start:30,end:40}]);
  assert.deepEqual(ranges,[{start:2,end:20},{start:30,end:40}]);
});
test("une sélection mixte complète le surlignage et les zones voisines se réunissent",()=>{
  assert.deepEqual(toggleQuestionHighlight([{start:2,end:8},{start:14,end:20}],{start:6,end:16},50),[{start:2,end:20}]);
  assert.deepEqual(toggleQuestionHighlight([{start:2,end:8}],{start:8,end:12},50),[{start:2,end:12}]);
  assert.deepEqual(toggleQuestionHighlight([{start:2,end:8}],{start:4,end:4},50),[{start:2,end:8}]);
});
test("les données locales invalides ou liées à un autre énoncé sont ignorées",()=>{
  const text="La fédération canadienne";
  assert.deepEqual(restoreQuestionHighlights({text:"Ancienne question",ranges:[{start:0,end:5}]},text),[]);
  assert.deepEqual(normalizeQuestionHighlights([{start:NaN,end:7},{start:1.4,end:8},{start:15,end:2},{start:-4,end:5},{start:3,end:100}],text.length),[{start:0,end:text.length}]);
  assert.deepEqual(restoreQuestionHighlights({text,ranges:[{start:3,end:13}]},text),[{start:3,end:13}]);
});
test("les accents, les espaces et les caractères Unicode du texte restent intacts",()=>{
  const text="Explique une cause économique — fédération 🇨🇦.";
  const start=text.indexOf("économique"),end=start+"économique".length;
  const segments=questionHighlightSegments(text,[{start,end}]);
  assert.equal(segments.map(s=>s.text).join(""),text);
  assert.deepEqual(segments.filter(s=>s.highlighted).map(s=>s.text),["économique"]);
});
