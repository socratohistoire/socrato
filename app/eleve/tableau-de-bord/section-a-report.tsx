import Link from "next/link";
import type { SectionAReport } from "@/lib/student-dashboard/section-a-report";
import "./section-a-report.css";

const labels = {
  mastered: "Réussie de façon autonome",
  to_consolidate: "Réussie avec accompagnement",
  to_work_on: "À retravailler",
};
const statuses = ["mastered", "to_consolidate", "to_work_on"] as const;

export function SectionAReportView({ report, consolidationHref }: { report: SectionAReport; consolidationHref: string | null }) {
  const { priorities, strengths, operations, tip, unavailable } = report;
  return <div className="a-report">
    <div className="a-review">
      {!!strengths.length && <section className="a-strength">
        <h3><span aria-hidden="true">✓</span>Ce que tu as bien compris</h3>
        {strengths.map(strength => <p key={strength}>{strength}</p>)}
      </section>}
      {!!priorities.length && <section className="a-priority">
        <h3><span aria-hidden="true">!</span>Ce que tu dois améliorer</h3>
        {priorities.map(item => <div key={item.number}>
          <p>{(operations.length > 1 || priorities.length > 1 || operations.some(op => op.counts.mastered + op.counts.to_consolidate > 0)) &&
            <strong>Question {item.number} · </strong>}{item.focus}</p>
          {item.example && <details>
            <summary aria-label={"Voir un exemple de bonne réponse pour la question " + item.number}>Voir un exemple de bonne réponse</summary>
            <p>{item.example}</p>
          </details>}
        </div>)}
      </section>}
      {tip && <section className="a-tip">
        <h3><span aria-hidden="true">↗</span>Mon truc pour progresser</h3>
        <p>{tip}</p>
      </section>}
      {!!priorities.length && consolidationHref && <Link className="consolidation-action" href={consolidationHref}>Commencer l’activité de consolidation →</Link>}
    </div>
    <section className="a-operations">
      <h3>Mes opérations intellectuelles</h3>
      {operations.map(({ id, label, counts }) => {
        const total = counts.mastered + counts.to_consolidate + counts.to_work_on;
        return <article key={id}>
          <header><h4>{label}</h4><span>{total} question{total > 1 ? "s" : ""}</span></header>
          <div className="a-distribution" aria-hidden="true">{statuses.map(status => counts[status] > 0 &&
            <span key={status} className={status} style={{ flex: counts[status] }} />)}</div>
          <ul>{statuses.map(status => {
            const count = counts[status];
            if (!count) return null;
            return <li key={status} className={status}>
              <span aria-hidden="true" />{total > 1 && <b>{count}</b>}
              {count > 1 ? labels[status].replace("Réussie ", "Réussies ") : labels[status]}
            </li>;
          })}</ul>
        </article>;
      })}
      {!operations.length && !unavailable && <p>Aucune question évaluée.</p>}
      {unavailable > 0 && <p>Le détail de {unavailable} question{unavailable > 1 ? "s" : ""} n’a pas été enregistré.</p>}
    </section>
  </div>;
}
