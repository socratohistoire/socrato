export type QuestionHighlight = { start: number; end: number };

export function normalizeQuestionHighlights(value: unknown, length: number): QuestionHighlight[] {
  if (!Array.isArray(value) || !Number.isSafeInteger(length) || length < 0) return [];
  const ranges = value.slice(0, 500).flatMap(item => {
    if (!item || typeof item !== "object" || !Number.isSafeInteger(item.start) || !Number.isSafeInteger(item.end)) return [];
    const start = Math.max(0, Math.min(length, item.start));
    const end = Math.max(0, Math.min(length, item.end));
    return end > start ? [{ start, end }] : [];
  }).sort((a,b) => a.start-b.start || a.end-b.end);
  const merged: QuestionHighlight[] = [];
  for (const range of ranges) {
    const previous = merged.at(-1);
    if (previous && range.start <= previous.end) previous.end = Math.max(previous.end, range.end);
    else merged.push({ ...range });
  }
  return merged;
}

/** Une sélection déjà entièrement colorée efface uniquement le passage sélectionné. */
export function toggleQuestionHighlight(current: readonly QuestionHighlight[], selection: QuestionHighlight, length: number): QuestionHighlight[] {
  const ranges = normalizeQuestionHighlights(current, length);
  const selected = normalizeQuestionHighlights([selection], length)[0];
  if (!selected) return ranges;
  const covered = ranges.some(range => range.start <= selected.start && range.end >= selected.end);
  if (!covered) return normalizeQuestionHighlights([...ranges, selected], length);
  return ranges.flatMap(range => {
    if (range.end <= selected.start || range.start >= selected.end) return [range];
    return [
      ...(range.start < selected.start ? [{start:range.start,end:selected.start}] : []),
      ...(range.end > selected.end ? [{start:selected.end,end:range.end}] : []),
    ];
  });
}

export function restoreQuestionHighlights(value: unknown, text: string): QuestionHighlight[] {
  if (!value || typeof value !== "object" || !("text" in value) || value.text !== text || !("ranges" in value)) return [];
  return normalizeQuestionHighlights(value.ranges, text.length);
}

export function questionHighlightSegments(text: string, ranges: readonly QuestionHighlight[]) {
  const segments: {text:string; start:number; highlighted:boolean}[] = [];
  let cursor = 0;
  for (const range of normalizeQuestionHighlights(ranges,text.length)) {
    if (range.start > cursor) segments.push({text:text.slice(cursor,range.start),start:cursor,highlighted:false});
    segments.push({text:text.slice(range.start,range.end),start:range.start,highlighted:true});
    cursor=range.end;
  }
  if (cursor < text.length) segments.push({text:text.slice(cursor),start:cursor,highlighted:false});
  return segments;
}
