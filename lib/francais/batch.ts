import type { Draft, Mark, Review } from "./model.ts";
import type { Guidance, Step } from "./revision.ts";

export type Decisions = { round: string; kept: string[]; added: string[] };
export type Progress = "pending" | "modified" | "kept";
export function validDecisions(value: Decisions) {
  return !!value && typeof value.round === "string" && value.round.length <= 64 &&
    [value.kept,value.added].every(list => Array.isArray(list) && list.length <= 150 &&
      list.every(key => typeof key === "string" && /^(s-\d{1,3}-\d|l-\d{1,3})$/.test(key)));
}
const clean = (s: string) => s.replace(/\s+/g," ").trim();
const word = (c: string) => /[\p{L}\p{N}\p{M}]/u.test(c || "");
export function positions(text: string, quote: string, from = 0) {
  const matches: number[] = [];
  if (!quote) return matches;
  for (let i = text.indexOf(quote,from); i >= 0; i = text.indexOf(quote,i + quote.length)) {
    if (word(quote[0]) && word(text[i-1])) continue;
    if (word(quote[quote.length-1]) && word(text[i+quote.length])) continue;
    matches.push(i);
  }
  return matches;
}

// Pour « est », ignorer « reste » et privilégier la phrase citée dans l’indice.
function citedPassage(text: string, quote: string, matches: number[], hint: string, context?: string) {
  if (matches.length < 2) return;
  // Le contexte de la copie peut lui-même contenir des guillemets.
  const fragments = [...hint.matchAll(/«([^«»]+)»/gu)].map(m => m[1]);
  if (context) fragments.unshift(context);
  for (const context of fragments) {
    // L’éditeur remplace les changements de paragraphe par une espace.
    const fragment = text.includes(context.trim()) ? context.trim() : clean(context);
    if (!fragment.includes(quote) || fragment === quote) continue;
    const start = text.indexOf(fragment);
    if (start < 0 || text.indexOf(fragment,start+1) >= 0) continue;
    const inside = matches.filter(i => i >= start && i + quote.length <= start + fragment.length);
    if (inside.length === 1) return {position:inside[0], fragment};
  }
}

export function passageStart(text: string, quote: string, from: number, hint: string, context?: string) {
  const matches = positions(text,quote,from);
  return citedPassage(text,quote,matches,hint,context)?.position ?? matches[0] ?? -1;
}

// Une substitution peut être compensée ailleurs (« et » et « est » inversés).
// Vérifier le mot entre deux repères stables, sans valider le changement
// d’un voisin ou celui d’un autre homonyme.
function replacedAt(before:string, current:string, at:number, quote:string) {
  if (at < 0 || !/^\p{L}+$/u.test(quote)) return false;
  const left = before.slice(Math.max(0,at-20),at);
  const right = before.slice(at+quote.length,at+quote.length+20);
  const start = left ? current.indexOf(left) + left.length : 0;
  if (left && (start < left.length || current.lastIndexOf(left) !== start-left.length)) return false;
  const replacement = current.slice(start).match(/^\p{L}+/u)?.[0];
  if (!replacement || replacement === quote) return false;
  const end = start+replacement.length;
  return right ? current.startsWith(right,end) : end === current.length;
}

type Passage = Pick<Mark, "quote" | "hint"> & Partial<Pick<Mark, "criterion" | "context" | "punctuation" | "insertAfter">>;

function edited(before: string, current: string, passage: Passage, from: number) {
  const {hint, punctuation, insertAfter, context, criterion} = passage;
  const syntax = criterion === 3 && !punctuation;
  const quote = clean(passage.quote);
  if (!quote) return false;
  if (!current.includes(quote)) return true;
  const original = positions(before,quote);
  const remaining = positions(current,quote);
  // Un ajout juste à côté d’un extrait (« Moi » → « Moi, ») ne modifie
  // aucun mot. Comparer les signes à la même occurrence, pas la phrase entière.
  if ((punctuation || syntax) && original.length === remaining.length) {
    const at = passageStart(before,quote,from,clean(hint),context);
    const index = original.indexOf(at);
    if (index >= 0) {
      const edges = (s:string, pos:number) => [
        insertAfter ? "" : s.slice(0,pos).match(/[.,;:!?…—]+\s*$/u)?.[0].trim() ?? "",
        s.slice(pos+quote.length).match(/^\s*[.,;:!?…—]+/u)?.[0].trim() ?? "",
      ].join("|");
      if (punctuation && edges(before,at) !== edges(current,remaining[index])) return true;
      // L'ajout de « ne » ou « n’ » peut précéder le passage souligné sans
      // changer un seul de ses caractères (« sais pas », « arrive pas »).
      if (syntax) {
        const negated = (s: string, pos: number) => /(?:^|[^\p{L}\p{M}])n(?:e\s+|[’'])$/iu.test(s.slice(0,pos));
        if (!negated(before,at) && negated(current,remaining[index])) return true;
      }
    }
  }
  if (remaining.length >= original.length) {
    if (criterion === undefined || punctuation) return false;
    const target = original.length === 1 ? original[0] : citedPassage(before,quote,original,clean(hint),context)?.position;
    return target !== undefined && replacedAt(before,current,target,quote);
  }
  if (!remaining.length) return true;
  // Quand il reste un homonyme, ne valider la modification que si
  // le passage identifié par l’indice a également changé.
  const cited = citedPassage(before,quote,original,clean(hint),context);
  return !!cited && !current.includes(cited.fragment);
}

export function batchState(review: Review | null, text: string, choices: Draft["revision"], options: Guidance) {
  const stages = review?.stages;
  const active: Step = stages?.language || !options.structure ? "language" : "structure";
  const ready = !!stages?.[active];
  const finalReading = stages?.readings?.[active] === 2;
  const round = stages?.round ?? "initial";
  const decisions = choices?.round === round ? choices : {round, kept:[], added:[]};
  const current = clean(text);
  const before = clean(stages?.baseline ?? text);
  const dirty = ready && before !== current;
  const statuses: Record<string,Progress> = {};
  function track(id: string, passage: Passage, from = 0) {
    if (finalReading) { statuses[id] = "pending"; return; }
    if (dirty && edited(before,current,passage,from)) statuses[id] = "modified";
    else if (decisions.kept.includes(id)) statuses[id] = "kept";
    else if (dirty && decisions.added.includes(id)) statuses[id] = "modified";
    else statuses[id] = "pending";
  }
  if (active === "structure") {
    stages?.structure?.sections.forEach((section,i) => section.parts.forEach((p,j) => {
      if (p.status === "improve") track("s-"+i+"-"+j,p);
    }));
  } else {
    const used = new Map<string,number>();
    review?.marks.forEach((m,i) => {
      const quote = clean(m.quote);
      const from = used.get(quote) ?? 0;
      track("l-"+i,m,from);
      if (dirty && !finalReading) {
        const pos = passageStart(before,quote,from,m.hint,clean(m.context ?? ""));
        if (pos >= 0) used.set(quote,pos+quote.length);
      }
    });
  }
  const states = Object.values(statuses);
  const total = states.length;
  const addressed = states.filter(s => s !== "pending").length;
  const complete = ready && (finalReading || (addressed === total && !dirty));
  const locked = options.structure && !stages?.language && !complete;
  return { active, statuses, decisions, dirty, total, addressed, complete, locked, finalReading,
    canVerify: !finalReading && dirty && addressed === total && !!current,
    finished: complete && (active === "language" || !options.language) };
}

export type Batch = ReturnType<typeof batchState>;
export function nextAction(batch: Batch, step: Step, review: Review | null) {
  if (step === "language" && batch.locked) return "blocked";
  if (review?.stages?.readings?.[step] === 2) return "cached";
  if (!review?.stages?.[step]) return "analyze";
  if (step !== batch.active || !batch.dirty) return "cached";
  return batch.canVerify ? "analyze" : "blocked";
}
