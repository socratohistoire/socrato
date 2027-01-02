"use client";

import dynamic from "next/dynamic";
import { suggestedExercises } from "@/lib/history-revisions/suggestions";
import { useLayoutEffect, useState } from "react";
import type { PedagogicalSessionState, PedagogicalSummary } from "@/lib/pedagogical-session-engine/types";
import type { StudentLearningSessionData } from "@/lib/student-learning-session/types";
import { createPreviewDashboard } from "@/lib/student-dashboard/preview";
import { DashboardContent } from "./dashboard-view";
import "./dashboard.css";

const PreviewRevision = dynamic(() => import("./preview-revision"), {
  loading: () => <p role="status">Préparation de ta révision…</p>,
});

export default function PreviewDashboard({ data, summary, questionStates, revision }: { revision: boolean; data: StudentLearningSessionData; summary: PedagogicalSummary; questionStates: PedagogicalSessionState["questionStates"] }) {
  const [key] = useState(() => "socrato:preview-revision:" + crypto.randomUUID());
  useLayoutEffect(() => () => {
    try { sessionStorage.removeItem(key); } catch { /* stockage désactivé */ }
  }, [key]);
  const dashboard = createPreviewDashboard(data, summary, questionStates);
  dashboard.activities[0].revisionKey = key;
  const codes = revision ? suggestedExercises([], dashboard.activities[0].revisionEvidence) : [];
  useLayoutEffect(() => {
    if (codes.length) window.scrollTo(0, 0);
    else document.getElementById("bilan")?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [codes.length]);
  if (codes.length) return <PreviewRevision storageKey={key} codes={codes} />;
  return <DashboardContent dashboardData={dashboard} reveal preview />;
}
