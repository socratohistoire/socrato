import { criteria, type Mark } from "../../lib/francais/model";
// Only reproduce a small vocabulary of formatting nodes, never trusted HTML.
export function clean(root: HTMLElement) {
  const out = document.createElement("div");
  function append(parent: HTMLElement, node: Node) {
    if (node.nodeType === Node.TEXT_NODE) {
      parent.append(node.textContent ?? "");
      return;
    }
    if (!(node instanceof HTMLElement)) return;
    let next = parent;
    if (
      /^(P|BR|DIV|H2|B|STRONG|I|EM|U|S|STRIKE|UL|OL|LI|FONT|BLOCKQUOTE)$/.test(
        node.tagName,
      )
    ) {
      next = document.createElement(node.tagName);
      const align = node.style.textAlign;
      if (["left", "center", "right", "justify"].includes(align))
        next.style.textAlign = align;
      if (node.tagName === "FONT") {
        const face = node.getAttribute("face") || "",
          size = node.getAttribute("size") || "";
        if (["Georgia", "Arial", "Verdana"].includes(face))
          next.setAttribute("face", face);
        if (/^[1-7]$/.test(size)) next.setAttribute("size", size);
      }
      parent.append(next);
    }
    node.childNodes.forEach((child) => append(next, child));
  }
  root.childNodes.forEach((n) => append(out, n));
  return out;
}
export function restore(root: HTMLElement, html: string, text: string) {
  const fragment = document.createElement("template");
  fragment.innerHTML = html;
  const tmp = document.createElement("div");
  tmp.append(fragment.content);
  root.replaceChildren(...Array.from(clean(tmp).childNodes));
  // A forged formatting payload must not substitute another text for review.
  const flat = (s: string) => s.replace(/\s+/g, "");
  if (flat(root.innerText) !== flat(text)) root.textContent = text;
}
export function annotate(root: HTMLElement, marks: Mark[]) {
  clearMarks(root);
  const nodes: Text[] = [];
  const tree = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (tree.nextNode()) nodes.push(tree.currentNode as Text);
  const text = nodes.map((n) => n.data).join("");
  const used = new Map<string, number>();
  const parts = marks
    .map((m) => {
      const start = text.indexOf(m.quote, used.get(m.quote) ?? 0);
      if (start >= 0) used.set(m.quote, start + m.quote.length);
      return { m, start, end: start + m.quote.length };
    })
    .filter((p) => p.start >= 0)
    .sort((a, b) => a.start - b.start);
  let pos = 0;
  for (const n of nodes) {
    const end = pos + n.length;
    let cursor = pos;
    const frag = document.createDocumentFragment();
    for (const { start, end: stop, m } of parts) {
      const a = Math.max(pos, start),
        b = Math.min(end, stop);
      if (a >= b || a < cursor) continue;
      frag.append(text.slice(cursor, a));
      const mark = document.createElement("mark");
      mark.className = "fc" + m.criterion;
      if (a === start)
        mark.dataset.label = m.punctuation ? "Ponc." : criteria[m.criterion][2];
      mark.title = m.hint;
      mark.textContent = text.slice(a, b);
      frag.append(mark);
      cursor = b;
    }
    if (cursor > pos) {
      frag.append(text.slice(cursor, end));
      n.replaceWith(frag);
    }
    pos = end;
  }
}
export function clearMarks(root: HTMLElement) {
  root
    .querySelectorAll("mark")
    .forEach((m) => m.replaceWith(...Array.from(m.childNodes)));
}
