import { useEffect, useRef, useState } from "react";
import { plans, words, type Draft, type Genre } from "../../lib/francais/model";
import type { Choice, Comparison } from "../../lib/francais/autosave";
import { restore } from "./document";
import { Icon } from "./icons";

function previewTime(at: number) {
  return new Date(at).toLocaleString("fr-CA", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}
function Preview({
  draft,
  title,
  genre,
}: {
  draft: Draft;
  title: string;
  genre: Genre;
}) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    restore(el.current!, draft.html, draft.text);
  }, [draft]);
  return (
    <section>
      <h3>
        {title} <small>{words(draft.text)} mots</small>
      </h3>
      <div className="fw-compare-text" ref={el} />
      {!draft.text && <p>Le texte est vide.</p>}
      {draft.plan.some(Boolean) && (
        <details>
          <summary>Plan de rédaction</summary>
          {plans[genre].map(
            (name, i) =>
              draft.plan[i] && (
                <p key={name}>
                  <b>{name}</b> · {draft.plan[i]}
                </p>
              ),
          )}
        </details>
      )}
    </section>
  );
}
export function Versions({
  dialog,
  current,
  genre,
  choose,
}: {
  dialog: Comparison;
  current: Draft;
  genre: Genre;
  choose: (selection?: Choice) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [index, select] = useState(0);
  const selected = dialog.choices[index];
  const submitted = dialog.kind === "submitted",
    conflict = dialog.kind === "conflict" || submitted,
    recovery = dialog.kind === "recovery";
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="fw-history"
      aria-labelledby="versions-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!conflict) choose();
      }}
    >
      <h2 id="versions-title">
        <Icon name="clock" size={25} />
        {submitted
          ? "Une autre copie a déjà été remise"
          : conflict
            ? "Deux versions différentes"
            : recovery
              ? "Brouillon retrouvé sur cet appareil"
              : "Historique des versions"}
      </h2>
      <p>
        {submitted
          ? "La version remise est verrouillée. Tu peux copier tes modifications locales avant de la consulter."
          : conflict
            ? "Une autre version a été enregistrée sur Socrato. Compare les deux textes. Ton choix deviendra le brouillon actuel."
            : recovery
              ? "Ce brouillon n’a pas été synchronisé. Compare les deux versions avant de reprendre ton texte."
              : dialog.unavailable
                ? "Socrato est injoignable. Seules les versions de cet appareil sont affichées."
                : "Tu peux retrouver jusqu’à cinq versions précédentes du texte et du plan."}
      </p>
      {selected ? (
        <>
          {dialog.choices.length > 1 && (
            <label>
              Version à comparer{" "}
              <select
                value={index}
                onChange={(e) => select(Number(e.target.value))}
              >
                {dialog.choices.map((x, i) => (
                  <option key={i} value={i}>
                    {previewTime(x.at)} · {words(x.draft.text)} mots{" "}
                    {x.found ? "· Sur cet appareil" : ""}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className="fw-compare">
            <Preview
              title={recovery ? "Sur Socrato" : "Mon texte actuel"}
              draft={current}
              genre={genre}
            />
            <Preview
              title={
                (conflict
                  ? "Socrato · "
                  : selected.found
                    ? "Cet appareil · "
                    : "") + previewTime(selected.at)
              }
              draft={selected.draft}
              genre={genre}
            />
          </div>
        </>
      ) : (
        <p>Aucune version précédente pour le moment.</p>
      )}
      <footer>
        {!submitted && (
          <button onClick={() => choose()}>
            {conflict
              ? "Garder mon texte actuel"
              : recovery
                ? "Garder la version de Socrato"
                : "Fermer"}
          </button>
        )}
        {selected && (
          <button className="fw-primary" onClick={() => choose(selected)}>
            {submitted
              ? "Afficher le texte remis"
              : conflict
                ? "Utiliser la version de Socrato"
                : recovery
                  ? "Restaurer mon texte"
                  : "Restaurer cette version"}
          </button>
        )}
      </footer>
    </dialog>
  );
}
