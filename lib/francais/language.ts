import { isThird } from "./third.ts";
import { thirdLanguageScores, type Genre } from "./model.ts";
import { defaults, allowedMark, selected, type Guidance } from "./targets.ts";
import { passageStart, positions } from "./batch.ts";
import { languageScores, scales, vocabularyScore, words, type Mark, type Review } from "./model.ts";

// Des indices locaux à forte certitude. La correction est réservée à la dernière lecture.
const future = /^(?:(?:ad|com|compro|dé|é|o|per|pro|re|sou|trans)?metter|(?:ap|com|entre|re|sur)?prender|(?:main|ob|re|sou)?tenir|(?:de|inter|par|pré|re)?venir|pouver|faiser|saver)(?:ai|as|a|ons|ez|ont|ais|ait|ions|iez|aient)$/iu;
const familyHint = "Quel est le radical de ce verbe au futur simple et au conditionnel présent ? Vérifie-le dans un tableau de conjugaison.";
const subjectHint = "Quel mot joue le rôle de sujet devant le verbe ? Remplace-le par « nous » et adapte le verbe pour vérifier.";
const verbHint = "Quel verbe relie le sujet à la suite de la phrase ? Essaie de mettre la phrase à l’imparfait.";
const negationHint = "Quand tu mets cette phrase à la forme négative, où places-tu les deux éléments de la négation ?";

type Finding = { quote: string; start: number; hint: string; criterion: number; context: string };

function answerFor(quote: string, hint: string) {
  const initial = (value: string) => /^\p{Lu}/u.test(quote) ? value[0].toUpperCase()+value.slice(1) : value;
  if (hint === subjectHint) return "« "+initial("on")+" » Le pronom on est le sujet du verbe qui suit.";
  if (hint === verbHint) return "« "+initial("ont")+" » Le verbe avoir s’accorde avec le sujet pluriel.";
  if (hint === negationHint) return "« "+initial("on n’en a pas")+" » Le ne de la négation s’élide devant en.";
  const stems: Record<string,string> = {metter:"mettr",prender:"prendr",tenir:"tiendr",venir:"viendr",pouver:"pourr",faiser:"fer",saver:"saur"};
  const correct = quote.toLowerCase().replace(/metter|prender|tenir|venir|pouver|faiser|saver/u, stem=>stems[stem]);
  const root = correct.replace(/(?:aient|ions|iez|ais|ait|ai|as|a|ons|ez|ont)$/u,"");
  return "« "+initial(correct)+" » Au futur et au conditionnel, ce verbe prend le radical "+root+"-.";
}

function localFindings(text: string, finalReading: boolean) {
  const findings: Finding[] = [];
  // Ne pas corriger un mot cité ou une réplique rapportée.
  const plain = text.replace(/«[^»]*»|“[^”]*”|"[^"]*"|^\s*[—–][^\n]*/gmu, q => " ".repeat(q.length));
  for (const match of plain.matchAll(/[\p{L}\p{M}]+/gu)) {
    let quote = match[0], start = match.index;
    const left = plain.slice(Math.max(0,start-55),start);
    const right = plain.slice(start+quote.length,start+quote.length+45);
    let hint = "";
    let criterion = 4;
    if (future.test(quote)) hint = familyHint;
    else if (/^ont$/iu.test(quote) &&
      /^\s+(?:peut|pourrait|doit|devrait|va|veut|pense|souhaite|comprend|voit|trouve|apprend|choisit|demande)(?=[\s,.!?]|$)/iu.test(right) &&
      !/\b(?:ils|elles)\s+$/iu.test(left)) hint = subjectHint;
    else if (/^on$/iu.test(quote) &&
      /(?:^|\s)(?:ils|elles|en)\s+$/iu.test(left) &&
      /^\s+(?:une?|deux|trois|plusieurs|besoin|envie|droit)(?=[\s,.!?]|$)/iu.test(right)) hint = verbHint;
    else if (/^a$/iu.test(quote)) {
      // L’élision modifie « en », pas « a ». Suivre le groupe complet.
      const subject = /(?:^|\s)(on\s+en\s+)$/iu.exec(left)?.[1];
      const negative = /^\s+pas(?=\s*(?:[.!?]|$))/iu.exec(right)?.[0];
      if (!subject || !negative) continue;
      start -= subject.length;
      quote = subject + quote + negative;
      hint = negationHint;
      criterion = 3;
    }
    if (!hint) continue;
    const context = excerptAt(text,quote,start,positions(text,quote)) ?? quote;
    findings.push({quote,start,hint:finalReading ? answerFor(quote,hint) : hint,criterion,context});
  }
  for (const match of plain.matchAll(/(?<![\p{L}-])\p{L}+ront(?=-nous(?![\p{L}-]))/giu)) {
    const quote = match[0], start = match.index;
    const hint = finalReading
      ? "« "+quote.slice(0,-1)+"s-nous » Avec le sujet inversé « nous », la terminaison du futur est -ons."
      : "Remets le sujet devant le verbe. Quelle terminaison correspond à ce sujet au futur ?";
    findings.push({quote, start, hint, criterion:4, context:excerptAt(text,quote,start,positions(text,quote)) ?? quote});
  }
  return findings;
}

function excerptAt(text: string, quote: string, index: number, offsets: number[]) {
  const n = offsets.indexOf(index);
  if (n < 0) return;
  const previous = offsets[n-1], next = offsets[n+1];
  const start = Math.max(previous === undefined ? 0 : previous+quote.length, index-30);
  const end = Math.min(next ?? text.length, index+quote.length+30);
  const context = text.slice(start,end).trim();
  if (context.length <= 1000 && text.indexOf(context) === text.lastIndexOf(context)) return context;
}

// Si un mot a été normalisé par le modèle, il faut deux repères exacts
// de chaque côté et une seule lettre en plus dans la copie. Sinon, refuser.
export function recoverWord(text: string, quote: string, context?: string) {
  if (!context || context.length > 1000 || !/^\p{L}{6,}$/u.test(quote)) return "";
  const sides = context.split("["+quote+"]");
  if (sides.length !== 2 || sides.some(side => side.trim().split(/\s+/u).length < 2)) return "";
  const [left,right] = sides;
  const at = text.indexOf(left);
  if (at < 0 || text.lastIndexOf(left) !== at) return "";
  const start = at+left.length;
  const candidate = text.slice(start,start+quote.length+1);
  if (!text.startsWith(right,start+candidate.length) || !/^\p{L}+$/u.test(candidate)) return "";
  for (let i=1; i<candidate.length-1; i++) {
    if (candidate.slice(0,i)+candidate.slice(i+1) === quote) return candidate;
  }
  return "";
}

// Les crochets du modèle ne font jamais partie du passage affiché.
export function markContext(text: string, quote: string, context?: string) {
  if (!context || !quote || context.length > 1000) return;
  const marker = "["+quote+"]";
  const offset = context.indexOf(marker);
  if (offset < 0) return context.includes(quote) && text.includes(context) ? context : undefined;
  const raw = context.replace(marker, quote);
  const start = text.indexOf(raw);
  if (start < 0 || text.lastIndexOf(raw) !== start) return;
  return excerptAt(text, quote, start+offset, positions(text,quote));
}

// Une annotation ambiguë entre deux repères certains peut être localisée
// grâce à l’ordre des extraits, sans modifier un seul caractère de la copie.
function positioned(text: string, marks: Mark[]) {
  return marks.map(m => {
    const occurrences = positions(text, m.quote);
    const start = passageStart(text, m.quote, 0, m.hint, m.context);
    const at = m.context ? text.indexOf(m.context) : -1;
    const certain = occurrences.length === 1 || (at >= 0 && !!m.context &&
      text.lastIndexOf(m.context) === at && occurrences.filter(i =>
        i >= at && i + m.quote.length <= at + m.context!.length).length === 1);
    return {m, start, certain, occurrences};
  });
}
function orderedMarks(text: string, marks: Mark[]) {
  const entries = positioned(text,marks);
  const used = new Map<string,number>();
  let left = 0;
  return entries.map(({m, start, certain, occurrences}, index) => {
    const from = used.get(m.quote) ?? 0;
    if (certain) left = start + m.quote.length;
    else {
      const right = entries.slice(index+1).find(e=>e.certain)?.start ?? text.length;
      const inside = occurrences.filter(i=>i>=Math.max(left,from) && i+m.quote.length<=right);
      if (inside.length === 1) start = inside[0];
      else start = passageStart(text, m.quote, from, m.hint, m.context);
      if (start >= 0 && occurrences.length > 1) {
        const context = excerptAt(text, m.quote, start, occurrences);
        if (context) m = {...m, context};
      }
    }
    if (start >= 0) used.set(m.quote, start+m.quote.length);
    return {m,start};
  });
}

// Un pronom tonique en tête, repris par le sujet, est détaché.
// Éviter les séquences ambiguës (« nous nous levons », « je lui parle »).
function detachedPronouns(text: string, items: {m: Mark; start: number}[], finalReading: boolean, limit: number) {
  const pattern = /(?:^|[.!?;:]\s+|[,—]\s+|\bet\s+)((?:moi(?: aussi)?(?=\s+j(?:e\b|[’']))|toi(?: aussi)?(?=\s+tu\b)|nous(?: aussi)?(?=\s+on\b)|eux(?: aussi)?(?=\s+ils\b)))/gimu;

  for (const match of text.matchAll(pattern)) {
    const quote = match[1];
    const end = match.index + match[0].length;
    const start = end - quote.length;
    const prev = text.slice(0,start);
    if (/[«“][^»”]*$/u.test(prev) || (prev.match(/"/g)?.length ?? 0)%2 ||
        /^\s*[—–]/u.test(prev.slice(prev.lastIndexOf("\n")+1))) continue;
    // Le modèle peut avoir ciblé le sujet après la coupure ou les deux mots.
    const next = end + (text.slice(end).match(/^\s+/u)?.[0].length ?? 0);
    const existing = items.find(({start:i,m}) => m.punctuation && i >= 0 &&
      ((i < end && i+m.quote.length > start) || i === next));
    const context = excerptAt(text,quote,start,positions(text,quote));
    const subject = text.slice(next).match(/^(?:je\b|j[’']|tu\b|on\b|ils\b)/iu)?.[0];
    if (!subject) continue;
    const hint = finalReading
      ? "« "+quote+", "+text.slice(next).match(/^[^\s,.!?]+/u)?.[0]+" » La virgule sépare le groupe mis en évidence du sujet qui le reprend."
      : "Quel signe sépare « "+quote+" » du sujet « "+subject+" » qui le reprend ?";
    const m = {quote,criterion:3,context,hint,punctuation:true,insertAfter:true};
    if (existing) {
      existing.m = {...m,unit:existing.m.unit};
      existing.start = start;
    } else if (items.length < limit && !items.some(({start:i,m}) => i < end && i+m.quote.length > start)) {
      items.push({m,start});
    }
  }
}

// Le trait d’union du t euphonique relève de l’orthographe d’usage.
function hyphen(m: Mark, finalReading: boolean): Mark {
  if (!m.punctuation || !/^\p{L}+[ae] +t-(?:il|elle|on)$/iu.test(m.quote)) return m;
  const hint = finalReading
    ? "« "+m.quote.replace(/ +t-/u,"-t-")+" » Le t euphonique est encadré par deux traits d’union."
    : "Comment rattaches-tu le t euphonique au verbe et au pronom ?";
  return {...m, criterion:4, punctuation:false, unit:m.unit?.replace(/^P/,"U"), hint};
}

// Les crochets appartiennent à la localisation interne. L’élève voit une annotation.
function firstHint(m: Mark): Mark {
  const hint = m.hint.replace(/entre (?:les )?crochets/giu, "dans le passage signalé");
  if (m.criterion === 4 && /^[aà]$/iu.test(m.quote)) {
    return {...m, hint:"Remplace seulement le mot signalé par « avait ». Que remarques-tu en relisant la phrase ?"};
  }
  if (m.criterion === 4 && /^chaques$/iu.test(m.quote)) {
    return {...m, hint:"Quel nombre le déterminant impose-t-il au nom qui suit ? Vérifie sa graphie dans le dictionnaire."};
  }
  return hint === m.hint ? m : {...m,hint};
}

export function reviewLanguage(text: string, marks: Mark[], finalReading = false, options:Guidance = defaults, genre?: Genre, limit = 150): Mark[] {
  const items = orderedMarks(text, distinctMarks(text,marks.map(m=>hyphen(m,finalReading)).filter(m=>allowedMark(options,m))));
  // En poésie, laisser la lecture en contexte juger les ellipses et la ponctuation.
  const poetic = genre === "poesie3";
  for (const f of localFindings(text, finalReading)) {
    if (poetic && f.criterion === 3) continue;
    if (!selected(options, f.criterion===3 ? "S" : "G")) continue;
    if (f.criterion === 3) {
      const part = items.find(({m,start}) => m.criterion === 3 && !m.punctuation &&
        start >= f.start && start+m.quote.length <= f.start+f.quote.length);
      if (part) {
        part.start = f.start;
        part.m = {...part.m,quote:f.quote,context:f.context,hint:f.hint};
        continue;
      }
    }
    const covering = items.find(({start,m}) => start >= 0 && start <= f.start &&
      start+m.quote.length >= f.start+f.quote.length && !m.punctuation &&
      (m.criterion === 4 || m.criterion === f.criterion));
    if (covering) {
      covering.m = {...covering.m, criterion:f.criterion, hint:f.hint};
    } else if (items.length < limit) {
      items.push({start:f.start, m:{quote:f.quote,criterion:f.criterion,hint:f.hint,context:f.context,punctuation:false}});
    }
  }
  if (!poetic && selected(options,"P")) detachedPronouns(text, items, finalReading, limit);
  return items.sort((a,b)=>a.start-b.start).map(({m})=>finalReading ? m : firstHint(m));
}

// Une même citation peut viser deux occurrences ou deux fautes distinctes.
// Ne fusionner que le même diagnostic situé sans ambiguïté au même endroit.
export function distinctMarks(text: string, marks: Mark[]) {
  const seen = new Set<string>();
  return positioned(text, marks).filter(({m,start,certain})=>{
    if (m.criterion < 2 || !certain || start < 0) return true;
    const key = JSON.stringify([start,m.quote,m.criterion,!!m.punctuation,!!m.insertAfter,m.hint.trim()]);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).map(e=>e.m);
}

// Conserver les annotations pour la révision, regrouper seulement les pénalités.
// Les anciennes lectures ne portent pas d’identifiant. En cas de doute,
// ne pas déduire une faute d’usage de la seule répétition d’un mot.
export function languagePenalties(text: string, marks: Mark[]) {
  const counts = [0,0,0];
  const seen = new Set<string>();
  const usage = new Set<string>();
  const units = new Map<string, {start:number; word:string}>();
  const entries = positioned(text,marks);
  // Traiter G avant U au même emplacement, sans supprimer l'éventuelle
  // faute d’usage seule à une autre occurrence du mot.
  const grammar = new Set(entries.filter(({m,start,certain}) =>
    m.criterion === 4 && certain && start >= 0 && /^G[1-9]\d{0,2}$/.test(m.unit ?? "")
  ).map(({m,start}) => start+"|"+m.quote));
  for (const {m,start,certain} of entries) {
    if (m.criterion < 2) continue;
    if (certain && m.criterion === 4 && m.unit?.startsWith("U") && grammar.has(start+"|"+m.quote)) continue;
    const weight = m.criterion === 3 && m.punctuation ? 0.5 : 1;
    const word = m.quote.toLocaleLowerCase("fr").normalize("NFC");
    const single = /^\p{L}+$/u.test(word);
    const allowed = m.criterion === 2 ? "V" : m.criterion === 4 ? "UG" : m.punctuation ? "P" : "S";
    const unit = m.unit && /^[VSPUG][1-9]\d{0,2}$/.test(m.unit) && allowed.includes(m.unit[0]) ? m.unit : "";
    if (m.criterion === 4 && single) {
      if (certain && start >= 0) {
        const location = start+"|"+word;
        if (seen.has(location)) continue;
        seen.add(location);
      }
      if (unit[0] === "U" || (!m.unit && /dictionnaire|orthographe d[’']usage/iu.test(m.hint)
          && !/accord|pluriel|sujet|conjugaison/iu.test(m.hint))) {
        if (usage.has(word)) continue;
        usage.add(word);
      }
    }
    if (unit && certain && start >= 0) {
      const prior = units.get(unit);
      if (!prior) units.set(unit,{start,word});
      else if (unit[0] === "U") {
        if (prior.word.replace(/s$/u,"") === word.replace(/s$/u,"")) continue;
      } else if (unit[0] === "V") {
        if (prior.word.slice(0,4) === word.slice(0,4)) continue;
      } else if (!/[.!?;\n]/u.test(text.slice(Math.min(prior.start,start),Math.max(prior.start,start)))) continue;
    }
    counts[m.criterion-2] += weight;
  }
  return counts;
}

// Tableau de correspondance de 4e (Institut Tshakapesh, voir docs/francais.md).
// Chaque ligne donne la longueur maximale et les plafonds des niveaux A à D.
// Le tableau décrit des niveaux et ne fixe pas de points à l’intérieur d’un niveau.
const gradeFourBands = [
  [100, [1, 2, 3, 4],    [1, 2, 3, 4]],
  [150, [1, 3, 5, 6],    [1, 3, 5, 7]],
  [200, [2, 4, 7, 8],    [2, 4, 7, 9]],
  [250, [2, 5, 8, 10],   [3, 6, 9, 12]],
  [300, [3, 7, 10, 12],  [3, 7, 10, 14]],
  [350, [3, 7, 11, 14],  [4, 8, 12, 17]],
  [400, [4, 8, 13, 16],  [5, 9, 14, 19]],
  [450, [4, 10, 15, 19], [5, 10, 16, 21]],
  [500, [5, 11, 17, 21], [6, 12, 18, 24]],
  [550, [5, 12, 18, 23], [6, 13, 19, 26]],
] as const;

function bandScore(criterion:3|4, count:number, limits:readonly number[], proposed:number) {
  const band = limits.filter(limit => count > limit).length;
  const scale = scales[criterion];
  if (!count) return scale[0];
  // Si la proposition sort du niveau, retenir le palier le plus proche.
  return Math.max(scale[band*3+2], Math.min(scale[band*3], proposed));
}

export function scoreLanguage(review: Review, text: string, finalReading = false, genre:Genre="opinion") {
  const marks = review.marks = distinctMarks(text, review.marks.map(m=>hyphen(m,finalReading)));
  const counts = languagePenalties(text,marks);
  const length = words(text);
  const scores = (isThird(genre) ? thirdLanguageScores : languageScores)(counts,length);
  const alerts: string[] = [];
  if (scores) review.scores.splice(2,3,...scores);
  else if (isThird(genre)) {
    alerts.push("Hors des repères de 301 à 400 mots. Confirmer les estimations de langue selon le genre et la longueur.");
  } else {
    review.scores[2] = vocabularyScore(counts[0]);
    const row = gradeFourBands.find(([max])=>length > 0 && length <= max);
    if (row) {
      review.scores[3] = bandScore(3,counts[1],row[1],review.scores[3]);
      review.scores[4] = bandScore(4,counts[2],row[2],review.scores[4]);
      alerts.push("Texte de "+length+" mots. Confirmer les points de C4 et C5 à l’intérieur des niveaux de 4e secondaire, surtout près d’un seuil.");
    } else {
      alerts.push("C4 et C5 à confirmer pour ce texte de "+length+" mots. Les repères de 4e secondaire vont jusqu’à 550 mots.");
    }
  }
  const seen = new Set<string>();
  for (const {m,start,certain} of positioned(text,marks)) {
    if (m.criterion < 2) continue;
    const key = start+"|"+m.quote;
    if (!certain || start < 0 || seen.has(key)) {
      alerts.push("Confirmer les annotations qui se répètent ou se superposent avant de compter les erreurs.");
      break;
    }
    seen.add(key);
  }
  if (alerts.length || review.moderation) {
    // À chaque relecture de langue, remplacer les alertes de la lecture précédente.
    const previous = review.moderation;
    review.moderation = {...previous, alerts:[...(previous?.contentAlerts ?? previous?.alerts ?? []), ...alerts],
      contentAlerts: previous?.contentAlerts ?? previous?.alerts ?? []};
  }
}
