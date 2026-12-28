"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import "./teacher-dashboard.css";
import "./teacher-rail.css";

export function TeacherRail({ brand, children, profile }: {
  brand: ReactNode;
  children: ReactNode;
  profile: ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const controls = useId();
  const menu = useRef<HTMLButtonElement>(null);

  return <aside className="teacher-sidebar teacher-rail" aria-label="Navigation enseignante"
    data-mobile-open={mobileOpen} onKeyDown={event => {
      if (event.key === "Escape" && mobileOpen && !(event.target instanceof HTMLInputElement)) {
        setMobileOpen(false);
        menu.current?.focus();
      }
    }}>
    <div className="rail-header">
      {brand}
      <button ref={menu} type="button" className="rail-mobile-menu" onClick={() => setMobileOpen(open => !open)}
        aria-label="Menu" aria-expanded={mobileOpen} aria-controls={controls}>
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
          <path d={mobileOpen ? "M5 5l14 14M19 5 5 19" : "M3 5h18M3 12h18M3 19h18"} />
        </svg>
      </button>
    </div>
    <div id={controls} className="teacher-sidebar-body">
      <nav aria-label="Navigation principale">{children}</nav>
      {profile}
    </div>
  </aside>;
}
