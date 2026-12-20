"use client";

import { useFormStatus } from "react-dom";

export function AccessButton({ children, confirmEmail }: { children: string; confirmEmail?: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} onClick={event => {
    if (confirmEmail && !window.confirm(`Retirer immédiatement l’accès de ${confirmEmail} sur tous ses appareils ? Ses groupes et activités seront conservés.`)) event.preventDefault();
  }}>{pending ? "En cours…" : children}</button>;
}
