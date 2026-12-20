"use client";

import { createContext, useContext, type ComponentPropsWithoutRef } from "react";
import { ReadOnlyHighlights } from "./question-text-highlighter";

export const ClassroomDocuments = createContext(false);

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
