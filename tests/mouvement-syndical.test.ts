import assert from "node:assert/strict";
import test from "node:test";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { partHint, sectionAGuide } from "../lib/pedagogical-reference/section-a/index.ts";
import { sectionARubric } from "../lib/student-learning-session/section-a-rubrics.ts";

const id = "question:mouvement-syndical:regroupement-travailleurs";

test("Mouvement syndical — une seule raison suffit et la grille ne révèle aucun exemple", () => {
  const { questions: [question], documents } = createCatalogLearningSessionQuestions([id]);
  const q = createPedagogicalQuestionDefinition(question, "mouvement-syndical", "Mouvement syndical", documents);
  assert.equal(q.primaryOperationId, "causes_and_consequences");
  assert.deepEqual(q.documentIds, ["MS-DEFILE-1903", "MS-HORAIRES-1909"]);
  const { approvedDocuments, evaluationGuide } = q.evaluationContext!;
  assert.equal(approvedDocuments[0].reading?.kind, "historical_image");
  assert.match(approvedDocuments[0].content, /fête du Travail.*Sainte-Catherine/i);
  assert.match(documents[0].sourceLabel ?? "", /B-96-b/);
  assert.match(documents[0].rightsLabel ?? "", /domaine public/);
  assert.match(approvedDocuments[1].content, /moins de 18 ans.*6 h 15.*60 heures ou plus/);
  assert.match(evaluationGuide!.expectedAnswer, /Une seule raison.*salaire.*moins longtemps/);
  assert.equal(sectionAGuide(id)?.length, 1);
  assert.match(partHint(id, q.documentIds, 0, 1)!.text, /^Qu’espèrent obtenir/);
  assert.match(partHint(id, q.documentIds, 0, 2)!.text, /^Document 1 — Quel avantage.*ensemble à leur employeur\?$/);
  assert.deepEqual(sectionARubric(id)?.map(c => c.points), [2, 1, 0]);
  for (const c of sectionARubric(id)!) assert.doesNotMatch(c.criterion, /heures|salaire|conditions de travail|droits/i);
});

test("Mouvement syndical — comparer les organisations sur un même aspect, sans juger les croyances individuelles", () => {
  const comparison = "question:mouvement-syndical:principes-syndicats";
  const { questions: [question], documents } = createCatalogLearningSessionQuestions([comparison]);
  const q = createPedagogicalQuestionDefinition(question, "mouvement-syndical", "Mouvement syndical", documents);
  assert.equal(q.primaryOperationId, "differences_and_similarities");
  assert.deepEqual(q.documentIds, ["MS-VIE-1927", "MS-CTCC-1923"]);
  assert.match(q.evaluationContext!.approvedDocuments[1].content, /aumônier.*pas le droit de vote.*peut exiger/);
  assert.equal(documents[1].dateLabel, "1923");
  assert.equal(sectionAGuide(comparison)?.length, 2);
  assert.match(partHint(comparison, q.documentIds, 0, 2)!.text, /^Document 1 — .*règlements/);
  assert.match(partHint(comparison, q.documentIds, 1, 2)!.text, /^Document 2 — .*Confédération/);
  assert.match(q.evaluationContext!.evaluationGuide!.expectedAnswer, /contraste clair suffit, même implicite/);
  assert.deepEqual(sectionARubric(comparison)?.map(c => c.points), [2, 1, 0]);
  for (const c of sectionARubric(comparison)!) assert.doesNotMatch(c.criterion, /laïque|neutre|pape|Église/iu);
});

test("Mouvement syndical — repérer une continuité malgré les fluctuations des estimations", () => {
  const continuity = "question:mouvement-syndical:continuite-internationaux";
  const { questions: [question], documents } = createCatalogLearningSessionQuestions([continuity]);
  const q = createPedagogicalQuestionDefinition(question, "mouvement-syndical", "Mouvement syndical", documents);
  assert.equal(q.primaryOperationId, "changes_and_continuities");
  assert.deepEqual(q.documentIds, ["MS-PROPORTIONS"]);
  const { approvedDocuments, evaluationGuide } = q.evaluationContext!;
  assert.match(approvedDocuments[0].content, /estimations[\s\S]*1911.*79 %[\s\S]*1921.*56 %[\s\S]*1931.*76 %/);
  assert.match(evaluationGuide!.expectedAnswer, /majorité des travailleurs syndiqués/);
  assert.equal(sectionAGuide(continuity)?.length, 1);
  assert.doesNotMatch(partHint(continuity, q.documentIds, 0, 1)!.text, /majorité|moitié|50/);
  assert.match(partHint(continuity, q.documentIds, 0, 2)!.text, /50 %/);
  assert.deepEqual(sectionARubric(continuity)?.map(c => c.points), [2, 1, 0]);
  for (const c of sectionARubric(continuity)!) assert.doesNotMatch(c.criterion, /majorit|moitié|50|international/iu);
});

test("Mouvement syndical — relier la grève à son effet sur l’employeur sans présumer de son issue", () => {
  const strike = "question:mouvement-syndical:pression-greve";
  const { questions: [question], documents } = createCatalogLearningSessionQuestions([strike]);
  const q = createPedagogicalQuestionDefinition(question, "mouvement-syndical", "Mouvement syndical", documents);
  assert.equal(q.primaryOperationId, "causes_and_consequences");
  assert.deepEqual(q.documentIds, ["MS-GREVE-1908", "MS-COMMANDES-1908"]);
  const { approvedDocuments, evaluationGuide } = q.evaluationContext!;
  assert.match(approvedDocuments[0].content, /Valleyfield.*ferme alors la filature/);
  assert.match(approvedDocuments[1].content, /septembre 1907.*commandes.*juin 1908/);
  assert.match(evaluationGuide!.expectedAnswer, /risque.*négocier/);
  assert.match(approvedDocuments[1].content, /\[Pour satisfaire nos clients,\]/);
  assert.match(partHint(strike, q.documentIds, 0, 2)!.text, /^Document 2 — Que risque l’entreprise.*commandes de ses clients\?$/);
  assert.deepEqual(sectionARubric(strike)?.map(c => c.points), [2, 1, 0]);
  for (const c of sectionARubric(strike)!) assert.doesNotMatch(c.criterion, /livr|perte|commandes|production|négoci/iu);
});

test("Salaires — comparer les bénéficiaires des lois sans confondre loi et commission", () => {
  const id = "question:mouvement-syndical:salaires-1919-1937";
  const { questions: [question], documents } = createCatalogLearningSessionQuestions([id]);
  const q = createPedagogicalQuestionDefinition(question, "mouvement-syndical", "Mouvement syndical", documents);
  assert.equal(q.primaryOperationId, "changes_and_continuities");
  assert.deepEqual(q.documentIds, ["MS-SALAIRE-1919", "MS-SALAIRE-1937"]);
  assert.match(q.questionPrompt ?? "", /personnes protégées par les lois sur le salaire minimum au Québec entre 1919 et 1937/);
  const [first, second] = q.evaluationContext!.approvedDocuments;
  assert.match(first.content, /Si elle juge les salaires versés dans une usine insuffisants[\s\S]*salaire minimum des femmes[\s\S]*entre en vigueur en 1919.*commission.*1925/);
  assert.match(second.content, /salaire inférieur[\s\S]*Le terme « salarié »[\s\S]*femme ou d’un homme[\s\S]*exclues/);
  assert.doesNotMatch(second.content, /désormais|s’étend|1919|même salaire/iu);
  assert.equal(sectionAGuide(id)?.length, 1);
  assert.match(partHint(id, q.documentIds, 0, 2)!.text, /définition de « salarié »/);
  assert.deepEqual(sectionARubric(id)?.map(c => c.points), [2, 1, 0]);
  for (const c of sectionARubric(id)!) assert.doesNotMatch(c.criterion, /femme|homme|sexe|extension|élargi/iu);
});

test("Accidents du travail — comparer les conditions d’indemnisation sans révéler le changement", () => {
  const id = "question:mouvement-syndical:accidents-travail-1909";
  const { questions: [question], documents } = createCatalogLearningSessionQuestions([id]);
  const q = createPedagogicalQuestionDefinition(question, "mouvement-syndical", "Mouvement syndical", documents);
  assert.equal(q.primaryOperationId, "changes_and_continuities");
  assert.deepEqual(q.documentIds, ["MS-GREAVES", "MS-ACCIDENTS-1909"]);
  assert.match(q.questionPrompt ?? "", /Quel changement la loi de 1909 apporte-t-elle aux conditions.*indemnité après/);
  assert.equal(question.vocabularyNote, undefined);
  const first = documents.find(doc => doc.id === "MS-GREAVES")!.content;
  assert.ok(first.kind === "historical_excerpt");
  assert.match(first.excerpt, /indemnité\*/);
  assert.match(first.vocabularyNote ?? "", /^\* Indemnité — Somme d’argent.*compenser/);
  assert.doesNotMatch(first.vocabularyNote!, /faute|prouv|employeur/);
  assert.doesNotMatch(first.excerpt, /faute de son employeur/);
  assert.match(first.contextNote ?? "", /faute de son employeur/);
  const [testimony, law] = q.evaluationContext!.approvedDocuments;
  assert.match(testimony.content, /travail pour deux hommes[\s\S]*aucune indemnité[\s\S]*faute de son employeur/);
  assert.match(law.content, /visé par la loi[\s\S]*à l’occasion de son travail[\s\S]*droit à une indemnité/);
  assert.doesNotMatch(law.content, /sans (devoir )?prouver|faute de l’employeur/iu);
  assert.equal(sectionAGuide(id)?.length, 1);
  assert.match(partHint(id, q.documentIds, 0, 2)!.text, /^Documents 1, 2 — .*condition/);
  assert.deepEqual(sectionARubric(id)?.map(c => c.points), [2, 1, 0]);
  for (const c of sectionARubric(id)!) assert.doesNotMatch(c.criterion, /indemni|employeur|prouv|faute|responsab/iu);
});

test("Crise des années 1930 — expliquer un frein à la mobilisation à partir de deux documents", () => {
  const id = "question:mouvement-syndical:mobilisation-crise-1930";
  const { questions: [question], documents } = createCatalogLearningSessionQuestions([id]);
  const q = createPedagogicalQuestionDefinition(question, "mouvement-syndical", "Mouvement syndical", documents);
  assert.equal(q.primaryOperationId, "causes_and_consequences");
  assert.deepEqual(q.documentIds, ["MS-CHOMAGE", "MS-QUAIS-1937"]);
  assert.match(q.questionPrompt ?? "", /faire grève durant la crise économique des années 1930/);
  const [table, article] = q.evaluationContext!.approvedDocuments;
  assert.match(table.content, /syndiqués au chômage\* en juin/);
  assert.match(table.content, /\*\sUne personne est au chômage.*cherche du travail/);
  assert.match(table.content, /Québec.*Ontario[\s\S]*1929.*2,9.*2,5[\s\S]*1932.*27,1.*23,4[\s\S]*1937.*15,3.*7,6/);
  assert.match(article.content, /Des hommes à la recherche d’un emploi[\s\S]*Toronto et de Hamilton[\s\S]*25 hommes/);
  assert.doesNotMatch(article.content, /chômage|chômeurs|perdre leur emploi|peur|hésitent/iu);
  assert.equal(sectionAGuide(id)?.length, 1);
  assert.match(partHint(id, q.documentIds, 0, 2)!.text, /^Documents 1, 2 — .*que risque un gréviste/);
  assert.deepEqual(sectionARubric(id)?.map(c => c.points), [2, 1, 0]);
  for (const c of sectionARubric(id)!) assert.doesNotMatch(c.criterion, /chôm|remplac|perdre|emploi|peur|briseurs|embauch/iu);
});

test("Arvida — expliquer l’urgence sans affirmer que les usines d’avions ont cessé de produire", () => {
  const id = "question:mouvement-syndical:arvida-1941";
  const { questions: [question], documents } = createCatalogLearningSessionQuestions([id]);
  const q = createPedagogicalQuestionDefinition(question, "mouvement-syndical", "Mouvement syndical", documents);
  assert.equal(q.primaryOperationId, "causes_and_consequences");
  assert.deepEqual(q.documentIds, ["MS-ARVIDA-1943", "MS-HOWE-1941"]);
  const { approvedDocuments } = q.evaluationContext!;
  assert.equal(approvedDocuments.length, 2);
  assert.equal(approvedDocuments[0].reading?.kind, "historical_image");
  assert.match(approvedDocuments[0].content, /lingots d’aluminium/);
  assert.match(approvedDocuments[1].content, /milliers de tonnes[\s\S]*soldats/);
  assert.match(approvedDocuments[0].content, /Au plus fort de la Seconde Guerre mondiale.*jusqu’à 90\s*% de l’aluminium.*avions du Commonwealth/);
  assert.match(approvedDocuments[1].content, /24 juillet 1941[\s\S]*perte de plusieurs milliers de tonnes d’aluminium[\s\S]*27 juillet/);
  assert.doesNotMatch(approvedDocuments[1].content, /avion|effort de guerre|production de guerre/i);
  assert.equal(sectionAGuide(id)?.length, 1);
  assert.match(partHint(id, q.documentIds, 0, 2)!.text, /^Document 1 — .*quelle production risque/);
  assert.deepEqual(sectionARubric(id)?.map(c => c.points), [2, 1, 0]);
  for (const c of sectionARubric(id)!) assert.doesNotMatch(c.criterion, /avion|métal|militaire|guerre|production/iu);
});

test("Midinettes — distinguer la demande de discussion et la signature du contrat", () => {
  const id = "question:mouvement-syndical:causalite-midinettes-1937";
  const { questions: [question], documents } = createCatalogLearningSessionQuestions([id]);
  const q = createPedagogicalQuestionDefinition(question, "mouvement-syndical", "Mouvement syndical", documents);
  assert.equal(q.primaryOperationId, "causal_connections");
  assert.deepEqual(q.documentIds, ["MS-MIDINETTES-1937", "MS-ENTENTE-1937", "MS-ATELIERS-1937"]);
  const { approvedDocuments, evaluationGuide } = q.evaluationContext!;
  assert.equal(approvedDocuments[0].reading?.kind, "historical_image");
  assert.match(approvedDocuments[0].content, /production s’arrête dans de nombreux ateliers/);
  assert.equal(documents[1].dateLabel, "16 avril 1937");
  assert.equal(documents[1].publicationLabel, "Le Droit");
  assert.match(approvedDocuments[1].content.replace(/\s+/g, " "), /conflit réglé.*quinzaine de fabricants.*discuter.*\[Le 10 mai.*contrat/);
  assert.doesNotMatch(approvedDocuments[1].content, /pression|pertes|tort considérable/);
  assert.match(approvedDocuments[2].content.replace(/\s+/g, " "), /55 h.*44 h.*12,50.*16/);
  assert.match(evaluationGuide!.expectedAnswer, /Une seule condition suffit/);
  assert.equal(sectionAGuide(id)?.length, 3);
  assert.match(partHint(id, q.documentIds, 0, 2)!.text, /^Document 3 —/);
  assert.match(partHint(id, q.documentIds, 1, 2)!.text, /^Documents 3, 1 —/);
  assert.match(partHint(id, q.documentIds, 2, 2)!.text, /^Documents 1, 2 — .*employeurs/);
  assert.deepEqual(sectionARubric(id)?.map(c => c.points), [3, 2, 1, 0]);
});

test("Dominion Textile — comparer la correspondance de janvier, distinguer le chantier de Magog de la grève", () => {
  const id = "question:mouvement-syndical:dominion-textile-1937";
  const { questions: [question], documents } = createCatalogLearningSessionQuestions([id]);
  const q = createPedagogicalQuestionDefinition(question, "mouvement-syndical", "Mouvement syndical", documents);
  assert.equal(q.primaryOperationId, "differences_and_similarities");
  assert.deepEqual(q.documentIds, ["MS-DEMANDE-1937", "MS-REPONSE-1937", "MS-MAGOG-1927"]);
  const { approvedDocuments, evaluationGuide } = q.evaluationContext!;
  assert.match(approvedDocuments[0].content, /au nom des ouvriers/);
  assert.match(approvedDocuments[1].content, /concurrence étrangère.*changements technologiques.*directement avec ses employés/);
  assert.doesNotMatch(approvedDocuments[1].content, /sans qu’une autre organisation/);
  assert.equal(approvedDocuments[2].reading?.kind, "historical_image");
  assert.match(approvedDocuments[2].content, /1927.*Magog.*août 1937/);
  assert.match(evaluationGuide!.expectedAnswer, /Un seul enjeu précis suffit/);
  assert.equal(sectionAGuide(id)?.length, 1);
  assert.match(partHint(id, q.documentIds, 0, 2)!.text, /^Documents 1, 2 — .*au nom des ouvriers.*directement avec ses employés/);
  assert.deepEqual(sectionARubric(id)?.map(c => c.points), [2, 1, 0]);
  for (const c of sectionARubric(id)!) assert.doesNotMatch(c.criterion, /négoci|convention|syndicat|représent/iu);
});

test("Mouvement syndical — déduire un objectif de l’Église sans exiger de chiffre", () => {
  const objective = "question:mouvement-syndical:objectif-eglise";
  const { questions: [question], documents } = createCatalogLearningSessionQuestions([objective]);
  const q = createPedagogicalQuestionDefinition(question, "mouvement-syndical", "Mouvement syndical", documents);
  assert.equal(q.primaryOperationId, "causes_and_consequences");
  assert.deepEqual(q.documentIds, ["MS-INTERNATIONAUX", "MS-BRUCHESI"]);
  assert.match(q.evaluationContext!.approvedDocuments[0].content, /1901.*74.*6 000[\s\S]*1921.*334.*55 000/);
  assert.match(q.evaluationContext!.approvedDocuments[1].content, /religion et la morale/);
  assert.match(q.evaluationContext!.approvedDocuments[0].content, /Les syndicats internationaux présents au Québec sont généralement indépendants des autorités religieuses\./);
  assert.match(q.evaluationContext!.approvedDocuments[1].content, /neutres \(comme les syndicats internationaux\)/);
  assert.equal(sectionAGuide(objective)?.length, 1);
  assert.match(partHint(objective, q.documentIds, 0, 2)!.text, /^Document 2 — .*éviter l’Église/);
  assert.deepEqual(sectionARubric(objective)?.map(c => c.points), [2, 1, 0]);
  for (const c of sectionARubric(objective)!) assert.doesNotMatch(c.criterion, /influence|foi|neutre|international/iu);
});

test("Relations ouvrières — l’élève déduit une conséquence, sans indice dans la grille", () => {
  const id = "question:mouvement-syndical:relations-ouvrieres-1944";
  const { questions: [question], documents } = createCatalogLearningSessionQuestions([id]);
  const q = createPedagogicalQuestionDefinition(question, "mouvement-syndical", "Mouvement syndical", documents);
  assert.equal(q.primaryOperationId, "causes_and_consequences");
  assert.deepEqual(q.documentIds, ["MS-COUTURIERES-1937", "MS-RELATIONS-1944"]);
  const { approvedDocuments, evaluationGuide } = q.evaluationContext!;
  assert.match(approvedDocuments[0].content, /Montréal.*couturières.*refusent de reconnaître le syndicat/);
  assert.doesNotMatch(JSON.stringify(documents), /Dominion Textile|MS-REPONSE-1937/);
  assert.match(approvedDocuments[1].content, /rencontre.*négocier de bonne foi.*amende/);
  const law = documents[1].content;
  assert.ok(law.kind === "historical_excerpt");
  assert.match(law.vocabularyNote ?? "", /essayer de s’entendre.*salaires.*horaires/);
  for (const doc of documents) assert.match(doc.rightsLabel ?? "", /domaine public/);
  assert.match(evaluationGuide!.expectedAnswer, /ne garantit ni signature.*ni hausse/);
  assert.equal(sectionAGuide(id)?.length, 1);
  assert.deepEqual(sectionARubric(id)?.map(c=>c.points), [2,1,0]);
  for (const c of sectionARubric(id)!) assert.doesNotMatch(c.criterion, /salaire|amende|syndicat|négoci|collective/iu);
});
