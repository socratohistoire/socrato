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
import { checkClassText } from "./service";
import { Autosave, starting } from "../../lib/francais/autosave";
import { deviceFor } from "./device";
import { Versions } from "./versions";
import { service } from "./service";
import { Icon } from "./icons";
import { batchState, nextAction } from "../../lib/francais/batch";
import { displayOptions } from "../../lib/francais/targets";
import { isThird, lengthGuide } from "../../lib/francais/third";
import { guided, defaults, type Step } from "../../lib/francais/revision";
import { Bilan } from "./bilan";
import { Journey, RevisionActions, RevisionPanel, firstDifficulty, tone, type Selection } from "./revision";
import { Rubric } from "./rubric";
import { ProjectionBar, ProjectionPanel } from "./projection";
import { projectionPoints } from "../../lib/francais/projection";
import { annotate, clean, restore, clearMarks, centerCodes, editPassage } from "./document";

const shortScreen = "(max-height: 795px), (max-width: 700px)";
function onScreenChange(notify: () => void) {
  const screen = window.matchMedia(shortScreen);
  screen.addEventListener("change", notify);
  return () => screen.removeEventListener("change", notify);
}
function Toolbar({ run, compact }: { compact:boolean; run: (type: string, value?: string) => void }) {
  const [expanded,expand] = useState(false);
  const more = useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if (!expanded) return;
    const close = (e:Event)=>{ if (!more.current?.contains(e.target as Node)) expand(false); };
    document.addEventListener("pointerdown",close);
    return ()=>document.removeEventListener("pointerdown",close);
  },[expanded]);
  function button(command: string, name: string, symbol: ReactNode) {
    return (
      <button
        type="button"
        key={command}
        title={name}
        aria-label={name}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => {run(command);expand(false);}}
      >
        {symbol}
      </button>
    );
  }
  const extras = <>
    {compact && button("strikeThrough","Barré",<s>S</s>)}
    {button("insertUnorderedList", "Liste à puces", <Icon name="list" size={20} />)}
    {button("insertOrderedList", "Liste numérotée", "1. ≡")}
    {button("removeFormat", "Effacer le format", "Tₓ")}
  </>;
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
      {!compact && button("strikeThrough", "Barré", <s>S</s>)}
      <i />
      {(["left", "center", "right", "justify"] as const).map((n, i) =>
        button(
          ["justifyLeft", "justifyCenter", "justifyRight", "justifyFull"][i],
          ["À gauche", "Centrer", "À droite", "Justifier"][i],
          <Icon name={n} size={20} />,
        ),
      )}
      <i />
      {compact ? <div className="fr-more" ref={more}
        onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget)) expand(false);}}
        onKeyDown={e=>{if(e.key==="Escape"){expand(false);more.current?.querySelector("button")?.focus();}}}>
        <button aria-label="Autres options de mise en forme" title="Autres options de mise en forme" aria-expanded={expanded}
          onMouseDown={e=>e.preventDefault()} onClick={()=>expand(!expanded)}>•••</button>
        {expanded && <div>{extras}</div>}
      </div> : extras}
    </div>
  );
}
export function Editor({
  paper,
  api = service,
  demo = false,
  startProjection = false,
  newDemo,
  onBack,
  teacher,
  teacherLabel,
  approve,
}: {
  teacherLabel?: string;
  paper: Paper;
  api?: Service;
  demo?: boolean;
  startProjection?: boolean;
  newDemo?: () => void;
  onBack: (draft?: Draft) => void;
  teacher?: boolean;
  approve?: (r: Review) => Promise<void>;
}) {
  const [initial] = useState(paper.draft ?? blank);
  const [projecting, project] = useState(demo && startProjection && guided(paper));
  const [zoom, setZoom] = useState(0);
  const [tools, showTools] = useState(false);
  const [draft, setDraft] = useState(initial),
    [folded, collapse] = useState<boolean | null>(null);
  const small = useSyncExternalStore(
    onScreenChange,
    () => window.matchMedia(shortScreen).matches,
    () => false,
  );
  const collapsed = folded ?? (small || (demo && guided(paper)));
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
  const staged = demo && !teacher && guided(paper);
  const options = displayOptions(paper.guidance ?? defaults);
  const [step, setStep] = useState<Step>(!paper.review?.stages?.language && options.structure ? "structure" : "language");
  const [report,showReport] = useState(false);
  const [selection, select] = useState<Selection>(() => firstDifficulty(paper.review, step));
  const [loading, setLoading] = useState<Step | null>(null);
  const activeReview = review?.stages && !review.stages.baseline
    ? {...review, stages:{...review.stages,baseline:initial.text}} : review;
  const batch = batchState(activeReview, draft.text, draft.revision, options);
  const [saveView, showSave] = useState(starting);
  const [simulate, setSimulate] = useState(false);
  const backup = useRef<Autosave | null>(null);
  const writing = !demo && !teacher && !paper.submitted;
  const [status, setStatus] = useState(
    demo ? "Démonstration non enregistrée" : paper.submitted ? "Texte remis" : "Enregistré",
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
    const root = editor.current!;
    if (!review) return;
    if (!staged) { annotate(root, review.marks); return; }
    const section = review.stages?.structure?.sections[selection.section];
    const content = step === "structure";
    const marks = content ? (section?.parts ?? []).map(p => ({
      criterion: tone(section!,p), hint: p.hint, quote: p.quote,
    })) : review.marks;
    annotate(root, marks, content);
    if (projecting) root.querySelectorAll("mark").forEach(m=>m.removeAttribute("title"));
  }, [review, staged, selection.section, step, projecting]);
  useEffect(() => {
    if (!staged || !review) return;
    const root = editor.current!;
    root.querySelectorAll("mark.current").forEach(m => m.classList.remove("current"));
    const targets = root.querySelectorAll<HTMLElement>(`mark[data-index="${selection.part}"]`);
    const el = targets[0];
    if (!el) return;
    const rect = el.getBoundingClientRect();
    targets.forEach(m=>m.classList.add("current"));
    if (projecting) {
      const viewport = root.getBoundingClientRect();
      if (rect.top < viewport.top + 34 || rect.bottom > viewport.bottom - 20)
        root.scrollTop += rect.top - viewport.top - viewport.height * .32;
      centerCodes(root);
    } else if (document.activeElement !== root && (rect.top < 90 || rect.bottom > window.innerHeight-115))
      el.scrollIntoView({block:"center"});
  }, [review, staged, selection, step, projecting, tools, zoom]);
  useEffect(() => {
    if (!staged || !review) return;
    const prefix = step === "structure" ? "s-"+selection.section+"-" : "l-";
    editor.current?.querySelectorAll<HTMLElement>("mark").forEach(mark => {
      mark.classList.toggle("fr-adjusted",batch.statuses[prefix+mark.dataset.index] === "modified");
    });
  }, [batch.statuses, staged, review, selection.section, step, projecting]);
  useEffect(() => {
    if (!staged || step !== "language" || !review?.marks.length) return;
    const root = editor.current!;
    const position = () => centerCodes(root);
    const observer = new ResizeObserver(position);
    observer.observe(root);
    root.addEventListener("input",position);
    return () => {
      observer.disconnect();
      root.removeEventListener("input",position);
    };
  },[review,staged,step]);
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
    if (review && !staged) {
      clearMarks(editor.current!);
      setReview(null);
    }
    setStatus(demo ? "Démonstration non enregistrée" : "Modifications en attente");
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
    stage?: Step,
  ) {
    if (busy) return;
    if (stage) setLoading(stage);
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
        onBack(demo ? { ...latest.current, revision: undefined } : undefined);
      }
      if (action === "submit" && sync?.submitted) {
        rail.current?.scrollIntoView({ block: "nearest" });
        send(true);
        setStatus("Texte remis");
      }
      if (action === "check") {
        const result = demo && stage
          ? await checkClassText(paper, draft.text, stage, review)
          : await api.correct(
              paper.id,
              teacher ? paper.student : "",
              version.current,
              teacher ? undefined : paper.student,
              stage,
            );
        if (stage) reveal(stage, result);
        setReview(result);
        count((v) => v + 1);
      }
      if (action === "approve" && approve && review) await approve(review);
    } catch (e) {
      warn((e as Error).message);
    } finally {
      setLoading(null);
      wait(false);
    }
  }
  function toggleProjection() {
    showTools(false);
    if (!projecting && review) {
      const list=projectionPoints(review, step);
      if (!list.some(p=>p.part===selection.part && p.section===selection.section))
        select(firstDifficulty(review,step));
    }
    project(!projecting);
  }
  function reveal(next: Step, result: Review) {
    if (projecting) showTools(false);
    setStep(next);
    select(firstDifficulty(result,next));
    setHint("");
    warn("");
    if (rail.current) {
      rail.current.scrollTop = 0;
      if (window.innerWidth <= 850) rail.current.scrollIntoView({block:"start"});
    }
  }
  function selectStep(next: Step) {
    if (busy || nextAction(batch,next,review) === "blocked") return;
    if (review?.stages?.[next]) reveal(next, review);
    else void act("check", next);
  }
  const controls = {
    step, genre:paper.genre, guidance:options, review, batch, loading, selectStep,
    report: () => showReport(true),
    edit: () => {
      const root = editor.current;
      if (!root || !editable || step !== batch.active) return;
      const item = step === "structure" ? review?.stages?.structure?.sections[selection.section]?.parts[selection.part] : review?.marks[selection.part];
      if (!item) return;
      editPassage(root,selection.part,item.quote,"insertAfter" in item && item.insertAfter === true);
    },
    verify: () => {
      if (batch.canVerify && !busy) void act("check", batch.active);
    },
    decide: (id: string, choice: "kept" | "added") => {
      if (!editable || !batch.statuses[id]) return;
      const {round, kept, added} = batch.decisions;
      const revision = {round, kept:kept.filter(k=>k!==id), added:added.filter(k=>k!==id)};
      if (!batch.decisions[choice].includes(id)) revision[choice].push(id);
      change({...draft,revision});
    },
  };
  const scene=[step,attempt,selection.section,selection.part].join("-");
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
    <div className={projecting ? "fw-page fw-guided fp-page" : staged ? "fw-page fw-guided" : "fw-page"}
      style={projecting ? {"--fp-zoom":zoom+"px"} as React.CSSProperties : undefined}
      data-tools={projecting && tools} data-correction={projecting && !!review}>
      {projecting && <ProjectionBar title={paper.title} tools={tools} toggleTools={()=>showTools(!tools)}
        zoom={zoom} setZoom={setZoom} scene={scene+"-"+tools+"-"+zoom} exit={toggleProjection}/>}
      <header className={demo ? "fw-top fw-class-top" : "fw-top"}>
        <button
          onClick={() => act("leave")}
          disabled={busy} aria-label={demo ? "Socrato · Retour aux critères" : "Retour au tableau de bord"}
        >
          <span className="fw-symbol" />
          SOCRATO
        </button>
        <span>
          Français <i>·</i> {isThird(paper.genre)?3:4}<sup>e</sup> secondaire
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
        {demo && staged && <button className="fp-open" onClick={toggleProjection} disabled={busy}
          aria-label="Mode projection"><Icon name="project"/>Mode projection</button>}
        <button className="fw-return" disabled={busy} onClick={() => act("leave")}>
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
      {report && review && batch.finished && <Bilan newDemo={demo ? newDemo : undefined} review={review} options={options} close={()=>showReport(false)}
        leave={()=>void act("leave")} busy={busy} error={error}/>}
      <main className="fw-main">
        <section className="fw-task">
          <i>
            <Icon name="pencil" size={26} />
          </i>
          <div>
            <h1>{paper.title}</h1>
            {paper.instructions && <p>{paper.instructions}</p>}
            {projecting && tools && options.grid && review && <details className="fp-rubric">
              <summary>Grille d’évaluation</summary>
              <Rubric genre={paper.genre} review={review} subtitle="Estimation formative" embedded />
            </details>}
            {staged && paper.pdf && <a className="fr-download" href={api.pdf(paper.id)} download="Dossier.pdf"><Icon name="download" size={16}/>Télécharger le dossier</a>}
          </div>
        </section>
        {staged ? <Journey genre={paper.genre} options={options} batch={batch} review={review} loading={loading}/> : paper.pdf && !teacher ? (
          <a
            className="fw-pdf"
            download="Dossier.pdf"
            href={api.pdf(paper.id)}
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
            {!collapsed && staged && options.structure && (
              <p className="fr-notice">Ce plan est un repère. {paper.genre==="opinion"?"Adapte le nombre et l’ordre de tes arguments à la consigne.":isThird(paper.genre) && (paper.genre==="explication3" || paper.genre==="conte3") ? lengthGuide[paper.genre] : "Adapte-le à la consigne."}</p>
            )}
            {!collapsed && (
              <div className={"fw-boxes " + paper.genre}>
                {plans[paper.genre].map((name, i) => (
                  <label key={name}>
                    <strong>
                      <b>{name[0]}</b>
                      {staged && options.structure ? name.replace("Preuve ","Preuve ou appui ") : name}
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
              <Toolbar compact={staged}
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
              onInput={()=>{
                if (staged && !projecting) editor.current?.querySelectorAll("mark.current").forEach(m=>m.classList.remove("current"));
                read();
              }}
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
                if (projecting) return;
                if (staged && m) select({section: selection.section, part: Number(m.dataset.index)});
                else setHint(m?.title || "");
              }}
            />
            {hint && (
              <button className="fw-hint" onClick={() => setHint("")}>
                {hint}　×
              </button>
            )}
            {staged && <div className="fr-dock">
              {error && <p role="alert" className="fw-error">{error}</p>}
              {projecting && <span className="fp-count">{words(draft.text)} mots</span>}
              <RevisionActions classroom={demo} {...controls} disabled={!editable || !draft.text.trim()} />
            </div>}
            <footer>
              <span>{words(draft.text)} mots</span>
              <span>
                {sent
                  ? "✓ Remis"
                  : review
                    ? staged ? batch.finished ? "✓ Révision terminée" : "Révision en cours" : "✓ Texte vérifié"
                    : formative
                      ? "Brouillon"
                      : "Rédaction autonome"}
              </span>
            </footer>
          </section>
        </div>
        <aside ref={rail}>
          {projecting && review ? (
            <ProjectionPanel key={scene} {...controls} review={review} selection={selection} select={select}/>
          ) : staged ? (
            <RevisionPanel key={step + attempt + String(!!review)} {...controls} length={words(draft.text)}
              selection={selection} select={select}/>
          ) : canReview ? (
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
