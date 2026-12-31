"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { SECTION_C_MARKERS } from "@/lib/student-learning-session/arp-review";
import { parseSectionCPlan, sectionCPlanColumns, sectionCSchema, type SectionCMethod, type SectionCPlan, type SectionCPlanField } from "@/lib/student-learning-session/section-c-writing-plan";
import "./section-c-writing-plan.css";

export function SectionCWritingPlan({ questionId, storageKey, backup, method, projected = false, startClosed = false, taskReminder }: {
  startClosed?: boolean;
  method?: SectionCMethod;
  projected?: boolean;
  questionId: string;
  storageKey: string;
  taskReminder?: ReactNode;
  backup?: { plan: SectionCPlan; disabled: boolean; change: (plan: SectionCPlan) => void };
}) {
  const [localPlan, setPlan] = useState(() => parseSectionCPlan(null));
  const plan = backup?.plan ?? localPlan;
  const [collapsed, setCollapsed] = useState(startClosed);
  const [showMarkers, setShowMarkers] = useState(false);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [pinned, setPinned] = useState<{ left: number; width: number; height: number; top: number } | null>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const pinnedRef = useRef(false);
  const naturalHeightRef = useRef(0);
  const schema = method === "schema" ? sectionCSchema(questionId) : null;
  const columns = schema?.elements ?? sectionCPlanColumns(questionId);

  useLayoutEffect(() => {
    if (projected) return;
    const frame = window.requestAnimationFrame(() => {
      let saved: string | null = null;
      try { saved = window.sessionStorage.getItem(storageKey); } catch { /* Stockage indisponible. */ }
      setPlan(parseSectionCPlan(saved));
      setShowMarkers(false);
      setCollapsed(startClosed || window.matchMedia("(max-height: 800px)").matches);
      setLoadedKey(storageKey);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [storageKey, projected, startClosed]);
  useEffect(() => {
    if (loadedKey !== storageKey || backup) return;
    try { window.sessionStorage.setItem(storageKey, JSON.stringify(plan)); } catch { /* Les notes restent dans la page. */ }
  }, [loadedKey, plan, storageKey, backup]);

  // Les notes grandissent avec leur contenu : aucun défilement dans les cases.
  useLayoutEffect(() => {
    if (collapsed) return;
    const resize = () => panelRef.current?.querySelectorAll("textarea").forEach((textarea) => {
      textarea.style.height = "0px";
      textarea.style.height = `${Math.max(42, textarea.scrollHeight + 2)}px`;
    });
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [plan, collapsed]);

  useEffect(() => {
    if (projected) return;
    const slot = slotRef.current;
    const panel = panelRef.current;
    const conversation = slot?.closest<HTMLElement>(".conversation");
    if (!slot || !panel || !conversation) return;
    let frame = 0;
    const measure = () => {
      const bounds = slot.getBoundingClientRect();
      const top = Math.max(0, document.querySelector(".teacher-preview-navigation")?.getBoundingClientRect().bottom ?? 0) + 4;
      if (!pinnedRef.current) naturalHeightRef.current = panel.getBoundingClientRect().height;
      const height = naturalHeightRef.current;
      // Le plan reste accessible dès que sa place d’origine sort de l’écran.
      const shouldPin = bounds.top < top;
      pinnedRef.current = shouldPin;
      const next = shouldPin ? { left: bounds.left, width: bounds.width, height, top } : null;
      setPinned((current) => current?.left === next?.left && current?.width === next?.width && current?.height === next?.height && current?.top === next?.top ? current : next);
    };
    const schedule = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(measure);
    };
    measure();
    const observer = new ResizeObserver(schedule);
    observer.observe(slot);
    observer.observe(panel);
    observer.observe(conversation);
    window.addEventListener("scroll", schedule, { passive: true, capture: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule, true);
      window.removeEventListener("resize", schedule);
    };
  }, [collapsed, projected]);

  const cell = (field: SectionCPlanField, column: number, kind: "affirmation" | "reason" | "evidence") => {
    const labels = { affirmation: "A — Affirmation", reason: "R — Raison", evidence: "P — Preuve" };
    const placeholders = { affirmation: "Présente ton idée.", reason: "Explique pourquoi ou comment.", evidence: "Note un fait précis du dossier qui appuie ton explication." };
    const caption = schema && (kind === "affirmation" ? columns[column] : schema.explanations[column]);
    return <td className={schema ? "schema-field" : `arp-${kind}`} data-schema-part={schema ? (kind === "affirmation" ? "indication" : "appui") : undefined}>
      <label htmlFor={`${questionId}-${field}`}>{caption ?? labels[kind]}</label>
      <textarea id={`${questionId}-${field}`} aria-label={caption ? (kind === "affirmation" ? caption : `${columns[column]} — ${caption}`) : `${columns[column]} — ${labels[kind]}`} rows={2} maxLength={2000} value={plan[field]} disabled={backup?.disabled} onChange={(event) => (backup?.change ?? setPlan)({ ...plan, [field]: event.target.value })} placeholder={schema ? undefined : placeholders[kind]} />
    </td>;
  };

  return <div ref={slotRef} className="section-c-plan-slot" style={pinned ? { minHeight: pinned.height } : undefined}>
    <section ref={panelRef} className={`section-c-plan${pinned ? " section-c-plan--pinned" : ""}${collapsed ? " section-c-plan--collapsed" : ""}`} style={pinned ? { left: pinned.left, width: pinned.width, top: `calc(${pinned.top ?? 4}px + env(safe-area-inset-top))` } : undefined} aria-label="Plan de rédaction — non évalué">
      <header>
        <h4>{schema ? "Mon plan" : "Mon plan ARP"}</h4>
        {pinned && taskReminder}
        <button type="button" className="section-c-plan-toggle section-c-markers-toggle" aria-expanded={showMarkers} aria-controls={`${questionId}-markers`} onClick={() => setShowMarkers(!showMarkers)}>
          <MarkerBulb /> Marqueurs de relation <span aria-hidden="true">{showMarkers ? "−" : "+"}</span>
        </button>
        <button type="button" className="section-c-plan-toggle" aria-expanded={!collapsed} aria-controls={`${questionId}-plan-fields`} onClick={() => setCollapsed((current) => !current)}><span aria-hidden="true">{collapsed ? "+" : "−"}</span> {collapsed ? "Ouvrir mon plan" : "Réduire le plan"}</button>
      </header>
      <div id={`${questionId}-markers`} hidden={!showMarkers} className="section-c-markers">
        <dl>{Object.values(SECTION_C_MARKERS).map(({ label, examples }) =>
          <div key={label}><dt>{label}</dt>{examples.map(example => <dd key={example}>{example}</dd>)}</div>
        )}</dl>
      </div>
      <div id={`${questionId}-plan-fields`} hidden={collapsed}>
      <table>
        {!schema && <thead><tr><th scope="col">{columns[0]}</th><th scope="col">{columns[1]}</th></tr></thead>}
        <tbody>
          <tr>{cell("firstElement", 0, "affirmation")}{cell("secondElement", 1, "affirmation")}</tr>
          <tr>{cell("firstExplanation", 0, "reason")}{cell("secondExplanation", 1, "reason")}</tr>
          {!schema && <tr>{cell("firstEvidence", 0, "evidence")}{cell("secondEvidence", 1, "evidence")}</tr>}
        </tbody>
      </table>
      </div>
    </section>
  </div>;
}

export function MarkerBulb() {
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 17c0-3-4-4-4-9a7 7 0 0 1 14 0c0 5-4 6-4 9ZM9 20h6m-5 3h4M9 8a3 3 0 0 1 3-3" />
  </svg>;
}
