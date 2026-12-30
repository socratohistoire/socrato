"use client";

import { createContext, useContext, useEffect, useEffectEvent, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { useHistoryProjection } from "./history-projection";
import { SectionBScore } from "./section-b-score";
import { useHistoryBackup } from "./history-backup";
import { restoreFields, schemaFields, sectionBScope, type Fields } from "@/lib/history-draft";
import { correctSectionB } from "@/app/eleve/activite/section-b-actions";
import { finishSectionBBatch, sectionBProgress, submissionFor, type SectionBBatchDraft } from "@/lib/section-b-batch";
import type { SectionBTemplate } from "@/lib/section-b-validation";

export const SectionBCompletion = createContext<((correct: boolean | null, attempts: number, missedFields?: string[]) => void) | null>(null);

export function useSectionBValidation<T extends SectionBBatchDraft & { choices: Readonly<Fields> }>(
  template: SectionBTemplate, scope: string, draft: T, setDraft: Dispatch<SetStateAction<T>>, ready: boolean,
) {
  const projection = useHistoryProjection();
  const [checking, setBusy] = useState(false);
  const [failedAnswers, setFailedAnswers] = useState<T["answers"] | null>(null);
  const inFlight = useRef(false);
  const progress = sectionBProgress(template, draft);
  const backup = useHistoryBackup(ready ? sectionBScope(scope, template) : null,
    () => schemaFields(draft.answers, draft.choices),
    fields => setDraft(current => restoreFields(current, fields, sectionBProgress(template, current).pending)),
    checking, {
      order: Object.keys(draft.answers).map(id => "a:" + id),
      normalize(fields) {
        const next = restoreFields(draft, fields, progress.pending);
        return schemaFields(next.answers, next.choices);
      },
    });
  const busy = checking || backup.blocked;
  const mirror = useEffectEvent(() => backup.update(schemaFields(draft.answers, draft.choices), true));
  useEffect(() => {
    if (ready && !backup.blocked) mirror();
  }, [ready, draft, backup.blocked]);
  const onComplete = useContext(SectionBCompletion);
  const reported = useRef(false);
  useEffect(() => {
    if (!ready || !onComplete || reported.current || !progress.complete) return;
    reported.current = true;
    const retried = Object.values(draft.corrections ?? {}).some(c => c?.retryUsed);
    const missedFields = Object.entries(draft.corrections ?? {}).flatMap(([id, cell]) =>
      cell.review?.verdict === "errone" && !cell.review.clarify && !cell.selfCheck && !cell.review.numericMismatch
        && cell.review.elements.some(part => !part.correct && part.quote.trim() && cell.answer.includes(part.quote)) ? [id] : []);
    onComplete(progress.selfCheck ? null : progress.allCorrect, retried ? 2 : 1, missedFields);
  }, [ready, onComplete, progress.complete, progress.selfCheck, progress.allCorrect, draft.corrections]);
  const failed = failedAnswers === draft.answers;
  const disabled = !ready || busy || !progress.canSubmit;

  async function submit() {
    if (inFlight.current || disabled) return;
    const request = submissionFor(template, draft);
    if (!request) return;
    backup.checkpoint();
    inFlight.current = true;
    setBusy(true);
    setFailedAnswers(null);
    try {
      const result = await correctSectionB(request, scope);
      if (!result.ok) { setFailedAnswers(draft.answers); return; }
      const corrections = finishSectionBBatch(draft, progress.pending, result.reviews);
      setDraft(current => current.answers === draft.answers ? { ...current, submitted: true, corrections } : current);
    } catch {
      setFailedAnswers(draft.answers);
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  function showKey() {
    if (!failed || disabled || inFlight.current) return;
    const corrections = finishSectionBBatch(draft, progress.pending, null);
    setFailedAnswers(null);
    setDraft(current => ({ ...current, submitted: true, corrections }));
  }

  function showMissing() {
    if (!ready || busy || !progress.missing.length) return;
    const fields = Array.from(document.querySelectorAll<HTMLElement>(".partieb-schema [data-section-b-field]"))
      .filter(el => progress.missing.includes(el.dataset.sectionBField!));
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (const el of fields) el.animate?.([
        { outline: "3px solid transparent" }, { outline: "3px solid #e09220", outlineOffset: "4px" },
        { outline: "3px solid transparent" },
      ], { duration: 750, iterations: 2 });
    }
    fields[0]?.querySelector("textarea")?.focus();
  }

  const label = draft.submitted ? "Valider mes corrections" : "Valider mes réponses";
  const actions = progress.complete
    ? <div role="status" className="partieb-batch-result">{progress.selfCheck
      ? "Compare tes réponses avec le corrigé. Les cases en autocorrection ne sont pas évaluées."
      : progress.allCorrect ? "Bravo ! Toutes tes réponses sont justes." : "Correction terminée. Consulte les réponses proposées sous les cases à revoir."} <a href="#b-classement" onClick={projection ? event => { event.preventDefault(); projection.showDocuments(); } : undefined}>Voir mon classement des documents</a></div>
    : <div className="partieb-batch" aria-busy={busy}>
      {failed ? <p role="alert">Socrato n’a pas pu vérifier tes réponses. Cet essai ne compte pas. Voir le corrigé termine le schéma sans évaluer les cases restantes.</p>
        : draft.submitted && !busy ? <p>Modifie toutes les cases signalées avant de valider.</p> : null}
      <span aria-live="polite" aria-atomic="true" className="partieb-batch-target" onClick={disabled ? showMissing : undefined}>
        <button className="partieb-primary" type="button" disabled={disabled} onClick={submit}>
          {checking ? "Socrato vérifie…" : failed ? "Réessayer" : <>{label} <span>({progress.count}/{progress.pending.length})</span></>}
        </button>
      </span>
      {failed ? <button type="button" className="partieb-show-key" onClick={showKey}>Voir le corrigé</button> : null}
      {!busy && progress.missing.length > 0 && <button className="partieb-find-missing" type="button" disabled={!ready} onClick={showMissing}>
        {draft.submitted ? "Repérer les corrections restantes" : "Repérer les cases vides"}
      </button>}
    </div>;
  const score = draft.submitted && !progress.selfCheck && <SectionBScore template={template} draft={draft} />;
  return { actions: <>{actions}{projection && score ? <details className="hp-rubric"><summary>Grille d’évaluation · 8 points</summary>{score}</details> : score}</>,
    backup: backup.status, busy, complete: progress.complete };
}
