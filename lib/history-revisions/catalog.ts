import type { Question, Revision } from "./bank.ts";
import { SECONDARY_FOUR_KNOWLEDGE_HEADINGS, SECONDARY_FOUR_PROGRAM_SOURCE, getSecondaryFourPeriod } from "../pedagogical-reference/secondary-four.ts";
import { program } from "./content/program.ts";
import { archives } from "./content/archives.ts";
import { topicLessons } from "./content/topic-lessons.ts";
import { revisionTopics, type TopicId } from "./content/topics.ts";
import { questionTarget, targets } from "./content/targets.ts";
import { period1 } from "./content/period-1.ts";
import { period2 } from "./content/period-2.ts";
import { period3 } from "./content/period-3.ts";
import { period4 } from "./content/period-4.ts";

// [réponse] ou [réponse/confusion]. Les trois contrastes, dans l'ordre du
// texte, portent les trois libellés de repères. Les deux situations sont
// des exemples pédagogiques, pas des citations de documents d’époque.
export type Lesson = [
  code: string,
  cloze: string,
  landmarks: [context: string, first: string, second: string, third: string],
  prompts: [initial: string, retry: string],
  alternatives: [initialAnswer: string, retryAnswer: string, error1: string, error2: string],
  comparisons: [string, string, string],
  example: string,
  transfer: string,
  concept: string,
];

function metadata(code: string) {
  const [page, officialLabel] = program[code];
  const heading = SECONDARY_FOUR_KNOWLEDGE_HEADINGS[parseInt(code,10)-1];
  const period = getSecondaryFourPeriod(heading.periodId)!;
  return { code, page, officialLabel, notion:heading.officialLabel, headingId:heading.id,
    periodId:heading.periodId, period:period.officialPeriodLabel.replace("-", "–"),
    programUrl: SECONDARY_FOUR_PROGRAM_SOURCE.url + "#page=" + (page+4) };
}

function readLesson([code, cloze, landmarks, prompts, alternatives, comparisons, example, transfer, concept]: Lesson) {
  const parts = cloze.split(/\[([^\]]+)\]/);
  const fragments = parts.filter((_, i) => i % 2 === 0);
  const slots = parts.filter((_, i) => i % 2 === 1).map(part => part.split("/"));
  const answers = slots.map(([answer]) => answer);
  const takeaway = fragments.map((part, i) => part + (answers[i] ?? "")).join("");
  const contrasts = slots.filter(slot => slot.length === 2);
  if (slots.length !== 5 || contrasts.length !== 3 || slots.flat().length !== 8) {
    throw new Error("Texte à trous invalide pour " + code);
  }
  return { ...metadata(code), fragments, answers, words: slots.flat(), contrasts, takeaway,
    landmarks, prompts, alternatives, comparisons, example, transfer, concept };
}
type Item = ReturnType<typeof readLesson>;

// Mélange stable pour que le corrigé et la simulation donnent le même ordre.
function mix<T>(items:T[], seed:number) {
  const result = [...items];
  seed = Math.imul(seed ^ (seed >>> 8), 2654435761);
  for (let i=result.length-1;i>0;i--) {
    seed = (Math.imul(1664525,seed)+1013904223) >>> 0;
    const j = Math.floor((seed / 4294967296)*(i+1));
    [result[i],result[j]] = [result[j],result[i]];
  }
  return result;
}

function exercise(item: Item, byCode: Map<string, Item>): Revision {
  const { code, period, notion, officialLabel, programUrl, page, example, transfer, concept,
    answers, fragments, words, contrasts, takeaway, landmarks, prompts, alternatives } = item;
  const seed = parseInt(code, 10) * 131 + code.charCodeAt(code.length - 1) * 71;
  const [context, ...labels] = landmarks;
  const related = [item, ...item.comparisons.map(key => {
    const peer = byCode.get(key);
    if (!peer) throw new Error("Comparaison absente pour " + code + " : " + key);
    return peer;
  })];

  // Seul l'ordre des choix varie. Aucune réponse n'est tirée au hasard
  // dans une autre notion quand on ajoute ou déplace une fiche.
  function ask(n: number, prompt: string, options: string[], correct: string, explanation: string): Question {
    const choices = mix(options, seed + n * 3119) as Question["choices"];
    return { prompt, choices, answer: choices.indexOf(correct), explanation };
  }

  // Une bonne association, deux inversions partielles et une double confusion.
  function associate(i: 0 | 1) {
    const left = contrasts[i], right = contrasts[i + 1];
    const options = left.flatMap(a => right.map(b => a + " → " + b));
    const prompt = context + " — Quelle association est juste (" + labels[i] + " → " + labels[i + 1] + ") ?";
    const question = ask(i ? 4 : 1, prompt, options, options[0], takeaway);
    return { ...question, feedback: question.choices.map(choice => {
      const [a, b] = choice.split(" → ");
      if (a === left[0] && b === right[0]) return "";
      if (a === left[0]) return "Ton premier repère est juste. Revois le second (« " + labels[i + 1] + " »).";
      if (b === right[0]) return "Ton second repère est juste. Revois le premier (« " + labels[i] + " »).";
      return "Revois les deux repères et le lien entre eux.";
    }) };
  }

  function distinguish(i: 0 | 1) {
    return ask(i ? 5 : 2, context + " — " + prompts[i], alternatives, alternatives[i], takeaway);
  }

  function apply(retry: boolean) {
    const field = retry ? "transfer" : "concept";
    const prompt = retry
      ? example + " Quelle autre situation illustre le même phénomène ?"
      : transfer + " Quel phénomène cette situation illustre-t-elle le plus précisément ?";
    const question = ask(retry ? 6 : 3, prompt, related.map(r => r[field]), item[field],
      retry ? concept + ". " + takeaway : "Autre exemple du même phénomène. " + example);
    return { ...question, feedback: question.choices.map(choice => {
      const other = related.find(r => r[field] === choice);
      if (!other || other === item) return "";
      return retry ? "Ton exemple correspond à un autre phénomène. " + other.concept + "."
        : "Ton choix conviendrait dans ce cas. " + other.transfer;
    }) };
  }

  const hints = answers.map((word, i) => {
    const contrast = contrasts.findIndex(([correct]) => correct === word);
    if (contrast !== -1) return context + " · " + labels[contrast] + ". " + (i < 2 ? example : transfer);
    return (i < 2 ? example : transfer) + " Cherche un terme qui commence par « " + word[0] + " ».";
  });

  return { id:"precision-"+code, title:officialLabel, period, notion, takeaway, fragments, answers, hints,
    words:mix(words,seed*13), questions:[associate(0), distinguish(0), apply(false)],
    retryQuestions:[associate(1), distinguish(1), apply(true)], questionIds:targets[code]??[],
    photo:archives[code], source:{label:"Programme du Ministère · p. "+page,href:programUrl} };
}

export function createCatalog(originals:Revision[]) {
  const codes:Record<string,string> = {"statut-de-westminster":"15d","conscription-1917":"26c","guerre-des-boers":"15c"};
  const existing = originals.map(r=>{
    const code = codes[r.id];
    return {...r,...metadata(code),questionIds:targets[code] ?? []};
  });
  const lessons = [period1, period2, period3, period4].flat().map(readLesson);
  const byCode = new Map(lessons.map(item => [item.code, item]));
  const additions = lessons.map(item => ({ ...exercise(item, byCode), ...metadata(item.code) }));
  return [...existing, ...additions];
}

// Les variantes conservent la précision ministérielle, mais ont un identifiant
// distinct pour ne pas confondre deux exercices lors de la reprise.
export function createTopicCatalog() {
  const groups: Record<string, TopicId[]> = {
    "19": ["urbanisation", "logement", "tramways", "nourrissons"],
    "22": ["pression", "eglise", "salaires", "aluminium"],
    "25": ["origines", "port", "prairies", "exclusion"],
  };
  const practices = revisionTopics.map(topic => {
    const code = questionTarget(topic.questionIds[0])!.primary;
    const [text, labels, prompts, choices, example, transfer, concept] = topicLessons[topic.id];
    const peers = groups[code.slice(0, 2)].filter(id => id !== topic.id).slice(0, 3);
    const item = readLesson([code, text, [topic.title, ...labels], prompts, choices,
      [peers[0], peers[1], peers[2]], example, transfer, concept]);
    return { topic, item };
  });
  const byTopic = new Map<string, Item>(practices.map(({topic, item}) => [topic.id, item]));
  return practices.map(({topic, item}) => ({
    ...exercise(item, byTopic), ...metadata(item.code), questionIds:topic.questionIds,
    id:"sujet-" + topic.id, title:topic.title, photo:undefined,
  }));
}
