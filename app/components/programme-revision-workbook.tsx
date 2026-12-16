"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { PROGRAMME_REVISION_NOTIONS, PROGRAMME_REVISION_PAGES, PROGRAMME_REVISION_SOURCE, type ProgrammeRevisionPage, type ProgrammeRevisionParagraph } from "@/lib/programme-revision-1840-1896-content";
import { PROGRAMME_REVISION_BASE_PATH, PROGRAMME_REVISION_STORAGE_KEY, assessProgrammeRevisionPage, emptyProgrammeRevisionState, placeProgrammeRevisionWord, programmeRevisionFields, programmeRevisionProgress, programmeRevisionResponseText, programmeRevisionWordForAnswer, programmeRevisionWordUsage, restoreProgrammeRevisionState, returnProgrammeRevisionWord, updateProgrammeRevisionAnswer } from "@/lib/programme-revision-1840-1896";
import "./programme-revision-workbook.css";

export function ProgrammeRevisionWorkbook({ page }: { page: ProgrammeRevisionPage }) {
  const router = useRouter();
  const [state, setState] = useState(emptyProgrammeRevisionState);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState("Chargement de tes réponses…");
  const [bankHeight, setBankHeight] = useState(220);
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [draggedWord, setDraggedWord] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<string | null>(null);
  const [placementNotice, setPlacementNotice] = useState("");
  const [dragPosition, setDragPosition] = useState<{ x: number; y: number } | null>(null);
  const pointerDragRef = useRef<{ wordId: string; pointerId: number; startX: number; startY: number; x: number; y: number; source: HTMLElement; active: boolean } | null>(null);
  const suppressClickRef = useRef(false);
  const bankRef = useRef<HTMLElement>(null);
  const feedbackRef = useRef<HTMLElement>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestStateRef = useRef(state);
  useLayoutEffect(() => { latestStateRef.current = state; }, [state]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem(PROGRAMME_REVISION_STORAGE_KEY);
        if (saved) setState(restoreProgrammeRevisionState(JSON.parse(saved)));
        setNotice("Tes réponses et les mots placés sont sauvegardés sur cet appareil.");
      } catch { setNotice("La sauvegarde est indisponible. Télécharge tes réponses avant de quitter."); }
      setReady(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const save = () => {
      try { localStorage.setItem(PROGRAMME_REVISION_STORAGE_KEY, JSON.stringify(latestStateRef.current)); }
      catch { setNotice("La sauvegarde est indisponible. Télécharge tes réponses avant de quitter."); }
    };
    saveTimerRef.current = setTimeout(save, 150);
    window.addEventListener("pagehide", save);
    return () => { if (saveTimerRef.current) clearTimeout(saveTimerRef.current); save(); window.removeEventListener("pagehide", save); };
  }, [state, ready]);

  useEffect(() => {
    const bank = bankRef.current;
    if (!bank) return;
    const observer = new ResizeObserver(entries => setBankHeight(Math.ceil(entries[0].target.getBoundingClientRect().height)));
    observer.observe(bank);
    return () => observer.disconnect();
  }, [page.number]);

  const fields = programmeRevisionFields(page);
  const pageProgress = programmeRevisionProgress(state.answers, page);
  const totalProgress = programmeRevisionProgress(state.answers);
  const wordUsage = programmeRevisionWordUsage(page, state.answers);
  const used = Object.keys(wordUsage).length;
  const selectedLabel = page.bank.find(word => word.id === selectedWord)?.label;
  const verified = state.verifiedPages.includes(page.number);
  const assessment = verified ? assessProgrammeRevisionPage(page, state.answers) : null;
  const results = new Map(assessment?.results.map(result => [result.id, result]));

  function updateAnswer(id: string, value: string) {
    setState(current => updateProgrammeRevisionAnswer(current, id, value));
  }

  function chooseWord(id: string) {
    if (suppressClickRef.current) return;
    setSelectedWord(current => current === id ? null : id);
    setPlacementNotice("");
  }

  function placeWord(wordId: string, targetId: string) {
    const word = page.bank.find(word => word.id === wordId);
    if (!word || !ready) return;
    setState(current => placeProgrammeRevisionWord(current, page, wordId, targetId));
    setSelectedWord(null);
    setDropTarget(null);
    setPlacementNotice(`« ${word.label} » placé. Tu peux choisir un autre mot.`);
  }

  function beginWordDrag(event: ReactPointerEvent<HTMLElement>, wordId: string) {
    if (!ready || event.button !== 0 || (event.target as Element).closest(".pr-clear-case")) return;
    pointerDragRef.current = { wordId, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, x: event.clientX, y: event.clientY, source: event.currentTarget, active: false };
  }

  useEffect(() => {
    if (!ready) return;
    let scrollFrame = 0;
    let edgeDirection = 0;
    let edgeSince = 0;
    function targetAt(x: number, y: number) {
      const element = document.elementFromPoint(x, y);
      const target = element?.closest<HTMLElement>("[data-pr-case]");
      if (target) return target.dataset.prCase ?? null;
      return element?.closest(".pr-bank") ? "bank" : null;
    }
    function autoScroll() {
      const drag = pointerDragRef.current;
      if (!drag?.active) return;
      const bankBottom = bankRef.current?.getBoundingClientRect().bottom ?? 0;
      const distance = drag.y > innerHeight - 48 ? 12 : drag.y > bankBottom && drag.y < bankBottom + 38 ? -12 : 0;
      if (distance !== edgeDirection) { edgeDirection = distance; edgeSince = performance.now(); }
      if (distance && performance.now() - edgeSince > 300) {
        window.scrollBy(0, distance);
        setDropTarget(targetAt(drag.x, drag.y));
      }
      scrollFrame = requestAnimationFrame(autoScroll);
    }
    function move(event: PointerEvent) {
      const drag = pointerDragRef.current;
      if (!drag || event.pointerId !== drag.pointerId) return;
      if (!drag.active && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 6) return;
      event.preventDefault();
      if (!drag.active) {
        drag.active = true;
        drag.source.setPointerCapture(drag.pointerId);
        setSelectedWord(null);
        setDraggedWord(drag.wordId);
        setPlacementNotice("");
        scrollFrame = requestAnimationFrame(autoScroll);
      }
      drag.x = event.clientX; drag.y = event.clientY;
      setDragPosition({ x: Math.max(8, Math.min(event.clientX + 14, innerWidth - 290)), y: Math.min(event.clientY + 14, innerHeight - 70) });
      setDropTarget(targetAt(event.clientX, event.clientY));
    }
    function finish(event: PointerEvent) {
      const drag = pointerDragRef.current;
      if (!drag || event.pointerId !== drag.pointerId) return;
      pointerDragRef.current = null;
      cancelAnimationFrame(scrollFrame);
      if (drag.source.hasPointerCapture(drag.pointerId)) drag.source.releasePointerCapture(drag.pointerId);
      if (drag.active) {
        suppressClickRef.current = true;
        setTimeout(() => { suppressClickRef.current = false; }, 0);
        const target = event.type === "pointercancel" ? null : targetAt(event.clientX, event.clientY);
        if (target === "bank") {
          setState(current => returnProgrammeRevisionWord(current, page, drag.wordId));
          setPlacementNotice("");
        } else if (target) {
          setState(current => placeProgrammeRevisionWord(current, page, drag.wordId, target));
          const label = page.bank.find(word => word.id === drag.wordId)?.label;
          setPlacementNotice(`« ${label} » placé. Tu peux choisir un autre mot.`);
        }
      }
      setDraggedWord(null); setDragPosition(null); setDropTarget(null);
    }
    window.addEventListener("pointermove", move, { passive: false });
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
    return () => {
      cancelAnimationFrame(scrollFrame);
      pointerDragRef.current = null;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
    };
  }, [page, ready]);

  function verifyPage() {
    setState(current => ({ ...current, verifiedPages: current.verifiedPages.includes(page.number) ? current.verifiedPages : [...current.verifiedPages, page.number] }));
    requestAnimationFrame(() => feedbackRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function downloadAnswers() {
    const url = URL.createObjectURL(new Blob([programmeRevisionResponseText(state)], { type: "text/plain;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "socrato-revision-programme-1840-1896-mes-reponses.txt"; anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function cloze(paragraph: ProgrammeRevisionParagraph) {
    return paragraph.template.split(/(\[\[[^\]]+\]\])/g).map((part, index) => {
      const id = /^\[\[([^\]]+)\]\]$/.exec(part)?.[1];
      if (!id) return <span key={index}>{part}</span>;
      const field = paragraph.fields.find(candidate => candidate.id === id)!;
      const result = results.get(id);
      const number = fields.findIndex(candidate => candidate.id === id) + 1;
      const placedWord = programmeRevisionWordForAnswer(page, state.answers[id] ?? "");
      return <span className={`pr-blank${result ? ` pr-blank--${result.status}` : ""}${dropTarget === id ? " pr-blank--drop-target" : ""}`} key={id}
        data-pr-case={id} data-pr-word={placedWord?.id} onPointerDown={event => { if (placedWord) beginWordDrag(event, placedWord.id); }}>
        <input id={id} type="text" name={id} value={state.answers[id] ?? ""} onChange={event => updateAnswer(id, event.target.value)} onClick={() => { if (selectedWord) placeWord(selectedWord, id); }} onKeyDown={event => { if (event.key === "Enter" && selectedWord) { event.preventDefault(); placeWord(selectedWord, id); } }} disabled={!ready} maxLength={250} autoComplete="off" spellCheck={false} aria-label={`Réponse ${number} : ${paragraph.template.replace(/\[\[[^\]]+\]\]/g, "…")}`} aria-invalid={result ? result.status !== "correct" : undefined} aria-describedby={result ? `pr-feedback-${id}` : "pr-placement-status"} style={{ "--pr-answer-ch": Math.max(15, Math.min(43, Math.max(field.answer.length, (state.answers[id] ?? "").length) + 2)) } as CSSProperties} />
        {state.answers[id]?.trim() ? <button type="button" className="pr-clear-case" onClick={() => { updateAnswer(id, ""); setPlacementNotice(""); }} aria-label={`Vider la case ${number}`} title="Remettre le mot dans la banque">×</button> : null}
      </span>;
    });
  }

  return <main className="programme-review" data-pr-selecting={Boolean(selectedWord || draggedWord)} onKeyDown={event => { if (event.key === "Escape") { setSelectedWord(null); setPlacementNotice(""); } }} style={{ "--pr-bank-height": `${bankHeight}px` } as CSSProperties}>
    <header className="pr-header">
      <Link href="/eleve/tableau-de-bord" className="pr-brand"><Image src="/logos/socrato-logo-blanc-recadre.png" alt="" width={34} height={34} unoptimized /><strong>SOCRATO</strong></Link>
      <div><p>CAHIER DE RÉVISION · 1840-1896</p><h1>La formation du régime fédéral canadien</h1></div>
      <button type="button" onClick={downloadAnswers} disabled={!ready}>Télécharger mes réponses</button>
    </header>
    <div className="pr-shell">
      <aside className="pr-sidebar" aria-label="Les pages de la révision">
        <p>12 PAGES POUR RÉVISER</p>
        <nav>{PROGRAMME_REVISION_PAGES.map(item => {
          const progress = programmeRevisionProgress(state.answers, item);
          return <Link href={`${PROGRAMME_REVISION_BASE_PATH}/${item.number}`} key={item.number} aria-current={page.number === item.number ? "page" : undefined}>
            <span className="pr-page-badge">{item.number.toString().padStart(2, "0")}</span><span>{item.title}<small>{ready ? `${progress.filled}/${progress.total} espaces remplis` : "…"}</small></span>
          </Link>;
        })}</nav>
        <div className="pr-total"><strong>{ready ? totalProgress.filled : 0} / {totalProgress.total}</strong><span>espaces remplis dans le cahier</span><progress value={ready ? totalProgress.filled : 0} max={totalProgress.total} aria-label="Progression dans le cahier" /></div>
      </aside>
      <div className="pr-content">
        <header className="pr-page-heading">
          <div className="pr-page-meta"><span>PAGE {page.number.toString().padStart(2, "0")} / 12</span><span>{fields.length} espaces à compléter</span></div>
          <h2>{page.title}</h2><p>{page.subtitle}</p>
          <div className="pr-page-tools"><label>Aller à la page <select value={page.number} onChange={event => router.push(`${PROGRAMME_REVISION_BASE_PATH}/${event.target.value}`)}>{PROGRAMME_REVISION_PAGES.map(item => <option key={item.number} value={item.number}>{item.number}. {item.title}</option>)}</select></label><button type="button" onClick={() => window.print()}>Imprimer cette page</button></div>
        </header>

        <section className={`pr-bank${dropTarget === "bank" ? " pr-bank--drop-target" : ""}`} ref={bankRef} aria-labelledby="pr-bank-title">
          <div className="pr-bank-heading"><div><h3 id="pr-bank-title">Banque de mots clés</h3><p id="pr-placement-status" role="status">{selectedLabel ? `« ${selectedLabel} » sélectionné : clique sur une case.` : draggedWord ? "Dépose le mot dans une case, ou dans la banque pour le retirer." : placementNotice || "Glisse un mot dans une case, ou clique sur le mot puis sur la case."}</p></div><span aria-live="polite">{used} / {page.bank.length} utilisé{used > 1 ? "s" : ""}</span>{selectedWord ? <button type="button" className="pr-cancel-selection" onClick={() => setSelectedWord(null)}>Annuler</button> : null}</div>
          <div className="pr-bank-words">{page.bank.map(word => <button type="button" className="pr-bank-word" key={word.id} disabled={!ready} draggable={false} onPointerDown={event => beginWordDrag(event, word.id)} onClick={() => chooseWord(word.id)} aria-label={word.label} aria-pressed={selectedWord === word.id} data-used={Boolean(wordUsage[word.id]?.length)} title={wordUsage[word.id]?.length ? "Mot déjà placé : sélectionne-le pour le déplacer." : "Glisse ce mot ou sélectionne-le, puis clique sur une case."}>
            <span className="pr-bank-check" aria-hidden="true">{wordUsage[word.id]?.length ? "✓" : ""}</span><span className="pr-bank-label">{word.label}</span>
          </button>)}</div>
        </section>

        <form className="pr-exercises" onSubmit={event => { event.preventDefault(); verifyPage(); }}>
          <p className="pr-instructions">Place les mots de la banque dans les cases. Un mot placé se barre automatiquement. Pour le déplacer, reprends-le dans la banque ou dans sa case; la croix vide une case.</p>
          {page.sections.map((section, index) => <section className="pr-section" key={section.title} aria-labelledby={`pr-section-${index}`}>
            <h3 id={`pr-section-${index}`}><span>{String.fromCharCode(65 + index)}</span>{section.title}</h3>
            {section.paragraphs.map((paragraph, index) => <p className="pr-cloze" key={index}>{cloze(paragraph)}</p>)}
            {section.note ? <p className="pr-context-note">{section.note}</p> : null}
          </section>)}
          <div className="pr-check-actions"><div><strong>{pageProgress.filled} / {pageProgress.total} espaces remplis</strong><p>Vérifie cette page, puis corrige tes réponses au besoin.</p></div><button className="pr-primary" type="submit" disabled={!ready}>Vérifier mes réponses</button></div>
        </form>

        {assessment ? <section ref={feedbackRef} className="pr-feedback" aria-labelledby="pr-feedback-title">
          <h3 id="pr-feedback-title">Vérification de la page {page.number}</h3>
          <p role="status">{assessment.correct} correcte{assessment.correct > 1 ? "s" : ""} · {assessment.review} à revoir · {assessment.missing} à compléter</p>
          <ol>{assessment.results.map((result, index) => <li id={`pr-feedback-${result.id}`} key={result.id} className={`pr-result--${result.status}`}>
            <div><strong>{index + 1}. {result.status === "correct" ? "Correct" : result.status === "missing" ? "À compléter" : "À revoir"}</strong><a href={`#${result.id}`}>Retour au texte ↑</a></div>
            {result.status !== "missing" ? <p>Ta réponse : {state.answers[result.id]}</p> : null}
            {result.status !== "correct" ? <p>Réponse attendue : <strong>{result.expected}</strong></p> : null}
            <p>{result.explanation}</p>
          </li>)}</ol>
        </section> : null}

        <p className="pr-save-notice" role="status">{notice}</p>
        <nav className="pr-pagination" aria-label="Changer de page">
          {page.number > 1 ? <Link href={`${PROGRAMME_REVISION_BASE_PATH}/${page.number - 1}`}>← Page précédente</Link> : <span />}
          <span>{page.number} / 12</span>
          {page.number < 12 ? <Link className="pr-primary" href={`${PROGRAMME_REVISION_BASE_PATH}/${page.number + 1}`}>Page suivante →</Link> : <button className="pr-primary" type="button" onClick={downloadAnswers} disabled={!ready}>Télécharger mes réponses</button>}
        </nav>
        <details className="pr-programme"><summary>Notions et précisions révisées sur cette page</summary>
          {page.notionIds.map(id => {
            const notion = PROGRAMME_REVISION_NOTIONS.find(item => item.id === id)!;
            return <div key={id}><h4>{notion.label}</h4><ul>{notion.precisions.map(precision => <li key={precision}>{precision}</li>)}</ul></div>;
          })}
          <a href={PROGRAMME_REVISION_SOURCE.url} target="_blank" rel="noreferrer">Programme officiel · {PROGRAMME_REVISION_SOURCE.locator} ↗</a>
        </details>
      </div>
    </div>
    {draggedWord && dragPosition ? <div className="pr-drag-ghost" aria-hidden="true" style={{ left: dragPosition.x, top: dragPosition.y }}>{page.bank.find(word => word.id === draggedWord)?.label}</div> : null}
  </main>;
}
