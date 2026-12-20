import { cleanNumericText as clean, compare, feedback, type NumericPair } from "./numeric-evidence.ts";
export { numericSchema, type NumericPair } from "./numeric-evidence.ts";

export const numericInstructions = `Pour chaque P, inclus les données chiffrées dans quote. Dans donnees, associe chaque nombre directement cité (même en lettres) au nombre du même fait dans content du document choisi, en respectant événement, ligne, colonne, année et unité. Recopie dans eleve et source uniquement la valeur complète avec son unité ou sa date entière, sans transformation. Exclure numéros de document, déductions, conversions et calculs. [] si aucune paire. Compare les ordres de grandeur (mille, million, milliard), dates, montants, quantités et pourcentages. Une valeur contredite est incorrect avec controle=contradiction même si l'idée est bonne. Guide vers la donnée concernée sans donner le chiffre attendu. Accepte les arrondis raisonnables. Ne réclame pas de chiffre facultatif.`;

export function checkEvidenceNumbers(quote: string, doc: {id: string; content: string}, pairs: NumericPair[] = []) {
  const text = clean(quote), source = clean(doc.content);
  if (!text || !source) return;
  // Ne pas juger par simple égalité une correction citant aussi
  // la valeur rejetée, ni un calcul personnel à partir d'une ligne du tableau.
  if (/\b(?:au lieu de|et non|plutot que|ce n.est pas|contrairement a)\b/.test(text)) return;
  for (const pair of Array.isArray(pairs) ? pairs : []) {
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
