"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function TeacherSessionMonitor() {
  const path = usePathname();
  useEffect(() => {
    if (path === "/teacher/login") return;
    let stopped = false;
    let checking = false;
    let lastTouch = 0;
    let pending = false;
    async function verify() {
      if (stopped || checking || document.hidden || navigator.onLine === false) return;
      const touch = pending;
      checking = true;
      pending = false;
      try {
        const response = await fetch("/auth/teacher-session", {
          method: touch ? "POST" : "GET", cache: "no-store",
          headers: touch ? {"x-socrato-activity": "1"} : {},
        });
        if (response.status === 401 && !stopped) {
          const { reason } = await response.json();
          if (!stopped) window.location.replace("/teacher/login" + (reason === "login-required" ? "" : "?error=" + encodeURIComponent(reason)));
        }
        if (touch && response.ok) lastTouch = Date.now();
      } catch { /* Retry on return. A lost connection is not a revocation. */ }
      finally { checking = false; }
    }
    function interact(event: Event) {
      if (!event.isTrusted || document.hidden) return;
      pending = true;
      if (Date.now() - lastTouch > 30_000) void verify();
    }
    // Polls, tab visibility and token refresh alone must not renew access.
    const timer = window.setInterval(verify, 30_000);
    const actions = ["keydown", "pointerdown", "wheel", "touchstart"];
    actions.forEach(name => window.addEventListener(name, interact, {passive:true}));
    document.addEventListener("visibilitychange", verify);
    window.addEventListener("pageshow", verify);
    window.addEventListener("online", verify);
    return () => {
      stopped = true;
      window.clearInterval(timer);
      actions.forEach(name => window.removeEventListener(name, interact));
      document.removeEventListener("visibilitychange", verify);
      window.removeEventListener("pageshow", verify);
      window.removeEventListener("online", verify);
    };
  }, [path]);
  return null;
}
