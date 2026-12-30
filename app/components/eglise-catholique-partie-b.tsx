"use client";

import { useSectionBValidation } from "./use-section-b-validation";
import { SectionBDossierShortcut } from "./section-b-dossier-shortcut";
import { SectionBDocuments } from "./section-b-documents";
import { SectionBRelation } from "./section-b-relation";
import { SectionBAnswerBox } from "./section-b-answer-box";
import { SectionBHelp } from "./operation-help";
import { QuestionTextHighlighter } from "./question-text-highlighter";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ThemeToggle } from "@/app/eleve/tableau-de-bord/theme-toggle";
import {
  EGLISE_CATHOLIQUE_ACTIVITY_ID,
  EGLISE_CATHOLIQUE_DOCUMENTS,
  EGLISE_CATHOLIQUE_INSTRUCTION,
  EGLISE_CATHOLIQUE_SCHEMA_FIELDS,
  EGLISE_CATHOLIQUE_TITLE,
  emptyEgliseCatholiqueDraft,
  restoreEgliseCatholiqueDraft,
  type EgliseCatholiqueDraft,
  type EgliseCatholiqueSchemaFieldId,
} from "@/lib/eglise-catholique-partie-b";
import "./industrialisation-partie-b.css";

export function EgliseCatholiquePartieB({ teacherMode = false, backHref, storageScope = "practice" }: { teacherMode?: boolean; backHref?: string; storageScope?: string }) {
  const [draft, setDraft] = useState<EgliseCatholiqueDraft>(emptyEgliseCatholiqueDraft);
  const projected = storageScope.startsWith("projection-");
  const [ready, setReady] = useState(projected);
  const [notice, setNotice] = useState("");
  const storageKey = `socrato:${EGLISE_CATHOLIQUE_ACTIVITY_ID}:${storageScope}`;

  useEffect(() => {
    if (projected) return;
    const frame = requestAnimationFrame(() => {
      try {
        const saved = sessionStorage.getItem(storageKey);
        if (saved) setDraft(restoreEgliseCatholiqueDraft(JSON.parse(saved)));
        setNotice("");
      } catch {
        setNotice("La sauvegarde dans cet onglet est indisponible. Garde cette page ouverte pour conserver tes réponses à l’écran.");
      }
      setReady(true);
    });
    return () => cancelAnimationFrame(frame);
  }, [storageKey, projected]);

  useEffect(() => {
    if (projected || !ready) return;
    const save = () => {
      try {
        sessionStorage.setItem(storageKey, JSON.stringify(draft));
      } catch {
        setNotice("La sauvegarde dans cet onglet est indisponible. Garde cette page ouverte pour conserver tes réponses à l’écran.");
      }
    };
    const timer = window.setTimeout(save, 150);
    window.addEventListener("pagehide", save);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pagehide", save);
    };
  }, [draft, ready, storageKey, projected]);

  function highlightText(text: string, part: string) {
    return <QuestionTextHighlighter text={text} storageKey={`${storageKey}:highlights:${part}`} />;
  }
  const validation = useSectionBValidation("eglise-catholique", storageScope, draft, setDraft, ready);
  function answerBox(id: EgliseCatholiqueSchemaFieldId) {
    const field = EGLISE_CATHOLIQUE_SCHEMA_FIELDS.find(candidate => candidate.id === id)!;
    return <SectionBAnswerBox key={`${id}:${draft.submitted}`} highlightScope={storageKey} inputId={`eglise-catholique-${id}`} fieldId={id} prompt={field.prompt}
      template="eglise-catholique" value={draft.answers[id]} allAnswers={draft.answers} ready={ready && !validation.busy} submitted={draft.submitted} correction={draft.corrections?.[id]} maxLength={2000}
      onChange={value => setDraft(current => ({ ...current, answers: { ...current.answers, [id]: value } }))} />;
  }



  return <main className="partieb-page">
    <header className="partieb-site-header">
      <div className="partieb-site-header-top">
        <Link href={backHref ?? (teacherMode ? "/teacher" : "/eleve/tableau-de-bord")} className="partieb-site-brand" aria-label={backHref ? "Retour à la sélection" : "Retour au tableau de bord Socrato"}>
          <Image src="/logos/socrato-logo-blanc-recadre.png" alt="" width={38} height={38} priority unoptimized />
          <span><strong>SOCRATO</strong><small>{teacherMode ? "ESPACE ENSEIGNANT" : "SÉANCE D’APPRENTISSAGE"}</small></span>
        </Link>
        <div className="partieb-site-title">
          <h1>{EGLISE_CATHOLIQUE_TITLE}</h1>
          <strong>Pratiquer · Partie B — Décrire une période historique</strong>
          <span>Période historique · 1840-1896</span>
        </div>
        <div className="partieb-site-tools"><ThemeToggle /><button className="partieb-print" type="button" onClick={() => window.print()}>Imprimer</button></div>
      </div>
      <nav className="partieb-site-nav" aria-label="Navigation de l’activité">
        <Link href={backHref ?? (teacherMode ? "/teacher/activities/new" : "/eleve/tableau-de-bord")}>← {backHref ? "Retour à la sélection" : teacherMode ? "Retour au créateur" : "Retour au tableau de bord"}</Link>
        {teacherMode ? <Link href="/activites/eglise-catholique-partie-b" target="_blank">Ouvrir la version élève ↗</Link> : <span>Schéma de réponse · Dossier documentaire</span>}
      </nav>
    </header>

    <div className="partieb-content">
      <header className="partieb-intro">
        <p><strong>{highlightText(EGLISE_CATHOLIQUE_INSTRUCTION.split(/(?<=\.)\s/)[0],"prompt")}</strong></p><p>{highlightText(EGLISE_CATHOLIQUE_INSTRUCTION.split(/(?<=\.)\s/).slice(1).join(" "),"instruction")}</p>
        <SectionBHelp />
      </header>

      {validation.backup}
      <section className="partieb-schema-section" aria-labelledby="eglise-catholique-schema-title">
        <SectionBDossierShortcut href="#eglise-catholique-dossier-title" count={EGLISE_CATHOLIQUE_DOCUMENTS.length} /><h2 id="eglise-catholique-schema-title">Schéma de réponse</h2>
        <div className="partieb-schema">
          <div className="partieb-object"><h3>Objet de la description</h3>{answerBox("object")}
            <footer className="partieb-actions">
              {notice ? <p role="alert">{notice}</p> : null}
              {validation.actions}
            </footer>
          </div>
          <div className="partieb-groups">
            <SectionBRelation number={1} label="Courants d’idées et identité collective" central={answerBox("ultramontanism")} details={[answerBox("anticlericalism"), answerBox("survival_nationalism")]} />
            <SectionBRelation number={2} label="Organisation confessionnelle et services sociaux" central={answerBox("confessional_dualism")} details={[answerBox("education"), answerBox("social_works")]} />
          </div>
        </div>
      </section>

      <section className="partieb-dossier" aria-labelledby="eglise-catholique-dossier-title">
        <div className="partieb-dossier-heading"><h2 id="eglise-catholique-dossier-title">Dossier documentaire</h2><a href="#eglise-catholique-schema-title">↑ Revenir au schéma</a></div>
        <SectionBDocuments template="eglise-catholique" complete={validation.complete} documents={EGLISE_CATHOLIQUE_DOCUMENTS} scope={storageKey} teacherMode={teacherMode} ready={ready && !validation.busy}
          choices={draft.choices} onChoice={(number, choice) => setDraft(current => ({ ...current, choices: { ...current.choices, [number]: choice } }))} />
      </section>
    </div>
  </main>;
}
