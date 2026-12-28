import type { StudentSessionRepository } from "../student-access/session.ts";
import type { StudentDashboardProvider } from "./provider.ts";
import type { StudentDashboardData } from "./types.ts";

export async function authorizedStudentId(token: string | undefined, sessions: StudentSessionRepository) {
  if (!token) return null;
  return (await sessions.findActiveByToken(token))?.anonymousStudentId ?? null;
}

export async function loadAuthorizedStudentDashboard(
  token: string | undefined,
  sessions: StudentSessionRepository,
  provider: StudentDashboardProvider,
  requestedActivityId?: string,
): Promise<StudentDashboardData | null> {
  const student = await authorizedStudentId(token, sessions);
  return student ? provider.getForAnonymousStudent(student, requestedActivityId) : null;
}
