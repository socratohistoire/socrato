"use client";

import { createContext, useContext, useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { correctSectionB } from "@/app/eleve/activite/section-b-actions";
import { finishSectionBBatch, sectionBProgress, submissionFor, type SectionBBatchDraft } from "@/lib/section-b-batch";
import type { SectionBTemplate } from "@/lib/section-b-validation";

export const SectionBCompletion = createContext<((correct: boolean | null, attempts: number) => void) | null>(null);

export function useSectionBValidation<T extends SectionBBatchDraft>(
  template: SectionBTemplate, scope: string, draft: T, setDraft: Dispatch<SetStateAction<T>>, ready: boolean,
) {
  const [busy, setBusy] = useState(false);
  const [failedAnswers, setFailedAnswers] = useState<T["answers"] | null>(null);
  const inFlight = useRef(false);
  const progress = sectionBProgress(template, draft);
  const onComplete = useContext(SectionBCompletion);
  const reported = useRef(false);
  useEffect(() => {
    if (!ready || !onComplete || reported.current || !progress.complete) return;
    reported.current = true;
    const retried = Object.values(draft.corrections ?? {}).some(c => c?.retryUsed);
    onComplete(progress.selfCheck ? null : progress.allCorrect, retried ? 2 : 1);
  }, [ready, onComplete, progress.complete, progress.selfCheck, progress.allCorrect, draft.corrections]);
  const failed = failedAnswers === draft.answers;
  const disabled = !ready || busy || !progress.canSubmit;

  async function submit() {
    if (inFlight.current || disabled) return;
    const request = submissionFor(template, draft);
    if (!request) return;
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
      : progress.allCorrect ? "Bravo ! Toutes tes réponses sont justes." : "Correction terminée. Consulte les réponses proposées sous les cases à revoir."} <a href="#b-classement">Voir mon classement des documents</a></div>
    : <div className="partieb-batch" aria-busy={busy}>
      {failed ? <p role="alert">Socrato n’a pas pu vérifier tes réponses. Cet essai ne compte pas. Voir le corrigé termine le schéma sans évaluer les cases restantes.</p>
        : draft.submitted && !busy ? <p>Modifie toutes les cases signalées avant de valider.</p> : null}
      <span aria-live="polite" aria-atomic="true" className="partieb-batch-target" onClick={disabled ? showMissing : undefined}>
        <button className="partieb-primary" type="button" disabled={disabled} onClick={submit}>
          {busy ? "Socrato vérifie…" : failed ? "Réessayer" : <>{label} <span>({progress.count}/{progress.pending.length})</span></>}
        </button>
      </span>
      {failed ? <button type="button" className="partieb-show-key" onClick={showKey}>Voir le corrigé</button> : null}
      {!busy && progress.missing.length > 0 && <button className="partieb-find-missing" type="button" disabled={!ready} onClick={showMissing}>
        {draft.submitted ? "Repérer les corrections restantes" : "Repérer les cases vides"}
      </button>}
    </div>;
  return { actions, busy, complete: progress.complete };
}
