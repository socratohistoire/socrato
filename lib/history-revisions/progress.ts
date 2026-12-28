import type { Revision } from "./bank.ts";
import { buildQuiz, gradeQuiz, revisionsToRetry, scoresByRevision, textsBeforeRetry, pageSize } from "./exercise.ts";

// Uniquement des indices dans la banque. Ni texte d’élève ni corrigé dans le suivi.
export type RevisionStep = {
  stage: number;
  current: number;
  slots: number[][];
  completed: number[];
  offset: number;
  choices: number[];
  first: number[];
  retries: number[][];
  selection: number[];
};
export type RevisionSave = {
  key: string;
  updated: number;
  finished: boolean;
  step: RevisionStep;
};

export function latestSave(key: string, saved?: RevisionSave) {
  try {
    const local = JSON.parse(sessionStorage.getItem(key) ?? "null") as RevisionSave | null;
    if (local?.key === key && Number.isSafeInteger(local.updated) && Math.abs(local.updated)<8640000000000000 && !saved?.finished && (local.finished || local.updated > (saved?.updated ?? 0))) return local;
  } catch { /* Le stockage de session peut être désactivé. */ }
  return saved?.key === key ? saved : undefined;
}

function indices(values: number[], limit: number, length: number, allowEmpty = false) {
  return Array.isArray(values) && values.length <= length &&
    values.every(n => Number.isInteger(n) && n >= (allowEmpty ? -1 : 0) && n < limit);
}

// Les deux séries restent distinctes, y compris lors d’une reprise d’une seule précision.
export function restoreStep(original: Revision[], step?: RevisionStep) {
  if (!step || !original.length) return;
  const { stage, current, slots, completed, offset, choices, first, retries, selection } = step;
  const n = original.length;
  if (![0,1,2].includes(stage) || !Number.isInteger(current) || current < 0 ||
    !indices(selection,n,n) || !indices(completed,n,n) ||
    new Set(selection).size !== selection.length || new Set(completed).size !== completed.length ||
    !Array.isArray(slots) || slots.length !== n || !Array.isArray(retries) || retries.length !== n ||
    !indices(first,4,n*3) || (first.length !== 0 && first.length !== n*3)) return;
  for (const [i,r] of original.entries()) {
    if (!indices(slots[i],r.words.length,r.answers.length,true) || slots[i].length !== r.answers.length ||
      !indices(retries[i],4,3) || (retries[i].length !== 0 && retries[i].length !== 3)) return;
    if (completed.includes(i) && r.answers.some((word,j) => r.words[slots[i][j]] !== word)) return;
  }
  const quiz = buildQuiz(original);
  const firstScores = first.length ? scoresByRevision(original,quiz,gradeQuiz({questions:quiz},first)) : [];
  const retried = original.filter((_,i)=>retries[i].length).map(r=>r.id);
  const eligible = revisionsToRetry(original,firstScores);
  if (retried.some(id=>!eligible.some(r=>r.id===id))) return;
  const remaining = revisionsToRetry(original,firstScores,retried);
  const targets = selection.map(i=>original[i]);
  if (targets.some(r=>!eligible.includes(r) || (stage!==2 && !remaining.includes(r)))) return;
  const reading = textsBeforeRetry(targets,firstScores);
  const active = targets.length ? targets : original;
  if (current >= (stage===0 && targets.length ? reading.length : active.length) ||
    (stage!==0 && completed.length !== n) || (stage===2 && !first.length) ||
    (stage!==2 && !!first.length !== !!selection.length) ||
    !Number.isInteger(offset) || offset < 0 || offset % pageSize || offset >= active.length*3 ||
    !indices(choices,4,active.length*3,true)) return;
  const history = first.length ? quiz.map((q,i)=>{
    const index = original.findIndex(r=>r.id===q.revisionId);
    return retries[index].length ? { ...q, ...original[index].retryQuestions[q.index], choice:retries[index][q.index] }
      : { ...q, choice:first[i] };
  }) : [];
  return {
    finished: stage===2 && remaining.length===0,
    firstScores, retried, history, targets, completed:completed.map(i=>original[i].id),
    words:slots.map((row,i)=>row.map(j=>original[i].words[j] ?? "")),
    step:{stage,current,slots,completed,offset,choices,first,retries,selection},
  };
}
