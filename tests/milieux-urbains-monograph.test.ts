import assert from "node:assert/strict";
import test from "node:test";
import { URBAN_AREAS_HISTORICAL_RECORD as record } from "../lib/pedagogical-reference/records/milieux-urbains.ts";
import { validateHistoricalRecord } from "../lib/pedagogical-reference/historical-record.ts";
import { getSecondaryFourKnowledgeHeading } from "../lib/pedagogical-reference/secondary-four.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
import { selectRelevantMonographPassages } from "../lib/pedagogical-session-engine/openai-analyzer.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import type { LearningSessionQuestion } from "../lib/student-learning-session/types.ts";

test("Milieux urbains couvre les trois précisions de 1896-1945 et relie le contenu à ses sources", () => {
  assert.deepEqual(validateHistoricalRecord(record), {});
  assert.equal(getSecondaryFourKnowledgeHeading(record.knowledgeHeadingId)?.periodId, "1896-1945");
  const labels = ["Santé publique", "Infrastructures", "Services"];
  assert.deepEqual(record.knowledgePrecisions.map(p => p.officialLabel), labels);
  assert.deepEqual(record.expectedLearning.flatMap(o => o.knowledgeFocus), labels);
  const items = record.manual.sections.flatMap(s => [...s.paragraphs, ...(s.tables ?? []).flatMap(t => t.rows)]);
  const ids = new Set(items.map(item => item.id));
  assert.equal(ids.size, items.length);
  assert.deepEqual(new Set(record.knowledgePrecisions.flatMap(p => p.linkedStatementIds)), ids);
  for (const ref of record.sourceCatalog) {
    assert.ok(ref.url?.startsWith("https://") && ref.locator && ref.verificationStatus === "verified");
  }
  for (const id of record.relationships.flatMap(r => r.relatedKnowledgeHeadingIds)) assert.ok(getSecondaryFourKnowledgeHeading(id));
  for (const marker of record.chronologicalMarkers) assert.ok(marker.sortYear! >= 1896 && marker.sortYear! <= 1945);
});

test("l’accompagnement retrouve le bon passage et ses références pour chaque précision", () => {
  const cases = [
    ["Comment les Gouttes de lait cherchent-elles à réduire la mortalité infantile?", "Les dispensaires distribuent du lait pasteurisé aux familles.", "sante:lait"],
    ["Pourquoi Montréal construit-elle une usine de filtration à Atwater?", "La fièvre typhoïde amène Montréal à filtrer et à chlorer son eau.", "eau:atwater"],
    ["Pourquoi fréquenter les bains publics malgré l’eau courante?", "Les ménages qui n’ont pas de baignoire peuvent se laver.", "services:bains"],
    ["Quel changement observe-t-on dans le transport en commun à Québec en 1937?", "Les autobus remplacent progressivement les tramways.", "mobilite:autobus"],
  ];
  for (const [prompt, expectedAnswer, key] of cases) {
    const question: LearningSessionQuestion = {
      id: "test:milieux-urbains:" + key, type: "question_without_documents", format: "short-answer", number: 1,
      prompt, instruction: "Explique ta réponse.", primaryOperationId: "relationships_between_facts",
      intellectualOperations: [{ id: "relationships_between_facts", label: "Mettre en relation des faits" }],
      historicalKnowledgeIds: [record.knowledgeHeadingId], documentRelations: [], localHint: "", initialMessages: [],
      evaluationGuide: { expectedAnswer, commonErrors: [] },
    };
    const definition = createPedagogicalQuestionDefinition(question, record.knowledgeHeadingId, record.manual.title, []);
    assert.equal(definition.evaluationContext?.referenceMonograph.id, record.id);
    const selected = selectRelevantMonographPassages(definition);
    assert.ok(selected.some(p => p.id === "mono:milieux-urbains:" + key), prompt);
    assert.ok(selected.every(p => p.sources.length && p.sourceIds.every(id => p.sources.some(s => s.id === id))));
  }
});

test("une activité mixte conserve la référence propre à une question sur la guerre", () => {
  const { questions, documents } = createCatalogLearningSessionQuestions(["question:premiere-guerre-mondiale:travail-femmes-usines-effort-guerre"]);
  const def = createPedagogicalQuestionDefinition(questions[0], record.knowledgeHeadingId, record.manual.title, documents);
  assert.equal(def.evaluationContext?.referenceMonograph.knowledgeHeadingId, "premiere-guerre-mondiale");
});

test("l’expansion urbaine relie trois nouveaux documents à l’urbanisation et à l’habitat", () => {
  const { questions: [question], documents } = createCatalogLearningSessionQuestions(["question:milieux-urbains:causalite-expansion"]);
  assert.equal(question.primaryOperationId, "causal_connections");
  assert.equal(question.instruction.split("\n").length, 4);
  const def = createPedagogicalQuestionDefinition(question, record.knowledgeHeadingId, record.manual.title, documents);
  assert.deepEqual(def.documentIds, ["MU-ARVIDA-USINE", "MU-FAMILLES", "MU-ARVIDA-OERSTED"]);
  assert.deepEqual(def.evaluationContext?.referenceMonograph.linkedSectionIds, ["mono:milieux-urbains:urbanisation", "mono:milieux-urbains:habitat"]);
});

test("santé publique — une cause expliquée, une cour, un extrait et les taux de mortalité du rapport", () => {
  const { questions: [q], documents } = createCatalogLearningSessionQuestions(["question:milieux-urbains:maladies-infectieuses"]);
  assert.equal(q.primaryOperationId, "causes_and_consequences");
  const def = createPedagogicalQuestionDefinition(q, record.knowledgeHeadingId, record.manual.title, documents);
  assert.deepEqual(def.documentIds, ["MU-COUR-BARRE", "MU-RAPPORT-1910", "MU-MORTALITE-TUBERCULOSE"]);
  const table = documents.find(d => d.id === "MU-MORTALITE-TUBERCULOSE")!.content;
  assert.ok(table.kind === "comparison_table");
  assert.match(table.caption, /tuberculose.*1896.*1906/);
  assert.match(table.headers.join(" "), /100\s000 habitants/);
  assert.deepEqual(table.rows.map(r => [r.label, r.value]), [
    ["Milieu urbain", "298,86"], ["Milieu rural", "163,07"], ["Ensemble du Québec", "192,0"],
  ]);
  assert.deepEqual(def.evaluationContext?.referenceMonograph.linkedSectionIds, ["mono:milieux-urbains:sante", "mono:milieux-urbains:habitat"]);
  assert.match(q.evaluationGuide!.expectedAnswer, /Une seule cause expliquée suffit/);
  assert.match(q.evaluationGuide!.expectedAnswer, /Aucune donnée chiffrée n’est exigée/);
  const excerpt = documents.find(d => d.id === "MU-RAPPORT-1910")!.content;
  assert.ok(excerpt.kind === "historical_excerpt" && excerpt.adapted);
  assert.equal(excerpt.excerpt.match(/[.]/g)?.length, 3);
  assert.doesNotMatch(excerpt.excerpt, /circule difficilement|contagion|transmission|contamin/iu);
});

test("conditions sanitaires — comparer les secteurs en distinguant estimation et taux observé", () => {
  const { questions: [q], documents } = createCatalogLearningSessionQuestions(["question:milieux-urbains:conditions-sanitaires"]);
  const def = createPedagogicalQuestionDefinition(q, record.knowledgeHeadingId, record.manual.title, documents);
  assert.equal(q.primaryOperationId, "differences_and_similarities");
  assert.deepEqual(def.documentIds, ["MU-AMES-LOGEMENTS", "MU-AMES-MORTALITE"]);
  assert.deepEqual(def.evaluationContext?.referenceMonograph.linkedSectionIds, ["mono:milieux-urbains:habitat", "mono:milieux-urbains:sante"]);
  assert.match(q.evaluationGuide!.expectedAnswer, /Un seul contraste juste suffit/);
  const excerpt = documents.find(d => d.id === "MU-AMES-LOGEMENTS")!.content;
  assert.ok(excerpt.kind === "historical_excerpt" && excerpt.adapted);
  assert.match(excerpt.excerpt, /haut de la ville.*bas de la ville.*plus de la moitié/iu);
  assert.doesNotMatch(excerpt.excerpt, /ouvrier|bourgeois/iu);
  const table = documents.find(d => d.id === "MU-AMES-MORTALITE")!.content;
  assert.ok(table.kind === "comparison_table");
  assert.match(table.headers.join(" "), /1\s000 habitants/u);
  assert.deepEqual(table.rows, [
    { label: "Bas de la ville", value: "Ouvrier", secondValue: "22,25" },
    { label: "Haut de la ville", value: "Bourgeois", secondValue: "Au plus 13 (estimation)" },
  ]);
});

test("Goutte de lait — les documents montrent les moyens, l’élève déduit le but", () => {
  const { questions: [q], documents } = createCatalogLearningSessionQuestions(["question:milieux-urbains:goutte-de-lait"]);
  assert.match(q.prompt, /^Pourquoi crée-t-on .*à Montréal au début du XXᵉ siècle \?$/u);
  assert.match(q.evaluationGuide!.expectedAnswer, /parce que trop de bébés meurent/u);
  const def = createPedagogicalQuestionDefinition(q, record.knowledgeHeadingId, record.manual.title, documents);
  assert.equal(q.primaryOperationId, "causes_and_consequences");
  assert.deepEqual(def.documentIds, ["MU-DISPENSAIRE-SAINTE-JUSTINE", "MU-RAPPORT-LACHAPELLE"]);
  assert.deepEqual(def.evaluationContext?.referenceMonograph.linkedSectionIds, ["mono:milieux-urbains:sante"]);
  assert.match(q.evaluationGuide!.expectedAnswer, /réduire la mortalité infantile/);
  const photo = documents.find(d => d.id === "MU-DISPENSAIRE-SAINTE-JUSTINE")!.content;
  const report = documents.find(d => d.id === "MU-RAPPORT-LACHAPELLE")!.content;
  assert.ok(photo.kind === "historical_image" && photo.localSrc);
  assert.ok(report.kind === "historical_excerpt" && report.adapted);
  assert.equal(report.excerpt.match(/[.]/g)?.length, 4);
  assert.match(report.excerpt, /consultations.*lait.*conseils/iu);
  assert.doesNotMatch(report.excerpt + photo.visibleCaption, /mortalité|sauver|décès|survie/iu);
});

test("mortalité infantile — un facteur, deux extraits montréalais de 1914 et 1912", () => {
  const { questions: [q], documents } = createCatalogLearningSessionQuestions(["question:milieux-urbains:mortalite-infantile"]);
  const def = createPedagogicalQuestionDefinition(q, record.knowledgeHeadingId, record.manual.title, documents);
  assert.equal(q.primaryOperationId, "causes_and_consequences");
  assert.deepEqual(def.evaluationContext?.referenceMonograph.linkedSectionIds, ["mono:milieux-urbains:sante"]);
  assert.deepEqual(def.documentIds, ["MU-LAIT-1914", "MU-GUIDE-ENFANTS-1912"]);
  assert.match(q.evaluationGuide!.expectedAnswer, /Un seul facteur précis suffit/);
  const excerpt = documents.find(d => d.id === "MU-LAIT-1914")!.content;
  assert.ok(excerpt.kind === "historical_excerpt" && excerpt.adapted);
  assert.equal(excerpt.excerpt.match(/[.]/g)?.length, 4);
  assert.match(excerpt.excerpt, /quatre ou cinq heures.*ne sont pas réfrigérés.*température du lait/iu);
  assert.doesNotMatch(excerpt.excerpt, /décès|mortalité|diarrhée|bactérie|microbe|contamin/iu);
  assert.match(q.evaluationGuide!.expectedAnswer, /Accepter le lait mal conservé/);
  const guide = documents.find(d => d.id === "MU-GUIDE-ENFANTS-1912")!;
  assert.equal(guide.dateLabel, "1912");
  assert.ok(guide.content.kind === "historical_excerpt" && guide.content.adapted);
  assert.match(guide.content.excerpt, /Montréal.*diarrhée.*faire bouillir le lait.*été/iu);
  assert.doesNotMatch(guide.content.excerpt, /contamin|réfrigération|mal conservé/iu);
  assert.doesNotMatch(q.evaluationGuide!.expectedAnswer, /tableau|août|1926|entre les mois/iu);
});

test("les dossiers urbains séparent les preuves chiffrées, les extraits et les illustrations", () => {
  const ids = ["repartition-1901-1921", "croissance-villes"].map(key => "question:milieux-urbains:" + key);
  const { questions, documents } = createCatalogLearningSessionQuestions(ids);
  assert.deepEqual(questions.map(q => q.primaryOperationId), ["changes_and_continuities", "causes_and_consequences"]);
  const [change, cause] = questions.map(q => createPedagogicalQuestionDefinition(q, record.knowledgeHeadingId, record.manual.title, documents));
  assert.deepEqual(change.documentIds, ["MU-RECENSEMENTS", "MU-MONTREAL-1902"]);
  assert.deepEqual(cause.documentIds, ["MU-CAMPAGNES", "MU-IMMIGRATION", "MU-VALLEYFIELD"]);
  assert.match(questions[1].prompt, /Explique deux causes/);
  assert.match(questions[1].evaluationGuide!.expectedAnswer, /Une seule cause expliquée reste incomplète/);
  const factory = documents.find(d => d.id === "MU-VALLEYFIELD")!;
  assert.ok(factory.content.kind === "historical_image");
  assert.match(factory.sourceLabel, /MP-1985\.31\.9/);
  for (const q of [change, cause]) {
    assert.deepEqual(q.evaluationContext?.referenceMonograph.linkedSectionIds, ["mono:milieux-urbains:urbanisation"]);
  }
  const table = documents.find(d => d.id === "MU-RECENSEMENTS")!.content;
  assert.ok(table.kind === "comparison_table");
  assert.deepEqual(table.rows.map(r => [r.label,r.value,"secondValue" in r ? r.secondValue : undefined]), [
    ["1901","60,33 %","39,67 %"], ["1911","51,80 %","48,20 %"], ["1921","43,97 %","56,03 %"],
  ]);
  const photo = documents.find(d => d.id === "MU-MONTREAL-1902")!.content;
  assert.ok(photo.kind === "historical_image");
  assert.match(photo.description!, /négatif/);
  assert.doesNotMatch(photo.visibleCaption!, /négatif|impression/);
});

test("Goutte de lait — deux liens à expliquer, sans livrer la conclusion du rapport", () => {
  const { questions: [q], documents } = createCatalogLearningSessionQuestions(["question:milieux-urbains:causalite-goutte-de-lait"]);
  const def = createPedagogicalQuestionDefinition(q, record.knowledgeHeadingId, record.manual.title, documents);
  assert.equal(q.primaryOperationId, "causal_connections");
  assert.deepEqual(q.instruction.split("\n").slice(1), [
    "La qualité du lait consommé par les nourrissons",
    "Une intervention des dispensaires",
    "Un effet sur la santé des nourrissons et leur survie",
  ]);
  assert.deepEqual(def.documentIds, ["MU-DISPENSAIRE-SAINTE-JUSTINE", "MU-LACHAPELLE-ALIMENTATION", "MU-MORTALITE-MONTREAL"]);
  const table = documents.find(d => d.id === "MU-MORTALITE-MONTREAL")!.content;
  assert.ok(table.kind === "comparison_table");
  assert.match(table.headers[1], /avant un an pour 1\s000 naissances vivantes/u);
  assert.deepEqual(table.rows.map(r => [r.label, r.value]), [
    ["1901", "278"], ["1912", "208"], ["1926", "144"], ["1931", "114"], ["1936", "81"],
  ]);
  assert.deepEqual(def.evaluationContext?.referenceMonograph.linkedSectionIds, ["mono:milieux-urbains:sante"]);
  const report = documents.find(d => d.id === "MU-LACHAPELLE-ALIMENTATION")!.content;
  assert.ok(report.kind === "historical_excerpt" && report.adapted);
  assert.match(report.excerpt, /conseille.*\[…\].*digestifs.*qualité du lait/u);
  assert.doesNotMatch(report.excerpt, /baisse|diminution|moins de décès|réduit/iu);
  assert.match(q.evaluationGuide!.expectedAnswer, /baisser la mortalité infantile/);
});

test("Atwater — le journal de 1909 évoque une piste sans dévoiler le motif des travaux", () => {
  const { questions: [q], documents } = createCatalogLearningSessionQuestions(["question:milieux-urbains:filtration-atwater"]);
  const def = createPedagogicalQuestionDefinition(q, record.knowledgeHeadingId, record.manual.title, documents);
  assert.equal(q.primaryOperationId, "causes_and_consequences");
  assert.deepEqual(def.documentIds, ["MU-ATWATER-CHANTIER", "MU-TYPHOIDE-TRIBUNE-1909"]);
  assert.deepEqual(def.evaluationContext?.referenceMonograph.linkedSectionIds, ["mono:milieux-urbains:eau"]);
  assert.ok(selectRelevantMonographPassages(def).some(p => p.id === "mono:milieux-urbains:eau:atwater"));
  const photo = documents.find(d => d.id === "MU-ATWATER-CHANTIER")!;
  const news = documents.find(d => d.id === "MU-TYPHOIDE-TRIBUNE-1909")!;
  assert.ok(photo.content.kind === "historical_image" && photo.content.localSrc);
  assert.match(photo.dateLabel!, /1915.*1917/);
  assert.equal(news.dateLabel, "30 décembre 1909");
  assert.equal(news.authorLabel, "New-York Tribune");
  assert.match(news.sourceUrls[0], /loc\.gov\/resource\/sn83030214\/1909-12-30/);
  assert.ok(news.content.kind === "historical_excerpt" && news.content.adapted);
  assert.match(news.content.excerpt, /fièvre typhoïde.*\[…\].*soupçons.*aqueduc municipal.*Saint-Laurent/u);
  assert.doesNotMatch(news.content.excerpt, /filtr|eau potable|prévenir/iu);
  assert.match(q.evaluationGuide!.expectedAnswer, /prévenir les maladies/iu);
});

test("Aqueduc et égouts — deux schémas de 1918 illustrent les fonctions à comparer", () => {
  const { questions: [q], documents } = createCatalogLearningSessionQuestions(["question:milieux-urbains:aqueduc-egouts"]);
  const def = createPedagogicalQuestionDefinition(q, record.knowledgeHeadingId, record.manual.title, documents);
  assert.equal(q.primaryOperationId, "differences_and_similarities");
  assert.match(q.prompt, /Vers 1918.*aqueduc.*égouts.*villes québécoises/u);
  assert.deepEqual(def.documentIds, ["MU-AQUEDUC-1918", "MU-EGOUTS-1918"]);
  assert.deepEqual(def.evaluationContext?.referenceMonograph.linkedSectionIds, ["mono:milieux-urbains:eau"]);
  assert.ok(selectRelevantMonographPassages(def).some(p => p.id === "mono:milieux-urbains:eau:reseaux"));
  const images = def.documentIds.map(id => documents.find(d => d.id === id)!);
  for (const doc of images) {
    assert.equal(doc.dateLabel, "1918");
    assert.ok(doc.content.kind === "historical_image" && doc.content.localSrc);
    assert.doesNotMatch(doc.content.visibleCaption!, /distribu|évacu|eaux usées|eau potable/iu);
  }
  assert.deepEqual(images.map(doc => doc.sourceUrls[0].split("#")[1]), ["Page_83", "Page_104"]);
  assert.match(q.evaluationGuide!.expectedAnswer, /distribue l’eau.*évacuent les eaux usées/u);
});

test("Égouts — une conséquence expliquée à partir de la cour et du rapport sur la rue Roy", () => {
  const { questions: [q], documents } = createCatalogLearningSessionQuestions(["question:milieux-urbains:consequence-egouts"]);
  const def = createPedagogicalQuestionDefinition(q, record.knowledgeHeadingId, record.manual.title, documents);
  assert.equal(q.primaryOperationId, "causes_and_consequences");
  assert.match(q.prompt, /Explique une conséquence du développement du réseau d’égouts.*Montréalais vers 1910/u);
  assert.deepEqual(def.documentIds, ["MU-COUR-MONTREAL-1914", "MU-RUE-ROY-1910"]);
  assert.deepEqual(def.evaluationContext?.referenceMonograph.linkedSectionIds, ["mono:milieux-urbains:habitat", "mono:milieux-urbains:eau"]);
  assert.ok(selectRelevantMonographPassages(def).some(p => p.id === "mono:milieux-urbains:eau:reseaux"));
  const photo = documents.find(d => d.id === "MU-COUR-MONTREAL-1914")!;
  const report = documents.find(d => d.id === "MU-RUE-ROY-1910")!;
  assert.ok(photo.content.kind === "historical_image" && photo.content.localSrc);
  assert.equal(photo.dateLabel, "1914");
  assert.match(photo.content.localSrc, /cour-montreal-1914/);
  assert.equal(report.dateLabel, "1909-1910");
  assert.match(report.sourceLabel, /p. 79.*rue Roy/u);
  assert.match(report.sourceUrls[0], /#page=88$/u);
  assert.ok(report.content.kind === "historical_excerpt" && report.content.adapted);
  assert.match(report.content.excerpt, /eaux sales.*écurie.*rue Roy.*\[…\].*ruelles/u);
  assert.doesNotMatch(report.content.excerpt, /assainir|réduire|contamination|odeurs|égouts/iu);
  assert.match(q.evaluationGuide!.expectedAnswer, /Une seule conséquence expliquée suffit/u);
  assert.doesNotMatch(q.evaluationGuide!.expectedAnswer, /gaz|fuites|règlement/iu);
});

test("Tramways de Québec — la légende explique la perche sans donner le changement", () => {
  const { questions: [q], documents } = createCatalogLearningSessionQuestions(["question:milieux-urbains:tramways-quebec"]);
  const def = createPedagogicalQuestionDefinition(q, record.knowledgeHeadingId, record.manual.title, documents);
  assert.equal(q.primaryOperationId, "changes_and_continuities");
  assert.match(q.prompt, /façon de faire avancer les tramways de la ville de Québec/u);
  assert.deepEqual(def.documentIds, ["MU-TRAM-QUEBEC-1894", "MU-TRAM-QUEBEC-1900"]);
  const second = def.evaluationContext!.approvedDocuments.find(doc => doc.id === "MU-TRAM-QUEBEC-1900")!;
  assert.match(second.content, /perche.*capter le courant.*câble suspendu/u);
  assert.match(q.evaluationGuide!.expectedAnswer, /« le courant » comme équivalent/u);
  assert.deepEqual(def.evaluationContext?.referenceMonograph.linkedSectionIds, ["mono:milieux-urbains:mobilite"]);
  assert.ok(selectRelevantMonographPassages(def).some(p => p.id === "mono:milieux-urbains:mobilite:electrification"));
  const photos = def.documentIds.map(id => documents.find(d => d.id === id)!);
  assert.deepEqual(photos.map(d => d.dateLabel), ["Août 1894", "Vers 1900"]);
  for (const doc of photos) {
    assert.ok(doc.content.kind === "historical_image" && doc.content.localSrc);
    assert.doesNotMatch(doc.content.visibleCaption!, /cheva|électri|hippomobile/iu);
  }
  assert.match(photos[0].rightsLabel!, /CC BY 2.0/);
  assert.match(photos[1].rightsLabel!, /domaine public/);
  assert.match(q.evaluationGuide!.expectedAnswer, /tramways électriques remplacent les tramways tirés par des chevaux/u);
});

test("Arvida — distinguer le témoignage du contexte et déduire le besoin à partir des deux documents", () => {
  const { questions: [q], documents } = createCatalogLearningSessionQuestions(["question:milieux-urbains:arvida-aluminerie"]);
  const def = createPedagogicalQuestionDefinition(q, record.knowledgeHeadingId, record.manual.title, documents);
  assert.equal(q.primaryOperationId, "causes_and_consequences");
  assert.equal(q.prompt, "Pourquoi l’Aluminum Company fait-elle construire un quartier près de son aluminerie à Arvida dans les années 1920 ?");
  assert.deepEqual(def.documentIds, ["MU-ARVIDA-BLANCHARD-1937", "MU-ARVIDA-AERIENNE-1928"]);
  assert.deepEqual(def.evaluationContext?.referenceMonograph.linkedSectionIds, ["mono:milieux-urbains:habitat"]);
  assert.ok(selectRelevantMonographPassages(def).some(p => p.id === "mono:milieux-urbains:habitat:arvida"));
  const [text, photo] = def.documentIds.map(id => documents.find(d => d.id === id)!);
  assert.equal(text.authorLabel, "Raoul Blanchard");
  assert.equal(text.dateLabel, "1937");
  assert.match(text.sourceUrls[0], /persee\.fr.*T1_444/u);
  assert.ok(text.content.kind === "historical_excerpt" && text.content.adapted);
  assert.match(text.content.excerpt, /^\[.*campements temporaires.*1926.*270 maisons\.\] « .*Arvida, créée par l’Aluminum Company.*»$/u);
  assert.match(photo.sourceLabel, /PA-015582/);
  assert.ok(photo.content.kind === "historical_image" && photo.content.localSrc);
  assert.equal(photo.dateLabel, "1928");
  assert.doesNotMatch(text.content.excerpt + photo.content.visibleCaption, /pour loger|afin de loger|besoin de logement/iu);
  assert.match(q.evaluationGuide!.expectedAnswer, /Pour loger ses ouvriers » suffit pour tous les points/u);
  assert.doesNotMatch(q.evaluationGuide!.expectedAnswer, /demander ce que la compagnie aménage/u);
});

test("Bains publics — distinguer les deux usages et la nature des documents", () => {
  const { questions: [q], documents } = createCatalogLearningSessionQuestions(["question:milieux-urbains:bains-publics"]);
  const def = createPedagogicalQuestionDefinition(q, record.knowledgeHeadingId, record.manual.title, documents);
  assert.equal(q.primaryOperationId, "changes_and_continuities");
  assert.match(q.prompt, /utilisation des bains publics montréalais.*début du XXᵉ siècle.*années 1930/u);
  assert.deepEqual(def.documentIds, ["MU-BAIN-MAISONNEUVE-1916", "MU-BAIN-HOGAN-1931"]);
  assert.deepEqual(def.evaluationContext?.referenceMonograph.linkedSectionIds, ["mono:milieux-urbains:services"]);
  const passages = selectRelevantMonographPassages(def);
  for (const id of ["services:bains", "services:loisirs"]) {
    assert.ok(passages.some(p => p.id === "mono:milieux-urbains:" + id), id);
  }
  const [photo, article] = def.documentIds.map(id => documents.find(d => d.id === id)!);
  assert.ok(photo.content.kind === "historical_image" && photo.content.localSrc);
  assert.equal(photo.dateLabel, "1916");
  assert.match(photo.sourceLabel, /VIEW-16187/);
  assert.equal(photo.typeLabel, "Photographie du bain Maisonneuve à Montréal en 1916");
  assert.match(photo.content.visibleCaption!, /évier alimenté en eau froide.*toilette.*baignoire.*quartiers ouvriers/iu);
  assert.doesNotMatch(photo.content.visibleCaption!, /hygiène|se laver|natation/iu);
  assert.ok(article.content.kind === "historical_image" && article.content.visibleCaption);
  assert.equal(article.content.localSrc, "/historical-documents/milieux-urbains-bain-hogan-1931.png");
  assert.match(article.content.alt, /Intérieur du bain Hogan/u);
  assert.equal(article.authorLabel, "La Presse");
  assert.equal(article.dateLabel, "27 novembre 1931");
  assert.match(article.sourceLabel, /bain Hogan.*p\. 2/u);
  assert.match(article.sourceUrls[0], /52327\/2958817/u);
  assert.match(article.content.visibleCaption, /75 pieds par 30.*concours officiels et internationaux.*16 douches.*tremplins.*baignoires privées/u);
  assert.match(article.content.visibleCaption, /\[comme des courses de natation\].*tremplins \[pour le plongeon\]/u);
  assert.doesNotMatch(article.content.visibleCaption, /hygiène|se laver|loisir|sport|récréati|cours de natation/iu);
  assert.match(q.evaluationGuide!.expectedAnswer, /compétitions/u);
  assert.match(q.evaluationGuide!.expectedAnswer, /se laver.*aussi.*nager/u);
});

test("Construction des bains publics — un objectif suffit et les sources diffèrent de la question sur les usages", () => {
  const { questions: [q], documents } = createCatalogLearningSessionQuestions(["question:milieux-urbains:construction-bains-publics"]);
  const def = createPedagogicalQuestionDefinition(q, record.knowledgeHeadingId, record.manual.title, documents);
  assert.equal(q.primaryOperationId, "causes_and_consequences");
  assert.deepEqual(def.documentIds, ["MU-BAIN-TURCOT", "MU-SAINT-LOUIS-1908"]);
  assert.ok(selectRelevantMonographPassages(def).some(p => p.id === "mono:milieux-urbains:services:bains"));
  const [photo, article] = def.documentIds.map(id => documents.find(d => d.id === id)!);
  assert.ok(photo.content.kind === "historical_image" && photo.content.localSrc);
  assert.match(photo.sourceLabel, /VM94-Z409/u);
  assert.match(photo.content.visibleCaption!, /1910.*lavabos/u);
  assert.ok(article.content.kind === "historical_excerpt" && article.content.adapted);
  assert.match(article.content.excerpt, /maire Turcot.*bain public.*« le grand nombre de maisons qui ne possèdent pas de bain ».*bien-être/u);
  assert.doesNotMatch(article.content.excerpt, /chaleur|rafraîch|annexion|métropole|coûteuse/iu);
  assert.equal(article.dateLabel, "19 août 1908");
  assert.doesNotMatch(article.content.excerpt + photo.content.visibleCaption, /hygiène|se laver/iu);
  assert.match(q.prompt, /^Quel objectif les municipalités/u);
  assert.match(q.evaluationGuide!.expectedAnswer, /un seul objectif/u);
});

test("Milieux urbains — la similitude et la chaîne de causalité ont des attentes distinctes", () => {
  const { questions: [common, transit], documents } = createCatalogLearningSessionQuestions(["question:milieux-urbains:objectif-commun", "question:milieux-urbains:causalite-transport"]);
  assert.equal(common.primaryOperationId, "differences_and_similarities");
  const comparison = createPedagogicalQuestionDefinition(common, record.knowledgeHeadingId, record.manual.title, documents);
  assert.deepEqual(comparison.documentIds, ["MU-BOUCHER-BAINS-1928", "MU-LACHAPELLE-PREVENTION"]);
  const baths = documents.find(doc => doc.id === comparison.documentIds[0]);
  assert.ok(baths?.content.kind === "historical_excerpt");
  assert.equal(baths.dateLabel, "18 mai 1928");
  assert.match(baths.content.excerpt, /soins de propreté corporelle.*bains publics/u);
  assert.equal(transit.primaryOperationId, "causal_connections");
  assert.equal(transit.instruction.split("\n").length, 4);
  const kinds = [common, transit].map(q => createPedagogicalQuestionDefinition(q, record.knowledgeHeadingId, record.manual.title, documents).documentIds.map(id => documents.find(d => d.id === id)!.content.kind));
  assert.deepEqual(kinds, [["historical_excerpt", "historical_excerpt"], ["comparison_table", "historical_excerpt", "historical_excerpt"]]);
  const transport = createPedagogicalQuestionDefinition(transit, record.knowledgeHeadingId, record.manual.title, documents);
  const workers = documents.find(doc => doc.id === transport.documentIds[1]);
  assert.ok(workers?.content.kind === "historical_excerpt");
  assert.equal(workers.dateLabel, "28 juin 1916");
  assert.match(workers.content.excerpt, /sortie des manufactures.*quartiers excentriques \[éloignés du centre-ville\].*chaque soir.*tramway/u);
  assert.equal(workers.sourceUrls[0], "https://numerique.banq.qc.ca/patrimoine/details/52327/3207558");
  const contract = documents.find(doc => doc.id === transport.documentIds[2]);
  assert.ok(contract?.content.kind === "historical_excerpt");
  assert.equal(contract.dateLabel, "1918");
  assert.match(contract.typeLabel, /Contrat entre la Ville de Montréal/);
  assert.equal(contract.content.adapted, true);
  assert.match(contract.content.excerpt, /devra construire.*deux voies de tramway.*rue Iberville.*Masson et Bélanger.*relier aux voies déjà en place.*futures voies du boulevard Rosemont/u);
  assert.match(contract.sourceUrls[0], /cihm_84911/u);
  assert.doesNotMatch(contract.content.excerpt, /besoins|population|plainte/u);
  assert.doesNotMatch(transit.evaluationGuide!.expectedAnswer, /1915/u);
});

test("Services urbains — quatre photos avec légendes neutres et un seul service par photo", () => {
  const { questions: [q], documents } = createCatalogLearningSessionQuestions(["question:milieux-urbains:services-urbains"]);
  assert.equal(q.primaryOperationId, "relationships_between_facts");
  const { items, targets } = q.associationInteraction!;
  assert.deepEqual(targets.map(target => target.correctItemId), ["MU-SAINT-JEAN-1900", "MU-PANET-1938", "MU-SAINT-HENRI-1910", "MU-GUICHET-1912"]);
  assert.equal(items.length, 4);
  for (const item of items) {
    const doc = documents.find(d => d.id === item.documentId)!;
    assert.ok(doc.content.kind === "historical_image" && doc.content.visibleCaption);
    assert.doesNotMatch([doc.title, doc.typeLabel, doc.content.visibleCaption, doc.content.alt].join(" "), /transport en commun|incendie|pompier|collecte|déchets|soins|santé|tramway|dispensaire/iu);
    assert.equal(targets.filter(target => target.correctItemId === item.id).length, 1);
  }
});
