"use client";

import Link from "next/link";
import { useState } from "react";
import styles from "./directory.module.css";

function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

type Period = { label: string; headings: { id: string; name: string }[] };

export function NotionDirectory({ periods, section }: { periods: Period[]; section: "lecture" | "appropriation" }) {
  const [query, setQuery] = useState("");
  const terms = normalize(query).split(" ");
  const filtered = periods.map(period => ({
    ...period,
    headings: period.headings.filter(({name}) => terms.every(word => normalize(period.label + " " + name).includes(word))),
  })).filter(period => period.headings.length);
  return <>
    <input className={styles.search} type="search" placeholder="Rechercher une notion ou une période" aria-label="Rechercher une notion ou une période"
      value={query} onChange={event => setQuery(event.target.value)} />
    <div className={styles.directory}>
      {filtered.map(period => <section key={period.label}>
        <h2>{period.label}</h2>
        {period.headings.map(heading => <Link key={heading.id} prefetch={false}
          href={`/admin/pedagogical-reference/notions/${heading.id}?section=${section}`}>
          {heading.name}<span aria-hidden="true">→</span>
        </Link>)}
      </section>)}
      {!filtered.length && <p role="status">Aucune notion ne correspond à cette recherche.</p>}
    </div>
  </>;
}
