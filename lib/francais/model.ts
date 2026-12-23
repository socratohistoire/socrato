export type Kind = "formative" | "sommative";
export type Group = {
  id: string;
  name: string;
  pupils: { id: string; name: string }[];
};
export type Task = {
  genre: Genre;
  id: string;
  title: string;
  instructions: string;
  kind: Kind;
  pdf: boolean;
};
export type Draft = { plan: string[]; text: string; html: string };
export type Snapshot = { draft: Draft; at: number };
export type BackupState = {
  version: number;
  submitted: boolean;
  draft: Draft | null;
  savedAt: number;
  history: Snapshot[];
};
export type Mark = {
  criterion: number;
  quote: string;
  hint: string;
  punctuation?: boolean;
};
export type Review = {
  scores: number[];
  notes: string[];
  priority: string;
  marks: Mark[];
};
export type Copy = {
  student: string;
  submitted: boolean;
  approved: boolean;
  reviewed: boolean;
  version: number;
};
export type Assignment = Task & { group: string; copies: Copy[] };
export type Paper = Task &
  Copy & {
    deviceKey?: string;
    savedAt?: number;
    draft: Draft | null;
    review: Review | null;
  };
export type Notice = Pick<
  Paper,
  | "id"
  | "kind"
  | "title"
  | "genre"
  | "submitted"
  | "approved"
  | "version"
  | "reviewed"
> & { eventAt: number };

export function writingStatus(t: Notice) {
  if (t.kind === "sommative") {
    if (t.approved) return "returned";
    if (t.submitted) return "pending";
  } else if (t.reviewed) return "checked";
  return t.version ? "draft" : "new";
}

export function writingSections(items: Notice[]) {
  const active: Notice[] = [],
    pending: Notice[] = [],
    done: Notice[] = [];
  for (const t of [...items].sort((a, b) => b.eventAt - a.eventAt)) {
    const status = writingStatus(t);
    if (status === "pending") pending.push(t);
    else if (status === "checked" || status === "returned") done.push(t);
    else active.push(t);
  }
  return { active, pending, done };
}
export type Input = Omit<Task, "id" | "pdf"> & {
  group: string;
  student: string;
  file?: File;
};
export type Service = {
  simulateOffline?: (offline: boolean) => void;
  refresh?: () => Promise<{ tasks: Assignment[] }>;
  assign: (input: Input) => Promise<Assignment[]>;
  read: (id: string, student: string) => Promise<Paper>;
  backups: (id: string, pupil: string) => Promise<BackupState>;
  save: (
    id: string,
    draft: Draft,
    version: number,
    submit: boolean,
    pupil: string,
  ) => Promise<number>;
  correct: (
    id: string,
    student: string,
    version: number,
    pupil?: string,
  ) => Promise<Review>;
  approve: (
    id: string,
    student: string,
    version: number,
    review: Review,
  ) => Promise<void>;
  pdf: (id: string) => string;
};
export const blank = (): Draft => ({
  text: "",
  html: "",
  plan: Array(8).fill(""),
});
export const words = (s: string) =>
  s.match(/[\p{L}\p{N}]+(?:[’'‐‑-][\p{L}\p{N}]+)*/gu)?.length ?? 0;
export const inactive = "La correction par Socrato n’est pas encore activée.";
export const criteria = [
  [
    "Adaptation à la situation",
    "Adaptation à la situation de communication",
    "Adapt.",
    "Thèse, arguments, exemples, destinataire et intention.",
  ],
  [
    "Cohérence du texte",
    "Cohérence du texte",
    "Coh.",
    "Enchaînement, reprises, progression et absence de contradiction.",
  ],
  [
    "Vocabulaire",
    "Utilisation d’un vocabulaire approprié",
    "Voc.",
    "Précision du sens, registre et variété des mots.",
  ],
  [
    "Syntaxe et ponctuation",
    "Construction de phrases et ponctuation appropriées",
    "Synt.",
    "Construction des phrases, liens de subordination et ponctuation.",
  ],
  [
    "Orthographe",
    "Respect des normes relatives à l’orthographe d’usage et à l’orthographe grammaticale",
    "Ort.",
    "Graphie des mots, conjugaison et accords.",
  ],
];
// Grilles indicatives de 4e secondaire, voir docs/francais.md.
export const scales = [
  [30, 29, 27, 26, 24, 23, 21, 20, 18, 16, 14, 12, 10, 5, 0],
  [20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 8, 7, 5, 0],
  [5, 4, 3, 2, 1, 0],
  [25, 24, 23, 21, 20, 19, 18, 16, 15, 13, 12, 10, 8, 4, 0],
  [20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 8, 7, 5, 0],
];
export function level(c: number, n: number) {
  const idx = scales[c].indexOf(n);
  return idx < 0 ? -1 : c === 2 ? Math.min(4, idx) : Math.floor(idx / 3);
}
export function languageScores(counts: number[], length: number) {
  if (length < 401 || length > 450) return null;
  return [
    [0, 2, 4, 5, 6, Infinity],
    [1, 2, 4, 6, 8, 10, 12, 13, 15, 16, 18, 19, 20, 21, Infinity],
    [1, 3, 5, 7, 8, 10, 12, 14, 16, 18, 19, 21, 22, 23, Infinity],
  ].map((limits, i) => scales[i + 2][limits.findIndex((n) => counts[i] <= n)]);
}
export function validLocalDraft(d: Draft) {
  return (
    d &&
    typeof d.text === "string" &&
    typeof d.html === "string" &&
    Array.isArray(d.plan) &&
    d.plan.length === 8 &&
    d.plan.every((p) => typeof p === "string" && p.length <= 1500)
  );
}
export function validDraft(d: Draft) {
  return (
    validLocalDraft(d) && d.text.length <= 30000 && d.html.length <= 150000
  );
}
export function validReview(r: Review, text: string) {
  const short = (s: string) => typeof s === "string" && s.length <= 1000;
  return (
    !!r &&
    Array.isArray(r.scores) &&
    r.scores.length === 5 &&
    r.scores.every((n, i) => scales[i].includes(n)) &&
    Array.isArray(r.notes) &&
    r.notes.length === 5 &&
    r.notes.every(short) &&
    short(r.priority) &&
    Array.isArray(r.marks) &&
    r.marks.length <= 150 &&
    r.marks.every(
      (m) =>
        m &&
        Number.isInteger(m.criterion) &&
        m.criterion >= 0 &&
        m.criterion <= 4 &&
        short(m.quote) &&
        m.quote.trim() &&
        text.includes(m.quote) &&
        short(m.hint) &&
        (m.punctuation === undefined || typeof m.punctuation === "boolean"),
    )
  );
}
export function allowed(
  kind: Kind,
  submitted: boolean,
  approved: boolean,
  teacher: boolean,
) {
  return teacher
    ? kind === "sommative" && submitted && !approved
    : kind === "formative" && !submitted && !approved;
}
export const genres = {
  libre: "Tâche d’écriture personnalisée",
  recit: "Nouvelle ou récit",
  opinion: "Texte d’opinion argumentée",
};
export type Genre = keyof typeof genres;
export const names = {
  libre: "Écriture personnalisée",
  recit: "Nouvelle ou récit",
  opinion: "Texte d’opinion argumentée",
};
export const expectations = {
  libre: [
    "Respect de l’intention, de la forme et du public indiqués dans les consignes.",
    "Organisation des idées et progression adaptée au genre demandé.",
  ],
  recit: [
    "Univers narratif, personnages, point de vue, atmosphère et effet sur le lecteur.",
    "Progression de l’intrigue, reprises et cohérence des temps et des lieux.",
  ],
  opinion: [criteria[0][3], criteria[1][3]],
};
export const plans = {
  libre: ["Intention", "Destinataire", "Idées", "Organisation", "Notes"],
  recit: [
    "Situation initiale",
    "Élément déclencheur",
    "Péripéties",
    "Dénouement",
    "Situation finale",
  ],
  opinion: [
    "Intro",
    "Affirmation 1",
    "Raison 1",
    "Preuve 1",
    "Affirmation 2",
    "Raison 2",
    "Preuve 2",
    "Conclusion",
  ],
};

export const ALL_GROUPS = "all";
export function audience(groups: Group[], group: string, student: string) {
  const selected = groups.filter(
    (g) => g.pupils.length && (group === ALL_GROUPS || g.id === group),
  );
  const unique = new Set(selected.flatMap((g) => g.pupils.map((p) => p.id)));
  return {
    count: student
      ? Number(group !== ALL_GROUPS && unique.has(student))
      : unique.size,
    groups: selected.length,
  };
}
