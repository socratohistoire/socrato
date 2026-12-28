"use client";

import { useRouter } from "next/navigation";
import { ActivityHistory, GroupProgress, AssignmentSummary, StudentProgressPage, consolidationUrl, ActivityHeading, ActivityDetails } from "./history-overview";
import { advice, greetingAt, isIndividual, studentLink } from "@/lib/teacher-dashboard/overview";
import { HistorySidebar } from "@/app/teacher/history-sidebar";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ThemeToggle } from "../eleve/tableau-de-bord/theme-toggle";
import { composeTeacherPedagogicalSummary, formatTeacherGreeting, getGroupsEligibleForSynthesis, LocalTeacherPedagogicalSummaryProvider, selectHighPriorityStudents, type TeacherDashboardViewModel } from "@/lib/teacher-dashboard";
import { ScrollRegion } from "./scroll-region";
import { TypewriterMessage } from "./typewriter-message";
import { createLocalTeacherActivitySummaries, type LocalActivityPublicationStatus, type LocalPublishedActivity } from "@/lib/local-published-activities";
import type { StoredStudentActivityOutcomes } from "@/lib/student-activity-outcomes/browser-store";
import { SHOW_ADVANCED_CREATOR } from "@/lib/teacher-activity-creator/visibility";
import type { TeacherActivityDraft } from "@/lib/teacher-activity-drafts";
import type { StudentProgressContract } from "@/lib/student-progress";
import { createConfiguredDataRepository } from "@/lib/data-repository";
import type { TeacherActor } from "@/lib/authentication/teacher-session";
import { TeacherWelcomeWizard } from "./teacher-welcome-wizard";
import type { StoredTeacherGroupSummary } from "@/lib/server/teacher-groups";
import { createActivitySummaryMessageKey } from "@/lib/teacher-dashboard/message-view-store";
import type { TeacherActivitySummary } from "@/lib/teacher-dashboard/types";
import { setStoredActivityStatus } from "./activity-management-actions";

type SectionIconName = "portrait" | "support";

function SectionIcon({ name }: { name: SectionIconName }) {
  const paths = {
    portrait: <><path d="M5 19V10h4v9M10 19V5h4v14M15 19v-7h4v7" /><path d="M3 19h18" /></>,
    support: <><circle cx="10" cy="8" r="3" /><path d="M4 19c.5-4 2.5-6 6-6 2.1 0 3.7.7 4.8 2" /><circle cx="18" cy="17" r="3" /><path d="M18 15.5v1.8l1.1.7" /></>,
  };
  return <span className={`section-icon section-icon-${name}`} data-section-icon={name} aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">{paths[name]}</svg></span>;
}

function UnavailableAction({ children, className = "", accessibleLabel }: { children: React.ReactNode; className?: string; accessibleLabel?: string }) {
  return <button type="button" className={className} disabled aria-disabled="true" aria-label={accessibleLabel} title="Fonction à venir">{children}<span className="sr-only"> — Fonction à venir</span></button>;
}

function CardTitle({ icon, id, title, description, className = "" }: { icon: SectionIconName; id: string; title: string; description: string; className?: string }) {
  return <div className={`section-title ${className}`.trim()}><SectionIcon name={icon} /><div><h2 id={id}>{title}</h2><p>{description}</p></div></div>;
}

function StudentPortraitControl({ student }: { student: TeacherDashboardViewModel["highPriorityStudents"][number] }) {
  const accessibleLabel = `Voir le portrait de ${student.displayLabel.replace(/\s*\([^)]*\)$/, "")}`;
  if (student.studentPortraitHref) {
    return <Link className="priority-detail-action teacher-details-action" href={student.studentPortraitHref} aria-label={accessibleLabel}>Détails <span aria-hidden="true">→</span></Link>;
  }
  return <UnavailableAction className="priority-detail-action teacher-details-action" accessibleLabel={`${accessibleLabel} — Fonction à venir`}>Détails <span aria-hidden="true">→</span></UnavailableAction>;
}

function GroupPortraitControl({ group }: { group: TeacherDashboardViewModel["selectedActivity"]["groupPortraits"][number] }) {
  const accessibleLabel = `Consulter le portrait détaillé de ${group.name}`;
  if (group.groupDetailHref) return <Link className="portrait-detail-action teacher-details-action" href={group.groupDetailHref} aria-label={accessibleLabel}>Détails <span aria-hidden="true">→</span></Link>;
  return <UnavailableAction className="portrait-detail-action teacher-details-action" accessibleLabel={`${accessibleLabel} — Fonction à venir`}>Détails <span aria-hidden="true">→</span></UnavailableAction>;
}

function formatPublishedAt(value: string) {
  const date = new Date(value);
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" }).format(date);
}

const localPedagogicalSummaryProvider = new LocalTeacherPedagogicalSummaryProvider();

export function TeacherDashboardView({ initialTime = 0, requestedId, detailView = false, progressView = false, data, authenticatedTeacher, storedTeacherGroups, storedTeacherActivities = [], showConfigurationWelcome = false }: { initialTime?: number; requestedId?: string; detailView?: boolean; progressView?: boolean; data: TeacherDashboardViewModel; authenticatedTeacher: TeacherActor; storedTeacherGroups: StoredTeacherGroupSummary[]; storedTeacherActivities?: TeacherActivitySummary[]; showConfigurationWelcome?: boolean }) {
  const router = useRouter();
  const selectedActivityId = requestedId;
  const [highlightCreationAction, setHighlightCreationAction] = useState(false);
  const [localActivities, setLocalActivities] = useState<LocalPublishedActivity[]>([]);
  const [studentOutcomes, setStudentOutcomes] = useState<StoredStudentActivityOutcomes>({});
  const [activityDraft, setActivityDraft] = useState<TeacherActivityDraft | null>(null);
  const [studentProgress, setStudentProgress] = useState<Record<string, StudentProgressContract>>({});
  const [dataError, setDataError] = useState("");
  const [dataLoading, setDataLoading] = useState(true);
  const [manualSummaryVersion, setManualSummaryVersion] = useState(0);

  useEffect(() => {
    let active = true;
    const repository = createConfiguredDataRepository(window.localStorage);
    void Promise.all([repository.listPublishedActivities(), repository.listStudentOutcomes(), SHOW_ADVANCED_CREATOR ? repository.readActiveDraftSummary() : null, repository.listStudentProgress()]).then(([storedActivities, outcomes, draft, progress]) => {
      if (!active) return;
      setLocalActivities(storedActivities); setStudentOutcomes(outcomes); setActivityDraft(draft); setStudentProgress(progress);
    }).catch(() => { if (active) setDataError("Les données locales n’ont pas pu être chargées. Actualisez la page pour réessayer."); }).finally(() => { if (active) setDataLoading(false); });
    return () => { active = false; };
  }, [data.source, storedTeacherActivities]);

  const usesStoredTeacherWorkspace = data.source === "stored_teacher_workspace";
  const storedGroupOverviews = useMemo(() => storedTeacherGroups.map(({ id, name, studentCount }) => ({ id, name, studentCount })), [storedTeacherGroups]);
  const storedGroupIds = useMemo(() => new Set(storedTeacherGroups.map(({ id }) => id)), [storedTeacherGroups]);
  const relevantLocalActivities = useMemo(() => usesStoredTeacherWorkspace
    ? localActivities.filter((activity) => activity.targetedGroupIds.some((id) => storedGroupIds.has(id)) && activity.targetedGroupIds.every((id) => storedGroupIds.has(id)))
    : localActivities, [localActivities, storedGroupIds, usesStoredTeacherWorkspace]);
  const localActivitySummaries = useMemo(() => createLocalTeacherActivitySummaries(relevantLocalActivities, usesStoredTeacherWorkspace ? storedGroupOverviews : data.allGroups, studentOutcomes, studentProgress), [data.allGroups, relevantLocalActivities, storedGroupOverviews, studentOutcomes, studentProgress, usesStoredTeacherWorkspace]);
  const activities = useMemo(() => usesStoredTeacherWorkspace ? storedTeacherActivities : [...localActivitySummaries, ...data.activities], [data.activities, localActivitySummaries, storedTeacherActivities, usesStoredTeacherWorkspace]);

  const activeActivity = activities.find((activity) => activity.id === selectedActivityId) ?? activities[0] ?? data.selectedActivity;
  const hasCreatedActivity = usesStoredTeacherWorkspace ? activities.length > 0 : data.hasCreatedActivity;
  const pedagogicalSummary = hasCreatedActivity ? localPedagogicalSummaryProvider.createSummary({ activity: activeActivity }) : null;
  const composedPedagogicalSummary = pedagogicalSummary ? composeTeacherPedagogicalSummary(pedagogicalSummary) : null;
  const synthesisEligibleGroups = getGroupsEligibleForSynthesis(activeActivity);
  const hasGeneratedSynthesis = synthesisEligibleGroups.length > 0 && composedPedagogicalSummary !== null;
  const [now, setNow] = useState(initialTime);
  useEffect(() => {
    if (detailView || progressView) return;
    const refresh = () => setNow(new Date().getTime());
    const timer = window.setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [detailView, progressView]);
  const greeting = greetingAt(new Date(now));
  const teacherGreeting = formatTeacherGreeting(data.teacher.firstName, greeting);
  const isInitialWelcome = showConfigurationWelcome || !hasCreatedActivity;
  const socratoMessage = showConfigurationWelcome
    ? `${teacherGreeting} Vous avez terminé la configuration de votre espace. Vous pouvez maintenant créer une première activité et l’assigner à vos élèves. Cliquez sur « Créer une activité » pour commencer.`
    : isInitialWelcome
    ? `${teacherGreeting} Bienvenue dans Socrato. Commençons par préparer une première activité adaptée à tes élèves. Clique sur « Créer une activité » : je t’accompagnerai ensuite dans chacune des étapes.`
    : usesStoredTeacherWorkspace && activeActivity.lifecycleStatus === "suspended"
      ? `L’activité « ${activeActivity.customTitle} » est maintenant suspendue. Elle demeure dans votre historique, mais elle n’est plus accessible aux élèves.`
    : usesStoredTeacherWorkspace && activeActivity.lifecycleStatus === "archived"
      ? `L’activité « ${activeActivity.customTitle} » est maintenant archivée. Vous pourrez la réactiver à partir de votre historique.`
    : usesStoredTeacherWorkspace
      ? advice(activeActivity)
    : composedPedagogicalSummary
      ? `${teacherGreeting} ${composedPedagogicalSummary}`
      : `${teacherGreeting} Socrato prépare sa synthèse à mesure que les élèves terminent l’activité.`;
  const synthesisThresholdVersion = synthesisEligibleGroups.map(({ id }) => id).sort().join("-") || "before-threshold";
  const socratoMessageKey = showConfigurationWelcome ? "teacher-configuration-complete-v1" : isInitialWelcome ? "teacher-welcome-v1" : createActivitySummaryMessageKey(activeActivity.id, `hd-2-${activeActivity.summaryVersion}-${synthesisThresholdVersion}-manual-${manualSummaryVersion}`);
  const handleWelcomeMessageComplete = useCallback(() => setHighlightCreationAction(true), []);

  useEffect(() => {
    if (!highlightCreationAction) return;
    const timeoutId = window.setTimeout(() => setHighlightCreationAction(false), 2000);
    return () => window.clearTimeout(timeoutId);
  }, [highlightCreationAction]);

  const activitiesByPublication = useMemo(() => showConfigurationWelcome ? [] : [...activities].sort((left, right) => right.publishedAt.localeCompare(left.publishedAt)), [activities, showConfigurationWelcome]);
  const displayedPriorityStudents = showConfigurationWelcome ? [] : selectHighPriorityStudents(activeActivity.highPriorityStudents);
  const displayedGroupPortraits = (showConfigurationWelcome || (usesStoredTeacherWorkspace && !hasCreatedActivity)) ? storedTeacherGroups.map((group) => ({ id: group.id, activityId: "", name: group.name, observation: "Aucune activité assignée pour le moment.", suggestion: "Créez une première activité pour commencer à suivre ce groupe.", completedStudentCount: 0, targetedStudentCount: group.studentCount, groupDetailHref: `/teacher/groups/${encodeURIComponent(group.id)}` })) : activeActivity.groupPortraits;
  const recipient = isIndividual(activeActivity) && activeActivity.pupils?.length === 1 ? activeActivity.pupils[0] : null;
  const sidebarGroups = useMemo(() => {
    const groups = new Map<string, { id: string; name: string; studentCount: number; detailsHref?: string }>(usesStoredTeacherWorkspace ? [] : data.groups.map((group) => [group.id, { id: group.id, name: group.name, studentCount: group.studentCount }]));
    for (const group of storedTeacherGroups) groups.set(group.id, { ...group, detailsHref: `/teacher/groups/${encodeURIComponent(group.id)}` });
    return showConfigurationWelcome ? storedTeacherGroups.map((group) => ({ ...group, detailsHref: `/teacher/groups/${encodeURIComponent(group.id)}` })) : [...groups.values()];
  }, [data.groups, storedTeacherGroups, showConfigurationWelcome, usesStoredTeacherWorkspace]);

  async function changeLocalActivityStatus(activityId: string, status: LocalActivityPublicationStatus) {
    try { setLocalActivities(await createConfiguredDataRepository(window.localStorage).setPublishedActivityStatus(activityId, status)); }
    catch { setDataError("La modification n’a pas pu être enregistrée. Réessayez."); }
  }

  async function changeStoredActivityStatus(activityId: string, status: LocalActivityPublicationStatus) {
    if (status === "archived" && !window.confirm("Archiver cette activité? Elle ne sera plus proposée aux élèves, mais ses résultats seront conservés.")) return;
    const result = await setStoredActivityStatus(activityId, status);
    if (!result.ok) { setDataError(result.error); return; }
    window.location.reload();
  }

  async function deleteActivityDraft() {
    if (!window.confirm("Supprimer ce brouillon d’activité? Cette action ne peut pas être annulée.")) return;
    try { await createConfiguredDataRepository(window.localStorage).clearActiveDraft(); setActivityDraft(null); }
    catch { setDataError("Le brouillon n’a pas pu être supprimé. Réessayez."); }
  }

  const observation = (
    <section className="socrato-observation-card" aria-label="Accueil de Socrato">
      <div className="socrato-spoken-row">
        <Image className="socrato-observation-avatar" src="/logos/socrato-logo-v2.png" width={80} height={80} alt="" aria-hidden="true" unoptimized />
        <div className="socrato-advice-message">
          <TypewriterMessage key={socratoMessageKey} messageKey={socratoMessageKey} text={socratoMessage} onFirstViewComplete={isInitialWelcome ? handleWelcomeMessageComplete : undefined} />
          {usesStoredTeacherWorkspace && !isInitialWelcome && activeActivity.lifecycleStatus === "published" && (recipient || activeActivity.completedStudentCount > 0) && <div className="hd-advice-actions">
            {recipient && <Link href={studentLink(recipient, activeActivity)}>Voir la fiche de l’élève →</Link>}
            {activeActivity.completedStudentCount > 0 && <Link href={consolidationUrl(activeActivity)}>Créer une consolidation</Link>}
          </div>}
          {hasGeneratedSynthesis ? <button type="button" className="socrato-summary-refresh" onClick={() => { router.refresh(); setManualSummaryVersion((version) => version + 1); }}>Actualiser la synthèse</button> : null}
        </div>
      </div>
    </section>
  );

  const followUp = (
    <div className={recipient ? "hd-personal-followup" : "teacher-main-grid"}>
        <div className="teacher-left-stack">
        {observation}
        {displayedPriorityStudents.length > 0 && <section className={`teacher-card support-card${displayedPriorityStudents.length ? " priority-card--attention" : ""}`} aria-labelledby="support-title">
          <div className="scroll-card-header"><CardTitle className="analysis-section-title" icon="support" id="support-title" title="Élèves prioritaires" description={displayedPriorityStudents.length ? "Au moins deux éléments à retravailler dans cette activité." : ""} /></div>
          <ScrollRegion className={`support-scroll${displayedPriorityStudents.length > 3 ? " support-scroll--overflowing" : ""}`} label="Élèves prioritaires, faire défiler pour voir les autres élèves" hint="Faire défiler pour voir les autres élèves ↓" hintInsideViewport showHintControl={displayedPriorityStudents.length > 3}><ul className="priority-list">
            {displayedPriorityStudents.map((student) => <li key={student.id}>
              <strong className="priority-student-name">{student.studentPortraitHref
                ? <Link href={student.studentPortraitHref}>{student.displayLabel}</Link> : student.displayLabel}</strong>
              <small className="priority-student-group">{student.groupLabel}</small>
              <span className="priority-pill">Priorité élevée</span>
              <StudentPortraitControl student={student} />
            </li>)}
          </ul></ScrollRegion>
        </section>}
        </div>

          {!recipient && <section className="teacher-card portrait-card" aria-labelledby="global-portrait-title">
            <div className="scroll-card-header"><CardTitle className="analysis-section-title" icon="portrait" id="global-portrait-title" title="Portrait des groupes" description={hasCreatedActivity ? "Taux de complétion de l’activité sélectionnée" : "Groupes de votre espace enseignant"} /></div>
            {displayedGroupPortraits.length ? <>
              <ScrollRegion className={`portrait-scroll${displayedGroupPortraits.length > 7 ? " portrait-scroll--overflowing" : ""}`} label="Portrait des groupes, faire défiler pour voir les autres groupes" hint="Faire défiler pour voir les autres groupes ↓" hintInsideViewport showHintControl={displayedGroupPortraits.length > 7}>
              <div className="briefing-list">
                {displayedGroupPortraits.map((group) => <article key={group.id} className="hd-group">
                  <GroupProgress group={group} activity={activeActivity}/>
                  <GroupPortraitControl group={group}/>
                </article>)}
              </div>
              </ScrollRegion>
            </> : <div className="teacher-groups-empty"><p className="empty-priority">Aucun groupe n’a encore été créé ou importé.</p><button type="button" onClick={() => window.dispatchEvent(new Event("socrato:reopen-teacher-welcome"))}>Créer ou importer un groupe</button></div>}
          </section>}
        </div>
  );

  return (
    <main className="teacher-dashboard hd-dashboard">
      <TeacherWelcomeWizard initialSubjects={authenticatedTeacher.subjects} initiallyOpen={!authenticatedTeacher.onboardingCompletedAt} teacherName={authenticatedTeacher.displayName} />
      <HistorySidebar dashboard groups={sidebarGroups} name={authenticatedTeacher.displayName}
        detail={authenticatedTeacher.email} admin={authenticatedTeacher.role === "admin"}
        highlightCreationAction={highlightCreationAction} />

      <section className="teacher-content" aria-labelledby="teacher-dashboard-title">
        <header className="teacher-context-header">
          <div className="teacher-context-main">
            <div className="teacher-title-theme-row">
              <span className="teacher-context-rule teacher-context-rule-left" aria-hidden="true" />
              <h1 className="teacher-activity-title" id="teacher-dashboard-title" tabIndex={-1}>{detailView ? "Détail de l’activité" : progressView ? "Progression des élèves" : showConfigurationWelcome ? "Aucune activité en cours" : "Tableau de bord"}</h1>
              <span className="teacher-context-rule teacher-context-rule-right" aria-hidden="true" />
            </div>

          </div>
          <div className="teacher-theme-area">
            <ThemeToggle />
          </div>
        </header>

        <div className={`teacher-dashboard-body${showConfigurationWelcome ? " teacher-dashboard-body--configuration-welcome" : ""}`}>
        {dataLoading ? <p className="teacher-data-loading" role="status">Chargement des activités et des progressions…</p> : null}
        {dataError ? <p className="teacher-data-error" role="alert">{dataError}</p> : null}
        {detailView ? <>
          <ActivityHeading activity={activeActivity} demo={!usesStoredTeacherWorkspace}>
            {usesStoredTeacherWorkspace && observation}
          </ActivityHeading>
          {usesStoredTeacherWorkspace ? <ActivityDetails activity={activeActivity}/> : followUp}
        </> : progressView ? <StudentProgressPage activities={activitiesByPublication} groups={sidebarGroups}/> : <>
        {!isInitialWelcome && <AssignmentSummary demo={!usesStoredTeacherWorkspace} greeting={teacherGreeting} activities={activitiesByPublication}/>}
        {isInitialWelcome && followUp}
        {!isInitialWelcome && <ActivityHistory demo={!usesStoredTeacherWorkspace} activities={activitiesByPublication} groups={sidebarGroups}
          onStatus={(activity, status) => {
            const isLocalActivity = !usesStoredTeacherWorkspace && activity.id.startsWith("activity-local-");
            if (isLocalActivity) void changeLocalActivityStatus(activity.id, status);
            else void changeStoredActivityStatus(activity.id, status);
          }}/> }
        {SHOW_ADVANCED_CREATOR && activityDraft ? <section className="teacher-card activity-draft-card" aria-labelledby="activity-draft-title">
          <header><div><p>Brouillon enregistré automatiquement</p><h2 id="activity-draft-title">{activityDraft.configuration.title.trim() || "Activité sans titre"}</h2></div><span>Mis à jour le {formatPublishedAt(activityDraft.updatedAt)}</span></header>
          <div className="activity-draft-details"><p><strong>{activityDraft.configuration.questionCount} question{activityDraft.configuration.questionCount !== 1 ? "s" : ""}</strong><span>{activityDraft.configuration.notionIds.length} notion{activityDraft.configuration.notionIds.length !== 1 ? "s" : ""}</span><span>{activityDraft.configuration.selectedGroupIds.length} groupe{activityDraft.configuration.selectedGroupIds.length !== 1 ? "s" : ""}</span></p><div><Link href="/teacher/activities/new?mode=advanced">Continuer</Link><button type="button" onClick={deleteActivityDraft}>Supprimer</button></div></div>
        </section> : null}
        </>}
        </div>
      </section>
    </main>
  );
}
