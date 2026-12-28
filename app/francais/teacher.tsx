"use client";
import { GroupTools, type Actions } from "./group-tools";
import { TeacherRail } from "../teacher/teacher-rail";
import { useEffect, useState, type ReactNode } from "react";
import {
  genres,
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
import { classroom } from "../../lib/francais/example";
import { Icon } from "./icons";
import { Editor } from "./editor";
import { service } from "./service";

function Art({ symbol }: { symbol: string }) {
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
  formative: "Correction assistée par Socrato",
  sommative: "Rédaction autonome, évaluée par l’enseignant",
  libre: "Définissez le genre et les consignes.",
  recit: "Raconter une histoire originale ou inspirée d’un film.",
  opinion: "Défendre une position à l’aide d’arguments.",
};
export function Choices({
  forGenre,
  choose,
}: {
  forGenre: boolean;
  choose: (key: Genre | Kind) => void;
}) {
  const list: (Genre | Kind)[] = forGenre
    ? ["libre", "recit", "opinion"]
    : ["formative", "sommative"];
  return (
    <div className={"ft-choices " + (forGenre ? "three" : "")}>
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
  setup?: ReactNode;
  tasks: Assignment[];
  name: string;
  logout?: ReactNode;
  api?: Service;
  preview?: boolean;
  isAdmin?: boolean;
} & Actions) {
  const [groups, setGroups] = useState(initialGroups);
  const [expanded, expand] = useState(false);
  const [tasks, setTasks] = useState(original);
  const [mode, modeTo] = useState<"create" | "groups" | "class">("create");
  const [kind, setKind] = useState<Kind | null>(null),
    [genre, setGenre] = useState<Genre | null>(null);
  const [gid, groupTo] = useState(groups[0]?.id ?? ""),
    [student, target] = useState("");
  const [taskId, taskTo] = useState(""),
    [paper, show] = useState<Paper | null>(null);
  const [message, say] = useState(""),
    [pending, wait] = useState(false);
  const [file, setFile] = useState<File>();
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
  }, [mode, genre, kind, paper]);
  function go(value: typeof mode, who = "") {
    if (value === "groups" && api.refresh)
      void run(async () => {
        const data = await api.refresh!();
        setTasks(data.tasks);
      });
    expand(value === "groups");
    setAll(false);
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
  if (mode === "class" && genre)
    return (
      <Editor demo paper={classroom(genre)} onBack={() => setGenre(null)} />
    );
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
      ? "Mode classe"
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
            {classroomMode && <button className="ft-back" onClick={() => go("create")}>← Espace enseignant</button>}
            <div>
              <small>
                FRANÇAIS　·　4<sup>e</sup> SECONDAIRE
              </small>
              <h1>{heading}</h1>
            </div>
            <span>
              {name
                .split(" ")
                .map((s) => s[0])
                .slice(0, 2)
                .join("")}
            </span>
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
                ? ["Type de texte", "Démonstration"]
                : ["Évaluation", "Type de texte", "Consignes et envoi"]
              ).map((s, i) => {
                const current = genre ? 2 : kind ? 1 : 0;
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
              {(kind || genre) && (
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
                      ? "Ouvrez un exemple commenté pour le travailler avec vos élèves."
                      : kind
                        ? "Tâche " +
                          kind +
                          " · Le plan de rédaction s’adaptera à votre choix."
                        : "Choisissez le type d’accompagnement offert à vos élèves."}
                  </p>
                  <Choices
                    forGenre={!!kind || classroomMode}
                    choose={(v) =>
                      v === "formative" || v === "sommative"
                        ? setKind(v)
                        : setGenre(v)
                    }
                  />
                </>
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
