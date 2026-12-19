// Le modèle repère les paires dans la requête ARP existante. Les valeurs sont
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

export const numericInstructions = `Pour chaque P, inclus les données chiffrées dans quote. Dans donnees, associe chaque nombre directement cité (même en lettres) au nombre du même fait dans content du document choisi, en respectant événement, ligne, colonne, année et unité. Recopie dans eleve et source uniquement la valeur complète avec son unité ou sa date entière, sans transformation. Exclure numéros de document, déductions, conversions et calculs. [] si aucune paire. Compare les ordres de grandeur (mille, million, milliard), dates, montants, quantités et pourcentages. Une valeur contredite est incorrect avec controle=contradiction même si l'idée est bonne. Guide vers la donnée concernée sans donner le chiffre attendu. Accepte les arrondis raisonnables. Ne réclame pas de chiffre facultatif.`;

const vocabulary = new Map("zero un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize".split(" ").map((w,i) => [w,i]));
for (const [word,n] of Object.entries({une:1, vingt:20, vingts:20, trente:30, quarante:40, cinquante:50, soixante:60})) vocabulary.set(word,n);
const scales = new Map([["mille",1e3],["million",1e6],["millions",1e6],["milliard",1e9],["milliards",1e9]]);
const months = "janvier fevrier mars avril mai juin juillet aout septembre octobre novembre decembre".split(" ");

function clean(text: string) {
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

const feedback = {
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
  if (value !== undefined && value > 0) return { value, unit: key };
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

function compare(pair: NumericPair, quote: string, source: string) {
  const a = clean(pair.eleve), b = clean(pair.source);
  if (!anchored(quote,a) || !anchored(source,b) || a === b) return;
  if (pair.nature === "date") {
    const x = dateParts(a), y = dateParts(b);
    if (x && y && (x.year !== y.year || (x.month && y.month && x.month !== y.month)
      || (x.day && y.day && x.day !== y.day))) return feedback.date;
    return;
  }
  const x = measure(a), y = measure(b);
  if (!x || !y) return;
  const units = ["$", "£", "%", "acre", "jour", "an", "tonne"];
  if (units.includes(x.unit) && units.includes(y.unit) && x.unit !== y.unit) return feedback.unite;
  if (x.value === y.value) return;
  // Un arrondi, une borne ou une conversion ne se juge pas par égalité stricte.
  const ratio = x.value / y.value;
  if (ratio > 0.9 && ratio < 1.1 && /\b(environ|pres de|quelque|autour de|approximativement|a peu pres|plus de|moins de)\b/.test(quote)) return;
  if (pair.nature === "montant" && (ratio >= 100 || ratio <= 0.01)) {
    return "L’ordre de grandeur du montant est inexact. Quel mot accompagne le nombre dans le document ?";
  }
  return feedback[pair.nature];
}

export function checkEvidenceNumbers(quote: string, doc: {id: string; content: string}, pairs: NumericPair[] = []) {
  const text = clean(quote), source = clean(doc.content);
  if (!text || !source) return;
  // Ne pas juger par simple égalité une correction citant aussi
  // la valeur rejetée, ni un calcul personnel à partir d'une ligne du tableau.
  if (/\b(?:au lieu de|et non|plutot que|ce n.est pas|contrairement a)\b/.test(text)) return;
  for (const pair of Array.isArray(pairs) ? pairs : []) {
    if (!pair || !kinds.includes(pair.nature) || typeof pair.eleve !== "string" || typeof pair.source !== "string") continue;
    const mismatch = compare(pair, text, source);
    if (mismatch) return mismatch;
  }

  // Même en l'absence de paire, on peut identifier un ministère par ses
  // deux dirigeants, et un montant unique par son unité et son échelle.
  if (doc.id === "AANB-S-002" && /\bbrown\b/.test(text) && /\bdorion\b/.test(text) && !/coalition/.test(text)) {
    const expected = source.match(/(\d{4}): [^:\n]{0,20}brown et [^:]{0,15}dorion\b/)?.[1];
    const years = text.match(/\b[12]\d{3}\b/g);
    if (expected && years?.length === 1 && years[0] !== expected && /\b(?:forme\w*|remplac\w*|dure|ministere|gouvernement)\b/.test(text))
      return feedback.date;
  }
  const sums = (s: string) => [...s.matchAll(/\b(?:\d+(?:[,.]\d+)?|[a-z]+) (millions?|milliards?)(?: de dollars\b| *\$)/g)];
  const amounts = sums(source), claims = sums(text);
  if (amounts.length === 1 && claims.length === 1 && !/\b(?:actuels?|aujourd|equivaut|converti|difference|totalise)\b/.test(text)
      && amounts[0][1].startsWith("milliard") !== claims[0][1].startsWith("milliard")) {
    return compare({nature:"montant",eleve:claims[0][0],source:amounts[0][0]},text,source);
  }
}
