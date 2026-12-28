"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { activityLink, activityRoster, dashboardActivities, overviewMessage, counts, isIndividual, matchesAssignment, splitAssignments, journeys, mainDifficulty, overview, phase, studentLink } from "@/lib/teacher-dashboard/overview";
import type { TeacherActivitySummary as Activity, TeacherGroupBriefing } from "@/lib/teacher-dashboard/types";

type Group = { id: string; name: string };
const normalize = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const shortDate = new Intl.DateTimeFormat("fr-CA", { day: "numeric", month: "short", year: "numeric", timeZone: "America/Toronto" });
const date = (a: Activity) => shortDate.format(new Date(a.publishedAt));
const states = { completed: "Terminé", in_progress: "En cours", not_started: "Non commencé" };
const resultLabels = { mastered: "Maîtrisé", to_consolidate: "À consolider", to_work_on: "À travailler" };
const paths = {
  eye: "M2 12Q12 -3 22 12Q12 27 2 12Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  next: "M9 6l6 6-6 6",
  close: "M6 6l12 12M18 6L6 18",
  person: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M5 21v-2a7 6 0 0 1 14 0v2",
  group: "M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M2 21v-2a7 6 0 0 1 14 0v2 M17 4q5 3 0 6 M18 14q4 1 4 7",
  filters: "M3 7h4m4 0h10M3 17h10m4 0h4 M7 4h4v6H7z M13 14h4v6h-4z",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0 M15 15l6 6",
};
function Glyph({ name }: { name: keyof typeof paths }) {
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>;
}

export function ProgressBar({ item, small = false }: { item: Activity | TeacherGroupBriefing; small?: boolean }) {
  const { total, done, ongoing, waiting, percent } = counts(item);
  if (!total) return <span className="hd-muted">Aucun destinataire actif</span>;
  return <span className="hd-progress" title={`Travaux terminés : ${done}/${total} · ${ongoing} en cours · ${waiting} non commencés`}>
    <span className="hd-progress-label"><strong>{percent} %</strong><span>{done}/{total} terminé{done > 1 ? "s" : ""}</span></span>
    <span className="hd-meter" aria-hidden="true"><i style={{width: done / total * 100 + "%"}}/><i style={{width: ongoing / total * 100 + "%"}}/></span>
    {!small && <span className="hd-key"><span>{done} terminé{done > 1 ? "s" : ""}</span><span>{ongoing} en cours</span><span>{waiting} non commencé{waiting > 1 ? "s" : ""}</span></span>}
  </span>;
}

export function GroupProgress({ group, activity }: { group: TeacherGroupBriefing; activity: Activity }) {
  const members = activity.pupils?.filter(p => p.groupId === group.groupId) ?? [];
  const priority = members.filter(p => p.priority).length;
  const issue = mainDifficulty(members);
  return <div className="hd-group-info">
    <div><h3>{group.groupDetailHref ? <Link href={group.groupDetailHref}>{group.name}</Link> : group.name}</h3>
      {activity.individual && <span className="hd-individual">Individuelle</span>}
      {priority > 0 && <span className="hd-alert">{priority} à accompagner</span>}</div>
    {group.activityId ? <ProgressBar item={group}/> : <p>{group.observation}</p>}
    {issue && <p>À revoir · {issue[0]}</p>}
    {!group.groupId && <p>{group.suggestion.replace(/^Suggestion fictive :\s*/i, "")}</p>}
  </div>;
}

const watchItems = [
  { id: "priority", title: "Élèves à accompagner", singular: "élève à accompagner", plural: "élèves à accompagner",
    info: "Au moins deux éléments restent à travailler dans une même activité terminée." },
  { id: "suspended", title: "Activités suspendues", singular: "activité suspendue", plural: "activités suspendues",
    info: "Ces activités sont temporairement inaccessibles aux élèves." },
] as const;
type WatchItem = typeof watchItems[number];
type SummaryData = ReturnType<typeof overview>;

export function AssignmentSummary({ activities, greeting, demo }: {
  activities: readonly Activity[]; greeting: string; demo: boolean;
}) {
  const data = useMemo(() => overview(activities), [activities]);
  const message = overviewMessage(data);
  const [selected, select] = useState<WatchItem | null>(null);
  return <div className="hd-welcome">
    <section className="hd-summary" aria-label="Message de Socrato">
      <Image className="socrato-observation-avatar" src="/logos/socrato-logo-v2.png" width={60} height={60} alt="" unoptimized/>
      <div><h2>{greeting}</h2><p>{message}</p></div>
    </section>
    <section className="hd-watch" aria-label="À surveiller">
      <header>
        <h2><Glyph name="eye"/>À surveiller</h2>
      </header>
      {watchItems.map(item => {
        const count = data[item.id].length;
        return <button type="button" key={item.id} data-kind={item.id} data-empty={count === 0} aria-haspopup="dialog" onClick={() => select(item)}>
          <strong>{count}</strong><span>{count > 1 ? item.plural : item.singular}</span><Glyph name="next"/>
        </button>;
      })}
    </section>
    {selected && <WatchDetails item={selected} data={data} demo={demo} dismiss={() => select(null)}/>}
  </div>;
}

function WatchDetails({ item, data, demo, dismiss }: { item: WatchItem; data: SummaryData; demo: boolean; dismiss: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [query, setQuery] = useState("");
  useEffect(() => { dialog.current?.showModal(); }, []);
  const term = normalize(query.trim());
  const pupils = item.id === "suspended" ? [] : data[item.id];
  const visible = pupils.filter(person => normalize(person.name).includes(term)
    || person.records.some(({pupil}) => normalize(pupil.group).includes(term)));
  return <dialog className="hd-watch-detail" ref={dialog} aria-labelledby={titleId} onClose={dismiss}>
    <header>
      <h2 id={titleId}>{item.title}</h2>
      <button type="button" aria-label="Fermer" onClick={() => dialog.current?.close()}><Glyph name="close"/></button>
    </header>
    <p>{item.info}</p>
    {pupils.length > 0 && <Search label="Rechercher un élève ou un groupe" value={query} change={setQuery}/>}
    <div className="hd-watch-results">
      {item.id === "suspended" ? data.suspended.map(activity =>
        <Link key={activity.id} href={activityLink(activity.id, demo)} prefetch={false}>
          <span><strong>{activity.customTitle}</strong><small>{date(activity)} · {isIndividual(activity) ? activity.pupils?.[0]?.name ?? "Individuelle" : activity.groupPortraits.map(g => g.name).join(", ")}</small></span>
          <Glyph name="next"/>
        </Link>
      ) : visible.map(person => <article key={person.id}>
        <h3>{person.name}</h3>
        {person.records.map(({pupil, activity}) => {
          const points = pupil.results.filter(r => r.status === "to_work_on").map(r => r.label);
          return <Link key={activity.id} href={studentLink(pupil, activity)} prefetch={false}>
            <span>{activity.customTitle}<small>{pupil.group} · {date(activity)}</small>
              {item.id === "priority" && points.length > 0 && <small>À travailler · {points.join(", ")}</small>}
            </span><Glyph name="next"/>
          </Link>;
        })}
      </article>)}
      {!data[item.id].length ? <p>Aucun élément à signaler pour le moment.</p>
        : item.id !== "suspended" && !visible.length && <p>Aucun élève ne correspond à cette recherche.</p>}
    </div>
  </dialog>;
}

function Search({ value, change, label, placeholder = label }: { value:string; change:(v:string)=>void; label:string; placeholder?:string }) {
  return <label className="hd-search"><Glyph name="search"/><input type="search" aria-label={label} placeholder={placeholder} value={value} onChange={e => change(e.target.value)}/></label>;
}
function Filter({ label, value, options, change }: { label:string; value:string; options: readonly Group[]; change:(value:string)=>void }) {
  return <select aria-label={label} value={value} onChange={e => change(e.target.value)}>
    <option value="">{label}</option>{options.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
  </select>;
}

export function StudentProgressPage({ activities, groups }: { activities: readonly Activity[]; groups: Group[] }) {
  const [group, setGroup] = useState("");
  const [text, setText] = useState("");
  const [priority, setPriority] = useState(false);
  const people = useMemo(() => journeys(activities,group), [activities,group]);
  const visible = people.filter(person => normalize(person.name).includes(normalize(text)) && (!priority || person.records.some(r => r.pupil.priority)));
  return <section className="teacher-card hd-track">
    <h2>Suivi par élève</h2>
    <p>Les résultats sont présentés par activité, de la plus récente à la plus ancienne. Les réussites comptent les réponses satisfaisantes du premier coup sans indice ou après un indice. Un tiret indique une donnée indisponible.</p>
    <div className="hd-controls"><Search label="Rechercher un élève" value={text} change={setText}/>
      <Filter label="Tous les groupes" value={group} change={setGroup} options={groups}/>
      <button type="button" aria-pressed={priority} onClick={() => setPriority(!priority)}>À accompagner</button>
    </div>
    <p>{visible.length} élève{visible.length > 1 ? "s" : ""} · Historique complet, y compris les archives</p>
    {visible.map(person => {
      const completed = person.records.filter(r => r.pupil.state === "completed").length;
      return <details className="hd-person" key={person.id}>
        <summary><strong>{person.name}</strong><span>{[...new Set(person.records.map(r => r.pupil.group))].join(", ")}</span><span>{completed}/{person.records.length} terminé{completed > 1 ? "s" : ""}</span></summary>
        {person.records.map(({pupil, activity}) => <article key={activity.id}>
          <div><Link href={studentLink(pupil, activity)}>{activity.customTitle} →</Link><small>{date(activity)} · {states[pupil.state]}</small></div>
          <div className="hd-hints">{pupil.hints === null ? "Indices et réussites —" : <>Indices utilisés <b>{pupil.hints}</b> · Réussites sans indice <b>{pupil.independent}</b> · Avec indice <b>{pupil.assisted}</b></>}</div>
          {pupil.results.map(r => <p key={r.kind+r.id}>{r.kind} · {r.label} <strong data-result={r.status}>{resultLabels[r.status]}</strong></p>)}
        </article>)}
      </details>;
    })}
    {!visible.length && <p>Aucun élève ne correspond à cette sélection.</p>}
  </section>;
}

const statuses = [
  { id: "ongoing", name: "En cours" }, { id: "suspended", name: "Suspendues" },
  { id: "completed", name: "Terminées" }, { id: "archived", name: "Archives" },
];
const statusLabel = { ongoing: "En cours", completed: "Terminée", archived: "Archivée", suspended: "Suspendue" };
type ChangeStatus = (activity:Activity,status:NonNullable<Activity["lifecycleStatus"]>)=>void;

function ActivityMenu({ activity:a, onStatus }: {activity:Activity; onStatus:ChangeStatus}) {
  const menu = useRef<HTMLDetailsElement>(null);
  const [above, setAbove] = useState(false);
  const individual = isIndividual(a);
  const url = "/teacher/activities/new?";
  const id = encodeURIComponent(a.id);
  useEffect(() => {
    const dismiss = (event: Event) => {
      if (menu.current?.open && !menu.current.contains(event.target as Node)) menu.current.open = false;
    };
    document.addEventListener("pointerdown",dismiss);
    return () => document.removeEventListener("pointerdown",dismiss);
  }, []);
  return <details ref={menu} className="hd-menu" onKeyDown={e => {
    if (e.key === "Escape" && menu.current) { menu.current.open = false; menu.current.querySelector("summary")?.focus(); }
  }} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false; }}>
    <summary aria-label={"Gestion de " + a.customTitle} onClick={e => {
      const rect = e.currentTarget.getBoundingClientRect();
      setAbove(rect.bottom + 245 > window.innerHeight && rect.top > 245);
    }}>•••</summary>
    <div className={above ? "hd-above" : ""} onClick={() => { if (menu.current) menu.current.open = false; }}>
      {!individual && <Link href={url+"edit="+id}>Modifier</Link>}
      {a.canReuse && <><Link href={url+"copy="+id}>Dupliquer</Link><Link href={url+"reuse="+id}>Assigner à un autre groupe</Link></>}
      {a.lifecycleStatus === "published" ? <button type="button" onClick={() => onStatus(a,"suspended")}>Suspendre l’activité</button>
        : <button type="button" onClick={() => onStatus(a,"published")}>Réactiver l’activité</button>}
      {a.lifecycleStatus !== "archived" && <button type="button" onClick={() => onStatus(a,"archived")}>Archiver</button>}
    </div>
  </details>;
}

type HistoryProps = {
  activities: Activity[];
  groups: Group[];
  demo: boolean;
  onStatus: ChangeStatus;
};

export function ActivityHistory({ activities, ...props }: HistoryProps) {
  const lists = useMemo(() => splitAssignments(activities), [activities]);
  return <div className="hd-assignments">
    <AssignmentCard {...props} individual={false} activities={lists.groups} title="Activités de groupe"/>
    <AssignmentCard {...props} individual activities={lists.individual} title="Assignations individuelles"/>
  </div>;
}

type CardProps = HistoryProps & { individual: boolean; title: string };

function AssignmentCard({ title, activities, groups, individual, demo, onStatus }: CardProps) {
  const headingId = useId();
  const filtersId = useId();
  const [text, setText] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [group, setGroup] = useState("");
  const [section, setSection] = useState("");
  const [period, setPeriod] = useState("");
  const [status, setStatus] = useState("");
  const [limit, setLimit] = useState(3);
  const periods = [...new Set(activities.flatMap(a => a.periods ?? []))].sort();
  const ordered = useMemo(() => dashboardActivities(activities, status), [activities, status]);
  const visible = ordered.filter(a => matchesAssignment(a,text)
    && (!group || a.targetedGroupIds.includes(group))
    && (!section || a.sections?.includes(section)) && (!period || a.periods?.includes(period)));
  const filterCount = [group, section, period, status].filter(Boolean).length;
  const end = limit;
  function clearFilters() {
    setStatus(""); setGroup(""); setPeriod(""); setSection(""); setText(""); setLimit(3);
  }
  return <section className="teacher-card hd-history" data-audience={individual ? "individual" : "group"} aria-labelledby={headingId}>
    <header className="hd-card-heading">
      <span className="hd-card-icon"><Glyph name={individual ? "person" : "group"}/></span>
      <h2 id={headingId}>{title}</h2>
      <span className="hd-card-count">{visible.length}</span>
    </header>
    {activities.length > 0 && <div className="hd-tools">
      <Search placeholder={individual ? "Élève ou activité" : "Groupe ou activité"} label={individual ? "Rechercher un élève ou une activité" : "Rechercher un groupe ou une activité"} value={text} change={setText}/>
      <button type="button" aria-label={filterCount ? `Filtres (${filterCount})` : "Filtres"} aria-expanded={filtersOpen} aria-controls={filtersId} onClick={() => setFiltersOpen(!filtersOpen)}>
        <Glyph name="filters"/><span>Filtres</span>{filterCount > 0 && ` (${filterCount})`}
      </button>
      {(filterCount > 0) && <button type="button" onClick={clearFilters}>Effacer</button>}
    </div>}
    <div id={filtersId} hidden={!filtersOpen}>
      <div className="hd-controls">
        <Filter label="Tous sauf les archives" options={statuses} value={status} change={setStatus}/>
        <Filter label="Tous les groupes" options={groups} value={group} change={setGroup}/>
        <Filter label="Toutes les périodes" options={periods.map(id => ({id,name:id}))} value={period} change={setPeriod}/>
        <Filter label="Toutes les sections" options={["A","B","C"].map(id => ({id,name:"Section "+id}))} value={section} change={setSection}/>
      </div>
    </div>
    <ol>{visible.slice(0,end).map(a => {
      const pupil = individual ? a.pupils?.[0] : undefined;
      const state = phase(a);
      const waiting = pupil?.state === "not_started" && state === "ongoing";
      const href = activityLink(a.id, demo);
      return <li key={a.id}>
        <div className={individual ? "hd-row hd-one" : "hd-row"}>
          <Link className="hd-activity" href={href} prefetch={false}>
            <strong>{a.customTitle}</strong>
            <small>{date(a)}{a.sections?.length ? " · Section" + (a.sections.length > 1 ? "s " : " ") + a.sections.join(", ") : ""}</small>
          </Link>
          {individual && (pupil ?
            <Link className="hd-recipient" href={studentLink(pupil,a)} prefetch={false}>{pupil.name}</Link>
            : <span className="hd-recipient">Élève indisponible</span>)}
          <div className="hd-destinations">
            {a.groupPortraits.map(g => g.groupDetailHref ?
              <Link className="hd-badge" key={g.id} href={g.groupDetailHref} prefetch={false}>{g.name}</Link>
              : <span className="hd-badge" key={g.id}>{g.name}</span>)}
          </div>
          {!individual && <ProgressBar item={a} small/>}
          <span className={"hd-state " + (waiting ? "waiting" : state)}>{waiting ? "Non commencée" : statusLabel[state]}</span>
        </div>
        <ActivityMenu activity={a} onStatus={onStatus}/>
      </li>;
    })}</ol>
    {!visible.length && <p className="hd-empty" role="status">
      {!activities.length ? (individual ? "Aucune assignation individuelle pour le moment." : "Aucune activité de groupe pour le moment.")
        : !status && !ordered.length ? "Tout est archivé. Choisissez « Archives » dans les filtres."
        : status === "archived" && !ordered.length ? "Aucune activité archivée." : "Aucun résultat pour cette recherche."}
    </p>}
    {end < visible.length && <button type="button" className="hd-more" onClick={() => setLimit(end+3)}>Afficher plus ({visible.length-end})</button>}
  </section>;
}

export function consolidationUrl(activity: Activity) {
  const student = isIndividual(activity) ? activity.pupils?.[0]
    : activity.highPriorityStudents.length === 1 ? activity.highPriorityStudents[0] : null;
  const params = new URLSearchParams();
  if (student) {
    params.set("consolidationStudent", student.id);
    params.set("consolidationGroup", student.groupId);
  } else {
    const groups = new Set(activity.highPriorityStudents.map(p => p.groupId));
    for (const group of groups) params.append("groups",group);
  }
  return "/teacher/activities/new?" + params;
}

export function ActivityDetails({ activity }: { activity: Activity }) {
  const [state, filter] = useState("");
  const [group, setGroup] = useState("");
  const [query, setQuery] = useState("");
  const groups = activity.groupPortraits.flatMap(g => g.groupId ? [{ id:g.groupId, name:g.name }] : []);
  const people = useMemo(() => activityRoster(activity, group), [activity, group]);
  const priorityCount = people.filter(p => p.priority).length;
  const shown = people.filter(p => normalize(p.name).includes(normalize(query.trim()))
    && (!state || (state === "priority" ? p.priority : p.state === state)));
  return <section className="teacher-card hd-roster" id="eleves" aria-labelledby="hd-roster-title">
    <header>
      <h2 id="hd-roster-title"><Glyph name="group"/>Suivi des élèves <span aria-live="polite">{shown.length}</span></h2>
      <div className="hd-controls">
        <Search label="Rechercher un élève" value={query} change={setQuery}/>
        {groups.length > 1 && <Filter options={groups} label="Tous les groupes" value={group} change={setGroup}/>}
        <Filter options={[...Object.entries(states).map(([id,name]) => ({id,name})), {id:"priority",name:`À accompagner (${priorityCount})`}]}
          value={state} change={filter} label="Tous les élèves"/>
      </div>
    </header>
    {priorityCount > 0 && <button type="button" className="hd-focus-priority" aria-pressed={state === "priority"}
      onClick={() => filter(state === "priority" ? "" : "priority")}>
      {state === "priority" ? "Voir tous les élèves" : `${priorityCount} élève${priorityCount > 1 ? "s" : ""} à accompagner`}
    </button>}
    <div className="hd-list-columns" aria-hidden="true">
      <span>Nº</span><span>Nom de famille <b>A → Z</b></span><span>Groupe</span><span>État du travail</span>
    </div>
    <ul>{shown.map((p, index) => <li key={p.id}>
      <Link href={studentLink(p,activity)} prefetch={false}>
        <span className="hd-roster-index" aria-hidden="true">{index + 1}</span>
        <span className="hd-roster-name"><strong>{p.name}</strong>
          {p.priority && <small>À accompagner</small>}
        </span>
        <span className="hd-roster-group">{p.group}</span>
        <span className={"hd-state " + p.state}>{states[p.state]}</span>
        <Glyph name="next"/>
      </Link>
    </li>)}</ul>
    {!shown.length && <p className="hd-empty">Aucun élève pour cette sélection.</p>}
  </section>;
}

export function ActivityHeading({ activity, demo, children }: { activity:Activity; demo:boolean; children?:React.ReactNode }) {
  const single = activity.groupPortraits.length === 1 ? activity.groupPortraits[0] : null;
  const individual = isIndividual(activity);
  const status = phase(activity);
  const metadata = [
    individual ? "Assignation individuelle" : null,
    activity.sections?.length ? `Section${activity.sections.length > 1 ? "s" : ""} ${activity.sections.join(", ")}` : null,
    activity.periods?.join(", "),
    date(activity),
  ].filter(Boolean);
  return <section className="hd-activity-heading" aria-labelledby="hd-activity-title">
    <div className="hd-detail-top">
      <div className="hd-detail-identity">
        <Link className="hd-back" href={demo ? "/teacher?demo=1" : "/teacher?matiere=histoire"}>← Tableau de bord</Link>
        <div className="hd-detail-title">
          <h2 id="hd-activity-title">{activity.customTitle}</h2>
          <span className={"hd-state " + status}>{statusLabel[status]}</span>
        </div>
        <div className="hd-detail-meta">
          {single?.groupDetailHref ? <Link href={single.groupDetailHref}><Glyph name="group"/>{single.name} ↗</Link>
            : single ? <strong>{single.name}</strong> : activity.groupPortraits.length > 1 && <strong>{activity.groupPortraits.length} groupes</strong>}
          <span>{metadata.join(" · ")}</span>
        </div>
      </div>
      <div className="hd-detail-progress">
        <h3>Progression {individual ? "de l’élève" : single ? "du groupe" : "globale"}</h3>
        <ProgressBar item={activity}/>
      </div>
    </div>
    {children}
    {!demo && !individual && activity.groupPortraits.length > 1 && <details className="hd-group-breakdown">
      <summary>Voir la progression par groupe</summary>
      {activity.groupPortraits.map(group => <article key={group.id}><GroupProgress group={group} activity={activity}/></article>)}
    </details>}
  </section>;
}
