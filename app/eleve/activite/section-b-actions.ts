"use server";

import { isMixedActivity } from "@/lib/section-b-activities";
import { cookies } from "next/headers";
import { loadAssignedSectionBActivity } from "@/lib/server/section-b-assignments";
import { getStudentAccessRuntime, STUDENT_SESSION_COOKIE } from "@/lib/student-access/local-runtime";
import { requireTeacherActor } from "@/lib/authentication/teacher-session";
import { analyzeSectionBBatch, validBatch, type BatchRequest } from "@/lib/server/section-b-analysis";

export async function correctSectionB(request: BatchRequest, scope: string) {
  if (!validBatch(request) || typeof scope !== "string" || scope.length > 240) return { ok: false } as const;
  try {
    const token = (await cookies()).get(STUDENT_SESSION_COOKIE)?.value;
    const activityId = scope.match(/^(activity-(?:section-b|personal|group)-[a-f0-9-]{36})-/i)?.[1];
    if (scope.startsWith("activity-section-b-") || isMixedActivity(scope)) {
      if (!activityId) return { ok: false } as const;
      const assignment = await loadAssignedSectionBActivity(token, activityId, request.template);
      if (assignment?.template.id !== request.template || assignment.storageScope !== scope) return { ok: false } as const;
    } else if (process.env.NODE_ENV === "production") {
      const student = token && await getStudentAccessRuntime().sessions.findActiveByToken(token);
      if (!student) await requireTeacherActor();
    }
    const reviews = await analyzeSectionBBatch(request, activityId ?? "section-b-practice");
    return { ok: true, reviews } as const;
  } catch (error) {
    const reason = error instanceof Error && /^(section_b_http_\d+|unavailable|invalid_batch|invalid_cell|incomplete_batch)$/.test(error.message)
      ? error.message : "unavailable";
    console.warn("[section-b]", request.template, reason);
    return { ok: false } as const;
  }
}
