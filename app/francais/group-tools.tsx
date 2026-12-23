"use client";
import { useState, useRef, useEffect } from "react";
import { downloadCodesPdf } from "../../lib/teacher-onboarding/access-codes-pdf";
import type { Group } from "../../lib/francais/model";
import type { listCodes, addPupil } from "./group-actions";
import { Icon } from "./icons";
export type Actions = {
  codesAction: typeof listCodes;
  addAction: typeof addPupil;
};
type Code = { alias: string; code: string | null };
export function GroupTools({
  group,
  addAction,
  codesAction,
  onAdded,
  preview,
}: Actions & {
  group: Group;
  onAdded: (groups: Group[]) => void;
  preview: boolean;
}) {
  const [screen, setScreen] = useState<"add" | "codes" | "created" | null>(
    null,
  );
  const [rows, setRows] = useState<Code[]>([]);
  const [pending, wait] = useState(false),
    [error, warn] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (screen) dialog.current?.showModal();
  }, [screen]);
  function close() {
    if (pending) return;
    dialog.current?.close();
    setScreen(null);
    setRows([]);
    warn("");
  }
  async function see() {
    wait(true);
    warn("");
    setScreen("codes");
    try {
      const results = await codesAction(group.id);
      if (!results.length && group.pupils.length) throw Error();
      setRows(results);
    } catch {
      warn("Impossible de charger les codes. Fermez la fenêtre et réessayez.");
    } finally {
      wait(false);
    }
  }
  async function add(data: FormData) {
    wait(true);
    warn("");
    try {
      const first = String(data.get("first")).trim();
      const initial = String(data.get("last"))
        .trim()
        .match(/[\p{L}]/u)?.[0];
      if (!initial || !first)
        return warn("Indiquez le prénom et l’initiale du nom.");
      const result = await addAction(group.id, first, initial);
      if (!result.ok) return warn(result.error);
      setRows([result.student]);
      setScreen("created");
      onAdded(result.groups);
    } catch {
      warn("Actualisez la liste pour vérifier si l’élève a été ajouté.");
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <div className="ft-actions">
        <button type="button" onClick={see}>
          <Icon name="list" size={18} />
          Voir les codes d’accès
        </button>
        <button type="button" onClick={() => setScreen("add")}>
          <Icon name="groups" size={19} />
          Ajouter un élève
        </button>
      </div>
      {screen && (
        <dialog
          className="ft-dialog"
          ref={dialog}
          aria-labelledby="ft-modal-title"
          onCancel={(e) => {
            e.preventDefault();
            close();
          }}
        >
          <div className="ft-modal-head">
            <strong>
              {group.name}
              {preview ? " · Démonstration" : ""}
            </strong>
            <button
              type="button"
              disabled={pending}
              aria-label="Fermer"
              onClick={close}
            >
              ×
            </button>
          </div>
          <h2 id="ft-modal-title">
            {screen === "add"
              ? "Ajouter un élève"
              : screen === "created"
                ? "Élève ajouté"
                : "Codes d’accès"}
          </h2>
          {preview && (
            <p>
              Utilisez des noms fictifs. Les codes de la démo ne permettent
              aucune connexion.
            </p>
          )}
          {error && <p role="alert">{error}</p>}
          {screen === "add" ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void add(new FormData(e.currentTarget));
              }}
            >
              <div className="ft-pair">
                <label>
                  Prénom
                  <input
                    required
                    name="first"
                    maxLength={55}
                    autoComplete="off"
                    placeholder="Ex. Alex"
                  />
                </label>
                <label>
                  Initiale du nom
                  <input
                    required
                    name="last"
                    maxLength={1}
                    autoComplete="off"
                    placeholder="Ex. R"
                  />
                </label>
              </div>
              <button className="ft-primary" disabled={pending}>
                {pending ? "Ajout…" : "Ajouter au groupe"}
              </button>
            </form>
          ) : (
            <>
              {pending ? (
                <p>Chargement…</p>
              ) : (
                <>
                  {screen === "created" && (
                    <p>
                      Voici son code. Les tâches déjà envoyées ne sont pas
                      attribuées automatiquement.
                    </p>
                  )}
                  {!rows.length && !error && <p>Aucun élève dans ce groupe.</p>}
                  <div className="ft-codes">
                    {rows.map(({ alias, code }, i) => (
                      <div key={i}>
                        <b>{alias}</b>
                        <code>{code || "Indisponible"}</code>
                      </div>
                    ))}
                  </div>
                  {rows.length > 0 && (
                    <button
                      className="ft-primary"
                      onClick={() =>
                        downloadCodesPdf(group.name, rows).catch(() =>
                          warn("Impossible de créer le PDF."),
                        )
                      }
                    >
                      <Icon name="download" size={18} />
                      Télécharger le PDF
                    </button>
                  )}
                </>
              )}
            </>
          )}
        </dialog>
      )}
    </>
  );
}
