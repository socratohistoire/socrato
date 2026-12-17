"use client";

import { useLayoutEffect } from "react";
import type { PedagogicalSessionState, PedagogicalSummary } from "@/lib/pedagogical-session-engine/types";
import type { StudentLearningSessionData } from "@/lib/student-learning-session/types";
import { createPreviewDashboard } from "@/lib/student-dashboard/preview";
import { DashboardContent } from "./dashboard-view";
import "./dashboard.css";

export default function PreviewDashboard({ data, summary, questionStates }: { data: StudentLearningSessionData; summary: PedagogicalSummary; questionStates: PedagogicalSessionState["questionStates"] }) {
  useLayoutEffect(() => {
    document.getElementById("bilan")?.scrollIntoView({ block: "start", behavior: "instant" });
  }, []);
  return <DashboardContent dashboardData={createPreviewDashboard(data, summary, questionStates)} reveal preview />;
}
