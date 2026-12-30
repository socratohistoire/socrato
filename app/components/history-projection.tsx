"use client";

import { Activity, createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import type { StudentLearningSessionData } from "@/lib/student-learning-session/types";
import { getSectionBActivity } from "@/lib/section-b-activities";
import { sectionCPlanColumns, sectionCSchema } from "@/lib/student-learning-session/section-c-writing-plan";
import { ThemeToggle } from "../eleve/tableau-de-bord/theme-toggle";
import { SectionCWritingPlan } from "./section-c-writing-plan";
import type { DossierItem } from "./document-dossier";
import { ZoomableDocumentImage } from "./zoomable-document-image";
import { ProjectionInk } from "./history-projection-ink";
import "./history-projection.css";

type View = "activity" | "schema" | "first" | "second" | "question" | "documents" | "plan" | "writing";
type Reader = { prompt?: string; items: DossierItem[]; index: number };
const Projection = createContext<null | {
  open: (items: DossierItem[], index: number) => void;
  wide: boolean;
  setWide: (value: boolean) => void;
  showDocuments: () => void;
  next?: () => void;
}>(null);
export const useHistoryProjection = () => useContext(Projection);
const viewsB = { schema: "Vue d’ensemble", first: "Branche 1", second: "Branche 2", documents: "Documents" };
const viewsC = { question: "Question", documents: "Documents", plan: "Plan ARP", writing: "Rédaction" };

type Props = { data: StudentLearningSessionData; children: (data: StudentLearningSessionData) => ReactNode };

// Chaque question visitée garde son propre moteur et ses champs, même après validation.
// Aucun progrès de la démonstration n’est associé à un élève.
export function HistoryProjection({ data, children }: Props) {
  const [current, setCurrent] = useState(0);
  const [rounds, setRounds] = useState<Record<number, number>>({ 0: 1 });
  const [zoom, setZoom] = useState(1);
  const [full, setFull] = useState(false);
  const [notice, setNotice] = useState("");
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const changed = () => setFull(document.fullscreenElement === root.current);
    document.addEventListener("fullscreenchange", changed);
    return () => document.removeEventListener("fullscreenchange", changed);
  }, []);
  async function toggleFull() {
    try {
      setNotice("");
      if (full) await document.exitFullscreen();
      else await root.current?.requestFullscreen();
    } catch { setNotice("Plein écran indisponible. Utilise le menu de ton navigateur."); }
  }
  function go(index: number) {
    if (!data.questions[index]) return;
    setRounds(old => old[index] ? old : { ...old, [index]: 1 });
    setCurrent(index);
  }
  const last = data.questions.length - 1;
  const back = data.dashboardHref.startsWith("/teacher/activities/intellectual-operations?") ? data.dashboardHref : "/teacher/activities/new?mode=classroom";
  return <div ref={root} className="hp-root" style={{ "--hp-zoom": zoom } as CSSProperties}>
    {[current, ...Object.keys(rounds).map(Number).filter(i => i !== current)].map(i => {
      const round = rounds[i];
      const q = data.questions[i];
      const id = "projection-" + data.id + "-" + i + "-" + round;
      const single = { ...data, id, sectionBScope: id, questions: [q], currentQuestionIndex: 0, progress: undefined };
      return <Activity key={id} mode={current === i ? "visible" : "hidden"}>
        <Slide data={single} zoom={zoom} setZoom={setZoom} next={i < last ? () => go(i+1) : undefined}
          reset={() => setRounds(old => ({ ...old, [i]: round + 1 }))}
          top={<><Link href={back}>← Autres questions</Link><ThemeToggle compactIcons />
            <button type="button" onClick={toggleFull} aria-pressed={full}>{full ? "Quitter le plein écran" : "⛶ Plein écran"}</button>
            {notice && <span role="status">{notice}</span>}</>}
          navigation={<>
            <button disabled={!i} onClick={() => go(i-1)}>← Précédente</button>
            <label className="hp-picker">Question {i+1} sur {last+1} ▾
              <select aria-label="Aller à la question" value={i} onChange={e => go(Number(e.target.value))}>
                {data.questions.map((item, n) => <option key={n} value={n}>{n+1}. {item.prompt}</option>)}
              </select>
            </label>
            <button className="hp-next" disabled={i===last} onClick={() => go(i+1)}>Suivante →</button>
          </>}>
          {children(single)}
        </Slide>
      </Activity>;
    })}
  </div>;
}

function Slide({ data, zoom, setZoom, reset, next, top, navigation, children }: {
  data: StudentLearningSessionData; zoom: number; setZoom: (value: number) => void;
  reset: () => void; next?: () => void; top: ReactNode; navigation: ReactNode; children: ReactNode;
}) {
  const q = data.questions[0];
  const b = getSectionBActivity(q.id);
  const c = q.format === "development-150";
  const [view, change] = useState<View>(b ? "schema" : c ? "question" : "activity");
  const [reader, read] = useState<Reader | null>(null);
  const [source, setSource] = useState<Reader | null>(null);
  const lastBranch = useRef<"first" | "second">("first");
  const [column, focusColumn] = useState(0);
  const [restart, confirm] = useState(false);
  const [wide, setWide] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const close = useRef<HTMLButtonElement>(null);
  const views: Record<string,string> = b ? viewsB : c ? (data.sectionCMethod === "schema" ? { ...viewsC, plan: "Schéma facultatif" } : viewsC) : {};
  const branch = view === "first" || view === "second";
  const side = branch && source;
  function go(view: View) {
    if (view==="first" || view==="second") lastBranch.current = view;
    setSource(null);
    change(view);
    stage.current?.scrollTo(0,0);
  }
  function dismiss() {
    read(null);
    requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
  }
  const readerOpen = reader !== null;
  useEffect(() => {
    if (readerOpen) close.current?.focus({ preventScroll: true });
  }, [readerOpen]);
  useEffect(() => {
    function escape(e: KeyboardEvent) {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if (reader || restart) {
        e.preventDefault();
        if (restart) confirm(false);
        else dismiss();
      }
    }
    window.addEventListener("keydown", escape, true);
    return () => window.removeEventListener("keydown", escape, true);
  }, [reader, restart]);
  const scene = reader ? "doc-"+reader.index : [view, column, wide, side ? side.index : -1].join("-");
  const prompt = q.prompt;
  return <div className="hp-slide" data-view={view} data-focus={column}>
    <div className="hp-head" inert={!!reader || restart}>
      {top}
      <div className="hp-tabs">
        {Object.entries(views).map(([key, title]) => <button key={key} aria-pressed={view===key} onClick={() => go(key as View)}>{title}</button>)}
        {!b && !c && <strong>{q.individualContext?.title ?? data.notionTitle}</strong>}
      </div>
    </div>
    <div ref={stage} className="hp-stage" inert={!!reader || restart}>
      <div className="hp-board">
        <Projection.Provider value={{ wide, setWide, showDocuments: () => go("documents"), next, open(items,index) {
          trigger.current = document.activeElement as HTMLElement;
          read({ items,index, prompt: stage.current?.querySelector(".partieb-intro strong")?.textContent ?? undefined });
        } }}>
          <div className="hp-session">{children}</div>
          {c && <section className="hp-plan" hidden={view!=="plan"}>
            <h2>{prompt}</h2>
            <div className="hp-tabs">
              {["Les deux éléments",...(data.sectionCMethod === "schema" ? sectionCSchema(q.id).elements : sectionCPlanColumns(q.id))].map((title,i) =>
                <button key={i} aria-pressed={column===i} onClick={() => focusColumn(i)}>{title}</button>)}
            </div>
            <SectionCWritingPlan key={q.id} projected method={data.sectionCMethod} questionId={q.id} storageKey={["plan-classe",data.id,q.id,data.sectionCMethod].join(":")} />
          </section>}
          {side && <aside className="hp-side">
            <div className="hp-tabs"><button onClick={event => { trigger.current = event.currentTarget; read(side); }}>Agrandir</button><button onClick={() => setSource(null)}>Fermer</button></div>
            <Source item={side.items[side.index]} index={side.index} />
          </aside>}
        </Projection.Provider>
      </div>
    </div>
    <footer className="hp-foot" inert={!!reader || restart}>
      {wide && <button className="hp-return" onClick={() => {
        setWide(false);
        stage.current?.querySelector<HTMLButtonElement>(".classroom-expand")?.focus({preventScroll:true});
      }}>← Retour à l’activité</button>}
      {navigation}
      <button className="hp-reset" onClick={() => confirm(true)}>↻ Recommencer la question</button>
    </footer>
    {reader && <section className="hp-reader" role="dialog" aria-label="Document agrandi">
      <header>
        <div className="question-card hp-reader-question">
          <span>Question {q.number}</span>
          <strong>{reader.prompt || prompt}</strong>
        </div>
        <button ref={close} onClick={dismiss} aria-label="Fermer la vue agrandie">Fermer ×</button>
      </header>
      <Source key={reader.index} item={reader.items[reader.index]} index={reader.index}
        attach={b ? () => {
          dismiss(); go(lastBranch.current); setSource(reader);
        } : undefined}/>
      <footer className="hp-reader-actions">
        <button onClick={dismiss}>← Retour à l’activité</button>
        {reader.items.length > 1 && <select aria-label="Changer de document" value={reader.index}
          onChange={event => read({...reader, index:Number(event.target.value)})}>
          {reader.items.map((_,n) => <option key={n} value={n}>Document {n+1}</option>)}
        </select>}
      </footer>
    </section>}
    <ProjectionInk scene={scene} zoom={zoom} setZoom={setZoom}/>
    {restart && <div className="hp-confirm" role="alertdialog" aria-label="Recommencer la question">
      <div><h2>Recommencer cette question ?</h2><p>La réponse et les annotations de cette question seront effacées. Les autres questions resteront intactes.</p>
        <button autoFocus onClick={() => confirm(false)}>Annuler</button><button onClick={reset}>Recommencer</button>
      </div>
    </div>}
  </div>;
}

function Source({item,index,attach}: {item:DossierItem;index:number;attach?:()=>void}) {
  const [details, toggle] = useState(false);
  return <article className="hp-source" data-dossier-document="">
    <header><b>Document {index+1}{item.label && " · "+item.label}</b>
      {item.details && <button aria-expanded={details} onClick={()=>toggle(!details)}>Détails</button>}
      {attach && <button onClick={attach}>Voir avec la branche</button>}
    </header>
    {details && <div className="hp-details">{item.details}</div>}
    <div className={item.image ? "hp-paper hp-visual" : "hp-paper"}>
      {item.image ? <>
        <ZoomableDocumentImage {...item.image}/>
        <div className="hp-caption">{item.text}{item.notes}</div>
      </> : <>{item.text}{item.notes}</>}
    </div>
  </article>;
}
