import type { SectionCScore } from "../pedagogical-session-engine/section-c-score.ts";
import type { ARPElement, ARPPart } from "../pedagogical-session-engine/types.ts";

export const ARP_ROLES = ["affirmation", "reason", "evidence"] as const;
export type ARPRole = typeof ARP_ROLES[number];
export type ARPReview = { sourceText: string; elements: ARPElement[]; score?: SectionCScore; initial?: number; previous?: SectionCScore; correctionQuote?: string };
export type ARPSegment = { text: string; roles: ARPRole[]; needsReview: boolean };
export const ARP_LABELS = { affirmation: "A — Affirmation", reason: "R — Raison", evidence: "P — Preuve (fait)" };

// Une case d’appui, une seule modification ciblée à la fois. Ne pas remplacer
// l'explication juste lorsqu'un fait manque (ou l'inverse).
export function schemaReviewRoles(element: ARPElement): readonly ARPRole[] {
  // Rendre visible le fait mal associé même si l’explication reste à ajouter.
  const targetEvidence = element.reason.status === "present" && element.evidence.status !== "present"
    || element.evidence.status === "unrelated" && element.reason.status !== "unrelated";
  return ["affirmation", targetEvidence ? "evidence" : "reason"];
}

export function schemaReviewStatus(role: ARPRole, status: ARPPart["status"]) {
  if (status === "present") return "juste";
  if (status === "missing") return {
    affirmation: "à ajouter", reason: "explication manquante", evidence: "fait manquant",
  }[role];
  return ARP_STATUS_LABELS[status];
}

export function schemaAppuiText(review: ARPReview, index: number) {
  const parts = (["reason", "evidence"] as const)
    .map(role => arpPartDisplayText(review, index, role)).filter(Boolean);
  if (parts.length < 2) return parts[0] ?? "";
  const [a, b] = parts.sort((x,y) => review.sourceText.indexOf(x) - review.sourceText.indexOf(y));
  if (a.includes(b)) return a;
  if (b.includes(a)) return b;
  const start = review.sourceText.indexOf(a);
  const next = review.sourceText.indexOf(b);
  if (start >= 0 && next >= start && !/[\p{L}\d]/u.test(review.sourceText.slice(start + a.length, next))) {
    return review.sourceText.slice(start, next + b.length);
  }
  return a + " […] " + b;
}
export const ARP_SYMBOLS: Record<ARPPart["status"], string> = { present: "✓", missing: "!", incorrect: "!", partial: "!", unrelated: "!" };
export const ARP_STATUS_LABELS: Record<ARPPart["status"], string> = { present: "repéré", missing: "manquant", incorrect: "à corriger", partial: "à compléter", unrelated: "lien à revoir" };

// Le texte est découpé sans jamais le réécrire. Les fonctions qui se chevauchent
// restent visibles sur un seul passage; une citation ambiguë n’est pas surlignée.
export function arpTextSegments({ sourceText, elements, correctionQuote }: ARPReview): ARPSegment[] {
  const ranges: Array<{ start: number; end: number; role: ARPRole | null; needsReview: boolean }> = elements.flatMap((element) => ARP_ROLES.flatMap((role) => {
    const part = element[role];
    if (!part.quote || part.status === "missing") return [];
    const start = sourceText.indexOf(part.quote);
    if (start < 0 || sourceText.indexOf(part.quote, start + 1) !== -1) return [];
    return [{ start, end: start + part.quote.length, role, needsReview: part.status !== "present" }];
  }));
  if (correctionQuote) {
    const start = sourceText.indexOf(correctionQuote);
    if (start >= 0 && sourceText.indexOf(correctionQuote, start + 1) === -1) ranges.push({ start, end: start + correctionQuote.length, role: null, needsReview: true });
  }
  const boundaries = [...new Set([0, sourceText.length, ...ranges.flatMap(({ start, end }) => [start, end])])].sort((a, b) => a - b);
  return boundaries.slice(0, -1).map((start, index) => {
    const end = boundaries[index + 1];
    const active = ranges.filter((range) => range.start <= start && range.end >= end);
    return { text: sourceText.slice(start, end), roles: ARP_ROLES.filter((role) => active.some((range) => range.role === role)), needsReview: active.some((range) => range.needsReview) };
  });
}

// Une seule composante change; les autres passages restent exactement tels quels.
export function applyARPRevision(review: ARPReview, elementIndex: number, role: ARPRole, value: string): string {
  const element = review.elements[elementIndex];
  const replacement = value.trim();
  if (!element || !replacement) throw new Error("Écris l’élément à ajouter ou à modifier.");
  const quote = arpPartDisplayText(review, elementIndex, role);
  const uniquePosition = (text: string) => {
    if (!text) return -1;
    const start = review.sourceText.indexOf(text);
    return start >= 0 && review.sourceText.indexOf(text, start + 1) === -1 ? start : -1;
  };
  if (!quote && element[role].status === "partial" && uniquePosition(replacement) >= 0) return review.sourceText;
  if (quote) {
    const start = uniquePosition(quote);
    if (start < 0) throw new Error("Ce passage ne peut pas être remplacé avec certitude. Ta correction reste dans la case.");
    const tail = review.sourceText.slice(start + quote.length);
    const end = /[.!?]$/u.test(replacement) && tail.startsWith(".") ? tail.slice(1) : tail;
    return review.sourceText.slice(0, start) + replacement + end;
  }
  let position = -1;
  const roleIndex = ARP_ROLES.indexOf(role);
  for (const previous of ARP_ROLES.slice(0, roleIndex).reverse()) {
    const start = uniquePosition(element[previous].quote);
    if (start >= 0) { position = start + element[previous].quote.length; break; }
  }
  if (position < 0) {
    for (const next of ARP_ROLES.slice(roleIndex + 1)) {
      const start = uniquePosition(element[next].quote);
      if (start >= 0) { position = start; break; }
    }
  }
  if (position < 0) {
    for (const nextElement of review.elements.slice(elementIndex + 1)) {
      const start = uniquePosition(nextElement.affirmation.quote);
      if (start >= 0) { position = start; break; }
    }
  }
  if (position < 0) position = review.sourceText.length;
  if (/[.!?]/u.test(review.sourceText[position] ?? "")) position++;
  const before = review.sourceText.slice(0, position);
  const after = review.sourceText.slice(position);
  return before + (before && !/\s$/.test(before) ? " " : "") + replacement + (after && !/^\s/.test(after) ? " " : "") + after;
}

export const SECTION_C_MARKERS = {
  start: { label: "Présenter la première idée", examples: ["D’abord, …", "En premier lieu, …"] },
  explain: { label: "Expliquer pourquoi", examples: ["En effet, …", "… parce que …"] },
  effect: { label: "Montrer une conséquence", examples: ["Ainsi, …", "Par conséquent, …"] },
  fact: { label: "Introduire un fait", examples: ["Par exemple, …", "Selon le document …, …"] },
  transition: { label: "Passer à la deuxième idée", examples: ["Ensuite, …", "Par ailleurs, …"] },
};

export function arpRelationMarkerSuggestion(review: ARPReview, elementIndex: number, role: ARPRole): { label: string; examples: string[] } | null {
  const part = review.elements[elementIndex]?.[role];
  if (!part || part.status === "unrelated" || (!part.quote && part.status === "present")) return null;
  if (role === "affirmation") {
    if (part.status !== "missing") return null;
    return elementIndex === 0 ? SECTION_C_MARKERS.start : SECTION_C_MARKERS.transition;
  }
  // Le repérage peut commencer après le marqueur : regarde aussi le début de la phrase.
  const start = part.quote ? review.sourceText.indexOf(part.quote) : -1;
  const prefix = start >= 0 ? review.sourceText.slice(Math.max(0, start - 160), start) : "";
  const boundary = Math.max(prefix.lastIndexOf("."), prefix.lastIndexOf("!"), prefix.lastIndexOf("?"), prefix.lastIndexOf("\n"));
  const text = (prefix.slice(boundary + 1) + part.quote).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[‘’]/g, "'").toLowerCase();
  if (role === "reason") {
    if (/\b(?:parce que|parce qu'|car|puisque|puisqu'|en effet|effectivement|cela s'explique par|ceci s'explique par|c'est pourquoi|en raison de|a cause de|etant donne que|etant donne qu'|donc|ainsi|par consequent|en consequence|ce qui|de sorte que|si bien que|comme)\b/u.test(text)) return null;
    return { label: "Relier ton explication à ton idée", examples: ["En effet, …", "… parce que …", "Ainsi, …"] };
  }
  if (/\b(?:par exemple|ainsi|en effet|selon|d'apres|comme le montre|comme l'indique|dans (?:le|les|ce|cet) (?:document|tableau|texte|extrait))\b/u.test(text)
    || /\b(?:le|ce) (?:document|tableau|texte).{0,45}\b(?:indique|montre|precise|revele)\b/u.test(text)) return null;
  return SECTION_C_MARKERS.fact;
}

// Garde visible le marqueur de l’élève même si le repérage commence juste après.
export function arpPartDisplayText(review: ARPReview, elementIndex: number, role: ARPRole): string {
  const quote = review.elements[elementIndex]?.[role].quote ?? "";
  if (!quote || role === "affirmation") return quote;
  const start = review.sourceText.indexOf(quote);
  if (start < 0 || review.sourceText.indexOf(quote, start + 1) !== -1) return quote;
  const before = review.sourceText.slice(Math.max(0, start - 160), start);
  const boundary = Math.max(before.lastIndexOf("."), before.lastIndexOf("!"), before.lastIndexOf("?"), before.lastIndexOf("\n"));
  const prefix = before.slice(boundary + 1).trimStart();
  if (/^(?:en effet|par exemple|selon|d['’]après|comme le montre|dans le document|le tableau|le document)/iu.test(prefix)) return prefix + quote;
  return quote;
}

export function arpChangedTextRange(previous: string | null, current: string): { start: number; end: number } {
  if (previous === null) return { start: 0, end: current.length };
  let start = 0;
  while (start < previous.length && start < current.length && previous[start] === current[start]) start += 1;
  let previousEnd = previous.length;
  let end = current.length;
  while (previousEnd > start && end > start && previous[previousEnd - 1] === current[end - 1]) { previousEnd -= 1; end -= 1; }
  return { start, end };
}
