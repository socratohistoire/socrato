// Retrouve uniquement une citation du texte original, avec tolérance typographique.
// Une paraphrase ou un passage ambigu reste refusé.
export function alignQuoteToSource(sourceText: string, quote: string): string | undefined {
  if (!quote) return "";
  if (sourceText.includes(quote)) return quote;
  const normalize = (value: string) => {
    let text = "";
    const starts: number[] = [];
    const ends: number[] = [];
    let offset = 0;
    for (const character of value) {
      const normalized = /\s/u.test(character) ? " " : character.replace(/[‘’`]/g, "'").replace(/[‐‑–—]/g, "-").toLocaleLowerCase("fr-CA");
      for (let index = 0; index < normalized.length; index += 1) {
        const unit = normalized[index];
        if (unit === " " && text.endsWith(" ")) ends[ends.length - 1] = offset + character.length;
        else { text += unit; starts.push(offset); ends.push(offset + character.length); }
      }
      offset += character.length;
    }
    return { text, starts, ends };
  };
  const source = normalize(sourceText);
  const normalizedQuote = normalize(quote).text.trim();
  if (!normalizedQuote) return undefined;
  const start = source.text.indexOf(normalizedQuote);
  if (start < 0 || source.text.indexOf(normalizedQuote, start + 1) !== -1) return undefined;
  return sourceText.slice(source.starts[start], source.ends[start + normalizedQuote.length - 1]);
}
