import { alignQuoteToSource } from "./align-quote.ts";

// Le modèle repère les paires dans la requête d’analyse existante. Les valeurs sont
// relues dans la copie et le dossier, jamais reprises d'une valeur calculée par l'IA.
const kinds = ["date", "montant", "pourcentage", "quantite"] as const;
type Kind = typeof kinds[number];
export type NumericPair = { nature: Kind; eleve: string; source: string };
export const numericSchema = {
  type: "array", maxItems: 8,
  items: { type: "object", additionalProperties: false, required: ["nature","eleve","source"],
    properties: { nature: { type: "string", enum: kinds },
      eleve: { type: "string", maxLength: 100 }, source: { type: "string", maxLength: 100 } } },
};

const vocabulary = new Map("zero un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize".split(" ").map((w,i) => [w,i]));
for (const [word,n] of Object.entries({une:1, vingt:20, vingts:20, trente:30, quarante:40, cinquante:50, soixante:60})) vocabulary.set(word,n);
const scales = new Map([["mille",1e3],["million",1e6],["millions",1e6],["milliard",1e9],["milliards",1e9]]);
const months = "janvier fevrier mars avril mai juin juillet aout septembre octobre novembre decembre".split(" ");

export function cleanNumericText(text: string) {
  return text.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/\s+/g," ")
    .replace(/([a-z])[-‑–](?=[a-z])/g,"$1 ").trim();
}

function frenchNumber(text: string) {
  let total = 0, group = 0, previousScale = Infinity;
  for (const word of text.split(" ")) {
    if (word === "et") continue;
    const power = scales.get(word);
    if (power) {
      if (power >= previousScale) return;
      total += (group || 1) * power;
      previousScale = power;
      group = 0;
    } else if (/^cents?$/.test(word)) group = (group || 1) * 100;
    else if (group === 4 && /^vingts?$/.test(word)) group = 80;
    else {
      const n = vocabulary.get(word) ?? Number(word.replace(",","."));
      if (!Number.isFinite(n)) return;
      group += n;
    }
  }
  return total + group;
}

export const feedback = {
  date: "La date ne correspond pas à cet événement. Quelle date le document lui associe-t-il ?",
  montant: "Le montant est inexact. Quelle somme le document indique-t-il pour ce fait ?",
  pourcentage: "Le pourcentage est inexact. Quel taux est indiqué pour cette période ?",
  quantite: "La quantité est inexacte. Quelle valeur lis-tu pour ce même fait dans le document ?",
  unite: "L’unité ne correspond pas à cette donnée. Dans quelle unité le document l’exprime-t-il ?",
};

const datePattern = new RegExp("^(?:(\\d{1,2})(?:er)? )?(" + months.join("|") + ") (\\d{4})$");
function dateParts(value: string) {
  const m = datePattern.exec(value);
  if (m) return { year: +m[3], month: m[2], day: Number(m[1]) || undefined };
  if (/^\d{4}$/.test(value)) return { year: +value, month: undefined, day: undefined };
}

const unitPattern = / *(?:d['’]|de )?(\$|£|%|pour cent|dollars?|livres?|acres?|tonnes?(?: courtes?)?|habitants?|personnes?|ouvriers?|machines?|etablissements?|deputes?|sieges?|voix|ans?|jours?|patriotes?)$/;
function measure(raw: string) {
  const text = raw.replace(/(\d) *m\$/,"$1 millions $").replace(/(\d) *g\$/,"$1 milliards $");
  const unit = text.match(unitPattern)?.[1] ?? "";
  const key = unit.replace(/s$/,"").replace(/^dollar$/,"$").replace(/^livre$/,"£").replace("pour cent","%");
  const value = frenchNumber(text.replace(unitPattern,"").replace(/(\d) (?=\d{3}\b)/g,"$1").trim());
  if (/\d|[a-z]/.test(text.replace(unitPattern,"")) && value !== undefined && value >= 0) return { value, unit: key };
}

// Refuser les fragments numériques tronqués, p. ex. « 7 » dans « 17 »,
// « 7 » dans « 7 millions » ou « 426 » dans « 4 265 ».
function anchored(text: string, value: string) {
  if (!value || value.length > 100) return false;
  const i = text.indexOf(value);
  if (i === -1 || /[a-z0-9]$|\d[,.]$/.test(text.slice(0,i))) return false;
  if (/^\d{3}\b/.test(value) && /\d $/.test(text.slice(0,i))) return false;
  const rest = text.slice(i+value.length);
  return !/^[a-z0-9]|^[,.]\d|^ (?:mille|millions?|milliards?|cents?|\d{3})\b/.test(rest);
}

export function compare(pair: NumericPair, quote: string, source: string) {
  if (!pair || !kinds.includes(pair.nature) || typeof pair.eleve !== "string" || typeof pair.source !== "string") return;
  const a = cleanNumericText(pair.eleve), b = cleanNumericText(pair.source);
  if (!anchored(quote,a) || !anchored(source,b) || a === b) return;
  if (pair.nature === "date") {
    const x = dateParts(a), y = dateParts(b);
    if (x && y && (x.year !== y.year || (x.month && y.month && x.month !== y.month)
      || (x.day && y.day && x.day !== y.day))) return feedback.date;
    return;
  }
  const x = measure(a), y = measure(b);
  if (!x || !y) return;
  // L'en-tête peut porter le facteur d'échelle de toute la colonne.
  const scale = source.match(/\b(?:en|unite\s*:)\s+(milliers|millions|milliards) de dollars\b/)?.[1];
  if (scale && pair.nature !== "pourcentage" && !y.unit && !/\b(?:mille|millions?|milliards?)\b/.test(b)) {
    const absolute = y.value * (scale === "milliers" ? 1e3 : scale === "millions" ? 1e6 : 1e9);
    if (/\b(?:mille|millions?|milliards?)\b|[$£]|dollars?/.test(a)) y.value = absolute;
    else if (x.value === absolute) return;
  }
  const units = ["$", "£", "%", "acre", "jour", "an", "tonne"];
  if (units.includes(x.unit) && units.includes(y.unit) && x.unit !== y.unit) return feedback.unite;
  if (Math.abs(x.value-y.value) <= Number.EPSILON * Math.max(x.value,y.value)) return;
  // Un arrondi, une borne ou une conversion ne se juge pas par égalité stricte.
  const ratio = x.value / y.value;
  if (ratio > 0.9 && ratio < 1.1 && /\b(environ|pres de|quelque|autour de|approximativement|a peu pres|plus de|moins de)\b/.test(quote)) return;
  if ((scale || pair.nature === "montant") && (ratio >= 100 || ratio <= 0.01)) {
    if (scale) return "L’ordre de grandeur du montant est inexact. Dans quelle unité le tableau présente-t-il les montants ?";
    return "L’ordre de grandeur du montant est inexact. Quel mot accompagne le nombre dans le document ?";
  }
  return feedback[pair.nature];
}


export const numberedNumericSchema = (allowRubric = false) => ({
  ...numericSchema, items: {
    ...numericSchema.items, required: [...numericSchema.items.required, "document"],
    properties: { ...numericSchema.items.properties, document: { type: "integer", minimum: allowRubric ? 0 : 1, maximum: 30 } },
  },
});
export type NumberedPair = NumericPair & { document: number };
export type NumericSource = { number: number; content: string };

export const numericComparisonInstructions = `Dans donnees, compare uniquement les valeurs que l’élève affirme dans cet élément du dernier envoi. Pour chaque date, montant, quantité ou pourcentage directement comparable, indique le numéro du document autorisé et recopie mot pour mot les deux valeurs complètes avec unité (eleve, source). Même événement, ligne, colonne, période et échelle, y compris celles de l’en-tête. Ne compare pas un calcul, une conversion, une citation ni un numéro de document. [] si aucune paire. Accepte équivalents et arrondis raisonnables, sans exiger un chiffre facultatif. En cas de donnée fausse, controle=contradiction, conserve l’idée juste séparément`;
export const numericInstructions = numericComparisonInstructions + ` et cible uniquement la valeur dans la relance sans révéler la solution.`;

// Ne jamais souligner une valeur absente de la dernière réponse ou comparer
// avec une autre case, une notice de source ou un document non pertinent.
// Pour les montants de section A, respecter la précision réellement écrite.
// 2,08 millions est l’arrondi de 2 082 936 même sans le mot « environ ».
function matchesRoundedAmount(pair: NumericPair) {
  if (pair.nature !== "montant" || typeof pair.source !== "string") return false;
  const a = cleanNumericText(pair.eleve);
  const digits = a.match(/^\d+[.,](\d{1,6}) (millions?|milliards?)\b/u);
  if (!digits) return false;
  const x = measure(a), y = measure(cleanNumericText(pair.source));
  if (!x || !y || (x.unit && y.unit && x.unit !== y.unit)) return false;
  const step = scales.get(digits[2])! / 10 ** digits[1].length;
  return Math.abs(x.value - y.value) < step / 2 && Math.abs(x.value - y.value) < y.value * 0.01;
}

export function findNumericError(answer: string, sources: NumericSource[], pairs?: NumberedPair[], passage = "", allowRoundedAmounts = false) {
  const text = cleanNumericText(answer);
  if (/\b(?:au lieu de|et non|plutot que|ce n.est pas|contrairement a)\b/.test(text)) return;
  for (const pair of Array.isArray(pairs) ? pairs : []) {
    if (!pair || typeof pair.eleve !== "string") continue;
    const doc = sources.find(d => d.number === pair.document);
    if (!doc?.content) continue;
    const quote = alignQuoteToSource(answer, pair.eleve.trim());
    if (!quote || quote.length > 100) continue;
    if (allowRoundedAmounts && matchesRoundedAmount(pair)) continue;
    const issue = compare(pair, text, cleanNumericText(doc.content));
    if (issue) return { quote: scaleWord(quote, pair.source), document: doc.number, message: doc.number
      ? "Document " + doc.number + " — " + issue
      : issue.split(". ")[0] + ". Quelle donnée correspond à ce fait historique ?" };
  }

  // Si l'IA oublie la paire, le même nombre suivi d'une échelle différente
  // reste vérifiable dans le passage attribué à cette case. Une seule source
  // doit le confirmer. Ne pas rapprocher arbitrairement deux montants.
  if (!passage || !answer.includes(passage) || /\b(?:ecart|total|somme|hausse de|baisse de|converti|equivaut|actuels?)\b/.test(text)) return;
  const amounts = [...passage.matchAll(/\b(\d{1,3}(?:[ \u00a0\u202f]\d{3})*|\d+)\s+(millions?|milliards?)(?: de dollars\b|\s*\$)/giu)];
  if (amounts.length !== 1) return;
  const [amount, value, word] = amounts[0];
  if (Number(value.replace(/\s/g,"")) < 10 || /[\d,.]\s*$/.test(passage.slice(0,amounts[0].index))) return;
  const matches = sources.flatMap(doc => {
    if (!doc.number) return [];
    const source = cleanNumericText(doc.content);
    const n = cleanNumericText(value);
    const units = ["millions", "milliards"].map(unit => n+" "+unit+" de dollars").filter(term=>anchored(source,term));
    if (/\ben (?:millions|milliards) de dollars\b/.test(source) && anchored(source,n)) units.push(n);
    return units.map(ref=>({doc,issue: compare({nature:"montant",eleve:amount,source:ref},text,source)}));
  });
  if (matches.length === 1 && matches[0].issue) {
    const {doc,issue} = matches[0];
    return { quote: word, document: doc.number, message: "Document " + doc.number + " — " + issue };
  }
}

function scaleWord(quote: string, reference: string) {
  const word = quote.match(/\bmilli(?:on|ard)s?\b/i)?.[0];
  const digits = (value: string) => value.replace(/[^\d,.]/g,"");
  return word && digits(quote) && digits(quote) === digits(reference) ? word : quote;
}
