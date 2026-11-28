"use client";

import { useEffect, useRef, useState } from "react";
import { parseSectionCPlan, sectionCPlanColumns, type SectionCPlanField } from "@/lib/student-learning-session/section-c-writing-plan";
import "./section-c-writing-plan.css";

export function SectionCWritingPlan({ questionId, storageKey }: { questionId: string; storageKey: string }) {
  const [plan, setPlan] = useState(() => parseSectionCPlan(null));
  const [loaded, setLoaded] = useState(false);
  const [pinned, setPinned] = useState<{ left: number; width: number; height: number; top: number } | null>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const pinnedRef = useRef(false);
  const naturalHeightRef = useRef(0);
  const columns = sectionCPlanColumns(questionId);

  useEffect(() => {
    try { setPlan(parseSectionCPlan(window.sessionStorage.getItem(storageKey))); } catch { /* Le plan reste utilisable sans stockage. */ }
    setLoaded(true);
  }, [storageKey]);
  useEffect(() => {
    if (!loaded) return;
    try { window.sessionStorage.setItem(storageKey, JSON.stringify(plan)); } catch { /* Les notes restent dans la page. */ }
  }, [loaded, plan, storageKey]);

  useEffect(() => {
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
      // Le plan sort de la conversation seulement lorsqu’on descend vers le dossier.
      const shouldPin = bounds.top < top && conversation.getBoundingClientRect().bottom < top + height + 24;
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
  }, []);

  const cell = (field: SectionCPlanField, column: number, explanation = false) => <td>
    {explanation ? <label htmlFor={`${questionId}-${field}`}>Explication et faits à l’appui</label> : null}
    <textarea id={`${questionId}-${field}`} aria-label={`${columns[column]} — ${explanation ? "explication et faits à l’appui" : "élément de réponse"}`} rows={explanation ? 3 : 2} maxLength={2000} value={plan[field]} onChange={(event) => setPlan((current) => ({ ...current, [field]: event.target.value }))} placeholder={explanation ? "Explique le lien et note un fait précis du dossier." : "Note ton idée en quelques mots."} />
  </td>;

  return <div ref={slotRef} className="section-c-plan-slot" style={pinned ? { minHeight: pinned.height } : undefined}>
    <section ref={panelRef} className={`section-c-plan${pinned ? " section-c-plan--pinned" : ""}`} style={pinned ? { left: pinned.left, width: pinned.width, top: `calc(${pinned.top ?? 4}px + env(safe-area-inset-top))` } : undefined} aria-label="Plan de rédaction — non évalué">
      <header><h4>Mon plan de rédaction</h4></header>
      <p className="section-c-plan-instruction">Consulte le dossier documentaire et remplis ton plan avant d’écrire ton texte.</p>
      <table>
        <thead><tr><th scope="col">{columns[0]}</th><th scope="col">{columns[1]}</th></tr></thead>
        <tbody>
          <tr>{cell("firstElement", 0)}{cell("secondElement", 1)}</tr>
          <tr>{cell("firstExplanation", 0, true)}{cell("secondExplanation", 1, true)}</tr>
        </tbody>
      </table>
    </section>
  </div>;
}
