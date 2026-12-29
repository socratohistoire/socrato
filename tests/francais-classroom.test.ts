import test from "node:test";
import assert from "node:assert/strict";
import { classroom } from "../lib/francais/classroom.ts";
import { genres, type Genre } from "../lib/francais/model.ts";
import { allCodes, defaults, withCodes } from "../lib/francais/targets.ts";
import { combineSteps } from "../lib/francais/revision.ts";
import { readFrenchStep } from "../lib/server/francais-openai.ts";

for (const genre of Object.keys(genres) as Genre[]) {
  test(genre+" · en classe, page vide et ponctuation seulement", async () => {
    const paper = classroom(genre, withCodes(defaults, ["P"]));
    assert.equal(paper.draft?.text, "");
    assert.equal(paper.draft?.html, "");
    assert.equal(paper.review, null);
    assert.equal(paper.guidance?.grid, false);
    assert.equal(paper.pdf, false);
    assert.equal(paper.title, genres[genre]);
    assert.equal(classroom(genre, defaults, "", "  La cour  ").title, "La cour");
    assert.deepEqual(classroom(genre, defaults).guidance?.codes, allCodes);
    const text = "Les élèves, aiment les livres.";
    let calls=0;
    const send:typeof fetch = async (_, init) => {
      calls++;
      const body = JSON.parse(String(init?.body));
      assert.equal(JSON.parse(body.input).text, text);
      assert.equal(body.store, false);
      assert.deepEqual(body.text.format.schema.properties.marks.items.properties.criterion.enum,[3]);
      const marks = [
        {criterion:3, punctuation:true, quote:"élèves,", unit:"P1", context:"Les [élèves,] aiment les livres.", hint:"Quels groupes cette virgule sépare-t-elle ?"},
        {criterion:4, punctuation:false, quote:"aiment", unit:"G1", context:"Les élèves, [aiment] les livres.", hint:"Qui aime ?"},
      ];
      return Response.json({status:"completed",output:[{type:"message",content:[
        {type:"output_text",text:JSON.stringify({priority:"Vérifie la virgule.",marks})},
      ]}]});
    };
    const env={SOCRATO_FRANCAIS_API_KEY:"simulation"};
    await assert.rejects(readFrenchStep(paper,text,"structure",false,env,send));
    const result=await readFrenchStep(paper,text,"language",false,env,send);
    const review=combineSteps(null,result,"language",paper,text);
    assert.deepEqual(review.marks.map(m=>m.unit),["P1"]);
    assert.equal(review.stages?.readings?.language,1);
    assert.equal(calls,1);
  });
}
