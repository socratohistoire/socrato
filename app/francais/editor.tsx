"use client";
import {
  useState,
  useRef,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  blank,
  plans,
  words,
  type Draft,
  type Paper,
  type Service,
  type Review,
} from "../../lib/francais/model";
import { illustrate } from "../../lib/francais/example";
import { Autosave, starting } from "../../lib/francais/autosave";
import { deviceFor } from "./device";
import { Versions } from "./versions";
import { service } from "./service";
import { Icon } from "./icons";
import { Rubric } from "./rubric";
import { annotate, clean, restore, clearMarks } from "./document";

const shortScreen = "(max-height: 795px), (max-width: 700px)";
function onScreenChange(notify: () => void) {
  const screen = window.matchMedia(shortScreen);
  screen.addEventListener("change", notify);
  return () => screen.removeEventListener("change", notify);
}
function Toolbar({ run }: { run: (type: string, value?: string) => void }) {
  function button(command: string, name: string, symbol: ReactNode) {
    return (
      <button
        type="button"
        key={command}
        title={name}
        aria-label={name}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => run(command)}
      >
        {symbol}
      </button>
    );
  }
  return (
    <div role="toolbar" aria-label="Mise en forme" className="fw-tools">
      {button("undo", "Annuler", "↶")}
      {button("redo", "Rétablir", "↷")}
      <i />
      <select
        aria-label="Police"
        onChange={(e) => run("fontName", e.target.value)}
      >
        {["Georgia", "Arial", "Verdana"].map((f) => (
          <option key={f}>{f}</option>
        ))}
      </select>
      <select
        aria-label="Taille"
        defaultValue="4"
        onChange={(e) => run("fontSize", e.target.value)}
      >
        {[13, 16, 18, 24, 32].map((n, i) => (
          <option key={n} value={i + 2}>
            {n}
          </option>
        ))}
      </select>
      <i />
      {button("bold", "Gras", <b>B</b>)}
      {button("italic", "Italique", <em>I</em>)}
      {button("underline", "Souligné", <u>U</u>)}
      {button("strikeThrough", "Barré", <s>S</s>)}
      <i />
      {(["left", "center", "right", "justify"] as const).map((n, i) =>
        button(
          ["justifyLeft", "justifyCenter", "justifyRight", "justifyFull"][i],
          ["À gauche", "Centrer", "À droite", "Justifier"][i],
          <Icon name={n} size={20} />,
        ),
      )}
      <i />
      {button(
        "insertUnorderedList",
        "Liste à puces",
        <Icon name="list" size={20} />,
      )}
      {button("insertOrderedList", "Liste numérotée", "1. ≡")}
      {button("removeFormat", "Effacer le format", "Tₓ")}
    </div>
  );
}
export function Editor({
  paper,
  api = service,
  demo = false,
  onBack,
  teacher,
  teacherLabel,
  approve,
}: {
  teacherLabel?: string;
  paper: Paper;
  api?: Service;
  demo?: boolean;
  onBack: () => void;
  teacher?: boolean;
  approve?: (r: Review) => Promise<void>;
}) {
  const [initial] = useState(paper.draft ?? blank);
  const [draft, setDraft] = useState(initial),
    [folded, collapse] = useState<boolean | null>(null);
  const small = useSyncExternalStore(
    onScreenChange,
    () => window.matchMedia(shortScreen).matches,
    () => false,
  );
  const collapsed = folded ?? small;
  const rail = useRef<HTMLElement>(null);
  useEffect(() => {
    const side = rail.current!;
    const update = () => {
      const top = Math.max(10, side.getBoundingClientRect().top);
      side.style.setProperty(
        "--available",
        Math.max(295, window.innerHeight - top - 10) + "px",
      );
    };
    update();
    const observer = new ResizeObserver(update);
    const banner = side.parentElement?.querySelector(".fw-task");
    if (banner) observer.observe(banner);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  const [review, setReview] = useState<Review | null>(
    paper.review ??
      (teacher
        ? {
            scores: Array(5).fill(-1),
            notes: Array(5).fill(""),
            marks: [],
            priority: "",
          }
        : null),
  );
  const [saveView, showSave] = useState(starting);
  const [simulate, setSimulate] = useState(false);
  const backup = useRef<Autosave | null>(null);
  const writing = !demo && !teacher && !paper.submitted;
  const [status, setStatus] = useState(
    demo ? "Exemple de classe" : paper.submitted ? "Texte remis" : "Enregistré",
  );
  const [busy, wait] = useState(false),
    [error, warn] = useState(""),
    [sent, send] = useState(paper.submitted),
    [confirm, ask] = useState(false);
  const [hint, setHint] = useState(""),
    [attempt, count] = useState(paper.review ? 1 : 0);
  const editor = useRef<HTMLDivElement>(null),
    latest = useRef(initial),
    version = useRef(paper.version);
  const editable =
      !sent &&
      !teacher &&
      !busy &&
      (!writing || (saveView.ready && !saveView.blocked && !saveView.dialog)),
    formative = paper.kind === "formative",
    grading = teacher && !paper.approved;
  useEffect(() => {
    window.scrollTo(0, 0);
    restore(editor.current!, initial.html, initial.text);
  }, [initial]);
  useEffect(() => {
    if (review) annotate(editor.current!, review.marks);
  }, [review?.marks, review]);
  // A controller belongs to one mounted pupil/task, never to the teacher's preview.
  useEffect(() => {
    if (demo || teacher) return;
    let mounted = true;
    const controller = new Autosave(
      paper,
      initial,
      api,
      deviceFor(paper),
      (view) => {
        if (!mounted) return;
        showSave(view);
        if (view.closed) {
          send(true);
          setStatus("Texte remis");
        }
      },
    );
    backup.current = controller;
    void controller.start().then(() => {
      if (mounted && !navigator.onLine) controller.connection(false);
    });
    const timer = setInterval(() => controller.tick(), 1000);
    const online = () => controller.connection(true);
    const offline = () => controller.connection(false);
    const persist = () => {
      if (controller.dirty) void controller.persist();
    };
    const visibility = () => {
      if (document.visibilityState === "hidden") {
        persist();
        if (controller.dirty) void controller.flush().catch(() => {});
      } else if (navigator.onLine && controller.dirty) online();
    };
    const guard = (e: BeforeUnloadEvent) => {
      if (controller.dirty && !controller.submitted) {
        persist();
        e.preventDefault();
        e.returnValue = true;
      }
    };
    window.addEventListener("beforeunload", guard);
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("pagehide", persist);
    window.addEventListener("online", online);
    window.addEventListener("offline", offline);
    return () => {
      mounted = false;
      clearInterval(timer);
      persist();
      window.removeEventListener("beforeunload", guard);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("pagehide", persist);
      window.removeEventListener("online", online);
      window.removeEventListener("offline", offline);
    };
    // Initial data is immutable for this editor. Changing paper requires a new key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  function change(next: Draft, restoring = false) {
    if (!restoring) backup.current?.edit(next);
    latest.current = next;
    setDraft(next);
    warn("");
    setHint("");
    if (review) {
      clearMarks(editor.current!);
      setReview(null);
    }
    setStatus(demo ? "Exemple modifié" : "Modifications en attente");
  }
  function read() {
    const root = editor.current!;
    change({
      ...latest.current,
      text: root.innerText,
      html: clean(root).innerHTML,
    });
  }
  async function act(
    action: "submit" | "check" | "approve" | "leave" | "save" | "history",
  ) {
    if (busy) return;
    wait(true);
    warn("");
    ask(false);
    try {
      const sync = backup.current;
      if (action === "history") {
        await sync?.history();
        return;
      }
      if (sync && !sent) {
        await sync.flush(action === "submit");
        if (sync.dirty && !sync.submitted)
          throw Error("La sauvegarde n’est pas terminée.");
        version.current = sync.version;
      }
      if (action === "leave") {
        onBack();
      }
      if (action === "submit" && sync?.submitted) {
        rail.current?.scrollIntoView({ block: "nearest" });
        send(true);
        setStatus("Texte remis");
      }
      if (action === "check") {
        const result = demo
          ? illustrate(draft.text, paper.genre)
          : await api.correct(
              paper.id,
              teacher ? paper.student : "",
              version.current,
              teacher ? undefined : paper.student,
            );
        setReview(result);
        count((v) => v + 1);
      }
      if (action === "approve" && approve && review) await approve(review);
    } catch (e) {
      warn((e as Error).message);
    } finally {
      wait(false);
    }
  }
  const canReview = formative || teacher || paper.approved;
  const buttons = (
    <>
      {error && (
        <p role="alert" className="fw-error">
          {error}
        </p>
      )}
      {((formative && !sent) || grading) && (
        <button
          className="fw-primary"
          disabled={
            busy ||
            !draft.text.trim() ||
            (writing && (!saveView.ready || saveView.blocked))
          }
          onClick={() => act("check")}
        >
          ✦　{grading ? "Corriger avec Socrato" : "Vérifier mon texte"}
        </button>
      )}
      {grading && review && (
        <button
          className="fw-primary approve"
          disabled={busy || review.scores.includes(-1)}
          onClick={() => ask(true)}
        >
          Approuver et transmettre
        </button>
      )}
      {!formative && !teacher && !sent && (
        <button
          className="fw-primary"
          disabled={
            busy ||
            !draft.text.trim() ||
            (writing && (!saveView.ready || saveView.blocked))
          }
          onClick={() => ask(true)}
        >
          <Icon name="send" />
          Soumettre mon texte à l’enseignant
        </button>
      )}
      {busy && <small role="status">Traitement en cours…</small>}
    </>
  );
  return (
    <div className="fw-page">
      <header className="fw-top">
        <button
          onClick={() => act("leave")}
          aria-label="Retour au tableau de bord"
        >
          <span className="fw-symbol" />
          SOCRATO
        </button>
        <span>
          Français <i>·</i> 4<sup>e</sup> secondaire
        </span>
        <b>
          {demo
            ? "Mode classe"
            : teacher
              ? paper.approved
                ? "Grille approuvée"
                : "Correction"
              : paper.kind}
        </b>
        <div
          aria-live="polite"
          className={"fw-save " + (writing && !sent ? saveView.tone : "ok")}
        >
          <Icon
            name={
              !writing || sent || saveView.tone === "ok" ? "check" : "clock"
            }
            size={17}
          />
          <span>
            {teacher
              ? "Copie remise"
              : writing && !sent
                ? saveView.message
                : status}
          </span>
          {writing && !sent && saveView.retry && (
            <button disabled={busy} onClick={() => act("save")}>
              Réessayer
            </button>
          )}
        </div>
        {writing && !sent && (
          <button
            className="fw-show-history"
            disabled={busy || !saveView.ready || saveView.blocked}
            aria-label="Historique des versions"
            title="Historique des versions"
            onClick={() => act("history")}
          >
            <Icon name="clock" size={18} />
            <span>Versions</span>
          </button>
        )}
        <button disabled={busy} onClick={() => act("leave")}>
          <Icon name="back" size={19} />
          Retour
        </button>
      </header>
      {api.simulateOffline && writing && !sent && (
        <div className="fw-test-network">
          Démo locale · Serveur simulé{" "}
          <button
            onClick={() => {
              warn("");
              api.simulateOffline?.(!simulate);
              setSimulate(!simulate);
              backup.current?.connection(simulate);
            }}
          >
            {simulate ? "Rétablir la connexion" : "Simuler une panne"}
          </button>
        </div>
      )}
      <main className="fw-main">
        <section className="fw-task">
          <i>
            <Icon name="pencil" size={26} />
          </i>
          <div>
            <h1>{paper.title}</h1>
            <p>{paper.instructions}</p>
          </div>
        </section>
        {paper.pdf && !teacher ? (
          <a
            className="fw-pdf"
            download="Dossier.pdf"
            href={demo ? "/francais-exemple.pdf" : api.pdf(paper.id)}
          >
            <span>
              <Icon name="doc" size={37} />
              <b>PDF</b>
            </span>
            <div>
              Télécharger le dossier<small>Textes de la tâche</small>
            </div>
            <i>
              <Icon name="download" />
            </i>
          </a>
        ) : (
          <div className="fw-kind">
            {teacher
              ? (teacherLabel ?? "Copie de l’élève")
              : formative
                ? "Tâche formative"
                : "Tâche sommative"}
            <small>
              {teacher
                ? "Vérifiez chaque critère avant de transmettre la grille."
                : formative
                  ? "Écris, vérifie et améliore ton texte."
                  : "Rédaction autonome sans aide de Socrato."}
            </small>
          </div>
        )}
        <div className="fw-left">
          <section className="fw-plan">
            <button
              aria-expanded={!collapsed}
              onClick={() => collapse(!collapsed)}
            >
              <Icon name="list" />
              {teacher ? "Plan de rédaction" : "Mon plan de rédaction"}
              <small>
                {collapsed ? "Développer" : "Réduire"}{" "}
                <Icon name="up" size={17} />
              </small>
            </button>
            {!collapsed && (
              <div className={"fw-boxes " + paper.genre}>
                {plans[paper.genre].map((name, i) => (
                  <label key={name}>
                    <strong>
                      <b>{name[0]}</b>
                      {name}
                    </strong>
                    <textarea
                      maxLength={1500}
                      readOnly={!editable}
                      spellCheck={false}
                      value={draft.plan[i]}
                      placeholder={editable ? "Mes idées…" : "—"}
                      onChange={(e) =>
                        change({
                          ...draft,
                          plan: draft.plan.map((p, j) =>
                            i === j ? e.target.value : p,
                          ),
                        })
                      }
                    />
                  </label>
                ))}
              </div>
            )}
          </section>
          <section className="fw-sheet">
            {!sent && !teacher && (
              <Toolbar
                run={(cmd, value) => {
                  if (editable) {
                    editor.current?.focus();
                    document.execCommand(cmd, false, value);
                    read();
                  }
                }}
              />
            )}
            <div
              className="fw-text"
              contentEditable={editable}
              role="textbox"
              aria-multiline="true"
              aria-label="Mon texte"
              lang="fr-CA"
              spellCheck={false}
              autoCorrect="off"
              autoCapitalize="off"
              data-placeholder="Commence ton texte ici…"
              ref={editor}
              onInput={read}
              onDrop={(e) => e.preventDefault()}
              onPaste={(e) => {
                e.preventDefault();
                if (editable)
                  document.execCommand(
                    "insertText",
                    false,
                    e.clipboardData.getData("text/plain"),
                  );
              }}
              onClick={(e) => {
                const m = (e.target as HTMLElement).closest("mark");
                setHint(m?.title || "");
              }}
            />
            {hint && (
              <button className="fw-hint" onClick={() => setHint("")}>
                {hint}　×
              </button>
            )}
            <footer>
              <span>{words(draft.text)} mots</span>
              <span>
                {sent
                  ? "✓ Remis"
                  : review
                    ? "✓ Texte vérifié"
                    : formative
                      ? "Brouillon"
                      : "Rédaction autonome"}
              </span>
            </footer>
          </section>
        </div>
        <aside ref={rail}>
          {demo && (
            <p className="fw-simulation">
              Exemple interactif · Indices préétablis, sans IA
            </p>
          )}
          {canReview ? (
            <Rubric
              genre={paper.genre}
              review={review}
              edit={grading ? setReview : undefined}
              subtitle={
                paper.approved
                  ? "Résultat approuvé"
                  : teacher
                    ? "Validation de l’enseignant"
                    : review
                      ? "Résultat estimé · Essai " + attempt
                      : "Critères d’écriture"
              }
              focus={(i) => {
                const m = editor.current?.querySelector<HTMLElement>(
                  "mark.fc" + i,
                );
                m?.scrollIntoView({ block: "center", behavior: "smooth" });
                setHint(m?.title ?? "");
              }}
            >
              {buttons}
            </Rubric>
          ) : (
            <section className={"fw-submit" + (sent ? " sent" : "")}>
              <i key={sent ? "sent" : "idle"}>
                <Icon name={sent ? "check" : "send"} size={34} />
              </i>
              <h2 role="status">
                {sent ? "Texte remis !" : "Remise du texte"}
              </h2>
              <p>
                {sent
                  ? "Ton texte a été envoyé à ton enseignant. Tu le retrouveras dans « En attente de correction »."
                  : "Relis les consignes et ton texte. Tu ne pourras plus le modifier après l’envoi."}
              </p>
              {sent && (
                <button
                  className="fw-primary"
                  disabled={busy}
                  onClick={() => act("leave")}
                >
                  Mon tableau de bord <Icon name="arrow" size={18} />
                </button>
              )}
              {buttons}
            </section>
          )}
        </aside>
      </main>
      {saveView.dialog && !sent && (
        <Versions
          dialog={saveView.dialog}
          current={draft}
          genre={paper.genre}
          choose={(choice) => {
            const next = backup.current!.choose(choice);
            warn("");
            if (choice) {
              restore(editor.current!, next.html, next.text);
              change(next, true);
            }
          }}
        />
      )}
      {confirm && (
        <div className="fw-overlay">
          <section role="dialog" aria-modal="true" aria-label="Confirmation">
            <h2>
              {teacher ? "Transmettre la grille ?" : "Soumettre mon texte ?"}
            </h2>
            <p>
              {teacher
                ? "L’élève verra la note et vos commentaires."
                : "Une fois remis, ton texte ne pourra plus être modifié."}
            </p>
            <button onClick={() => ask(false)}>Annuler</button>
            <button
              className="fw-primary"
              onClick={() => act(teacher ? "approve" : "submit")}
            >
              {teacher ? "Approuver" : "Confirmer l’envoi"}
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
