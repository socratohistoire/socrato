"use client";

import { useEffect, useState } from "react";

type Theme = "light" | "dark";

export function ThemeToggle({compactIcons = false}: {compactIcons?: boolean} = {}) {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    let isCurrent = true;
    const storedTheme = window.localStorage.getItem("socrato-theme");
    const preferredTheme: Theme = storedTheme === "light" ? "light" : "dark";
    queueMicrotask(() => {
      if (!isCurrent) return;
      setTheme(preferredTheme);
      document.documentElement.dataset.theme = preferredTheme;
    });
    return () => { isCurrent = false; };
  }, []);

  function selectTheme(nextTheme: Theme) {
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    window.localStorage.setItem("socrato-theme", nextTheme);
  }

  return (
    <div className="theme-switch" role="group" aria-label="Choisir le thème">
      <button type="button" className="theme-option-light" aria-label="Thème clair" title="Thème clair" aria-pressed={theme === "light"} onClick={() => selectTheme("light")}>
        {compactIcons ? <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none">
          <circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>
        </svg> : "☀"}
      </button>
      <button type="button" className="theme-option-dark" aria-label="Thème sombre" title="Thème sombre" aria-pressed={theme === "dark"} onClick={() => selectTheme("dark")}>
        {compactIcons ? <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" fill="none">
          <path d="M21 14A9.5 9.5 0 0 1 10 3a9.5 9.5 0 1 0 11 11Z"/>
        </svg> : "☾"}
      </button>
    </div>
  );
}
