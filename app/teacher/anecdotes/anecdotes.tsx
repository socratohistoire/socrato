"use client";

import Image from "next/image";
import Link from "next/link";
import { magogSlides, magogTitle } from "./conscrits-magog/descriptions";
import { treveSlides } from "./treve-noel-1914/descriptions";
import { winnieSlides } from "./winnie-ourson/descriptions";
import { useRef, useState } from "react";
import { HistoricalPeriodPicker } from "../historical-period-picker";
import { SECONDARY_FOUR_PERIODS } from "@/lib/pedagogical-reference/secondary-four";
import type { SecondaryFourPeriodId } from "@/lib/pedagogical-reference/types";
import "../activities/new/individual-creator.css";
import "./anecdotes.css";

type Anecdote = {
  title: string;
  notion: string;
  powerpoint: string;
  slides: readonly string[];
};

const anecdotes: Partial<Record<SecondaryFourPeriodId, Anecdote[]>> = {
  "1896-1945": [
    {
      title: "La véritable histoire de Winnie l’ourson",
      notion: "Première Guerre mondiale",
      powerpoint: "/teacher/anecdotes/winnie-ourson",
      slides: winnieSlides,
    },
    {
      title: "La trêve de Noël de 1914",
      notion: "Première Guerre mondiale",
      powerpoint: "/teacher/anecdotes/treve-noel-1914",
      slides: treveSlides,
    },
    {
      title: magogTitle,
      notion: "Première Guerre mondiale",
      powerpoint: "/teacher/anecdotes/conscrits-magog",
      slides: magogSlides,
    },
  ],
};

export function Anecdotes() {
  const [light, setLight] = useState(false);
  const [periodId, setPeriodId] = useState<SecondaryFourPeriodId | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const period = SECONDARY_FOUR_PERIODS.find(p => p.id === periodId);

  function selectPeriod(id: SecondaryFourPeriodId | null) {
    setPeriodId(id);
    requestAnimationFrame(() => heading.current?.focus());
  }

  return <main className="individual" data-audience="groups" data-theme={light ? "light" : "dark"}>
    <header className="ind-banner">
      <Link href="/teacher">← Espace enseignant</Link>
      <div><h1>Anecdotes historiques</h1></div>
      <button type="button" onClick={() => setLight(!light)} aria-label={light ? "Thème sombre" : "Thème clair"}>{light ? "☾" : "☀"}</button>
    </header>
    <section className="ind-body" aria-labelledby="anecdotes-heading">
      {period && <nav aria-label="Périodes historiques">
        <button type="button" onClick={() => selectPeriod(null)}>← Toutes les périodes</button>
      </nav>}
      <div className="ind-question-heading">
        <h2 id="anecdotes-heading" tabIndex={-1} ref={heading}>
          {period ? period.officialPeriodLabel.replace("-", "–") + " · " + period.officialSocialReality : "Choisissez une période historique"}
        </h2>
      </div>
      {!period ? <HistoricalPeriodPicker
        availableLabel={id => {
          const count = anecdotes[id]?.length;
          return count ? count + (count === 1 ? " anecdote" : " anecdotes") : null;
        }}
        onSelect={selectPeriod}
      /> : <div className="anecdote-list">
        {anecdotes[period.id]?.map(anecdote => <AnecdoteCard key={anecdote.powerpoint} {...anecdote} />)}
      </div>}
    </section>
  </main>;
}

function AnecdoteCard({ title, notion, powerpoint, slides }: Anecdote) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);

  function goTo(next: number) {
    if (next < 0 || next >= slides.length || next === index) return;
    setFailed(false);
    setIndex(next);
  }

  function showPreview() {
    setIndex(0);
    setFailed(false);
    setOpen(true);
    dialog.current?.showModal();
  }

  return <article aria-label={title}>
    <div className="anecdote-action">
      <svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 5h28M4 5v17h24V5M16 22v6m-5 1 5-4 5 4M9 17l5-5 4 3 5-6" />
      </svg>
      <strong>{title}</strong>
      <div className="anecdote-controls">
        <button type="button" aria-haspopup="dialog" onClick={showPreview}>
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>
          Voir le diaporama
        </button>
        <a href={powerpoint}>
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></svg>
          Télécharger le PowerPoint
        </a>
      </div>
    </div>
    <p>{notion}</p>
    <dialog className="anecdote-preview" ref={dialog} aria-label={title} onClose={() => setOpen(false)}
      onKeyDown={event => {
        if (event.altKey || event.metaKey || event.ctrlKey) return;
        switch (event.key) {
          case "ArrowLeft": goTo(index - 1); break;
          case "ArrowRight": goTo(index + 1); break;
          case "Home": goTo(0); break;
          case "End": goTo(slides.length - 1); break;
          default: return;
        }
        event.preventDefault();
      }}>
      <header>
        <h2>{title}</h2>
        <button type="button" aria-label="Fermer le diaporama" onClick={() => dialog.current?.close()}>×</button>
      </header>
      <div className="anecdote-stage">
        {open && (failed
          ? <div role="alert">Impossible d’afficher cette diapositive. <a href={powerpoint}>Télécharger le PowerPoint</a></div>
          : <Image key={index} unoptimized loading="eager" width={1920} height={1080}
              src={powerpoint + "?slide=" + (index + 1)} alt={slides[index]} onError={() => setFailed(true)} />)}
      </div>
      <footer>
        <button type="button" aria-label="Diapositive précédente" disabled={index === 0} onClick={() => goTo(index - 1)}>←<span> Précédente</span></button>
        <span aria-live="polite" aria-atomic="true">{index + 1} / {slides.length}</span>
        <button type="button" aria-label="Diapositive suivante" disabled={index === slides.length - 1} onClick={() => goTo(index + 1)}><span>Suivante </span>→</button>
      </footer>
    </dialog>
  </article>;
}
