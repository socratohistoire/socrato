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
  POLITIQUE_NATIONALE_ACTIVITY_ID,
  POLITIQUE_NATIONALE_DOCUMENTS,
  POLITIQUE_NATIONALE_INSTRUCTION,
  POLITIQUE_NATIONALE_SCHEMA_FIELDS,
  POLITIQUE_NATIONALE_BRANCHES,
  POLITIQUE_NATIONALE_TITLE,
  emptyPolitiqueNationaleDraft,
  restorePolitiqueNationaleDraft,
  type PolitiqueNationaleDraft,
  type PolitiqueNationaleSchemaFieldId,
} from "@/lib/politique-nationale-partie-b";
import "./industrialisation-partie-b.css";
import "./politique-nationale-partie-b.css";

export function PolitiqueNationalePartieB({ teacherMode = false, backHref, storageScope = "evaluation" }: { teacherMode?: boolean; backHref?: string; storageScope?: string }) {
  const [draft, setDraft] = useState<PolitiqueNationaleDraft>(emptyPolitiqueNationaleDraft);
  const projected = storageScope.startsWith("projection-");
  const [ready, setReady] = useState(projected);
  const [notice, setNotice] = useState("");
  const storageKey = `socrato:${POLITIQUE_NATIONALE_ACTIVITY_ID}:${storageScope}`;

  useEffect(() => {
    if (projected) return;
    const frame = requestAnimationFrame(() => {
      try {
        const saved = sessionStorage.getItem(storageKey);
        if (saved) setDraft(restorePolitiqueNationaleDraft(JSON.parse(saved)));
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
  const validation = useSectionBValidation("politique-nationale", storageScope, draft, setDraft, ready);
  function answerBox(id: PolitiqueNationaleSchemaFieldId) {
    const field = POLITIQUE_NATIONALE_SCHEMA_FIELDS.find(candidate => candidate.id === id)!;
    return <SectionBAnswerBox key={`${id}:${draft.submitted}`} highlightScope={storageKey} inputId={`politique-nationale-${id}`} fieldId={id} prompt={field.prompt}
      template="politique-nationale" value={draft.answers[id]} allAnswers={draft.answers} ready={ready && !validation.busy} submitted={draft.submitted} correction={draft.corrections?.[id]} maxLength={2000}
      onChange={value => setDraft(current => ({ ...current, answers: { ...current.answers, [id]: value } }))} />;
  }



  return <main className="partieb-page pn-evaluation">
    <header className="partieb-site-header">
      <div className="partieb-site-header-top">
        <Link href={backHref ?? (teacherMode ? "/teacher" : "/eleve/tableau-de-bord")} className="partieb-site-brand" aria-label={backHref ? "Retour à la sélection" : "Retour au tableau de bord Socrato"}>
          <Image src="/logos/socrato-logo-blanc-recadre.png" alt="" width={38} height={38} priority unoptimized />
          <span><strong>SOCRATO</strong><small>{teacherMode ? "ESPACE ENSEIGNANT" : "SÉANCE D’APPRENTISSAGE"}</small></span>
        </Link>
        <div className="partieb-site-title">
          <h1>{POLITIQUE_NATIONALE_TITLE}</h1>
          <strong>Évaluation · Section B — Décrire une période historique</strong>
          <span>Période historique · 1840-1896</span>
        </div>
        <div className="partieb-site-tools"><ThemeToggle /><button className="partieb-print" type="button" onClick={() => window.print()}>Imprimer</button></div>
      </div>
      <nav className="partieb-site-nav" aria-label="Navigation de l’activité">
        <Link href={backHref ?? (teacherMode ? "/teacher/activities/new" : "/eleve/tableau-de-bord")}>← {backHref ? "Retour à la sélection" : teacherMode ? "Retour au créateur" : "Retour au tableau de bord"}</Link>
        {teacherMode ? <Link href="/activites/politique-nationale-partie-b" target="_blank">Ouvrir la version élève ↗</Link> : <span>Schéma de réponse · Dossier documentaire</span>}
      </nav>
    </header>

    <div className="partieb-content">
      <header className="partieb-intro">
        <p><strong>{highlightText(POLITIQUE_NATIONALE_INSTRUCTION.split(/(?<=\.)\s/)[0],"prompt")}</strong></p><p>{highlightText(POLITIQUE_NATIONALE_INSTRUCTION.split(/(?<=\.)\s/).slice(1).join(" "),"instruction")}</p>
        <SectionBHelp />
      </header>

      {validation.backup}
      <section className="partieb-schema-section" aria-labelledby="politique-nationale-schema-title">
        <SectionBDossierShortcut href="#politique-nationale-dossier-title" count={POLITIQUE_NATIONALE_DOCUMENTS.length} /><h2 id="politique-nationale-schema-title">Schéma de réponse</h2>
        <div className="partieb-schema">
          <div className="partieb-object"><h3>Objet de la description</h3>{answerBox("object")}
            <footer className="partieb-actions">
              {notice ? <p role="alert">{notice}</p> : null}
              {validation.actions}
            </footer>
          </div>
          <div className="partieb-groups">
            {POLITIQUE_NATIONALE_BRANCHES.map((branch, index) => <SectionBRelation key={branch.central} number={index + 1} central={answerBox(branch.central)} details={[answerBox(branch.details[0]), answerBox(branch.details[1])]} />)}
          </div>
        </div>
      </section>

      <section className="partieb-dossier" aria-labelledby="politique-nationale-dossier-title">
        <div className="partieb-dossier-heading"><h2 id="politique-nationale-dossier-title">Dossier documentaire</h2><a href="#politique-nationale-schema-title">↑ Revenir au schéma</a></div>
        <SectionBDocuments template="politique-nationale" complete={validation.complete} documents={POLITIQUE_NATIONALE_DOCUMENTS} scope={storageKey} teacherMode={teacherMode} ready={ready && !validation.busy}
          choices={draft.choices} onChoice={(number, choice) => setDraft(current => ({ ...current, choices: { ...current.choices, [number]: choice } }))} />
      </section>
    </div>
  </main>;
}
