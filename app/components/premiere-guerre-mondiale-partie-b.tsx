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
import { PGM_B_ACTIVITY_ID, PGM_B_TITLE, PGM_B_PROMPT, PGM_B_INSTRUCTION, PGM_B_FIELDS, PGM_B_BRANCHES, PGM_B_DOCUMENTS } from "@/lib/premiere-guerre-mondiale-partie-b";
import { emptySectionBSchemaDraft, restoreSectionBSchemaDraft, type SectionBSchemaActivityDefinition, type SectionBSchemaDraft } from "@/lib/section-b-schema-activity";
import "./industrialisation-partie-b.css";
import "./premiere-guerre-mondiale-partie-b.css";

const PGM_B_ACTIVITY: SectionBSchemaActivityDefinition = {
  id: PGM_B_ACTIVITY_ID, template: "premiere-guerre-mondiale", title: PGM_B_TITLE, prompt: PGM_B_PROMPT, instruction: PGM_B_INSTRUCTION,
  periodLabel: "1896–1945", fields: PGM_B_FIELDS, branches: PGM_B_BRANCHES, documents: PGM_B_DOCUMENTS,
};

export function PremiereGuerreMondialePartieB(props: { storageScope?: string; backHref?: string }) {
  return <SectionBSchemaActivity {...props} activity={PGM_B_ACTIVITY} />;
}

export function SectionBSchemaActivity({ activity, storageScope = "evaluation", backHref = "/eleve/tableau-de-bord" }: { activity: SectionBSchemaActivityDefinition; storageScope?: string; backHref?: string }) {
  const [draft, setDraft] = useState<SectionBSchemaDraft>(() => emptySectionBSchemaDraft(activity));
  const projected = storageScope.startsWith("projection-");
  const [ready, setReady] = useState(projected);
  const [storageError, setStorageError] = useState(false);
  const key = `socrato:${activity.id}:${storageScope}`;
  useEffect(() => {
    if (projected) return;
    const frame = requestAnimationFrame(() => {
      try { const saved = sessionStorage.getItem(key); setDraft(saved ? restoreSectionBSchemaDraft(activity, JSON.parse(saved)) : emptySectionBSchemaDraft(activity)); }
      catch { setStorageError(true); }
      setReady(true);
    });
    return () => cancelAnimationFrame(frame);
  }, [key, activity, projected]);
  useEffect(() => {
    if (projected || !ready) return;
    const save = () => { try { sessionStorage.setItem(key, JSON.stringify(draft)); } catch { setStorageError(true); } };
    const timer = setTimeout(save, 150);
    window.addEventListener("pagehide", save);
    return () => { clearTimeout(timer); window.removeEventListener("pagehide", save); };
  }, [draft, key, ready, projected]);
  function highlightText(text: string, part: string) {
    return <QuestionTextHighlighter text={text} storageKey={`${key}:highlights:${part}`} />;
  }
  const validation = useSectionBValidation(activity.template, storageScope, draft, setDraft, ready);
  function answerBox(id: string) {
    const field = activity.fields.find(candidate => candidate.id === id)!;
    return <SectionBAnswerBox key={`${id}:${draft.submitted}`} highlightScope={key} inputId={`pgmb-${id}`} fieldId={id} prompt={field.prompt}
      template={activity.template} value={draft.answers[id]} allAnswers={draft.answers} ready={ready && !validation.busy} submitted={draft.submitted} correction={draft.corrections?.[id]} maxLength={1000}
      onChange={value => setDraft(current => ({ ...current, answers: { ...current.answers, [id]: value } }))} />;
  }
  function choose(number: number, value: "" | "direct" | "exclude") { setDraft(current => ({ ...current, choices: { ...current.choices, [number]: value } })); }
  return <main className="partieb-page pgm-evaluation">
    <header className="partieb-site-header">
      <div className="partieb-site-header-top">
        <Link className="partieb-site-brand" href={backHref} aria-label={backHref === "/eleve/tableau-de-bord" ? "Retour au tableau de bord Socrato" : "Retour à la sélection"}>
          <Image src="/logos/socrato-logo-blanc-recadre.png" alt="" width={38} height={38} priority unoptimized />
          <span><strong>SOCRATO</strong><small>SÉANCE D’APPRENTISSAGE</small></span>
        </Link>
        <div className="partieb-site-title">
          <h1>{activity.title}</h1>
          <strong>Évaluation · Section B — Décrire une période historique</strong>
          <span>Période historique · {activity.periodLabel}</span>
        </div>
        <div className="partieb-site-tools"><ThemeToggle /><button className="partieb-print" type="button" onClick={() => window.print()}>Imprimer</button></div>
      </div>
      <nav className="partieb-site-nav" aria-label="Navigation de l’activité">
        <Link href={backHref}>← Retour</Link>
        <span><a href="#pgmb-schema-title">Schéma de réponse</a> · <a href="#pgmb-dossier-title">Dossier documentaire</a></span>
      </nav>
    </header>

    <div className="partieb-content">
      <header className="partieb-intro">
        <p><strong>{highlightText(activity.prompt,"prompt")}</strong></p>
        <p>{highlightText(activity.instruction,"instruction")}</p>
        <SectionBHelp />
      </header>

      <SectionBDossierShortcut href="#pgmb-dossier-title" count={activity.documents.length} />
      {validation.backup}
      <section className="partieb-schema-section" aria-labelledby="pgmb-schema-title">
        <h2 id="pgmb-schema-title">Schéma de réponse</h2>
        <div className="partieb-schema">
          <div className="partieb-object"><h3>Objet de la description</h3>{answerBox("object")}
            <footer className="partieb-actions">
              {storageError ? <p role="alert">La sauvegarde est indisponible. Garde cette page ouverte.</p> : null}
              {validation.actions}
            </footer>
          </div>
          <div className="partieb-groups">
            {activity.branches.map((branch, index) => <SectionBRelation key={branch.central} number={index + 1} central={answerBox(branch.central)} details={[answerBox(branch.details[0]), answerBox(branch.details[1])]} />)}
          </div>
        </div>
      </section>

      <section className="partieb-dossier" aria-labelledby="pgmb-dossier-title">
        <div className="partieb-dossier-heading"><h2 id="pgmb-dossier-title">Dossier documentaire</h2><a href="#pgmb-schema-title">↑ Revenir au schéma</a></div>
        <SectionBDocuments template={activity.template} complete={validation.complete} documents={activity.documents} scope={key} ready={ready && !validation.busy} choices={draft.choices} onChoice={choose} />
      </section>


    </div>
  </main>;
}
