"use client";

import { useLayoutEffect } from "react";
import type { PedagogicalSummary } from "@/lib/pedagogical-session-engine/types";
import type { StudentLearningSessionData } from "@/lib/student-learning-session/types";
import { createPreviewDashboard } from "@/lib/student-dashboard/preview";
import { DashboardContent } from "./dashboard-view";
import "./dashboard.css";

export default function PreviewDashboard({ data, summary }: { data: StudentLearningSessionData; summary: PedagogicalSummary }) {
  useLayoutEffect(() => {
    document.getElementById("bilan")?.scrollIntoView({ block: "start", behavior: "instant" });
  }, []);
  return <DashboardContent dashboardData={createPreviewDashboard(data, summary)} reveal preview />;
}
