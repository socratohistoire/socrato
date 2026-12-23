"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { deviceFor } from "../francais/device";
import {
  Autosave,
  starting,
  same,
  type SaveView,
  type Choice,
  type Found,
} from "@/lib/francais/autosave";
import { pack, unpack, validContent, type Fields } from "@/lib/history-draft";
import "./history-backup.css";

type Scope = { activity: string; question: string; pupil: string };
type Remote = {
  version: number;
  deviceKey: string;
  savedAt: number;
  content: string;
  previous: { content: string; at: number }[];
};
const fromText = (text: string) => ({ ...pack({}), text });

async function request<T>(
  scope: Scope,
  action: string,
  changes?: object,
): Promise<T> {
  const abort = new AbortController();
  const timeout = window.setTimeout(() => abort.abort(), 8000);
  try {
    const res = await fetch("/api/histoire/brouillon", {
      method: "POST",
      signal: abort.signal,
      headers: { "Content-Type": "application/json", "x-socrato-draft": "1" },
      body: JSON.stringify({ ...scope, action, ...changes }),
    });
    if (!res.ok) throw Object.assign(Error(), { status: res.status });
    return await res.json();
  } finally {
    clearTimeout(timeout);
  }
}

const names: Fields = {
  response: "Réponse",
  firstElement: "Affirmation 1",
  firstExplanation: "Raison 1",
  firstEvidence: "Preuve 1",
  secondElement: "Affirmation 2",
  secondExplanation: "Raison 2",
  secondEvidence: "Preuve 2",
};
function Preview({ fields, order }: { fields: Fields; order: string[] }) {
  return (
    <div className="hd-preview">
      {!Object.keys(fields).length
        ? "Brouillon vide"
        : Object.entries(fields)
            .sort(([a], [b]) => order.indexOf(a) - order.indexOf(b))
            .map(([k, v]) => (
              <p key={k}>
                <b>
                  {names[k] ??
                    (k.startsWith("d:")
                      ? "Document " + k.slice(2)
                      : k === "a:object"
                        ? "Objet de la description"
                        : "Case " + (order.indexOf(k) + 1))}
                </b>{" "}
                {k.startsWith("d:")
                  ? v === "direct"
                    ? "Retenu"
                    : "Écarté"
                  : v}
              </p>
            ))}
    </div>
  );
}
function Versions({
  view,
  controller,
  choose,
  order,
}: {
  order: string[];
  view: SaveView;
  controller: Autosave;
  choose: (c?: Choice) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  const dialog = view.dialog!;
  const history = dialog.kind === "history";
  return (
    <dialog
      ref={ref}
      aria-labelledby="hd-heading"
      className="hd-dialog"
      onCancel={(e) => {
        e.preventDefault();
        if (history) choose();
      }}
    >
      <h2 id="hd-heading">
        {history
          ? "Mes versions"
          : dialog.kind === "conflict"
            ? "Deux versions à comparer"
            : "Brouillon trouvé sur cet appareil"}
      </h2>
      {dialog.unavailable && (
        <p>Seules les versions de cet appareil sont disponibles.</p>
      )}
      <h3>{dialog.kind === "recovery" ? "Sur Socrato" : "Version actuelle"}</h3>
      <Preview order={order} fields={unpack(controller.current.draft)} />
      <button type="button" onClick={() => choose()}>
        {history ? "Fermer" : "Garder cette version"}
      </button>
      {!dialog.choices.length && <p>Aucune version précédente.</p>}
      {dialog.choices.map((c, i) => (
        <section key={i}>
          <h3>
            {c.origin === "appareil"
              ? "Cet appareil"
              : c.origin === "Socrato"
                ? "Socrato"
                : "Version précédente"}{" "}
            · {new Date(c.at).toLocaleString("fr-CA")}
          </h3>
          <Preview order={order} fields={unpack(c.draft)} />
          <button type="button" onClick={() => choose(c)}>
            Reprendre cette version
          </button>
        </section>
      ))}
    </dialog>
  );
}

type Active = {
  id: string;
  controller?: Autosave;
  fields: Fields;
  retry: () => void;
  fallback: () => void;
};
export function useHistoryBackup(
  scope: Scope | null,
  initial: () => Fields,
  restore: (fields: Fields) => void,
  busy: boolean,
  options: {
    completed?: boolean;
    order?: string[];
    normalize?: (fields: Fields) => Fields;
  } = {},
) {
  const id = scope
    ? JSON.stringify(["histoire", scope.pupil, scope.activity, scope.question])
    : "";
  const [state, setState] = useState<{
    id: string;
    view: SaveView;
    controller?: Autosave;
  }>();
  const current = useRef<Active | null>(null);
  const seed = useEffectEvent(initial);
  const apply = useEffectEvent(restore);
  useEffect(() => {
    if (!id) return;
    const [, pupil, activity, question] = JSON.parse(id);
    const target = { activity, question, pupil };
    const temporary = "socrato:pending:" + id;
    let alive = true,
      opening = false,
      attempt = 0;
    let pending: Found | undefined;
    const notify = (view: SaveView) => {
      if (alive) setState({ id, view, controller: active.controller });
    };
    const active: Active = {
      id,
      fields: seed(),
      retry: () => {
        void open();
      },
      fallback: () => {
        const draft = pack(active.fields);
        pending = {
          draft,
          at: Date.now(),
          version: 0,
          history: [],
          synced: false,
          writer: "pending",
          stamp: "pending",
        };
        try {
          sessionStorage.setItem(temporary, JSON.stringify(pending));
        } catch {
          /* The warning stays visible until a server connection succeeds. */
        }
      },
    };
    current.current = active;
    try {
      const candidate = JSON.parse(sessionStorage.getItem(temporary) ?? "null");
      if (candidate && validContent(question, candidate.draft.text)) {
        active.fields = unpack(candidate.draft);
        active.fallback();
      }
    } catch {
      /* A damaged temporary copy must not block server recovery. */
    }
    async function open() {
      if (!alive || opening || active.controller) return;
      opening = true;
      attempt = Date.now();
      try {
        const remote = await request<Remote>(target, "open");
        if (!alive) return;
        const device = deviceFor({
          id,
          student: pupil,
          deviceKey: remote.deviceKey,
        });
        const cloud = fromText(remote.content);
        const save = new Autosave(
          {
            id,
            student: pupil,
            submitted: false,
            version: remote.version,
            savedAt: remote.savedAt,
          },
          cloud,
          {
            save: (_, draft, version) =>
              request<number>(target, "save", { content: draft.text, version }),
            backups: async () => {
              const r = await request<Remote>(target, "versions");
              return {
                submitted: false,
                draft: fromText(r.content),
                version: r.version,
                savedAt: r.savedAt,
                history: r.previous.map((x) => ({
                  draft: fromText(x.content),
                  at: x.at,
                })),
              };
            },
          },
          {
            ...device,
            async read() {
              const result = await device
                .read()
                .catch(() => ({ copies: [] as Found[], failed: true }));
              if (pending) result.copies.push(pending);
              return result;
            },
            async remove(copy) {
              if (copy.writer !== "pending") return device.remove(copy);
              try {
                sessionStorage.removeItem(temporary);
              } catch {}
            },
          },
          notify,
        );
        // Wait for decryption before enabling the inputs. On a reconnect keep
        // collecting edits until the local and remote versions can be compared.
        notify(starting);
        active.controller = save;
        const first =
          remote.version === 0 && !pending ? pack(active.fields) : cloud;
        active.fields = unpack(first);
        apply(active.fields);
        await save.start();
        if (!alive) return;
        if (!same(first, cloud)) save.edit(first);
        if (!navigator.onLine) save.connection(false);
      } catch (err) {
        if (!alive) return;
        const code = (err as { status?: number }).status;
        apply(active.fields);
        notify({
          ...starting,
          ready: code !== 410,
          tone: "error",
          retry: true,
          message:
            code === 410
              ? "Question déjà terminée. Recharge la page."
              : code === 403
                ? "Session à vérifier. Garde cette page ouverte."
                : "Double sauvegarde indisponible. Garde cette page ouverte.",
        });
      } finally {
        opening = false;
      }
    }
    void open();
    const retry = () =>
      active.controller ? active.controller.connection(true) : active.retry();
    const offline = () => active.controller?.connection(false);
    const checkpoint = () => {
      const save = active.controller;
      if (save?.dirty) {
        void save.persist();
        void save.flush().catch(() => {});
      }
    };
    const guard = (e: BeforeUnloadEvent) => {
      if (active.controller?.dirty || (!active.controller && pending)) {
        checkpoint();
        e.preventDefault();
        e.returnValue = true;
      }
    };
    const visibility = () => {
      if (document.hidden) checkpoint();
      else if (navigator.onLine) retry();
    };
    const timer = setInterval(() => {
      if (active.controller) active.controller.tick();
      else if (Date.now() - attempt >= 10000) active.retry();
    }, 1000);
    window.addEventListener("online", retry);
    window.addEventListener("offline", offline);
    window.addEventListener("beforeunload", guard);
    window.addEventListener("pagehide", checkpoint);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      alive = false;
      clearInterval(timer);
      checkpoint();
      current.current = null;
      window.removeEventListener("online", retry);
      window.removeEventListener("offline", offline);
      window.removeEventListener("beforeunload", guard);
      window.removeEventListener("pagehide", checkpoint);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [id]);
  const view = state?.id === id ? state.view : starting;
  const controller = state?.id === id ? state.controller : undefined;
  const completed = options.completed;
  useEffect(() => {
    if (!completed || !state?.id || id || state.controller?.submitted) return;
    try {
      sessionStorage.removeItem("socrato:pending:" + state.id);
    } catch {}
    void state.controller?.finish();
  }, [completed, id, state]);
  const blocked = !!id && (!view.ready || view.blocked || !!view.dialog);
  function update(changes: Fields, replace = false) {
    const a = current.current;
    if (!a || a.id !== id || blocked) return;
    a.fields = replace ? changes : { ...a.fields, ...changes };
    if (!a.controller) {
      if (!Object.keys(changes).length) return;
      a.fallback();
      return;
    }
    const draft = pack(a.fields);
    if (!same(draft, a.controller.current.draft)) a.controller.edit(draft);
  }
  function choose(c?: Choice) {
    const a = current.current;
    if (!a || !controller || a.controller !== controller) return;
    const keep = controller.choose(
      c && options.normalize
        ? { ...c, draft: pack(options.normalize(unpack(c.draft))) }
        : c,
    );
    if (!c && view.dialog?.kind === "history") return;
    a.fields = unpack(keep);
    restore(a.fields);
  }
  const status = id ? (
    <div className="hd-save" data-tone={view.tone}>
      <span role="status">{view.message}</span>
      {view.retry && (
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            controller ? controller.connection(true) : current.current?.retry()
          }
        >
          Réessayer
        </button>
      )}
      {controller && view.ready && (
        <button
          type="button"
          disabled={busy || blocked}
          onClick={() => void controller.history()}
        >
          Mes versions
        </button>
      )}
      {controller && view.dialog && (
        <Versions
          order={options.order ?? []}
          view={view}
          controller={controller}
          choose={choose}
        />
      )}
    </div>
  ) : null;
  return {
    status,
    blocked,
    update,
    checkpoint: () => {
      if (controller?.dirty) {
        void controller.persist();
        void controller.flush().catch(() => {});
      }
    },
  };
}
