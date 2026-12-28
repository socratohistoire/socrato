import assert from "node:assert/strict";
import test from "node:test";
import { branches, explainCase } from "../lib/section-b-guidance.ts";
import { readingResult } from "../lib/section-b-reading.ts";
import { POLITIQUE_NATIONALE_DOCUMENTS } from "../lib/politique-nationale-partie-b.ts";
import { sectionBReadingOrder } from "../lib/section-b-documents.ts";
import { SECTION_B_ACCEPTED_ANSWERS, type SectionBTemplate } from "../lib/section-b-validation.ts";
import { restoreSectionBCorrectionProgress } from "../lib/section-b-correction.ts";
import { checkedReview, objectPoints, finishSectionBBatch, sectionBProgress, submissionFor } from "../lib/section-b-batch.ts";
import { analyzeSectionBBatch, validBatch } from "../lib/server/section-b-analysis.ts";
import { SECTION_B_RUBRICS } from "../lib/server/section-b-guides.ts";

const env = { ...process.env, SOCRATO_PEDAGOGICAL_ANALYZER: "openai", OPENAI_API_KEY: "unit-test" };
const response = (cells: object) => Response.json({ status: "completed", output: [{ content: [{type: "output_text", text: JSON.stringify(cells)}] }] });
const cell = (correct: boolean, quote = "") => ({ donnees: [], controle: correct ? "explicite" : "contradiction", verdict: correct ? "juste" : "errone", indice: correct ? "" : "Quelle information te manque ?", juste: correct ? quote : "", erreur: "" });

for (const template of Object.keys(SECTION_B_ACCEPTED_ANSWERS) as SectionBTemplate[]) {
  test(template + " — sept cases, une reprise groupée et conservation des verdicts", async () => {
    const ids = Object.keys(SECTION_B_ACCEPTED_ANSWERS[template]);
    assert.equal(ids.length, 7);
    assert.deepEqual(new Set(Object.keys(SECTION_B_RUBRICS[template])), new Set(ids));
    const answers = Object.fromEntries(ids.map(id => [id, "exemple " + id]));
    const draft = { submitted: false, answers };
    answers.object = "   ";
    assert.equal(submissionFor(template, draft), null);
    assert.equal(sectionBProgress(template, draft).count, 6);
    answers.object = "première réponse";
    const initial = submissionFor(template, draft)!;
    assert.equal(initial.round, 1);
    let calls = 0;
    const mock: typeof fetch = async (_, init) => {
      calls++;
      const payload = JSON.parse(String(init?.body));
      assert.match(payload.instructions,/VÉRIFICATION PÉDAGOGIQUE/);
      const input = JSON.parse(payload.input);
      assert.equal(input.documents.length, 10);
      for (const id of payload.text.format.schema.required) assert.ok(payload.text.format.schema.properties[id].required.includes("donnees"));
      assert.ok(input.programme.precisions.length);
      if (template === "revendications-femmes") {
        assert.equal(input.programme.monographie, "historical-record:luttes-des-femmes");
        assert.deepEqual(input.programme.precisions.map((p: {titre:string}) => p.titre), ["Reconnaissance juridique", "Droit de vote et d’éligibilité"]);
        assert.match(input.programme.precisions[0].repere, /1931.*travail personnel/);
        assert.match(input.programme.precisions[1].repere, /1940.*candidates/);
      }
      assert.equal(input.documents.filter((d: {lecture:{useful:boolean}}) => d.lecture.useful).length,
        template === "industrialisation" ? 7 : template === "migrations" ? 5 : 6);
      for (const doc of input.documents) assert.ok(doc.lecture.explanation);
      for (const item of input.cases) assert.ok(input.copieEleve[item.id] && !item.reponse && explainCase(template,item.id,answers));
      assert.deepEqual(new Set(branches[template].flat()), new Set(ids.filter(id=>id!=="object")));
      assert.equal(input.cases.length, calls === 1 ? 7 : 2);
      for (const item of input.cases) {
        assert.ok(item.exempleIncomplet && item.exempleErrone && item.facultatif && item.minimum && item.piste.includes("?") && item.question && item.variantes.length && item.exemples.length);
        assert.ok(item.documents.length && item.documents.every((n: number) => input.documents[n - 1].numero === n));
      }
      return response(Object.fromEntries(payload.text.format.schema.required.map((id: string) =>
        [id, cell(id !== ids[1] && (calls === 2 || id !== ids[0]),input.copieEleve[id])])));
    };
    const reviews = await analyzeSectionBBatch(initial, "test", env, mock);
    const corrections = finishSectionBBatch(draft, ids, reviews);
    const restored = restoreSectionBCorrectionProgress(JSON.parse(JSON.stringify(corrections)), true, answers);
    assert.deepEqual(restored.corrections, corrections);
    const second = { ...restored, answers: { ...answers, object: " première    réponse " } as Record<string, string> };
    assert.equal(sectionBProgress(template, second).count, 0);
    second.answers.object = "Autre réponse";
    assert.equal(sectionBProgress(template, second).count, 1);
    assert.equal(submissionFor(template, second), null);
    second.answers[ids[1]] = "Autre tentative";
    const retry = submissionFor(template, second)!;
    assert.equal(retry.round, 2);
    assert.deepEqual(Object.keys(retry.answers), ids.slice(0, 2));
    const result = await analyzeSectionBBatch(retry, "test", env, mock);
    const final = finishSectionBBatch(second, Object.keys(retry.answers), result);
    assert.equal(calls, 2);
    assert.equal(final[ids[1]].retryUsed, true);
    assert.equal(final[ids[1]].review?.correct, false);
    assert.equal(final.object.review?.correct, true);
    assert.deepEqual(final[ids[2]], corrections[ids[2]]);
    assert.equal(submissionFor(template, { ...second, corrections: final }), null);
    const selfCheck = finishSectionBBatch(second, Object.keys(retry.answers), null);
    assert.equal(selfCheck[ids[2]].review?.correct, true);
    assert.equal(selfCheck.object.selfCheck, true);
    assert.equal(sectionBProgress(template, { ...second, corrections: selfCheck }).complete, true);
  });
}

test("une panne ou une réponse tronquée ne consomme pas la tentative et le corrigé reste neutre", async () => {
  const answers = Object.fromEntries(Object.keys(SECTION_B_ACCEPTED_ANSWERS.boers).map(id => [id, "exemple"]));
  const draft = { submitted: false, answers };
  const request = submissionFor("boers", draft)!;
  assert.equal(validBatch({ ...request, answers: { object: "exemple" } }), false);
  assert.equal(validBatch({ ...request, answers: { ...answers, object: " " } }), false);
  assert.equal(validBatch({ ...request, answers: { ...answers, autre: "test" } }), false);
  await assert.rejects(analyzeSectionBBatch(request, "test", env, async () => new Response(null, {status: 503})));
  await assert.rejects(analyzeSectionBBatch(request, "test", env, async () => response({ object: cell(true) })));
  assert.deepEqual(submissionFor("boers", draft), request);
  const manual = finishSectionBBatch(draft, Object.keys(answers), null);
  const restored = restoreSectionBCorrectionProgress(manual, true, answers);
  assert.equal(checkedReview("boers", "object", restored.corrections.object, answers), null);
  assert.equal(sectionBProgress("boers", { ...restored, answers }).selfCheck, true);
  assert.equal(submissionFor("boers", { ...restored, answers }), null);
});

test("une précision corrigée garde le contexte de sa case centrale sans la recorriger", async () => {
  for (const [template, central, detail, value, hint] of [
    ["premiere-guerre-mondiale", "finance", "participation", "Impôt sur le revenu", /contribuables/],
    ["migrations", "transatlantic", "famine", "Écosse", /pays/],
  ] as const) {
    const ids = Object.keys(SECTION_B_ACCEPTED_ANSWERS[template]);
    const answers = Object.fromEntries(ids.map(id => [id, id === central ? value : "texte"]));
    const reviews = Object.fromEntries(ids.map(id => [id, {correct: id !== detail, elements: [], message: ""}]));
    const corrections = finishSectionBBatch({ submitted: false, answers }, ids, reviews);
    const retry = submissionFor(template, { answers: { ...answers, [detail]: "essai" }, submitted: true, corrections })!;
    assert.deepEqual(retry.context, { [central]: value });
    assert.deepEqual(Object.keys(retry.answers), [detail]);
    await analyzeSectionBBatch(retry, "test", env, async (_, init) => {
      const input = JSON.parse(JSON.parse(String(init?.body)).input);
      assert.match(input.cases[0].piste, hint);
      return response({ [detail]: cell(true, "essai") });
    });
  }
});

test("les indices ne demandent pas de lire un nom absent de la carte et gardent le bon élément", async () => {
  const answers = Object.fromEntries(Object.keys(SECTION_B_ACCEPTED_ANSWERS.migrations).map(id => [id, "exemple"]));
  answers.us_causes = "Des dettes et le manque de neige";
  const cells = Object.fromEntries(Object.keys(answers).map(id => [id, cell(true,answers[id])]));
  cells.us_destination = { ...cell(false), indice: "Lis la légende du document 2 ?" };
  cells.us_causes = { ...cell(false), indice: "Que dit le document 9 ?", juste: "Des dettes", erreur: "le manque de neige" };
  const reviews = await analyzeSectionBBatch({ template: "migrations", answers, round: 1 }, "test", env, async () => response(cells));
  assert.match(reviews.us_destination.message, /appris en classe/);
  assert.match(reviews.us_causes.message, /document 5/);
  assert.deepEqual(reviews.us_causes.elements.map(e => [e.quote, e.correct]), [["Des dettes", true], ["le manque de neige", false]]);
});

test("une idée à conserver ne valide pas une case incomplète et seul l’objet reçoit un point partiel", async () => {
  const template = "premiere-guerre-mondiale";
  const ids = Object.keys(SECTION_B_ACCEPTED_ANSWERS[template]);
  const answers = Object.fromEntries(ids.map(id => [id, "texte"]));
  answers.object = "La guerre contre l’Allemagne";
  answers.tension = "Ça crée des conflits au Canada.";
  answers.recruitment = "La conscription est volontaire.";
  const draft = { submitted: false, answers };
  const cells = Object.fromEntries(ids.map(id => [id, cell(true,answers[id])]));
  cells.object = { ...cell(false), controle: "manque", verdict: "incomplet", juste: "" };
  cells.tension = { ...cell(false), controle: "manque", verdict: "incomplet", juste: "des conflits", erreur: "au Canada" };
  cells.recruitment = { ...cell(false), erreur: answers.recruitment };
  const reviews = await analyzeSectionBBatch(submissionFor(template, draft)!, "test", env, async () => response(cells));
  assert.equal(reviews.tension.correct, false);
  assert.equal(objectPoints("tension", reviews.tension), null);
  assert.equal(objectPoints("object", reviews.object), 1);
  assert.equal(objectPoints("object", null), null);
  assert.equal(objectPoints("object", { ...reviews.object, verdict: "errone", correct: false }), 0);
  assert.deepEqual(reviews.tension.elements.map(e => [e.correct, e.quote]), [[true, "des conflits"], [false, ""]]);
  assert.match(reviews.tension.message, /document 4/);
  assert.deepEqual(reviews.object.elements.map(e => e.quote), [answers.object, ""]);
  assert.deepEqual(reviews.recruitment.elements.map(e => e.quote), ["conscription", "volontaire"]);
  const first = finishSectionBBatch(draft, ids, reviews);
  const saved = restoreSectionBCorrectionProgress(JSON.parse(JSON.stringify(first)), true, answers);
  const second = { ...saved, answers };
  assert.equal(saved.corrections.object.review?.verdict, "incomplet");
  assert.deepEqual(new Set(sectionBProgress(template, second).pending), new Set(["object", "tension", "recruitment"]));
  assert.equal(submissionFor(template, second), null);
  answers.object = "La Grande Guerre";
  answers.tension = "Les tensions s’accentuent entre les Canadiens français et les Canadiens anglais.";
  answers.recruitment = "Le service militaire obligatoire";
  const retry = submissionFor(template, second)!;
  const final = await analyzeSectionBBatch(retry, "test", env, async () => response({object: cell(true,answers.object), tension: cell(true,answers.tension), recruitment: cell(true,answers.recruitment)}));
  assert.equal(objectPoints("object", final.object), 2);
  assert.equal(sectionBProgress(template, { ...second, corrections: finishSectionBBatch(second, Object.keys(retry.answers), final) }).allCorrect, true);
});

test("une réponse incomplète au deuxième tour reste incomplète et épuise la reprise", async () => {
  const template = "boers";
  const answers = { ideologies: "L’impérialisme" };
  const result = await analyzeSectionBBatch({ template, round: 2, answers }, "test", env, async () =>
    response({ ideologies: { ...cell(false), controle: "manque", verdict: "incomplet", juste: "L’impérialisme", indice: "Quel autre courant ?" } }));
  const entry = finishSectionBBatch({ submitted: true, answers }, ["ideologies"], result).ideologies;
  assert.equal(entry.retryUsed, true);
  assert.equal(entry.review?.correct, false);
  assert.equal(entry.review?.message, "");
  assert.equal(entry.review?.verdict, "incomplet");
});

test("une ambiguïté conserve l’essai, un indice fermé ou un numéro inventé ne passe pas", async () => {
  const answers = { tension: "Eux et les autres" };
  const result = await analyzeSectionBBatch({ template: "premiere-guerre-mondiale", round: 2, answers }, "test", env, async () =>
    response({ tension: { ...cell(false), controle: "doute", verdict: "ambigu", indice: "Est-ce le document 32 ?" } }));
  const entry = finishSectionBBatch({ submitted: true, answers }, ["tension"], result).tension;
  assert.equal(entry.retryUsed, false);
  assert.equal(entry.review?.clarify, true);
  assert.match(entry.review!.message, /document 4/);
  assert.equal(objectPoints("object",entry.review!),null);
});

test("classement séparé des réponses, selon les numéros visibles du dossier", () => {
  const ordered = sectionBReadingOrder("politique-nationale",POLITIQUE_NATIONALE_DOCUMENTS);
  const r = readingResult("politique-nationale",ordered,{1:"direct",3:"exclude",9:"direct"});
  assert.deepEqual([r.correct,r.skipped],[1,7]);
  assert.deepEqual(r.errors.map(e=>[e.number,e.label]),[[3,"À écarter"],[9,"Utile"]]);
});

test("une proposition du corrigé ne remplace jamais la copie de l’élève", async()=>{
  const req = { template:"deuxieme-industrialisation",round:2,answers:{metal:"l’or",market:"Le Royaume-Uni"} } as const;
  await assert.rejects(analyzeSectionBBatch(req,"test",env,async()=>response({metal:cell(true,"aluminium"),market:cell(true,"États-Unis")})),/invalid_cell/);
  const result=await analyzeSectionBBatch(req,"test",env,async()=>response({metal:cell(true,"l’or"),market:cell(true,"Le Royaume-Uni")}));
  assert.equal(result.metal.verdict,"errone");
  assert.equal(result.market.verdict,"errone");
});

test("un indice sur le métal ne révèle pas son nom",async()=>{
  const result=await analyzeSectionBBatch({template:"deuxieme-industrialisation",round:2,answers:{metal:"fer"}},"test",env,
    async()=>response({metal:{...cell(false),indice:"Document 8 — Quel métal est obtenu à partir de l’oxyde d’aluminium ?"}}));
  assert.doesNotMatch(result.metal.message,/aluminium/i);
  assert.match(result.metal.message,/document 8/);
});

test("un refus incohérent préserve la reprise sans deuxième appel", async () => {
  const answers = { tension: "Ça les divise" };
  let calls = 0;
  const result = await analyzeSectionBBatch({ template: "premiere-guerre-mondiale", round: 2, answers }, "test", env, async () => {
    calls++;
    return response({ tension: { ...cell(false), controle: "equivalent", indice: "Quel autre conflit ?" } });
  });
  const entry = finishSectionBBatch({submitted:true, answers}, ["tension"], result).tension;
  assert.equal(calls, 1);
  assert.equal(entry.retryUsed, false);
  assert.equal(entry.review?.clarify, true);
  assert.doesNotMatch(entry.review!.message, /autre conflit/);
});

test("une variante complète du corrigé ne peut pas être refusée sur la forme", async () => {
  const answers = { metal: "Ils fabriquent de l’alu." };
  const result = await analyzeSectionBBatch({ template: "deuxieme-industrialisation", round: 2, answers }, "test", env, async () =>
    response({metal: cell(false)}));
  assert.equal(result.metal.correct,true);
  assert.equal(result.metal.message,"");
});

test("B — une seule requête pour plusieurs cases, sans confondre les montants de la même source", async()=>{
  const answers={finance:"Les emprunts de la Victoire totalisent 756 milliards de dollars.",fundingUse:"L’entretien des troupes, parmi les 875 millions de dollars dépensés."};
  let calls=0;
  const reviews=await analyzeSectionBBatch({template:"premiere-guerre-mondiale",round:2,answers},"test",env,async()=>{
    calls++;
    return response({
      finance:{...cell(true,"Les emprunts de la Victoire"),donnees:[{document:5,nature:"montant",eleve:"756 milliards de dollars",source:"756 millions de dollars"}]},
      fundingUse:{...cell(true,answers.fundingUse),donnees:[{document:5,nature:"montant",eleve:"875 millions de dollars",source:"875 millions de dollars"}]},
    });
  });
  assert.equal(calls,1);
  assert.equal(reviews.fundingUse.correct,true);
  assert.deepEqual(reviews.finance.elements.map(e=>[e.correct,e.quote]),[[true,"Les emprunts de la Victoire"],[false,"milliards"]]);
  assert.match(reviews.finance.message,/Document 5.*grandeur/);
  assert.doesNotMatch(reviews.finance.message,/millions|756/);
});

test("B — vérifier les tableaux et les pourcentages uniquement dans le document autorisé",async()=>{
  const graded=async(template:SectionBTemplate,id:string,answer:string,document:number,nature:string,eleve:string,source:string)=>{
    const result=await analyzeSectionBBatch({template,round:2,answers:{[id]:answer}},"test",env,async()=>response({
      [id]:{...cell(true,answer),donnees:[{document,nature,eleve,source}]}
    }));
    return result[id];
  };
  const tariff=await graded("politique-nationale","tariff","Des droits de douane de 70 % sur les meubles",2,"pourcentage","70 %","35 %");
  assert.match(tariff.message,/Document 2.*pourcentage/);
  assert.equal(tariff.elements[0].quote,"70 %");
  const market=await graded("deuxieme-industrialisation","market","États-Unis, 174 800 tonnes",9,"quantite","174 800 tonnes","1 748 000");
  assert.match(market.message,/Document 9.*quantité/);
  for(const [doc,source] of [[6,"25 %"],[5,"30 %"]] as const){
    const review=await graded("premiere-guerre-mondiale","finance","L’impôt sur le revenu à 1 %",doc,"pourcentage","1 %",source);
    assert.equal(review.correct,true);
  }
});

test("B — le dossier permet de repérer une échelle fausse même sans paire renvoyée",async()=>{
  for (const [amount,correct] of [["756 milliards de dollars",false],["756 millions de dollars",true],["0,756 milliard de dollars",true]] as const) {
    const answers = { finance:"Le gouvernement emprunte "+amount+" à la population." };
    const result=await analyzeSectionBBatch({template:"premiere-guerre-mondiale",round:2,answers},"test",env,
      async()=>response({finance:cell(true,answers.finance)}));
    assert.equal(result.finance.correct,correct);
  }
});

test("B — distinguer absence de réponse, courant manquant et donnée secondaire inexacte", async () => {
  const result = await analyzeSectionBBatch({ template:"boers", round:2, answers:{ object:"Je ne sais pas.", ideologies:"les impérialistes" } },
    "test",env,async()=>response({
      object:{...cell(false),controle:"manque"},
      ideologies:{...cell(false),controle:"manque",verdict:"incomplet",juste:"les impérialistes"},
    }));
  assert.equal(result.object.verdict,"errone");
  assert.match(result.object.message,/document 6/);
  assert.match(result.ideologies.message,/document 8/);
  assert.doesNotMatch(result.ideologies.message,/nationalis/i);
  const answers={finance:"Les emprunts de la Victoire totalisent 756 milliards de dollars."};
  const graded=await analyzeSectionBBatch({template:"premiere-guerre-mondiale",round:2,answers},"test",env,async()=>response({
    finance:{...cell(true,"Les emprunts de la Victoire"),donnees:[{document:5,nature:"montant",eleve:"756 milliards de dollars",source:"756 millions de dollars"}]}
  }));
  assert.equal(graded.finance.verdict,"incomplet");
  assert.equal(graded.finance.correct,false);
});

test("B — en reprise, un exemple de réponse ne doit pas contredire une précision acquise", async () => {
  const result=await analyzeSectionBBatch({template:"premiere-guerre-mondiale",round:2,
    answers:{finance:"Les emprunts de guerre."},context:{participation:"Payer son impôt sur le revenu."}},
    "test",env,async()=>response({finance:{...cell(false),indice:"Quel financement correspond au geste déjà validé ?"}}));
  assert.equal(result.finance.correct,false);
});

test("B — l’indice demande le conflit sans le nommer et cible seulement la quantité fausse", async () => {
  const boers = await analyzeSectionBBatch({template:"boers",round:2,answers:{object:"Une guerre en Afrique"}},
    "test",env,async()=>response({object:{...cell(false),indice:"Document 6 — Quel conflit oppose les Britanniques aux Boers ?"}}));
  assert.doesNotMatch(boers.object.message,/Boer/i);
  assert.match(boers.object.message,/document 6/);
  const market = await analyzeSectionBBatch({template:"deuxieme-industrialisation",round:2,answers:{market:"États-Unis, 148 000 tonnes"}},
    "test",env,async()=>response({market:{...cell(false),juste:"États-Unis",erreur:"148 000 tonnes",indice:"Quel pays est en tête ?"}}));
  assert.match(market.market.message,/quantité.*document 9/);
  assert.doesNotMatch(market.market.message,/Quel pays/);
});

test("B — même équivalence pour le clergé catholique dans la grille et dans le schéma", async () => {
  const answers = {object:"le clergé catholique"};
  const result=await analyzeSectionBBatch({template:"eglise-catholique",round:2,answers},"test",env,async()=>response({
    object:{...cell(false),controle:"manque",verdict:"incomplet",juste:answers.object}
  }));
  assert.equal(result.object.verdict, "juste");
});
