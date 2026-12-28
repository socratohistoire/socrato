"use client";

import { useState } from "react";
import Link from "next/link";
import s from "./bank.module.css";

type Row = {id:string; code:string; officialLabel:string; title:string; page:number; programUrl:string; takeaway:string};
type Period = {id:string; title:string; subtitle:string; headings:{name:string; rows:Row[]}[]};
const normalize = (value:string)=>value.toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").replace(/[^a-z0-9]+/g," ").trim();

export function Browser({periods}:{periods:Period[]}) {
  const [active,setActive] = useState(0);
  const [query,setQuery] = useState("");
  const [selected,setSelected] = useState<Row[]>([]);
  const terms = normalize(query).split(" ").filter(Boolean);
  const searching = terms.length>0;
  const groups = (searching ? periods : [periods[active]]).flatMap(p=>p.headings.map(h=>({
    period:p.title, name:h.name,
    rows:h.rows.filter(r=>{
      const search = normalize([p.title,h.name,r.title,r.officialLabel,r.takeaway].join(" "));
      return terms.every(t=>search.includes(t));
    })
  }))).filter(h=>h.rows.length);
  const count = groups.reduce((n,h)=>n+h.rows.length,0);
  const remove = (row:Row)=>setSelected(selected.filter(r=>r.id!==row.id));
  return <>
    <div className={s.tabs}>
      {periods.map((p,i)=><button key={p.id} aria-pressed={!searching && active===i}
        onClick={()=>{setActive(i);setQuery("");}}>
        <strong>{p.title}</strong>
        <span>{p.subtitle}</span>
        <small>{p.headings.flatMap(h=>h.rows).length} précisions</small>
      </button>)}
    </div>
    <div className={s.tools}>
      <input type="search" aria-label="Rechercher dans les quatre périodes" value={query}
        onChange={e=>setQuery(e.target.value)} placeholder="Chercher dans les quatre périodes…"/>
      <span role="status">{groups.length ? count+" résultat"+(count>1?"s":"") : "Aucune précision trouvée"}</span>
    </div>
    <div className={s.combined}>
      <div><strong>Simulation élève · {selected.length}/3</strong>
        {selected.length===0 ? <p>Coche une à trois précisions, même de périodes différentes. Aucun bilan ne sera modifié.</p> :
          <div className={s.chips}>{selected.map(r=><button key={r.id} onClick={()=>remove(r)} aria-label={"Retirer "+r.title}>{r.title} ×</button>)}</div>}
      </div>
      {selected.length>0 && <Link prefetch={false} className={s.start} href={"/admin/revisions/"+selected.map(r=>r.id).join("--")}>Essayer · {selected.length*3} questions →</Link>}
    </div>
    <div className={s.groups}>
      {groups.map((g,i)=><details className={s.group} key={g.period+g.name+searching} open={searching||i===0}>
        <summary>{g.name}<small>{searching && g.period+" · "}{g.rows.length} précision{g.rows.length>1?"s":""}</small></summary>
        {g.rows.map(r=>{
          const checked=selected.includes(r);
          return <div className={s.item} key={r.code}>
            <label><input type="checkbox" checked={checked} disabled={!checked && selected.length===3}
              onChange={()=>checked?remove(r):setSelected([...selected,r])}/>
              <span>{r.code.slice(-1)}. {r.officialLabel}{r.title!==r.officialLabel && <small> · {r.title}</small>}</span>
            </label>
            <a href={r.programUrl} target="_blank" rel="noreferrer" title="Programme du Ministère">p. {r.page} ↗</a>
            <Link prefetch={false} href={"/admin/revisions?fiche="+r.code}>Corrigé</Link>
            <Link prefetch={false} href={"/admin/revisions/"+r.id}>Essayer →</Link>
          </div>;
        })}
      </details>)}
    </div>
  </>;
}
