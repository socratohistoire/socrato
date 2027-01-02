"use client";
import { Icon } from "../../francais/icons";
import { Invitations } from "../../francais/notices";
import type { Notice } from "@/lib/francais/model";

import { StudentReport, SymbolIcon } from "./section-a-report";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import { createConfiguredDataRepository } from "@/lib/data-repository";
import { getHistoricalPeriodLabel } from "@/lib/student-dashboard/historical-period";
import { latestSave } from "@/lib/history-revisions/progress";
import { archiveView, assignmentColumns, pendingRevisions, revisionStatus, reportDate, archiveDate, dashboardLists, getHistoryReportUrl, getSelectedActivity, getActivityDashboardUrl, getConsolidationSessionUrl, getConsolidationStrategyAdvice, getConsolidationStrategyKey, getLearningSessionUrl } from "@/lib/student-dashboard/selection";
import {
  ACTIVITY_STATUS_LABELS,
  ACTIVITY_TYPE_LABELS,
  DASHBOARD_LABELS,
  getActivityActionLabel,
  isNewAssignment,
  getWorkedHistoricalKnowledge,
  getWorkedOperations,
} from "@/lib/student-dashboard/presentation";
import type { IntellectualOperation, StudentActivity, StudentDashboardData } from "@/lib/student-dashboard/types";
import { ThemeToggle } from "./theme-toggle";
import { StudentLogoutButton } from "../logout-button";

function operationFocusedEntry(entry: string, operation?: IntellectualOperation) {
  if (!operation || !/^Opération intellectuelle à consolider\n/iu.test(entry)) return entry;
  const concernsDebtAndPopulation = /population/iu.test(entry) && /dette|mise en commun/iu.test(entry);
  const difficulty = concernsDebtAndPopulation
    ? "Tu as d’abord inversé les données des deux colonies et tu n’as pas relié cet écart financier à l’opposition du Canada-Est. La cause et la conséquence devaient être distinguées puis reliées explicitement."
    : "Ton premier raisonnement ne réalisait pas encore complètement la relation demandée par cette opération intellectuelle.";
  const process = operation.id === "causes_and_consequences"
    ? "Distingue ce qui explique la situation de ce qui en découle, puis formule explicitement le lien entre la cause et la conséquence."
    : operation.id === "causal_connections"
      ? "Nomme la cause, explique le mécanisme qui relie les faits, puis formule la conséquence."
      : "Relève les faits pertinents, organise-les selon la relation demandée, puis vérifie que ta réponse réalise bien l’opération intellectuelle.";
  return `${operation.label}\nDifficulté observée\n${difficulty}\nComment travailler cette opération\n${process}`;
}

const historyUrl = "/eleve/tableau-de-bord?matiere=histoire";
const frenchUrl = "/eleve/tableau-de-bord?matiere=francais";

export function SubjectChoice() {
  return <main className="student-dashboard min-h-screen">
    <DashboardHero />
    <section className="subject-choice" aria-labelledby="subject-title">
      <h2 id="subject-title">Quelle matière veux-tu travailler ?</h2>
      <div>
        <Link href={historyUrl}><Icon name="archive" size={30}/>
          <span><strong>Histoire</strong>Mes activités de révision</span><Icon name="arrow"/></Link>
        <Link href={frenchUrl}><Icon name="pencil" size={30}/>
          <span><strong>Français</strong>Mes tâches d’écriture</span><Icon name="arrow"/></Link>
      </div>
    </section>
  </main>;
}

function SubjectTabs({ french = false }: { french?: boolean }) {
  return <nav className="subject-tabs" aria-label="Mes matières">
    <Link href={historyUrl} aria-current={!french ? "page" : undefined}>Histoire</Link>
    <Link href={frenchUrl} aria-current={french ? "page" : undefined}>Français</Link>
  </nav>;
}

export function WritingDashboard({ writing, both }: { writing: Notice[]; both: boolean }) {
  const router = useRouter();
  const waitingForCorrection = writing.some((task) => task.submitted && !task.approved);
  useEffect(() => {
    if (!waitingForCorrection) return;
    const refreshOnReturn = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    document.addEventListener("visibilitychange", refreshOnReturn);
    return () => document.removeEventListener("visibilitychange", refreshOnReturn);
  }, [router, waitingForCorrection]);
  return <main className="student-dashboard min-h-screen">
    <DashboardHero />
    {both && <SubjectTabs french />}
    {writing.length ? <Invitations items={writing}/> :
      <div className="dashboard-body"><section className="student-empty-dashboard">
        <h2>Français · Mes tâches d’écriture</h2>
        <p>Tu n’as pas encore de tâche d’écriture. Tu la retrouveras ici dès que ton enseignant te l’aura assignée.</p>
      </section></div>}
  </main>;
}

export function StudentDashboardView({ data, both = false }: { data: StudentDashboardData; both?: boolean }) {
  const searchParams = useSearchParams();
  const testMode = searchParams.get("test") === "1";
  const [dashboardData, setDashboardData] = useState(data);
  const router = useRouter();
  useEffect(() => {
    if (data.source !== "server") return;
    let timer: number | undefined;
    function refreshOnReturn() {
      window.clearTimeout(timer);
      if (document.visibilityState === "visible") {
        timer = window.setTimeout(() => router.refresh(), 150);
      }
    }
    document.addEventListener("visibilitychange", refreshOnReturn);
    window.addEventListener("focus", refreshOnReturn);
    window.addEventListener("online", refreshOnReturn);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refreshOnReturn);
      window.removeEventListener("focus", refreshOnReturn);
      window.removeEventListener("online", refreshOnReturn);
    };
  }, [data.source, router]);
  useEffect(() => {
    let active = true;
    if (data.source === "server") {
      void Promise.resolve().then(() => {
        if (!active) return;
        setDashboardData(data);
      });
      return () => { active = false; };
    }
    const repository = createConfiguredDataRepository(window.localStorage);
    void repository.loadStudentDashboard(data, searchParams.get("activity")).then((nextDashboardData) => {
      if (!active) return;
      setDashboardData(nextDashboardData);
    });
    return () => { active = false; };
  }, [data, searchParams]);
  const current = data.source === "server" ? data : dashboardData;
  if (!current.activities.length) return <main className="student-dashboard min-h-screen"><DashboardHero />{both && <SubjectTabs />}<div className="dashboard-body"><section className="student-empty-dashboard"><Image src="/logos/socrato-logo-v2.png" width={86} height={86} alt="Portrait de Socrato" unoptimized /><h2>Aucune activité pour le moment</h2><p>Ton enseignant ne t’a pas encore assigné d’activité. Tu pourras revenir ici avec le même code lorsqu’une activité sera disponible.</p></section></div></main>;
  return <DashboardContent both={both} dashboardData={current} showSelectedReport={!!searchParams.get("activity") || testMode} testMode={testMode} reveal={searchParams.get("reveal") === "bilan"} />;
}

export function DashboardContent({ both = false, dashboardData, showSelectedReport = true, testMode = false, reveal, preview = false }: {
  both?: boolean;
  dashboardData: StudentDashboardData;
  testMode?: boolean;
  showSelectedReport?: boolean;
  reveal: boolean;
  preview?: boolean | "revision";
}) {
  const [restored,setRestored] = useState<{source:StudentDashboardData; data:StudentDashboardData}>();
  useEffect(()=>{
    const refresh = () => setRestored({source:dashboardData,data:{
      ...dashboardData,
      activities: dashboardData.activities.map(item=>item.revisionKey
        ? {...item,revisionSave:latestSave(item.revisionKey,item.revisionSave)} : item),
    }});
    void Promise.resolve().then(refresh);
    window.addEventListener("pageshow",refresh);
    return ()=>window.removeEventListener("pageshow",refresh);
  },[dashboardData]);
  const current = restored?.source===dashboardData ? restored.data : dashboardData;
  const activity = getSelectedActivity(current);
  const completed = activity.activityStatus === "completed";
  const showReport = completed && showSelectedReport;
  const { active, archived } = dashboardLists(current.activities, activity.id);
  const reportId = showReport ? activity.id : undefined;
  const revisions = pendingRevisions(archived, reportId);
  const home = preview === "revision" ? "/admin/revisions/apercu-bilan?etape=accueil" : historyUrl;
  return (
    <main className="student-dashboard history-home min-h-screen">
      <DashboardHero preview={preview} home={preview===true ? undefined : home} />
      {both && <SubjectTabs />}
      <div className="history-body">
        {!completed || showReport
          ? <MainActivityCard archive={showReport && !reveal} activity={activity} data={dashboardData} testMode={testMode} preview={!!preview} />
          : <section className="history-feature" id="activite">
              <Portrait />
              <div className="history-feature-copy">
                <h2>Bravo, tu es à jour !</h2>
                <p>{revisions.length > 1 ? `Je te propose ${revisions.length} courtes révisions pour consolider tes connaissances.`
                  : revisions.length === 1 ? (revisions[0].revisionSave
                    ? "Tu peux reprendre ta révision là où tu l’as laissée."
                    : "Je te propose une courte révision d’environ 5 minutes.")
                  : "Tu peux retrouver tes bilans dans tes activités terminées."}</p>
              </div>
            </section>}
        {showReport && <SummaryPanel key={activity.id} activity={activity} reveal={reveal} preview={preview} />}
        {preview !== true && <ActivityList key={activity.id} active={active} featured={activity} archived={archived} revisions={revisions} selectedActivityId={reportId} demo={preview === "revision"} />}
      </div>
    </main>
  );
}

function DashboardHero({ preview = false, home }: { home?: string; preview?: boolean | "revision" }) {
  return (
    <header className="dashboard-hero">
      <div className="dashboard-hero-overlay" />
      <div className="dashboard-hero-content">
        <Link href="/" className="brand-lockup" aria-label="Accueil Socrato">
          <Image src="/logos/socrato-logo-blanc-recadre.png" alt="Logo Socrato" width={38} height={38} priority unoptimized className="brand-mark" />
          <span className="brand-copy"><span className="brand-name">SOCRATO</span><span className="brand-signature">ESPACE ÉLÈVE</span></span>
        </Link>
        <div className="hero-title-block">{home ? <h1><Link href={home}>{DASHBOARD_LABELS.title}</Link></h1> : <h1>{DASHBOARD_LABELS.title}</h1>}</div>
        <div className="dashboard-header-actions"><ThemeToggle />{preview === "revision" ? <Link className="student-logout-button" href="/admin/revisions">Retour à la banque</Link> : preview ? <a className="student-logout-button" href="#question-section-title">Retour à l’activité</a> : <StudentLogoutButton />}</div>
      </div>
    </header>
  );
}

function Portrait() {
  return <span className="welcome-portrait" aria-label="Portrait de Socrato" role="img">
        <Image src="/logos/socrato-logo-blanc.png" alt="" width={94} height={94} unoptimized className="welcome-portrait-light" />
        <Image src="/logos/socrato-logo-v2.png" alt="" width={94} height={94} unoptimized className="welcome-portrait-dark" />
      </span>;
}

function activityPeriod(activity: StudentActivity) {
  const period = getHistoricalPeriodLabel(activity.historicalPeriod);
  const years = period?.split("–");
  return years?.length===2 && years.every(year=>activity.activityTitle.includes(year)) ? null : period;
}

function MainActivityCard({ activity, data, testMode, preview, archive }: { archive: boolean; activity: StudentActivity; data: StudentDashboardData; testMode: boolean; preview: boolean }) {
  const period = activityPeriod(activity);
  const coveredNotions = activity.notionIds.map((id) => data.notions.find((notion) => notion.id === id)?.title ?? id);
  async function restartActivity() {
    const repository = createConfiguredDataRepository(window.localStorage);
    await repository.clearStudentOutcome(activity.id);
    await repository.clearStudentProgress(activity.id);
    const mode = activity.origin === "teacher_assigned" ? "teacher-assigned" : "notion-review";
    window.location.assign(getLearningSessionUrl(activity.id, activity.notionIds[0] ?? "acte-union", mode));
  }
  const completed = activity.activityStatus === "completed";
  const assigned = activity.origin === "teacher_assigned";
  const newAssignment = isNewAssignment(activity);
  const inProgress = newAssignment ? data.activities.filter(item => item.activityStatus === "in_progress") : [];
  const underway = activity.activityStatus === "in_progress";
  const date = reportDate(activity.completedAt);
  const message = archive ? (date ? "Voici ton bilan du " + date + "." : "Voici ton bilan.")
    : completed ? "Bravo ! Tu as terminé ton activité."
    : underway ? "Bon retour ! Reprends là où tu en étais."
    : newAssignment && activity.individual ? "Bonjour ! Ton enseignant t’a préparé une activité juste pour toi."
    : newAssignment ? "Bonjour ! Ton enseignant t’a préparé une nouvelle activité."
    : assigned ? "Voici une activité que ton enseignant t’a préparée." : "Bonjour ! On révise ensemble ?";
  return (
    <section key={activity.id} id="activite" className="history-feature"
      data-new-assignment={newAssignment || undefined} aria-label="Activité sélectionnée">
      <Portrait />
      <div className="history-feature-copy" data-completed={completed}>
        <p>{message}</p>
        <div className="history-feature-title">
          <h2>{activity.activityTitle}</h2>
          {newAssignment && <span className="assignment-badge">
            <svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16" fill="currentColor">
              <path d="M8 2 10 8 16 10 10 12 8 18 6 12 0 10 6 8ZM16 0 17 3 20 4 17 5 16 8 15 5 12 4 15 3Z"/>
            </svg>
            Nouvelle activité
          </span>}
        </div>
        <div className="history-meta">
          {period && <span>{period}</span>}
          <span>{ACTIVITY_TYPE_LABELS[activity.activityType]}</span>
          {assigned && <span>{activity.individual ? "Individuelle" : "Groupe"}</span>}
          {activity.durationMinutes > 0 && <span>{activity.durationMinutes} min</span>}
          {!completed && !preview && activity.publicationDate && <span>Publiée le {activity.publicationDate}</span>}
        </div>
        {inProgress.length > 0 && <p className="history-reminder">
          {inProgress.length === 1
            ? <>Tu peux aussi poursuivre « {inProgress[0].activityTitle} » ci-dessous.</>
            : <>Tu peux aussi reprendre tes {inProgress.length} activités en cours ci-dessous.</>}
        </p>}
        {!assigned && coveredNotions.length > 0 && <details><summary>Notions abordées dans cette activité</summary>
          <ul>{coveredNotions.map(title => <li key={title}>{title}</li>)}</ul>
        </details>}
      </div>
      {(!completed || testMode) && <div className="history-actions">
        {underway && <div className="history-progress" style={{ "--progress-value": activity.progressPercentage + "%" } as CSSProperties}>
          Progression · {activity.progressPercentage} %<span />
        </div>}
        {completed
          ? <button type="button" className="history-action" onClick={restartActivity}>Refaire cette activité →</button>
          : <Link href={activity.actionHref} className="history-action">{getActivityActionLabel(activity)} <span aria-hidden="true">→</span></Link>}
      </div>}
    </section>
  );
}

function SummaryPanel({ activity, reveal, preview }: { activity: StudentActivity; reveal: boolean; preview: boolean | "revision" }) {
  if (activity.summary.state === "pending") {
    return <p id="bilan" className="report-wait" role="status">Ton bilan sera disponible dès que les résultats seront enregistrés.</p>;
  }
  const savedConsolidationProgress = activity.summary.consolidationProgress;
  const hasPersistentDifficulty = activity.operations.some(({ status }) => status === "needs_work");
  const targetOperationMastered = Boolean(savedConsolidationProgress && activity.operations.some(({ id, label, status }) =>
    (status === "mastered" || status === "consolidate") && (
      id === savedConsolidationProgress.targetOperationId
      || (savedConsolidationProgress.strategyLabel
        && label.localeCompare(savedConsolidationProgress.strategyLabel, "fr-CA", { sensitivity: "base" }) === 0)
    )));
  const consolidationProgress = savedConsolidationProgress && hasPersistentDifficulty
    ? null
    : savedConsolidationProgress?.state === "continue" && targetOperationMastered && !hasPersistentDifficulty
    ? {
      ...savedConsolidationProgress,
      state: "consolidated" as const,
      currentLevel: "Consolidée",
      observation: `Tu as réussi à appliquer la stratégie « ${savedConsolidationProgress.strategyLabel} » avec l’aide de Socrato.`,
    }
    : savedConsolidationProgress;
  const consolidationSource = consolidationProgress?.source === "teacher_assigned" ? "Assignée par l’enseignant" : "Proposée par Socrato";
  const consolidationProgressTitle = consolidationProgress?.state === "consolidated" ? "Stratégie réussie"
    : consolidationProgress?.state === "continue" ? "Stratégie à poursuivre" : "Progression dans la stratégie";
  const consolidatedStrategyKey = consolidationProgress?.state === "consolidated" ? consolidationProgress.strategyKey : undefined;
  const workedKnowledge = getWorkedHistoricalKnowledge(activity.historicalKnowledge);
  // Une opération réussie avec l’aide de Socrato est comprise. Seule une
  // difficulté persistante peut donc déclencher une nouvelle activité.
  const consolidationStatuses = new Set(["needs_work"]);
  const operationTargets = getWorkedOperations(activity.operations).filter(({ status }) => consolidationStatuses.has(status));
  const knowledgeTargets = workedKnowledge.filter(({ status }) => consolidationStatuses.has(status));
  const confirmedTargets = [...operationTargets, ...knowledgeTargets];
  const consolidationTargets = confirmedTargets.length ? activity.summary.consolidationTargets.filter((entry) =>
    getConsolidationStrategyKey(entry) !== consolidatedStrategyKey
      && !/^Décomposer la consigne\n|^Décoder la consigne\n|^Repère le verbe de la question|^Croiser plusieurs documents|^Identifier le point de vue et le contexte|^Prélever et expliquer une preuve/iu.test(entry)) : [];
  const savedTargetText = consolidationTargets[0] ?? "";
  const concernsDebtAndPopulation = /population/iu.test(savedTargetText) && /dette|mise en commun/iu.test(savedTargetText);
  const inferredTargetOperation = concernsDebtAndPopulation ? operationTargets.find(({ id }) => id === "causes_and_consequences") : undefined;
  const targetOperation = inferredTargetOperation
    ?? activity.summary.recommendedOperationIds?.map((id) => operationTargets.find((item) => item.id === id)).find(Boolean)
    ?? operationTargets.find(({ status }) => status === "needs_work") ?? operationTargets[0];
  const targetKnowledge = activity.summary.recommendedHistoricalKnowledgeIds?.map((id) => workedKnowledge.find((item) => item.id === id)).find(Boolean)
    ?? knowledgeTargets.find(({ status }) => status === "needs_work") ?? knowledgeTargets[0];
  const consolidationEntries = [...new Set(consolidationTargets)].slice(0, 1).map((entry) => operationFocusedEntry(entry, targetOperation));
  const priorityStrategy = getConsolidationStrategyKey(consolidationEntries[0]);
  const priorityStrategyAdvice = getConsolidationStrategyAdvice(consolidationEntries[0]);
  const strategyKnowledge = priorityStrategy === "data-association" || concernsDebtAndPopulation
    ? activity.historicalKnowledge.find(({ id }) => id === "dette-publique")
    : undefined;
  const effectiveTargetKnowledge = strategyKnowledge ?? targetKnowledge;
  const hasActionableConsolidation = confirmedTargets.length > 0 && consolidationEntries.length > 0 && !preview;
  const consolidationHref = hasActionableConsolidation ? getConsolidationSessionUrl(activity.id, activity.notionIds[0] ?? "acte-union", targetOperation?.id, effectiveTargetKnowledge?.id, priorityStrategy, priorityStrategyAdvice) : null;
  const strategy = consolidationEntries[0];
  const revisionHref = preview === true ? "#bilan-revision" : revisionUrl(activity.id, preview === "revision");
  return <StudentReport activity={activity} reveal={reveal} revisionHref={revisionHref}
    strategy={strategy} consolidationHref={consolidationHref}
    progress={consolidationProgress && <details className="history-progress-note">
      <summary>{consolidationProgressTitle} · {consolidationProgress.completedAt}</summary>
      <p>{consolidationSource} · {consolidationProgress.observation}</p>
    </details>} />;
}

function archiveHref(id: string, demo: boolean) {
  return demo ? "/admin/revisions/apercu-bilan?etape=archive&activity=" + encodeURIComponent(id) + "#activite" : getHistoryReportUrl(id);
}

function revisionUrl(id: string, demo: boolean) {
  return demo ? "/admin/revisions/apercu-bilan?etape=revision&activity=" + encodeURIComponent(id)
    : "/eleve/revisions/" + encodeURIComponent(id);
}

function SuggestedRevisions({ items, demo }: { items: StudentActivity[]; demo: boolean }) {
  if (!items.length) return null;
  return <section className="history-activities history-suggestions" aria-labelledby="suggestions-title">
    <h2 id="suggestions-title">Mes révisions suggérées</h2>
    <div className="history-activity-list">
      {items.map(item => {
        const label = item.revisionSave ? "Poursuivre" : "Réviser";
        return <Link key={item.id} className="history-row revision-row" href={revisionUrl(item.id, demo)} prefetch={false}>
          <SymbolIcon name="target" />
          <span className="history-row-title">
            <strong>{item.activityTitle}</strong>
            <small>{item.revisionTitles?.join(" · ")}</small>
          </span>
          <span className="revision-time">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>
            </svg>
            {item.revisionSave ? "En cours" : "≈ 5 min"}
          </span>
          <span className="revision-link">{label} <span aria-hidden="true">→</span></span>
        </Link>;
      })}
    </div>
  </section>;
}

const revisionLabels = {started:"Révision en cours", suggested:"Révision suggérée", done:"Révision terminée"};

function ActivityList({ active, featured, archived, revisions, selectedActivityId, demo }: {
  active: StudentActivity[];
  featured: StudentActivity;
  archived: StudentActivity[];
  revisions: StudentActivity[];
  selectedActivityId?: string;
  demo: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const [periodFilter, setPeriodFilter] = useState("");
  const archive = archiveView(archived, expanded, periodFilter);
  const columns = assignmentColumns(active, featured);
  function resetArchive() {
    setExpanded(false);
    setPeriodFilter("");
  }
  function row(activity: StudentActivity) {
    const done = activity.activityStatus === "completed";
    const underway = activity.activityStatus === "in_progress";
    const period = activityPeriod(activity);
    const status = revisionStatus(activity);
    const href = done ? archiveHref(activity.id,demo) : demo
      ? "/admin/revisions/apercu-bilan?activity=" + encodeURIComponent(activity.id) + "#activite"
      : getActivityDashboardUrl(activity.id);
    const details = <Link key={activity.id} href={href} prefetch={false} aria-current={activity.id === selectedActivityId ? "page" : undefined}
      className={`history-row status-${activity.activityStatus}`}>
      <span className={`activity-row-icon${activity.isRecent || done ? "" : " activity-row-icon-empty"}`} aria-hidden="true">{done ? "✓" : activity.isRecent ? "★" : ""}</span>
      <span className="history-row-title"><strong>{activity.activityTitle}</strong>{period && <small>{period}</small>}</span>
      {underway && <span className="history-row-progress">
        <progress aria-hidden="true" value={activity.progressPercentage} max={100} />
        <span><span className="sr-only">Progression de l’activité </span>{activity.progressPercentage} %</span>
      </span>}
      {done && <span className="revision-column">{status && <span className="revision-state" data-status={status}>
        {status==="done" && "✓ "}{revisionLabels[status]}
      </span>}</span>}
      <span className="history-row-date">{done ? archiveDate(activity) : activity.publicationDate}</span>
      <span className="history-row-status"><span className="status-label">
        {activity.id === selectedActivityId ? "Bilan affiché" : <>
          {done ? "Revoir mon bilan" : ACTIVITY_STATUS_LABELS[activity.activityStatus]}
          {done && <span aria-hidden="true">→</span>}
        </>}
      </span></span>
    </Link>;
    if (done) return details;
    return <div key={activity.id} className="history-resume-row">
      {details}
      <Link className="history-action history-resume" href={activity.actionHref} prefetch={false}
        aria-label={`${getActivityActionLabel(activity)} — ${activity.activityTitle}`}>
        {underway ? "Poursuivre" : "Commencer"} <span aria-hidden="true">→</span>
      </Link>
    </div>;
  }
  return <>
    {(columns || active.length > 0) && <section className="history-activities" aria-labelledby="activities-title">
      <h2 id="activities-title">{DASHBOARD_LABELS.activities} à faire</h2>
      {columns ? <div className="assignment-columns">
        <section className="history-activity-list">
          <h3>
            <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="9" cy="7" r="4"/><path d="M2 21v-2a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v2M16 3a4 4 0 0 1 0 8m2 3a6 6 0 0 1 4 6v1"/></svg>
            Activités de groupe
          </h3>
          {columns.groups.length ? columns.groups.map(row) : <p>Aucune activité de groupe à faire.</p>}
        </section>
        <section className="history-activity-list">
          <h3>
            <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="7" r="4"/><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2"/></svg>
            Activités individuelles
          </h3>
          {columns.individual.map(row)}
        </section>
      </div> : <div className="history-activity-list">{active.map(row)}</div>}
    </section>}
    <SuggestedRevisions items={revisions} demo={demo} />
    {archived.length > 0 && <details className="history-archive" onToggle={event => {
      if (!event.currentTarget.open) resetArchive();
    }}>
      <summary>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h18v5H3zM5 9v11h14V9m-9 4h4"/></svg>
        Mes activités terminées <span>{archived.length}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
      </summary>
      {archive.canExpand && <div className="archive-tools">
        {expanded && archive.periods.length > 1 && <select aria-label="Filtrer par période historique"
          value={archive.selected} onChange={event => setPeriodFilter(event.target.value)}>
          <option value="">Toutes les périodes</option>
          {archive.periods.map(period => <option key={period}>{period}</option>)}
        </select>}
        <span role="status">{expanded
          ? `${archive.visible.length} activité${archive.visible.length === 1 ? "" : "s"}`
          : "Les 5 plus récentes"}</span>
        <button type="button" aria-expanded={expanded} aria-controls="archived-activities"
          onClick={() => expanded ? resetArchive() : setExpanded(true)}>
          {expanded ? "Voir les 5 plus récentes" : "Voir toutes mes activités"}
        </button>
      </div>}
      <div className="history-activity-list" id="archived-activities">{archive.visible.map(row)}</div>
    </details>}
  </>;
}
