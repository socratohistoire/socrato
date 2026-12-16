"use client";

import { useEffect } from "react";

// Les réponses de l’élève restent copiables. Ces conteneurs
// couvrent les documents des trois sections, dans la page et en vue agrandie.
const DOCUMENT_TEXT = [
  ".learning-session .document-content",
  ".learning-session .migration-document-card__content",
  ".learning-session .association-document-choice",
  ".learning-session .association-assigned-document__preview",
  ".partieb-document",
  ".partieb-intro",
  ".partieb-box > label",
  "[data-dossier-document]",
].join(",");

function isEditable(target: EventTarget | null) {
  return target instanceof Element && !!target.closest('input, textarea, [contenteditable]:not([contenteditable="false"])');
}

function selectionIncludesDocument() {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed) return false;
  const documents = document.querySelectorAll(DOCUMENT_TEXT);
  for (let index = 0; index < selection.rangeCount; index++) {
    const range = selection.getRangeAt(index);
    for (const source of documents) {
      if (range.intersectsNode(source)) return true;
    }
  }
  return false;
}

export function HistoricalDocumentCopyProtection() {
  useEffect(() => {
    function blockCopy(event: ClipboardEvent) {
      if (!isEditable(event.target) && selectionIncludesDocument()) event.preventDefault();
    }
    function blockShortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && ["c", "x"].includes(event.key.toLowerCase()) && !isEditable(event.target) && selectionIncludesDocument()) event.preventDefault();
    }
    function blockTextDrag(event: DragEvent) {
      // Les cartes interactives transportent un identifiant, et doivent rester déplaçables.
      if (event.target instanceof Element && event.target.closest('[draggable="true"]')) return;
      if (!isEditable(event.target) && selectionIncludesDocument()) event.preventDefault();
    }
    function blockContextMenu(event: MouseEvent) {
      if (isEditable(event.target)) return;
      const target = event.target instanceof Element ? event.target : null;
      // Conserver le menu des liens de référence vers les sources.
      if (target?.closest("a")) return;
      if (target?.closest(DOCUMENT_TEXT) || selectionIncludesDocument()) event.preventDefault();
    }
    document.addEventListener("copy", blockCopy, true);
    document.addEventListener("cut", blockCopy, true);
    document.addEventListener("keydown", blockShortcut, true);
    document.addEventListener("dragstart", blockTextDrag, true);
    document.addEventListener("contextmenu", blockContextMenu, true);
    return () => {
      document.removeEventListener("copy", blockCopy, true);
      document.removeEventListener("cut", blockCopy, true);
      document.removeEventListener("keydown", blockShortcut, true);
      document.removeEventListener("dragstart", blockTextDrag, true);
      document.removeEventListener("contextmenu", blockContextMenu, true);
    };
  }, []);
  return null;
}
