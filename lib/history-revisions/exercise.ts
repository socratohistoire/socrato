import type { Revision } from "./bank.ts";

type SlotBounds = {left: number; top: number; right: number; bottom: number};

// La même cible sert à l’aperçu et au dépôt. Entre deux lignes, la case la plus
// proche l’emporte. Une case verrouillée ne redirige jamais vers sa voisine.
export function nearestSlot(x: number, y: number, bounds: SlotBounds[]) {
  let nearest = -1;
  let distance = Infinity;
  bounds.forEach((rect, i) => {
    const dx = Math.max(rect.left - x, 0, x - rect.right);
    const dy = Math.max(rect.top - y, 0, y - rect.bottom);
    const gap = (dx / 20) ** 2 + (dy / 14) ** 2;
    if (gap <= 1 && gap < distance) {
      distance = gap;
      nearest = i;
    }
  });
  return nearest;
}

export function placeWord(slots: string[], index: number, word: string, bank: string[]) {
  if (!bank.includes(word) || index < 0 || index >= slots.length) return slots;
  const next = [...slots];
  const from = slots.indexOf(word);
  if (from !== -1) next[from] = slots[index];
  next[index] = word;
  return next;
}

export function checkText(revision: Revision, slots: string[]) {
  return revision.answers.map((word, i) => word === slots[i]);
}

// Alterner les précisions tout en conservant la provenance de chaque réponse.
export const pageSize = 3;

export function buildQuiz(revisions: Revision[], retry = false) {
  return revisions.flatMap(r => (retry ? r.retryQuestions : r.questions).map((question, index) => ({
    ...question, revisionId: r.id, index,
  }))).sort((a,b) => a.index - b.index);
}

export function gradeQuiz(revision: Pick<Revision, "questions">, choices: number[]) {
  return revision.questions.map((q, i) => q.answer === choices[i]);
}

export function scoresByRevision(revisions: Revision[], quiz: ReturnType<typeof buildQuiz>, results: boolean[]) {
  return revisions.map(r => ({
    id: r.id, title: r.title, total: quiz.filter(q => q.revisionId === r.id).length,
    correct: quiz.filter((q,i) => q.revisionId === r.id && results[i]).length,
  }));
}

// L’élève peut commencer par n’importe quel texte et relire ceux déjà validés.
export function nextTextIndex(revisions: Revision[], completed: string[], current: number) {
  for (let step = 1; step <= revisions.length; step++) {
    const index = (current + step) % revisions.length;
    if (!completed.includes(revisions[index].id)) return index;
  }
  return -1;
}


export function quizPage(total: number, offset: number, choices: number[]) {
  const end = Math.min(offset + pageSize, total);
  const missing = Array.from({length: end - offset}, (_, i) => offset + i)
    .filter(i => choices[i] === undefined);
  return { end, last: end === total, missing };
}

// Une seule reprise par précision, même si le dernier essai contient des erreurs.
export function revisionsToRetry(
  revisions: Revision[],
  scores: ReturnType<typeof scoresByRevision>,
  retried: string[] = [],
) {
  return revisions.filter(r => !retried.includes(r.id) && scores.some(s => s.id === r.id && s.correct < s.total));
}

// La relecture précède uniquement les reprises à 0/3 ou 1/3, jamais les QCM.
export function textsBeforeRetry(targets: Revision[], firstScores: ReturnType<typeof scoresByRevision>) {
  return targets.filter(r=>firstScores.some(score=>score.id===r.id && score.correct<2));
}
