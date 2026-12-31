"use client";

import { createContext, useContext, type ComponentPropsWithoutRef } from "react";
import { ReadOnlyHighlights } from "./question-text-highlighter";

export const ClassroomDocuments = createContext(false);

export function DocumentExpandIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5" /></svg>;
}

type DocumentCardProps = ComponentPropsWithoutRef<"article"> & {
  as?: "article" | "div";
  onOpen: (card: HTMLElement) => void;
};

// Le bouton Agrandir reste disponible au clavier. Les commandes de classement
// et les liens dans la fiche conservent leur action propre.
export function DocumentCard({ as: Card = "article", onOpen, onClick, children, ...props }: DocumentCardProps) {
  const classroom = useContext(ClassroomDocuments);
  return <Card {...props} data-classroom-document={classroom || undefined}
    onClick={classroom ? event => {
      if ((event.target as Element).closest("button, a, details, label, input, select, textarea, fieldset, [role=button]")) return;
      onOpen(event.currentTarget);
    } : onClick}>
    <ReadOnlyHighlights.Provider value={classroom}>{children}</ReadOnlyHighlights.Provider>
  </Card>;
}
