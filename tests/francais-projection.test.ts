import test from "node:test";
import assert from "node:assert/strict";
import { projectionPoints } from "../lib/francais/projection.ts";
import type { Review } from "../lib/francais/model.ts";

const review: Review = {
  notes:[], scores:[], priority:"", marks:[
    {criterion:4,unit:"G1",quote:"son",hint:"Accord"},
    {criterion:3,punctuation:true,quote:"sujet,",hint:"Virgule"},
    {criterion:4,unit:"U1",quote:"bibliotèque",hint:"Graphie"},
  ],
  stages:{finished:false,structure:{priority:"",sections:[
    {kind:"intro",parts:[
      {role:"context",quote:"",status:"ok",hint:"",source:false},
      {role:"outline",quote:"",status:"advice",hint:"Repère",source:false},
    ]},
    {kind:"argument",parts:[
      {role:"argument",quote:"",status:"ok",hint:"",source:false},
      {role:"support",quote:"",status:"improve",hint:"Quel exemple ?",source:false},
    ]},
  ]}},
};
test("Projection · conserve l’ordre des passages et distingue les codes de langue",()=>{
  assert.deepEqual(projectionPoints(review,"language").map(p=>[p.id,p.label]),[
    ["l-0","Orthographe grammaticale"],["l-1","Ponctuation"],["l-2","Orthographe d’usage"],
  ]);
});
test("Projection · traite d’abord les erreurs de contenu et préserve les indices réels",()=>{
  assert.deepEqual(projectionPoints(review,"structure").map(p=>[p.id,p.label]),[
    ["s-1-1","Argument 1 · Preuve ou appui"],["s-0-1","Sujet divisé"],
  ]);
  assert.equal(review.stages?.structure?.sections[0].parts[0].status,"ok");
});
test("Projection · aucune erreur inventée pour une rédaction vide ou réussie",()=>{
  assert.deepEqual(projectionPoints(null,"structure"),[]);
  assert.deepEqual(projectionPoints({...review,marks:[]},"language"),[]);
});

import { classDiscussion } from "../lib/francais/projection.ts";
test("Bilan collectif · ne compte que les passages requis des aspects choisis",()=>{
  const options={structure:true,language:true};
  assert.equal(classDiscussion(review,options).remaining,4);
  assert.equal(classDiscussion(review,{...options,language:false}).remaining,1);
  const language=classDiscussion(review,{...options,structure:false});
  assert.equal(language.remaining,3);
  assert.equal(language.topic,"Orthographe grammaticale");
});
test("Bilan collectif · ne suppose pas qu’un texte a été amélioré sans seconde lecture",()=>{
  const options={structure:false,language:true};
  const clean={...review,marks:[]};
  assert.match(classDiscussion(clean,options).question,/stratégie/);
  const revised={...clean,stages:{...clean.stages!,readings:{language:2 as const}}};
  assert.match(classDiscussion(revised,options).question,/modification/);
});
