"use client";

import { createContext, useContext, Fragment, useEffect, useRef, useState, type MouseEvent } from "react";
import { questionHighlightSegments, restoreQuestionHighlights, toggleQuestionHighlight, type QuestionHighlight } from "@/lib/student-learning-session/question-highlights";

type Props = { text: string; storageKey: string };
export const ReadOnlyHighlights = createContext(false);
const HIGHLIGHT_CHANGE_EVENT = "socrato:text-highlights-changed";
const HELP = "Sélectionne un passage pour le surligner. Double-clique sur un surlignage pour l’effacer.";

export function QuestionTextHighlighter(props: Props) {
  return <HighlightableText key={`${props.storageKey}:${props.text}`} {...props} />;
}

function HighlightableText({ text, storageKey }: Props) {
  const readOnly = useContext(ReadOnlyHighlights);
  const root = useRef<HTMLSpanElement>(null);
  const [state, setState] = useState<{ ready:boolean; ranges:QuestionHighlight[] }>({ready:false,ranges:[]});
  useEffect(() => {
    let changed = false;
    const syncHighlights = (event: Event) => {
      const detail = (event as CustomEvent).detail;
      if (!detail || detail.storageKey !== storageKey || detail.text !== text) return;
      changed = true;
      setState({ready:true,ranges:restoreQuestionHighlights(detail,text)});
    };
    window.addEventListener(HIGHLIGHT_CHANGE_EVENT,syncHighlights);
    // Restaurer après l’hydratation conserve le même texte lors du premier affichage.
    const frame = requestAnimationFrame(() => {
      if (changed) return;
      let ranges: QuestionHighlight[] = [];
      try { ranges = restoreQuestionHighlights(JSON.parse(sessionStorage.getItem(storageKey) ?? "null"),text); } catch { /* Le surlignage reste utilisable sans stockage. */ }
      setState({ready:true,ranges});
    });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener(HIGHLIGHT_CHANGE_EVENT,syncHighlights);
    };
  }, [storageKey, text]);

  function updateHighlights(next: QuestionHighlight[]) {
    setState({ready:true,ranges:next});
    try { sessionStorage.setItem(storageKey,JSON.stringify({text,ranges:next})); } catch { /* La sélection est conservée en mémoire pour cette page. */ }
    // La vignette et la vue agrandie peuvent afficher le même passage simultanément.
    window.dispatchEvent(new CustomEvent(HIGHLIGHT_CHANGE_EVENT,{detail:{storageKey,text,ranges:next}}));
    window.getSelection()?.removeAllRanges();
  }

  function handleMouseUp(event: MouseEvent<HTMLSpanElement>) {
    const mark = event.target instanceof Element ? event.target.closest<HTMLElement>("mark.question-student-highlight") : null;
    if (state.ready && event.detail === 2 && mark && root.current?.contains(mark)) {
      // Intervenir avant que la sélection automatique du mot ne découpe le surlignage.
      updateHighlights(toggleQuestionHighlight(state.ranges,{
        start:Number(mark.dataset.highlightStart),end:Number(mark.dataset.highlightEnd),
      },text.length));
      return;
    }
    highlightSelection();
  }

  function highlightSelection() {
    const element = root.current;
    const selection = window.getSelection();
    if (!state.ready || !element || !selection || selection.isCollapsed || selection.rangeCount !== 1) return;
    const range = selection.getRangeAt(0);
    // Une sélection qui dépasse ce passage ne modifie aucun autre texte.
    if (!element.contains(range.startContainer) || !element.contains(range.endContainer)) return;
    const preceding = document.createRange();
    preceding.selectNodeContents(element);
    preceding.setEnd(range.startContainer,range.startOffset);
    const selectedText = range.toString();
    const trimmed = selectedText.trim();
    if (!trimmed) return;
    const start = preceding.toString().length + selectedText.length - selectedText.trimStart().length;
    const next = toggleQuestionHighlight(state.ranges,{start,end:start+trimmed.length},text.length);
    updateHighlights(next);
  }

  const content = questionHighlightSegments(text,state.ranges).map(segment => segment.highlighted
      ? <mark key={segment.start} className="question-student-highlight" data-highlight-start={segment.start} data-highlight-end={segment.start+segment.text.length}>{segment.text}</mark>
      : <Fragment key={segment.start}>{segment.text}</Fragment>);
  if (readOnly) return <span>{content}</span>;
  return <span ref={root} className="question-selectable-text" title={HELP} onMouseUp={handleMouseUp} onPointerUp={event => { if (event.pointerType !== "mouse") highlightSelection(); }} onKeyUp={event => { if (event.key === "Shift") highlightSelection(); }}>
    {content}
  </span>;
}
