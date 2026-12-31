"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import "./section-c-editor.css";

type Props = {
  value: string;
  disabled: boolean;
  busy: boolean;
  onChange: (text: string) => void;
  onConfirm: () => void;
};

export function SectionCEditor({ value, disabled, busy, onChange, onConfirm }: Props) {
  const slot = useRef<HTMLDivElement>(null);
  const editor = useRef<HTMLTextAreaElement>(null);
  const confirmation = useRef<HTMLDialogElement>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [dock, setDock] = useState<{left: number; width: number; bottom: number} | null>(null);
  const [reduced, setReduced] = useState(false);
  const words = value.trim().match(/\S+/gu)?.length ?? 0;
  const wordCount = `${words} mot${words > 1 ? "s" : ""}`;
  const count = `${wordCount} sur environ 150`;
  const cannotSend = disabled || busy || !value.trim();
  const writeLabel = words ? "Continuer mon texte" : "Rédiger ma réponse";
  const docked = !!dock;
  const collapsed = docked && reduced;

  // Keep the same editing surface, cursor and undo history when reading the dossier.
  useEffect(() => {
    const home = slot.current;
    if (!home) return;
    const plan = home.parentElement?.querySelector<HTMLElement>(".section-c-plan");
    const workspace = home.closest<HTMLElement>("[data-writing-workspace]");
    let frame = 0;
    const viewport = window.visualViewport;
    const measure = () => {
      const rect = home.getBoundingClientRect();
      const bottom = Math.max(0, window.innerHeight - (viewport?.height ?? window.innerHeight) - (viewport?.offsetTop ?? 0));
      const top = Math.max(0, document.querySelector(".teacher-preview-navigation")?.getBoundingClientRect().bottom ?? 0);
      const planHeight = Math.min(plan?.getBoundingClientRect().height ?? 0, window.innerHeight * 0.48);
      workspace?.style.setProperty("--dossier-offset", (top + planHeight + 18) + "px");
      if (busy || window.scrollY <= 0) {
        setDock(null);
        setReduced(false);
        return;
      }
      setDock(last => last && last.left === rect.left && last.width === rect.width && last.bottom === bottom
        ? last : { left: rect.left, width: rect.width, bottom });
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(home);
    if (plan) observer.observe(plan);
    observer.observe(home.closest(".question-module") ?? home);
    window.addEventListener("scroll", schedule, {passive:true});
    window.addEventListener("resize", schedule);
    viewport?.addEventListener("resize", schedule);
    viewport?.addEventListener("scroll", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      workspace?.style.removeProperty("--dossier-offset");
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      viewport?.removeEventListener("resize", schedule);
      viewport?.removeEventListener("scroll", schedule);
    };
  }, [busy]);

  // The dossier moves up when the editor leaves the page flow. Keep the link's target in view.
  useLayoutEffect(() => {
    if (docked && document.activeElement?.id === "documents-title") {
      document.activeElement.scrollIntoView({block:"start", behavior:"instant"});
    }
  }, [docked]);

  function resumeWriting() {
    confirmation.current?.close();
    editor.current?.focus({preventScroll:true});
  }

  return <div ref={slot} className="section-c-editor-slot">
    <form className="section-c-editor" aria-label="Rédaction de ma réponse" data-docked={dock ? true : undefined}
      data-reduced={collapsed || undefined}
      style={dock ? {
        ...(!collapsed && {left:dock.left, width:dock.width}),
        bottom:`calc(${dock.bottom}px + 12px + env(safe-area-inset-bottom))`,
      } : undefined}
      onSubmit={event => {
        event.preventDefault();
        if (cannotSend || confirmation.current?.open) return;
        if (confirmed) onConfirm();
        else confirmation.current?.showModal();
      }}>
      <textarea ref={editor} id="student-response" className="section-c-paper" aria-label="Réponse de l’élève"
        hidden={collapsed} disabled={disabled} value={value} placeholder="Écris ta réponse ici…"
        onDrop={event => event.preventDefault()}
        onChange={event => onChange(event.currentTarget.value.replace(/\u00a0/g, " "))} />
      <div className="section-c-editor-actions">
        {!collapsed && <span>{count}</span>}
        {dock && <button type="button" className="section-c-toggle-editor" aria-expanded={!collapsed} aria-controls="student-response"
          aria-label={collapsed ? writeLabel : "Réduire mon texte"}
          aria-describedby={collapsed ? "section-c-word-count" : undefined}
          onClick={() => {
            setReduced(!reduced);
            if (collapsed) requestAnimationFrame(resumeWriting);
          }}>
          {collapsed ? <>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 5l4 4M4 20l1-5L17.5 2.5a2.8 2.8 0 0 1 4 4L9 19zM13 21h8" />
            </svg>
            <strong>{writeLabel}</strong>
            <small id="section-c-word-count">{count}</small>
          </> : <>Réduire mon texte <span aria-hidden="true">↓</span></>}
        </button>}
        {!collapsed && <button type="submit" aria-haspopup={confirmed ? undefined : "dialog"} disabled={cannotSend}>Vérifier ma réponse</button>}
      </div>
    </form>
    <dialog ref={confirmation} className="section-c-confirm" aria-labelledby="section-c-confirm-title"
      aria-describedby="section-c-confirm-description"
      onCancel={event => { event.preventDefault(); resumeWriting(); }}>
      <h2 id="section-c-confirm-title">As-tu terminé ta réponse ?</h2>
      <p id="section-c-confirm-description">Tu as écrit <strong>{wordCount}</strong>. Socrato va maintenant analyser ton texte et t’aider à le corriger.</p>
      <div className="section-c-confirm-actions">
        <button type="button" onClick={resumeWriting}>Continuer à écrire</button>
        <button type="button" disabled={cannotSend} onClick={() => {
          if (!confirmation.current?.open || cannotSend) return;
          confirmation.current.close();
          setConfirmed(true);
          onConfirm();
        }}>Vérifier ma réponse</button>
      </div>
    </dialog>
  </div>;
}
