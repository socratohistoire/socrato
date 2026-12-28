"use client";

import { HistorySidebar } from "@/app/teacher/history-sidebar";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { ThemeToggle } from "@/app/eleve/tableau-de-bord/theme-toggle";
import { filterTeacherGroupStudents, TEACHER_GROUP_STATE_LABELS, type TeacherGroupDetailViewModel, type TeacherGroupPriorityFilter, type TeacherGroupStateFilter, type TeacherGroupStudent } from "@/lib/teacher-group-detail";
import { applyLocalActivityToGroupDetail } from "@/lib/local-published-activities";
import { createTeacherGroupDetailViewModel } from "@/lib/teacher-group-detail";
import { createConfiguredDataRepository } from "@/lib/data-repository";

function OngoingActivities({ student }: { student: TeacherGroupStudent }) {
  if (!student.ongoingActivities?.length) return <span className="group-no-activity">Aucune en cours</span>;
  return <ul className="group-ongoing-list" aria-label={`Activités en cours de ${student.displayLabel}`}>
    {student.ongoingActivities.map(activity => <li key={activity.id}>
      <div className="group-ongoing-heading">
        {student.studentDetailHref
          ? <Link prefetch={false} href={`${student.studentDetailHref.split("?")[0]}?activity=${encodeURIComponent(activity.id)}`}>{activity.title}</Link>
          : <strong>{activity.title}</strong>}
        <strong>{activity.progressPercentage} %</strong>
      </div>
      <span className="group-ongoing-track" aria-hidden="true"><span style={{ width: `${activity.progressPercentage}%` }} /></span>
      <small>{activity.personal ? "Individuelle" : "Groupe"} · {activity.publishedDate}</small>
    </li>)}
  </ul>;
}

function StudentDetailAction({ student }: { student: TeacherGroupStudent }) {
  const label = `Voir le bilan de ${student.displayLabel.replace(/\s*\([^)]*\)$/, "")}`;
  if (student.studentDetailHref) return <Link className="group-student-detail" href={student.studentDetailHref} prefetch={false} aria-label={label}>Détails <span aria-hidden="true">→</span></Link>;
  return <button type="button" className="group-student-detail" disabled aria-disabled="true" aria-label={`${label} — Fonction à venir`} title="Fonction à venir">Détails <span aria-hidden="true">→</span></button>;
}

function StudentConsolidationAction({ groupId, student }: { groupId: string; student: TeacherGroupStudent }) {
  const displayLabel = student.displayLabel.replace(/\s*\([^)]*\)$/, "");
  const revisionParams = new URLSearchParams({ consolidationStudent: student.id, consolidationGroup: groupId });
  const guidanceParams = new URLSearchParams({ student: student.id, group: groupId });
  return <>
    <td className="roster-assignment">
      <Link className="roster-revision" prefetch={false} href={`/teacher/activities/new?${revisionParams.toString()}`}
        aria-label={`Assigner une activité à ${displayLabel}`}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2H5v20h14V7zM14 2v6h5M9 14h6m-3-3v6"/></svg>
        <span>Assigner une activité</span>
      </Link>
    </td>
    <td className="roster-assignment">
      <Link className="roster-guidance" prefetch={false} href={`/teacher/activities/intellectual-operations?${guidanceParams.toString()}`}
        aria-label={`Assigner un guidage à ${displayLabel}`} title="Guidage d’une opération intellectuelle">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m16.5 7.5-3 6-6 3 3-6z"/></svg>
        <span>Assigner un guidage</span>
      </Link>
    </td>
  </>;
}

function overviewSummary(data: TeacherGroupDetailViewModel) {
  const active = data.students.filter(student => student.ongoingActivities?.length).length;
  const count = data.groupActivities?.length ?? 0;
  if (!data.students.length) return "Ajoute un premier élève pour commencer le suivi du groupe.";
  if (!count && !active) return "Aucune activité en cours. Tu peux assigner une première activité au groupe ou choisir un élève dans la liste.";
  const published = count ? `${count} activité${count > 1 ? "s publiées" : " publiée"} pour le groupe.` : "Aucune activité collective publiée.";
  return published + (active ? ` ${active} élève${active > 1 ? "s ont" : " a"} une activité en cours, individuelle ou collective.` : " Aucun élève n’a de travail en cours.");
}

function StudentProgress({ student }: { student: TeacherGroupStudent }) {
  const percent = student.activityState === "completed" ? 100 : student.progressPercentage ?? 0;
  return <div className="roster-progress">
    <span className="group-ongoing-track" aria-hidden="true"><span style={{ width: `${percent}%` }} /></span>
    <strong>{percent} %</strong>
  </div>;
}

export function TeacherGroupDetailView({ data, admin, greeting }: { data: TeacherGroupDetailViewModel; admin?: boolean; greeting?: string }) {
  const [localData, setLocalData] = useState(data);
  const displayData = data.source === "server" ? data : localData;
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [search, setSearch] = useState("");
  const overview = displayData.source === "server" && displayData.activityId === "no-activity";
  const groupHref = `/teacher/groups/${encodeURIComponent(displayData.groupId)}`;
  const activities = displayData.groupActivities ?? [];
  const groupCreatorHref = displayData.source === "server"
    ? "/teacher/activities/new?groups=" + encodeURIComponent(displayData.groupId)
    : "/teacher/activities/new";
  const [priorityFilter, setPriorityFilter] = useState<TeacherGroupPriorityFilter>("all");
  const [stateFilter, setStateFilter] = useState<TeacherGroupStateFilter>("all");
  useEffect(() => {
    if (data.source === "server" || !/^activity-local-[0-9]+$/.test(data.activityId)) return;
    const repository = createConfiguredDataRepository(window.localStorage);
    let active = true;
    void Promise.all([repository.listPublishedActivities(), repository.listStudentOutcomes(), repository.listStudentProgress()]).then(([activities, outcomes, progressRecords]) => {
      const activity = activities.find(({ id }) => id === data.activityId);
      if (active && activity) setLocalData(createTeacherGroupDetailViewModel(applyLocalActivityToGroupDetail(data, activity, outcomes[data.activityId], progressRecords[data.activityId])));
    });
    return () => { active = false; };
  }, [data]);
  const state = overview && stateFilter !== "in_progress" && stateFilter !== "idle" ? "all"
    : !overview && (stateFilter === "in_progress" || stateFilter === "idle") ? "all" : stateFilter;
  const matches = useMemo(() => filterTeacherGroupStudents(displayData.students, "all", state, search), [displayData.students, state, search]);
  const visibleStudents = matches.filter(student => priorityFilter === "all" || student.priority === priorityFilter);
  const priorityOptions = [
    ["all", "Tous", matches.length],
    ["medium", "À surveiller", matches.filter(student => student.priority === "medium").length],
    ["high", "Prioritaires", matches.filter(student => student.priority === "high").length],
  ] as const;
  const total = displayData.targetedStudentCount;
  const completed = displayData.completedStudentCount;
  const participationLabel = `Activité terminée par ${completed} élève${completed > 1 ? "s" : ""} sur ${total} (${displayData.participationPercentage} %).`;
  function selectActivity(id: string) {
    startTransition(() => {
      setStateFilter("all");
      setPriorityFilter("all");
      router.push(id ? `${groupHref}?activity=${encodeURIComponent(id)}` : groupHref, { scroll: false });
    });
  }

  return <main className="teacher-dashboard teacher-group-detail-page roster-page">
    <HistorySidebar section="groups" home={displayData.returnHref} createHref={groupCreatorHref}
      name={displayData.teacher.displayLabel} detail={displayData.teacher.roleLabel} admin={admin}
      groups={displayData.groups.map(group => ({ ...group, detailsHref: displayData.source === "server" ? `/teacher/groups/${encodeURIComponent(group.id)}` : undefined }))} />

    <section className="teacher-content group-detail-content" aria-labelledby="group-detail-title">
      <header className="group-detail-topbar">
        <div className="group-detail-heading"><h1 id="group-detail-title">{displayData.groupName}</h1>
          <p>{total} élève{total > 1 ? "s" : ""}</p>
        </div>
        {displayData.source === "server" && <nav className="roster-actions" aria-label="Gestion du groupe">
          <Link href={`${groupHref}/codes?add=1`} prefetch={false}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="7" r="4"/><path d="M2 21v-2a7 7 0 0 1 14 0v2m3-13v7m-3.5-3.5h7"/></svg>Ajouter un élève
          </Link>
          <Link href={`${groupHref}/codes`} prefetch={false}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 14a6 6 0 1 0-4-4L2 18v4h4v-3h3v-2h2z"/><circle cx="16" cy="8" r="1"/></svg>Codes d’accès
          </Link>
          <Link className="roster-assign" href={groupCreatorHref}>Assigner au groupe <span aria-hidden="true">→</span></Link>
        </nav>}
        <ThemeToggle />
      </header>
      <div className="group-detail-main" aria-busy={pending}>
        <section className="group-detail-hero" aria-label="Synthèse de Socrato">
          <div className="group-socrato-summary" aria-live="polite">
            <Image src="/logos/socrato-logo-v2.png" width={58} height={58} alt="" unoptimized />
            <div><strong>{overview ? greeting : "Synthèse de Socrato"}</strong>
              <p>{overview ? overviewSummary(displayData) : total ? displayData.socratoSummaryText : "Aucun élève dans ce groupe."}</p>
            </div>
          </div>
          {!overview && <div className="group-participation-summary" role="img" aria-label={participationLabel}>
            <div className="group-participation-ring" style={{ "--participation": `${displayData.participationPercentage}%` } as React.CSSProperties}><strong>{displayData.participationPercentage} %</strong></div>
            <div><strong>Ont terminé</strong><p>{completed} sur {total}</p></div>
          </div>}
          {activities.length > 0 && <label className="roster-activity">Activité affichée
            <select disabled={pending} value={overview ? "" : displayData.activityId} onChange={event => selectActivity(event.target.value)}>
              <option value="">Vue d’ensemble du groupe</option>
              {activities.map(activity => <option key={activity.id} value={activity.id}>{activity.title} · {activity.publishedDate}</option>)}
            </select>
          </label>}
          {displayData.source !== "server" && <strong>{displayData.activityTitle}</strong>}
        </section>
        <section className="group-students-card" data-overview={overview} aria-labelledby="group-students-title">
          <h2 className="sr-only" id="group-students-title">Élèves du groupe</h2>
          <div className="group-filters" aria-label="Filtres des élèves">
            <label className="roster-search">
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
              <input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Rechercher un élève" aria-label="Rechercher un élève" />
            </label>
            <div className="priority-filter" role="group" aria-label="Filtrer selon la priorité">
              {priorityOptions.map(([value, label, count]) => <button key={value} type="button" aria-pressed={priorityFilter === value} onClick={() => setPriorityFilter(value)}>
                {label} <span>{count}</span>
              </button>)}
            </div>
            <select value={state} onChange={event => setStateFilter(event.target.value as TeacherGroupStateFilter)} aria-label="Tous les états">
              <option value="all">Tous les états</option>
              {overview ? <>
                <option value="in_progress">En cours</option><option value="idle">Aucune en cours</option>
              </> : <>
                <option value="group_in_progress">En cours</option><option value="completed">Terminée</option><option value="not_started">Non commencée</option>
              </>}
            </select>
          </div>
          {visibleStudents.length ? <div className="group-students-table-wrap"><table><thead><tr><th scope="col">Élève</th>
            {overview ? <th scope="col">Activités en cours</th> : <><th scope="col" className="roster-progress-col">Progression</th><th scope="col" className="roster-state-col">État</th></>}
            <th scope="col" className="roster-bilan">Bilan</th>
            <th scope="col" title={overview ? "Suivi selon le dernier bilan" : undefined}>Suivi</th>
            {displayData.source === "server" && <>
              <th scope="col" className="roster-assignment" title="Activité de révision">Activité</th>
              <th scope="col" className="roster-assignment" title="Guidage d’une opération intellectuelle">Guidage</th>
            </>}</tr></thead>
            <tbody>{visibleStudents.map(student => <tr key={student.id} onClick={event => {
              if (!student.studentDetailHref || (event.target as Element).closest("a,button") || window.getSelection()?.toString()) return;
              router.push(student.studentDetailHref);
            }}>
              <th scope="row" data-label="Élève">{student.studentDetailHref ? <Link prefetch={false} className="group-student-name" href={student.studentDetailHref}>{student.displayLabel}</Link> : student.displayLabel}</th>
              {overview ? <td data-label="Activités en cours"><OngoingActivities student={student} /></td> : <>
                <td data-label="Progression"><StudentProgress student={student} /></td>
                <td data-label="État"><span className={`activity-state activity-state--${student.activityState}`}>{TEACHER_GROUP_STATE_LABELS[student.activityState]}</span></td>
              </>}
              <td className="roster-bilan"><StudentDetailAction student={student} /></td>
              <td data-label="Suivi">
                {displayData.source === "server" && student.activityState !== "completed" ? <span className="group-no-activity">{overview ? "Aucun bilan" : "En attente"}</span> :
                  <span className={`student-priority student-priority--${student.priority}`}>{student.priority === "high" ? "Priorité élevée" : student.priority === "medium" ? "À surveiller" : "Suivi normal"}</span>}
                {(displayData.source !== "server" || (student.activityState === "completed" && student.priority !== "normal")) && <p className="group-student-reason">{student.mainDifficulty}</p>}
              </td>
              {displayData.source === "server" ? <StudentConsolidationAction groupId={displayData.groupId} student={student} /> : null}
            </tr>)}</tbody></table></div> : <div className="group-filter-empty" role="status">
            {displayData.students.length ? <><strong>Aucun élève ne correspond à ces filtres.</strong>
              <button type="button" onClick={() => {setSearch(""); setPriorityFilter("all"); setStateFilter("all");}}>Réinitialiser les filtres</button></> : <strong>Aucun élève dans ce groupe.</strong>}
          </div>}
        </section>
      </div>
    </section>
  </main>;
}
