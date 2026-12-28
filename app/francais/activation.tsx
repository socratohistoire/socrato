"use client";

import { useActionState } from "react";

export function Activation({ activate }: { activate: () => Promise<string> }) {
  const [error, action, pending] = useActionState(activate, "");
  return (
    <form action={action}>
      <p>Cette activation crée quatre tables vides dans la base Supabase de Socrato pour les tâches, les destinataires, les copies et les sauvegardes. Les activités d’histoire restent intactes.</p>
      <button className="ft-primary" disabled={pending}>
        {pending ? "Activation en cours…" : "Activer Socrato Français"}
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
