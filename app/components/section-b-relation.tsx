import type { ReactNode } from "react";

/** Une branche du schéma : un élément central et ses deux précisions. */
export function SectionBRelation({ number, central, details, label }: {
  number: number; central: ReactNode; details: readonly [ReactNode, ReactNode]; label?: string;
}) {
  return <section className="partieb-group" aria-label={label ?? `Mise en relation ${number}`}>
    <div className="partieb-central">
      <h3 className="partieb-column-heading"><span className="partieb-branch-number">{number}</span>Élément central</h3>
      {central}
    </div>
    <div className="partieb-details">
      <h3 className="partieb-column-heading partieb-details-heading">Deux précisions</h3>
      <div className="partieb-details-stack">{details.map((detail, index) => <div className="partieb-detail" key={index}>{detail}</div>)}</div>
    </div>
  </section>;
}
