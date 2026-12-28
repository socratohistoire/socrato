"use client";

import { HistorySidebar } from "@/app/teacher/history-sidebar";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ThemeToggle } from "@/app/eleve/tableau-de-bord/theme-toggle";
import { TEACHER_STUDENT_RESULT_LABELS, type TeacherStudentDetailViewModel, type TeacherStudentWorkedResult } from "@/lib/teacher-student-detail";
import { applyLocalActivityToStudentDetail } from "@/lib/local-published-activities";
import { createTeacherStudentDetailViewModel } from "@/lib/teacher-student-detail";
import { LOCAL_STUDENT_ID } from "@/lib/academic-context";
import { createConfiguredDataRepository } from "@/lib/data-repository";

function ResultList({ items }: { items: readonly TeacherStudentWorkedResult[] }) {
  return <ul className="student-result-list">{items.map((item) => <li key={item.id}><span>{item.label}</span><span className={`student-result-status student-result-status--${item.status}`}><span aria-hidden="true" />{TEACHER_STUDENT_RESULT_LABELS[item.status]}</span></li>)}</ul>;
}

function PedagogicalIcon({ kind, label }: { kind: "strength" | "difficulty" | "path"; label: string }) {
  const paths = {
    strength: <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" />,
    difficulty: <><path d="M12 6v8" /><path d="M12 18h.01" /></>,
    path: <><path d="m5 17 5-5 3 3 6-7" /><path d="M15 8h4v4" /></>,
  };
  return <span className={`student-pedagogical-icon student-pedagogical-icon--${kind}`}><svg viewBox="0 0 24 24" role="img" aria-label={label} focusable="false">{paths[kind]}</svg></span>;
}

export function TeacherStudentDetailView({ data }: { data: TeacherStudentDetailViewModel }) {
  const [displayData, setDisplayData] = useState(data);
  useEffect(() => {
    if (!/^activity-local-[0-9]+$/.test(data.activityId) || data.studentId !== LOCAL_STUDENT_ID) return;
    const repository = createConfiguredDataRepository(window.localStorage);
    let active = true;
    void Promise.all([repository.listPublishedActivities(), repository.listStudentOutcomes()]).then(([activities, outcomes]) => {
      const activity = activities.find(({ id }) => id === data.activityId);
      const outcome = outcomes[data.activityId];
      if (active && activity && outcome) setDisplayData(createTeacherStudentDetailViewModel(applyLocalActivityToStudentDetail(data, activity, outcome)));
    });
    return () => { active = false; };
  }, [data]);
  return <TeacherStudentDetailContent data={displayData} />;
}

function TeacherStudentDetailContent({ data }: { data: TeacherStudentDetailViewModel }) {
  const consolidationSource = data.consolidationProgress.source === "teacher_assigned" ? "Assignée par l’enseignant" : "Proposée par Socrato";
  return <main className="teacher-dashboard teacher-group-detail-page teacher-student-detail-page">
    <HistorySidebar section="groups" home={data.teacherReturnHref} groups={data.groups}
      name={data.teacher.displayLabel} detail={data.teacher.roleLabel} />

    <section className="teacher-content group-detail-content" aria-labelledby="student-detail-title">
      <header className="group-detail-topbar"><Link href={data.groupReturnHref}>← Retour au groupe fictif 401</Link><div className="group-detail-heading"><h1 id="student-detail-title">{data.studentDisplayLabel}</h1><p>{data.activityTitle}</p></div><ThemeToggle /></header>
      <div className="student-detail-main">
        <div className="student-detail-first-row">
          <section className="student-detail-card student-socrato-card" aria-labelledby="student-socrato-title"><Image src="/logos/socrato-logo-v2.png" width={96} height={96} alt="" aria-hidden="true" unoptimized /><div><h2 id="student-socrato-title">Synthèse de Socrato</h2><p>{data.socratoSummary}</p></div></section>
          <section className="student-detail-card student-overview-card" aria-labelledby="student-overview-title"><h2 id="student-overview-title">Bilan individuel</h2><div className="student-overview-badges"><span className="student-overview-state student-overview-state--completed">{data.activityStateLabel}</span><span className="student-overview-state student-overview-state--priority">{data.priorityLabel}</span></div><p>{data.groupName}</p></section>
        </div>
        <div className="student-detail-second-row">
          <section className="student-detail-card student-pedagogical-card" aria-labelledby="student-pedagogical-title"><h2 id="student-pedagogical-title">Bilan pédagogique</h2><div className={`teacher-consolidation-progress teacher-consolidation-progress--${data.consolidationProgress.state}`}><span>Évolution après consolidation</span><h3>{data.consolidationProgress.previousLevel} <span aria-hidden="true">→</span> {data.consolidationProgress.currentLevel}</h3><p>{data.consolidationProgress.observation}</p><small>{consolidationSource} · Terminée le {data.consolidationProgress.completedAt}</small></div><dl><div className="student-pedagogical-item student-pedagogical-item--strength"><dt><PedagogicalIcon kind="strength" label="Point fort" /><span>Point fort actuel</span></dt><dd>{data.pedagogicalSummary.strength}</dd></div><div className="student-pedagogical-item student-pedagogical-item--difficulty"><dt><PedagogicalIcon kind="difficulty" label="Difficulté principale" /><span>Difficulté actuelle</span></dt><dd>{data.pedagogicalSummary.mainDifficulty}</dd></div><div className="student-pedagogical-item student-pedagogical-item--path"><dt><PedagogicalIcon kind="path" label="Piste de consolidation" /><span>Prochaine étape</span></dt><dd>{data.pedagogicalSummary.consolidationPath}</dd></div></dl><button type="button" className="student-consolidation-action" disabled aria-disabled="true" title="Fonction à venir">Créer une activité de consolidation <span aria-hidden="true">→</span><span className="sr-only"> — Fonction à venir</span></button></section>
          <div className="student-worked-results">
            <section className="student-detail-card" aria-labelledby="student-operations-title"><h2 id="student-operations-title">Opérations intellectuelles travaillées</h2><ResultList items={data.operations} /></section>
          </div>
        </div>
      </div>
    </section>
  </main>;
}
