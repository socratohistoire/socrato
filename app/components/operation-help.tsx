"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { INTELLECTUAL_OPERATIONS } from "@/lib/pedagogical-reference/intellectual-operations";
import { OPERATION_HELP, SECTION_B_HELP, type OperationHelpText } from "@/lib/student-learning-session/operation-help";
import styles from "./operation-help.module.css";

export function OperationHelp({ operationId, label }: { operationId: string; label?: string }) {
  const operation = INTELLECTUAL_OPERATIONS.find(({ id }) => id === operationId);
  if (!operation) return label ? <span className="operation-chip">{label}</span> : null;
  return <HelpButton title={label || operation.officialLabel} help={OPERATION_HELP[operation.id]} />;
}

export function SectionBHelp() {
  return <HelpButton title="Décrire une période historique" help={SECTION_B_HELP} />;
}

function HelpButton({ title, help }: { title: string; help: OperationHelpText }) {
  return <HelpPopover title={title} trigger={title} accessibleLabel={`Aide — ${title}`} className="operation-chip">
    <div>{help.description}</div>
    <div className={styles.tip}>
      <div className={styles.tipTitle}><i aria-hidden="true">💡</i> Truc de Socrato</div>
      {help.tip}
    </div>
  </HelpPopover>;
}

export function HelpPopover({ title, trigger, accessibleLabel, className, children }: {
  title: string; trigger: string; accessibleLabel: string; className: string; children: ReactNode;
}) {
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trigger = triggerRef.current!;
    const panel = panelRef.current!;
    // Le panneau reste dans la couche supérieure, même dans un volet défilant.
    function position() {
      const rect = trigger.getBoundingClientRect();
      const { clientWidth: width, clientHeight: height } = document.documentElement;
      if (rect.bottom < 0 || rect.top > height) {
        panel.hidePopover();
        return;
      }
      const below = height - rect.bottom - 20;
      const above = rect.top - 20;
      const flip = below < 280 && above > below;
      const card = trigger.closest(".question-card")?.getBoundingClientRect();
      const right = Math.min(width - 12, card?.right ?? width);
      panel.style.maxWidth = (card?.width ?? width) + "px";
      panel.style.left = Math.max(12, Math.min(rect.left, right - panel.offsetWidth)) + "px";
      panel.style.maxHeight = Math.max(0, flip ? above : below) + "px";
      panel.style.top = flip ? "auto" : rect.bottom + 8 + "px";
      panel.style.bottom = flip ? height - rect.top + 8 + "px" : "auto";
    }

    function detach() {
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
    }
    function toggle() {
      if (!panel.matches(":popover-open")) return detach();
      panel.scrollTop = 0;
      position();
      window.addEventListener("resize", position);
      window.addEventListener("scroll", position, true);
    }
    panel.addEventListener("toggle", toggle);
    return () => {
      detach();
      panel.removeEventListener("toggle", toggle);
    };
  }, []);

  return <>
    <button type="button" className={`${className} ${styles.trigger}`} ref={triggerRef}
      popoverTarget={id} aria-controls={id} aria-label={accessibleLabel}>
      {trigger}
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" /><path d="M12 11v5M12 7.5v.2" />
      </svg>
    </button>
    <div ref={panelRef} id={id} popover="auto" role="region" aria-labelledby={id + "-title"} className={styles.panel}>
      <div className={styles.heading}>
        <div id={id + "-title"}>{title}</div>
        <button type="button" popoverTarget={id} popoverTargetAction="hide" aria-label="Fermer l’aide" className={styles.close}>×</button>
      </div>
      {children}
    </div>
  </>;
}
