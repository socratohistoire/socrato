import { passageStart } from "../../lib/francais/batch";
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
export function annotate(root: HTMLElement, marks: Mark[], structure = false) {
  clearMarks(root);
  const nodes: Text[] = [];
  const tree = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (tree.nextNode()) nodes.push(tree.currentNode as Text);
  // Une fin de paragraphe sépare deux mots, même si le parcours des
  // nœuds texte n'inclut pas le saut de ligne.
  const gaps = nodes.map((n,i) => i > 0 && n.parentElement?.closest("p,div,li,h2,h3") !==
    nodes[i-1].parentElement?.closest("p,div,li,h2,h3") ? " " : "");
  const text = nodes.map((n,i) => gaps[i] + n.data).join("");
  const used = new Map<string, number>();
  const parts = marks
    .map((m, index) => {
      const from = used.get(m.quote) ?? 0;
      const start = passageStart(text, m.quote, from, m.hint, m.context);
      if (start >= 0) used.set(m.quote, start + m.quote.length);
      return { m, index, start, end: start + m.quote.length };
    })
    .filter((p) => p.start >= 0)
    .sort((a, b) => a.start - b.start);
  let pos = 0;
  for (const [i,n] of nodes.entries()) {
    pos += gaps[i].length;
    const end = pos + n.length;
    let cursor = pos;
    const frag = document.createDocumentFragment();
    for (const { start, end: stop, m, index } of parts) {
      const a = Math.max(pos, start),
        b = Math.min(end, stop);
      if (a >= b || a < cursor) continue;
      frag.append(text.slice(cursor, a));
      const mark = document.createElement("mark");
      mark.dataset.index = String(index);
      mark.className = (structure ? "fw-part fw-tone-" : "fc") + m.criterion;
      if (!structure && a === start)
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
  // Conserver la position de saisie quand la première frappe retire les annotations.
  const caret = window.getSelection();
  const node = caret?.focusNode;
  const offset = caret?.focusOffset ?? 0;
  const restoreCaret = caret?.isCollapsed && node instanceof Text && root.contains(node);
  root
    .querySelectorAll("mark")
    .forEach((m) => m.replaceWith(...Array.from(m.childNodes)));
  if (restoreCaret && node.isConnected) caret?.collapse(node, offset);
}

// Un passage peut occuper plusieurs lignes. Ancrer son code sur le
// segment le plus large, sans insérer de caractères dans la rédaction.
export function centerCodes(root: HTMLElement) {
  const offsets = [];
  for (const mark of root.querySelectorAll<HTMLElement>("mark[data-label]")) {
    const rects = Array.from(mark.getClientRects());
    if (!rects.length) continue;
    const row = rects.reduce((a,b) => a.width >= b.width ? a : b);
    offsets.push({mark, x:row.left - rects[0].left + row.width/2, y:row.top - rects[0].top});
  }
  for (const {mark,x,y} of offsets) {
    mark.style.setProperty("--code-center",x+"px");
    mark.style.setProperty("--code-row",y+"px");
  }
}

// Sélectionner les fragments du même passage même si une partie est en gras.
// Pour un élément absent, placer le curseur après le repère le plus proche.
export function editPassage(root: HTMLElement, index: number, quote: string, insertAfter = false) {
  const fragments = Array.from(root.querySelectorAll<HTMLElement>("mark[data-index]"));
  const selected = fragments.filter(m=>Number(m.dataset.index)===index);
  const range = document.createRange();
  let target: HTMLElement = root;
  if (selected.length && selected.map(m=>m.textContent).join("") === quote) {
    target = selected[0];
    range.setStart(target,0);
    range.setEnd(selected[selected.length-1],selected[selected.length-1].childNodes.length);
    if (insertAfter) range.collapse(false);
  } else {
    const prior = fragments.filter(m=>Number(m.dataset.index)<index).at(-1);
    const next = fragments.find(m=>Number(m.dataset.index)>index);
    target = prior ?? next ?? root;
    if (prior) range.setStartAfter(prior);
    else if (next) range.setStartBefore(next);
    else range.selectNodeContents(root);
    range.collapse(!!(prior || next));
  }
  root.focus({preventScroll:true});
  const selection = window.getSelection();
  selection?.removeAllRanges();
  selection?.addRange(range);
  if (target !== root) target.scrollIntoView({block:"center"});
  else {
    const rect = range.getBoundingClientRect();
    if (rect.height) window.scrollBy({top:rect.top-window.innerHeight/2});
    else root.scrollIntoView({block:"end"});
  }
}
