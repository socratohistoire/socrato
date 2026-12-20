import { TeacherSessionMonitor } from "../teacher-session-monitor";
import { isTeacherAuthenticationEnabled } from "@/lib/supabase/config";

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  return <>{isTeacherAuthenticationEnabled() && <TeacherSessionMonitor />}{children}</>;
}
