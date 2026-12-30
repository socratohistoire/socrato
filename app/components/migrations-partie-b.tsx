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
import { useEffect, useState, type ReactNode } from "react";
import { ThemeToggle } from "@/app/eleve/tableau-de-bord/theme-toggle";
import {
  MIGRATIONS_ACTIVITY_ID,
  MIGRATIONS_DOCUMENTS,
  MIGRATIONS_INSTRUCTION,
  MIGRATIONS_SCHEMA_FIELDS,
  MIGRATIONS_TITLE,
  emptyMigrationsDraft,
  restoreMigrationsDraft,
  type MigrationsDraft,
  type MigrationsSchemaFieldId,
} from "@/lib/migrations-partie-b";
import "./industrialisation-partie-b.css";
import "./migrations-partie-b.css";


export function MigrationsPartieB({ teacherMode = false, backHref, storageScope = "evaluation", children }: { teacherMode?: boolean; backHref?: string; storageScope?: string; children?: ReactNode }) {
  const [draft, setDraft] = useState<MigrationsDraft>(emptyMigrationsDraft);
  const projected = storageScope.startsWith("projection-");
  const [ready, setReady] = useState(projected);
  const [notice, setNotice] = useState("");
  const storageKey = `socrato:${MIGRATIONS_ACTIVITY_ID}:${storageScope}`;

  useEffect(() => {
    if (projected) return;
    const frame = requestAnimationFrame(() => {
      try {
        const saved = sessionStorage.getItem(storageKey);
        if (saved) setDraft(restoreMigrationsDraft(JSON.parse(saved)));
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
  const validation = useSectionBValidation("migrations", storageScope, draft, setDraft, ready);
  function answerBox(id: MigrationsSchemaFieldId) {
    const field = MIGRATIONS_SCHEMA_FIELDS.find(candidate => candidate.id === id)!;
    return <SectionBAnswerBox key={`${id}:${draft.submitted}`} highlightScope={storageKey} inputId={`migrations-${id}`} fieldId={id} prompt={field.prompt}
      template="migrations" value={draft.answers[id]} allAnswers={draft.answers} ready={ready && !validation.busy} submitted={draft.submitted} correction={draft.corrections?.[id]} maxLength={2000}
      onChange={value => setDraft(current => ({ ...current, answers: { ...current.answers, [id]: value } }))} />;
  }



  return <main className="partieb-page migrations-evaluation">
    <header className="partieb-site-header">
      <div className="partieb-site-header-top">
        <Link href={backHref ?? (teacherMode ? "/teacher" : "/eleve/tableau-de-bord")} className="partieb-site-brand" aria-label={backHref ? "Retour à la sélection" : "Retour au tableau de bord Socrato"}>
          <Image src="/logos/socrato-logo-blanc-recadre.png" alt="" width={38} height={38} priority unoptimized />
          <span><strong>SOCRATO</strong><small>{teacherMode ? "ESPACE ENSEIGNANT" : "SÉANCE D’APPRENTISSAGE"}</small></span>
        </Link>
        <div className="partieb-site-title">
          <h1>{MIGRATIONS_TITLE}</h1>
          <strong>Évaluation · Section B · 8 points</strong>
          <span>Période historique · 1840-1896</span>
        </div>
        <div className="partieb-site-tools"><ThemeToggle /><button className="partieb-print" type="button" onClick={() => window.print()}>Imprimer</button></div>
      </div>
      <nav className="partieb-site-nav" aria-label="Navigation de l’activité">
        <Link href={backHref ?? (teacherMode ? "/teacher/activities/new" : "/eleve/tableau-de-bord")}>← {backHref ? "Retour à la sélection" : teacherMode ? "Retour au créateur" : "Retour au tableau de bord"}</Link>
        {teacherMode ? <Link href="/activites/migrations-partie-b" target="_blank">Ouvrir la version élève ↗</Link> : <span>Schéma de réponse · Dossier documentaire</span>}
      </nav>
    </header>

    <div className="partieb-content">
      <header className="partieb-intro">
        <p><strong>{highlightText(MIGRATIONS_INSTRUCTION.split(/(?<=\.)\s/)[0],"prompt")}</strong></p><p>{highlightText(MIGRATIONS_INSTRUCTION.split(/(?<=\.)\s/).slice(1).join(" "),"instruction")}</p>
        <SectionBHelp />
      </header>

      {validation.backup}
      <section className="partieb-schema-section" aria-labelledby="migrations-schema-title">
        <SectionBDossierShortcut href="#migrations-dossier-title" count={MIGRATIONS_DOCUMENTS.length} /><h2 id="migrations-schema-title">Schéma de réponse</h2>
        <div className="partieb-schema">
          <div className="partieb-object"><h3>Objet de la description</h3>{answerBox("object")}
            <footer className="partieb-actions">
              {notice ? <p role="alert">{notice}</p> : null}
              {validation.actions}
            </footer>
          </div>
          <div className="partieb-groups">
            <SectionBRelation number={1} label="Première mise en relation" central={answerBox("us_destination")} details={[answerBox("us_causes"), answerBox("colonization")]} />
            <SectionBRelation number={2} label="Deuxième mise en relation" central={answerBox("transatlantic")} details={[answerBox("famine"), answerBox("quarantine")]} />
          </div>
        </div>
      </section>

      <section className="partieb-dossier" aria-labelledby="migrations-dossier-title">
        <div className="partieb-dossier-heading"><h2 id="migrations-dossier-title">Dossier documentaire</h2><a href="#migrations-schema-title">↑ Revenir au schéma</a></div>
        <SectionBDocuments template="migrations" complete={validation.complete} documents={MIGRATIONS_DOCUMENTS} scope={storageKey} teacherMode={teacherMode} ready={ready && !validation.busy}
          choices={draft.choices} onChoice={(number, choice) => setDraft(current => ({ ...current, choices: { ...current.choices, [number]: choice } }))} />
      </section>



      {teacherMode ? children : null}
    </div>
  </main>;
}
