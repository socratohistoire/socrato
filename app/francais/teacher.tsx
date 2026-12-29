"use client";
import { GroupTools, type Actions } from "./group-tools";
import { TeacherRail } from "../teacher/teacher-rail";
import { useEffect, useState, type ReactNode } from "react";
import {
  genres, fourthGenres,
  ALL_GROUPS,
  audience,
  type Kind,
  type Genre,
  type Assignment,
  type Group,
  type Paper,
  type Copy,
  type Service,
  type Input,
} from "../../lib/francais/model";
import { defaults, validGuidance } from "../../lib/francais/targets";
import { isThird, thirdNames, thirdPrompts, type Third } from "../../lib/francais/third";
import { CorrectionChoices } from "./correction-choices";
import { classroom } from "../../lib/francais/classroom";
import { Icon } from "./icons";
import { Editor } from "./editor";
import { service } from "./service";

const thirdGenreIcons: Record<Third, ReactNode> = {
  explication3: (
    <>
      <path d="M26 32c0-6-7-7-7-16a13 13 0 0 1 26 0c0 9-7 10-7 16Z" fill="#ffda8d" />
      <path d="M32 32V21l-5-5m5 5 5-5M27 37h10m-8 4h6M10 16h4m36 0h4M14 4l3 3m30 0 3-3M14 28l3-3m30 0 3 3" />
    </>
  ),
  resume3: (
    <>
      <rect x="8" y="5" width="30" height="36" rx="4" fill="white" />
      <path d="M14 12h17m-17 6h17m-17 6h13m-13 6h8" />
      <path d="M31 23h12v-6l13 11-13 11v-6H31z" fill="#ffda8d" />
    </>
  ),
  conte3: (
    <>
      <path d="M32 41Q20 35 7 37V13q14-2 25 5 11-7 25-5v24q-13-2-25 4Z" fill="#ffda8d" />
      <path d="M32 39q-9-8-20-8V8q11 0 20 8 9-8 20-8v23q-11 0-20 8ZM32 16v23" fill="white" />
      <path d="m41 3 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" fill="#ffda8d" strokeWidth="2" />
    </>
  ),
  poesie3: (
    <>
      <path d="M14 35Q9 8 38 3q1 8-3 15l-8 3 6 1Q28 33 14 35Z" fill="#ffda8d" />
      <path d="M9 42 29 14M42 35V19l13-4v16" />
      <g fill="currentColor">
        <ellipse cx="38" cy="36" rx="4" ry="3" />
        <ellipse cx="51" cy="32" rx="4" ry="3" />
      </g>
    </>
  ),
  justification3: (
    <>
      <path d="M14 5h29q6 0 6 6v15q0 6-6 6H25L14 40v-8q-6 0-6-6V11q0-6 6-6Z" fill="white" />
      <path d="m15 25 6-14 6 14m-10-4h8m7-5q8-3 8 3v6m0-5q-10-2-8 4 3 3 8-1" />
      <circle cx="48" cy="32" r="11" fill="#ffda8d" />
      <path d="m43 32 3 3 7-7" />
    </>
  ),
  libre3: (
    <>
      <path d="M7 10h30M7 23h25M7 36h17" />
      <g fill="white">
        <circle cx="16" cy="10" r="4" />
        <circle cx="26" cy="23" r="4" />
        <circle cx="14" cy="36" r="4" />
      </g>
      <path d="M32 32 50 9q2-3 5-1l3 2q3 2 1 5L41 38l-12 4Z" fill="#ffda8d" />
      <path d="m47 13 9 7M32 32l9 6" />
    </>
  ),
};

function Art({ symbol }: { symbol: Genre | Kind }) {
  if (isThird(symbol)) {
    return (
      <svg className="ft-art" viewBox="0 0 64 46" fill="none" stroke="currentColor"
        strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
        <ellipse cx="32" cy="24" rx="31" ry="19" fill="currentColor" opacity=".09" stroke="none" />
        {thirdGenreIcons[symbol]}
      </svg>
    );
  }
  return (
    <svg
      className="ft-art"
      viewBox="0 0 176 124"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path
        d="M15 83Q7 50 38 33Q75 11 112 19Q157 22 159 63Q163 104 111 108L46 104Q19 105 15 83"
        fill="currentColor"
        opacity=".09"
        stroke="none"
      />
      <g transform="rotate(-8 80 60)">
        <rect
          x="45"
          y="16"
          width="73"
          height="88"
          rx="8"
          fill="currentColor"
          opacity=".22"
          transform="translate(-5 5)"
        />
        <rect x="45" y="16" width="73" height="88" rx="8" fill="white" />
        {symbol === "recit" ? (
          <>
            <path
              d="M58 67l15-21 10 13 8-10 15 18z"
              fill="currentColor"
              fillOpacity=".2"
            />
            <circle cx="94" cy="36" r="6" fill="#f4c675" stroke="none" />
            <path d="M59 79h44M59 89h26" />
          </>
        ) : (
          <>
            <path d="M60 34h22" strokeWidth="6" />
            <path d="M60 50h41M60 61h41M60 72h32M60 83h22" opacity=".48" />
          </>
        )}
      </g>
      {symbol === "sommative" ? (
        <g>
          <path
            d="M118 52q13 10 26 10v17q0 19-26 31-26-12-26-31V62q12 0 26-10"
            fill="currentColor"
          />
          <path d="M106 79l8 8 16-18" stroke="white" strokeWidth="5" />
        </g>
      ) : symbol === "opinion" ? (
        <g>
          <path
            d="M95 58h47q7 0 7 7v22q0 7-7 7h-9l-15 12V94H95q-7 0-7-7V65q0-7 7-7"
            fill="currentColor"
          />
          <path d="M100 70h36m-36 11h20" stroke="white" />
        </g>
      ) : (
        <g transform="rotate(37 117 70)">
          <path d="M109 32q0-8 8-8t8 8v63l-8 17-8-17z" fill="#ffda8d" />
          <path d="M109 41h16M109 94h16M117 48v38" />
        </g>
      )}
      <path
        d="M27 28v14m-7-7h14m110-18v12m-6-6h12M24 87v8m-4-4h8"
        stroke="#cc902e"
      />
    </svg>
  );
}
const subtitles = {
  ...thirdPrompts,
  formative: "Correction assistée par Socrato",
  sommative: "Rédaction autonome, évaluée par l’enseignant",
  libre: "Définissez le genre et les consignes.",
  recit: "Raconter une histoire originale ou inspirée d’un film.",
  opinion: "Défendre une position à l’aide d’arguments.",
};
export function Choices({
  grade = 4,
  forGenre,
  choose,
}: {
  grade?:3|4;
  forGenre: boolean;
  choose: (key: Genre | Kind) => void;
}) {
  const list: (Genre | Kind)[] = forGenre
    ? grade===3 ? Object.keys(thirdNames) as Third[] : Object.keys(fourthGenres) as Genre[]
    : ["formative", "sommative"];
  return (
    <div className={"ft-choices " + (forGenre ? grade===3 ? "three ft-third" : "three" : "")}>
      {list.map((k) => (
        <button className={"ft-choice " + k} key={k} onClick={() => choose(k)}>
          <Art symbol={k} />
          <strong>
            {k === "formative"
              ? "Tâche formative"
              : k === "sommative"
                ? "Tâche sommative"
                : genres[k]}
          </strong>
          <span>{subtitles[k]}</span>
          <i>→</i>
        </button>
      ))}
    </div>
  );
}
function FrenchNavigation({
  groups, pending, unavailable, mode, expanded: open, expand, gid, select, go,
}: {
  groups: Group[];
  pending: boolean;
  unavailable: boolean;
  mode: "create" | "groups" | "class";
  expanded: boolean;
  expand: (value: boolean) => void;
  gid: string;
  select: (id: string) => void;
  go: (mode: "create" | "class") => void;
}) {
  return <>
    <button type="button" className="sidebar-nav-tile" title="Créer une activité" aria-label="Créer une activité"
      aria-current={mode === "create" ? "page" : undefined} disabled={pending}
      onClick={() => go("create")}>
      <span className="sidebar-nav-icon"><Icon name="pencil" /></span>
      <span>Créer une activité</span><span aria-hidden="true">→</span>
    </button>
    <div className="teacher-groups-menu">
      <button type="button" className="sidebar-nav-tile groups-disclosure" title="Groupes" aria-label="Groupes"
        aria-expanded={open} aria-controls="group-options" disabled={pending || unavailable}
        aria-current={mode === "groups" ? "page" : undefined}
        onClick={() => expand(!open)}>
        <span className="sidebar-nav-icon"><Icon name="groups" /></span>
        <span>Groupes</span>
        <svg className="disclosure-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5" /></svg>
      </button>
      <div id="group-options" hidden={!open} className="ft-subgroups">
        {groups.length === 0 && <small className="rail-empty">Aucun groupe</small>}
        {groups.map(g => (
          <button type="button" key={g.id} aria-pressed={mode === "groups" && gid === g.id}
            disabled={pending} onClick={() => select(g.id)}>
            <span>{g.name}</span>
            <b aria-label={g.pupils.length + " élèves"}>{g.pupils.length}</b>
          </button>
        ))}
      </div>
    </div>
    <button type="button" className="sidebar-nav-tile" title="Mode classe" aria-label="Mode classe"
      disabled={pending} onClick={() => go("class")}>
      <span className="sidebar-nav-icon"><Icon name="board" /></span>
      <span>Mode classe</span><span aria-hidden="true">→</span>
    </button>
  </>;
}

export function Teacher({
  setup,
  subjects=[],
  groups: initialGroups,
  codesAction,
  addAction,
  tasks: original,
  name,
  logout,
  api = service,
  preview = false,
  isAdmin = false,
}: {
  groups: Group[];
  subjects?:string[];
  setup?: ReactNode;
  tasks: Assignment[];
  name: string;
  logout?: ReactNode;
  api?: Service;
  preview?: boolean;
  isAdmin?: boolean;
} & Actions) {
  const [classGrade,setGrade]=useState<3|4>(subjects.includes("francais3") ? 3 : 4);
  const both=isAdmin || subjects.includes("francais");
  const [groups, setGroups] = useState(initialGroups);
  const [expanded, expand] = useState(false);
  const [tasks, setTasks] = useState(original);
  const [mode, modeTo] = useState<"create" | "groups" | "class">("create");
  const grade = mode==="class" ? classGrade : 4;
  const [kind, setKind] = useState<Kind | null>(null),
    [genre, setGenre] = useState<Genre | null>(null);
  const [gid, groupTo] = useState(groups[0]?.id ?? ""),
    [student, target] = useState("");
  const [taskId, taskTo] = useState(""),
    [paper, show] = useState<Paper | null>(null);
  const [message, say] = useState(""),
    [pending, wait] = useState(false);
  const [file, setFile] = useState<File>();
  const [presentation, setPresentation] = useState<{paper:Paper; project:boolean} | null>(null);
  const [classDraft, setClassDraft] = useState<Paper["draft"]>(null);
  const [classTitle, setClassTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [guidance, setGuidance] = useState(defaults);
  const [all, setAll] = useState(false);
  const selection = all ? ALL_GROUPS : gid;
  const recipients = audience(groups, selection, student);
  const group = groups.find((g) => g.id === gid);
  const list = tasks.filter((t) => t.group === gid),
    task = list.find((t) => t.id === taskId) ?? list[0];
  const person = (id: string) =>
    group?.pupils.find((s) => s.id === id)?.name ?? "Élève";
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [mode, genre, kind, paper, presentation]);
  function go(value: typeof mode, who = "") {
    if (value === "groups" && api.refresh)
      void run(async () => {
        const data = await api.refresh!();
        setTasks(data.tasks);
      });
    expand(value === "groups");
    setAll(false);
    setGuidance(defaults);
    setClassDraft(null);
    setClassTitle("");
    setInstructions("");
    modeTo(value);
    setGenre(null);
    setKind(null);
    target(who);
    say("");
    setFile(undefined);
    show(null);
  }
  function update(id: string, students: string[], approved = false) {
    setTasks((all) =>
      all.map((t) =>
        t.id !== id
          ? t
          : {
              ...t,
              copies: t.copies.map((c) =>
                students.includes(c.student)
                  ? { ...c, reviewed: true, approved }
                  : c,
              ),
            },
      ),
    );
  }
  async function run(fn: () => Promise<void>) {
    say("");
    wait(true);
    try {
      await fn();
    } catch (e) {
      say((e as Error).message);
    } finally {
      wait(false);
    }
  }
  function present(project:boolean) {
    if (!genre || !validGuidance(guidance)) return;
    const next=classroom(genre,guidance,instructions,classTitle);
    setPresentation({paper:classDraft ? {...next,draft:classDraft} : next, project});
  }
  if (presentation)
    return <Editor demo paper={presentation.paper} startProjection={presentation.project}
      newDemo={()=>{setPresentation(null);go("class");}} onBack={(draft) => {
      setClassDraft(draft ?? null);
      setPresentation(null);
    }} />;
  async function assign(data: FormData) {
    if (!kind || !genre || !group || !recipients.count) return;
    const input: Input = {
      title: String(data.get("title")).trim(),
      instructions: String(data.get("instructions")).trim(),
      kind,
      genre,
      group: selection,
      student,
      file,
    };
    if (!input.title || !input.instructions)
      return say("Ajoutez un titre et des consignes.");
    if (
      file &&
      (file.size > 4000000 || (await file.slice(0, 5).text()) !== "%PDF-")
    )
      return say("Choisissez un PDF valide de 4 Mo ou moins.");
    const result = await api.assign(input);
    setTasks([...result, ...tasks]);
    taskTo(result[0].id);
    groupTo(result.find((t) => t.group === gid)?.group ?? result[0].group);
    go("groups");
    const total = new Set(result.flatMap((t) => t.copies.map((c) => c.student)))
      .size;
    say(
      all
        ? `Tâche assignée à tous les groupes · ${result.length} groupe${result.length > 1 ? "s" : ""} · ${total} élève${total > 1 ? "s" : ""}`
        : "Tâche assignée à " +
            (student ? person(student).replace(/\.$/, "") : group.name) +
            ". Elle est disponible dans le tableau de bord élève.",
    );
  }
  async function batch(copies: Copy[]) {
    let n = 0;
    for (const c of copies) {
      say("Correction en cours · " + (n + 1) + " / " + copies.length);
      await api.correct(task.id, c.student, c.version);
      update(task.id, [c.student]);
      n++;
    }
    say(n + " grille" + (n > 1 ? "s à approuver." : " à approuver."));
  }
  const eligible =
    task?.copies.filter((c) => c.submitted && !c.approved && !c.reviewed) ?? [];
  const classroomMode = mode === "class",
    groupMode = mode === "groups";
  const heading = groupMode
    ? "Groupes"
    : classroomMode
      ? genre ? genres[genre] : "Mode classe"
      : "Créer une activité";
  const brand = <button type="button" className="ft-brand" disabled={pending} onClick={() => go("create")}
    title="Socrato Français" aria-label="Socrato Français – Retour à la création">
    <i />
    <span>SOCRATO<small>Espace enseignant</small></span>
  </button>;
  const profile = (
    <div className="ft-account">
      <b>{name}</b>
      {!preview && (
        <>
          {isAdmin && <a href="/admin">← Administration</a>}
          <a href="/histoire">Passer en histoire →</a>
          <button
            onClick={() =>
              window.dispatchEvent(
                new Event("socrato:reopen-teacher-welcome"),
              )
            }
          >
            Gérer mes groupes et matières
          </button>
          {logout}
        </>
      )}
    </div>
  );
  const navigation = !classroomMode && (
    <TeacherRail brand={brand} profile={profile}>
      <FrenchNavigation unavailable={!!setup} groups={groups} pending={pending} mode={mode} go={go} gid={gid}
        expanded={expanded} expand={expand} select={id => { groupTo(id); taskTo(""); go("groups"); }} />
    </TeacherRail>
  );

  if (paper) return (
    <div className="teacher-workspace">
      {navigation}
      <Editor
        key={paper.id + paper.student}
        paper={paper}
        teacher
        teacherLabel={person(paper.student)}
        api={api}
        onBack={() => show(null)}
        approve={async r => {
          await api.approve(paper.id, paper.student, paper.version, r);
          update(paper.id, [paper.student], true);
          show(null);
          say("Grille approuvée et transmise à " + person(paper.student).replace(/\.$/, "") + ".");
        }}
      />
    </div>
  );

  return (
    <div className={classroomMode ? "ft-classroom" : "teacher-workspace"}>
      {navigation}
      <div className="ft-page">
        <main>
          <header>
            {classroomMode && <button className="ft-back" type="button"
              onClick={() => genre ? setGenre(null) : go("create")}>← Retour</button>}
            <div>
              <small>
                FRANÇAIS　·　{grade}<sup>e</sup> SECONDAIRE
              </small>
              <h1>{heading}</h1>
              {classroomMode && both && !genre && <div className="ft-grade" role="group" aria-label="Niveau de français">
                {([3,4] as const).map(n=><button type="button" key={n} disabled={pending}
                  aria-pressed={n===grade} onClick={()=>{if(n!==grade){go(mode);taskTo("");setGrade(n);}}}>{n}e secondaire</button>)}
              </div>}
            </div>
            {classroomMode ? (genre && <div className="ft-launch">
              <button type="button" className="ft-prepare" disabled={!validGuidance(guidance)}
                onClick={()=>present(false)}>Préparer le texte</button>
              <button type="button" className="ft-primary" disabled={!validGuidance(guidance)}
                onClick={()=>present(true)}><Icon name="project"/>Mode projection</button>
            </div>) : <span>
              {name
                .split(" ")
                .map((s) => s[0])
                .slice(0, 2)
                .join("")}
            </span>}
          </header>
          {setup && !classroomMode && (
            <section className="ft-stage ft-setup">
              {setup}
              <button className="ft-back" type="button" onClick={() => go("class")}>Ouvrir le mode classe →</button>
            </section>
          )}
          {!groupMode && (!setup || classroomMode) && (
            <div className="ft-progress">
              {(classroomMode
                ? ["Type de texte", "Correction", "Démonstration"]
                : ["Évaluation", "Type de texte", "Consignes et envoi"]
              ).map((s, i) => {
                const current = genre ? (classroomMode ? 1 : 2) : kind ? 1 : 0;
                return (
                  <div key={s} className={i <= current ? "current" : ""}>
                    <i>{i < current ? "✓" : i + 1}</i>
                    {s}
                  </div>
                );
              })}
            </div>
          )}
          {message && (
            <p className="ft-message" role="status">
              {message}
            </p>
          )}
          {setup && !classroomMode ? null : !groupMode ? (
            <section key={mode + (genre ?? kind ?? "start")} className="ft-stage">
              {!classroomMode && (kind || genre) && (
                <button
                  className="ft-back"
                  onClick={() => {
                    say("");
                    if (genre) {
                      setGenre(null);
                      setFile(undefined);
                    } else setKind(null);
                  }}
                >
                  ← Retour
                </button>
              )}
              {!genre ? (
                <>
                  <h2>
                    {classroomMode
                      ? "Quel texte voulez-vous présenter ?"
                      : kind
                        ? "Quel type de texte ?"
                        : "Quel type de tâche souhaitez-vous créer ?"}
                  </h2>
                  <p>
                    {classroomMode
                      ? "Choisissez un type de texte, puis les aspects à corriger avec votre classe."
                      : kind
                        ? "Tâche " +
                          kind +
                          " · Le plan de rédaction s’adaptera à votre choix."
                        : "Choisissez le type d’accompagnement offert à vos élèves."}
                  </p>
                  <Choices grade={grade}
                    forGenre={!!kind || classroomMode}
                    choose={(v) => {
                      if (v === "formative" || v === "sommative") setKind(v);
                      else {
                        setGuidance(defaults);
                        setClassTitle("");
                        setInstructions("");
                        setClassDraft(null);
                        setGenre(v);
                      }
                    }}
                  />
                </>
              ) : classroomMode ? (
                <div className="ft-form ft-class-settings">
                  <label>Titre de la tâche
                    <input type="text" maxLength={180} value={classTitle} placeholder={genres[genre]}
                      onChange={e=>setClassTitle(e.target.value)} />
                  </label>
                  <CorrectionChoices genre={genre} value={guidance} change={setGuidance} classroom />
                  <label>Consigne de rédaction (facultatif)
                    <textarea maxLength={6000} rows={2} value={instructions}
                      placeholder="Précisez le sujet, le destinataire ou le but du texte."
                      onChange={e=>setInstructions(e.target.value)} />
                  </label>
                  <small>Socrato envoie le texte à l’IA quand vous lancez la vérification. La démonstration n’est pas enregistrée.</small>
                </div>
              ) : (
                <form
                  className="ft-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const data = new FormData(e.currentTarget);
                    void run(() => assign(data));
                  }}
                >
                  <small>Tâche {kind}</small>
                  <h2>{genres[genre]}</h2>
                  <label>
                    Titre de la tâche
                    <input
                      name="title"
                      required
                      maxLength={180}
                      placeholder="Donnez un titre à votre tâche"
                    />
                  </label>
                  <label>
                    Consignes
                    <textarea
                      name="instructions"
                      required
                      maxLength={6000}
                      rows={5}
                      placeholder="Écrivez ou collez vos consignes ici…"
                    />
                  </label>
                  <label
                    className="ft-file"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      setFile(e.dataTransfer.files[0]);
                    }}
                  >
                    <Icon name="doc" size={30} />
                    <span>
                      {file?.name || "Déposer le dossier de textes"}
                      <small>PDF facultatif · 4 Mo maximum</small>
                    </span>
                    <input
                      aria-label="Dossier PDF"
                      type="file"
                      accept="application/pdf,.pdf"
                      onChange={(e) => setFile(e.target.files?.[0])}
                    />
                  </label>
                  {file && (
                    <button type="button" onClick={() => setFile(undefined)}>
                      Retirer le fichier
                    </button>
                  )}
                  <div className="ft-pair">
                    <label>
                      Groupes
                      <select
                        value={selection}
                        onChange={(e) => {
                          setAll(e.target.value === ALL_GROUPS);
                          if (e.target.value !== ALL_GROUPS)
                            groupTo(e.target.value);
                          target("");
                        }}
                      >
                        <option value={ALL_GROUPS}>Tous les groupes</option>
                        {groups.map((g) => (
                          <option key={g.id} value={g.id}>
                            {g.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Destinataire
                      <select
                        disabled={all}
                        value={student}
                        onChange={(e) => target(e.target.value)}
                      >
                        <option value="">
                          {all ? "Tous les élèves" : "Tout le groupe"}
                        </option>
                        {!all &&
                          group?.pupils.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                      </select>
                    </label>
                  </div>
                  {all && (
                    <div className="ft-count" role="status">
                      <Icon name="groups" size={19} /> {recipients.groups} groupe
                      {recipients.groups > 1 ? "s" : ""} · {recipients.count}{" "}
                      élève{recipients.count > 1 ? "s" : ""}
                    </div>
                  )}
                  {!recipients.count && (
                    <p>
                      Ajoutez d’abord un groupe et ses élèves dans votre profil.
                    </p>
                  )}
                  <button
                    className="ft-primary"
                    disabled={pending || !recipients.count}
                  >
                    {pending ? "Envoi…" : "Assigner la tâche"}{" "}
                    <Icon name="send" size={18} />
                  </button>
                </form>
              )}
            </section>
          ) : (
            <section className="ft-stage ft-groups">
              {group ? (
                <>
                  <div className="ft-grouphead">
                    <h2>{group.name}</h2>
                    <button
                      className="ft-primary"
                      disabled={pending}
                      onClick={() => go("create")}
                    >
                      + Assigner au groupe
                    </button>
                  </div>
                  <GroupTools
                    key={group.id}
                    group={group}
                    preview={preview}
                    codesAction={codesAction}
                    addAction={addAction}
                    onAdded={setGroups}
                  />
                  {task ? (
                    <>
                      <label>
                        Activité
                        <select
                          value={task.id}
                          disabled={pending}
                          onChange={(e) => {
                            taskTo(e.target.value);
                            say("");
                          }}
                        >
                          {list.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.title} · {t.kind}
                            </option>
                          ))}
                        </select>
                      </label>
                      <div className="ft-grouphead">
                        <p>
                          {genres[task.genre]} ·{" "}
                          {task.kind === "sommative"
                            ? task.copies.filter((c) => c.submitted).length +
                              " / " +
                              task.copies.length +
                              " copies remises"
                            : task.copies.length +
                              (task.copies.length > 1
                                ? " destinataires"
                                : " destinataire")}
                        </p>
                        {task.kind === "sommative" && (
                          <button
                            className="ft-primary"
                            disabled={pending || !eligible.length}
                            onClick={() => run(() => batch(eligible))}
                          >
                            ✦ Corriger le groupe
                          </button>
                        )}
                      </div>
                    </>
                  ) : (
                    <p>Aucune activité assignée.</p>
                  )}
                  <div className="ft-roster">
                    {group.pupils.map((s) => {
                      const c = task?.copies.find((x) => x.student === s.id);
                      return (
                        <div key={s.id}>
                          <b>{s.name}</b>
                          <span>
                            {!c
                              ? "Non assignée"
                              : c.approved
                                ? "Approuvée"
                                : c.submitted
                                  ? c.reviewed
                                    ? "À approuver"
                                    : "Remise"
                                  : c.version
                                    ? "En rédaction"
                                    : "À commencer"}
                          </span>
                          {c?.submitted && (
                            <button
                              disabled={pending}
                              onClick={() =>
                                run(async () => {
                                  show(await api.read(task.id, s.id));
                                })
                              }
                            >
                              Voir la copie →
                            </button>
                          )}
                          <button
                            disabled={pending}
                            onClick={() => go("create", s.id)}
                          >
                            Assigner
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <p>Ajoutez un groupe depuis votre profil.</p>
              )}
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
