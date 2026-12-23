import type { BackupState, Draft, Paper, Service, Snapshot } from "./model";

export type LocalCopy = Snapshot & {
  version: number;
  history: Snapshot[];
  synced: boolean;
};
export type Found = LocalCopy & { writer: string; stamp: string };
export type Device = {
  read(): Promise<{ copies: Found[]; failed: boolean }>;
  put(copy: LocalCopy): Promise<void>;
  remove(copy: Found): Promise<void>;
  clear(): Promise<void>;
};
export type Choice = Snapshot & {
  origin: "appareil" | "Socrato" | "historique";
  found?: Found;
};
export type Comparison = {
  kind: "recovery" | "conflict" | "history" | "submitted";
  choices: Choice[];
  unavailable?: boolean;
};
export const same = (a: Draft, b: Draft) =>
  a === b ||
  (a.text === b.text &&
    a.html === b.html &&
    a.plan.every((p, i) => p === b.plan[i]));
const nonempty = (d: Draft) => !!(d.text || d.plan.some(Boolean));
export function five(current: Draft, rows: Snapshot[]) {
  const unique: Snapshot[] = [];
  for (const x of [...rows].sort((a, b) => b.at - a.at)) {
    if (
      nonempty(x.draft) &&
      !same(current, x.draft) &&
      !unique.some((v) => same(v.draft, x.draft))
    )
      unique.push({ at: x.at, draft: x.draft });
    if (unique.length === 5) break;
  }
  return unique;
}
type Channel = Pick<Service, "save" | "backups">;
export type SaveView = {
  message: string;
  tone: "ok" | "busy" | "offline" | "error";
  retry: boolean;
  ready: boolean;
  blocked: boolean;
  dialog?: Comparison;
  closed: boolean;
};
export const starting: SaveView = {
  message: "Ouverture du brouillon…",
  tone: "busy",
  retry: false,
  ready: false,
  blocked: false,
  closed: false,
};

export class Autosave {
  private api: Channel;
  private device: Device;
  private notify: (view: SaveView) => void;
  private id: string;
  private pupil: string;
  version: number;
  current: Snapshot;
  private cloud: Snapshot;
  private previous: Snapshot[] = [];
  private checkpoint: Snapshot;
  private offline = false;
  private failure = "";
  private localError = false;
  private ready = false;
  private loadingHistory = false;
  private working = false;
  private reconnected = false;
  private closed = false;
  private uncertain = false;
  private conflict?: BackupState;
  private dialog?: Comparison;
  private candidates: Found[] = [];
  private localQueue = Promise.resolve();
  private network?: Promise<void>;
  private onDisk?: Draft;
  private scheduled?: Draft;
  private lastWrite = 0;
  private lastAttempt = 0;
  private lastPoint = 0;
  constructor(
    p: Pick<Paper, "id" | "student" | "version" | "submitted" | "savedAt">,
    initial: Draft,
    api: Channel,
    device: Device,
    notify: (view: SaveView) => void,
  ) {
    this.id = p.id;
    this.pupil = p.student;
    this.version = p.version;
    this.closed = p.submitted;
    this.cloud =
      this.current =
      this.checkpoint =
        { at: p.savedAt ?? Date.now(), draft: initial };
    this.api = api;
    this.device = device;
    this.notify = notify;
  }
  get submitted() {
    return this.closed;
  }
  get dirty() {
    return !same(this.current.draft, this.cloud.draft);
  }
  private emit() {
    const local = this.onDisk === this.current.draft;
    let message = "Toutes les modifications sont enregistrées",
      tone: SaveView["tone"] = "ok";
    if (this.closed) {
      message = "Texte remis";
    } else if (!this.ready) {
      message = starting.message;
      tone = "busy";
    } else if (this.conflict) {
      message = "Deux versions à comparer";
      tone = "error";
    } else if (this.uncertain) {
      message = "Remise à confirmer · Reconnexion nécessaire";
      tone = "error";
    } else if (this.failure) {
      message = this.failure;
      tone = "error";
    } else if (this.offline) {
      message = local
        ? "Hors connexion · Sauvegardé sur cet appareil"
        : this.localError
          ? "Hors connexion · Non enregistré, garde cette page ouverte"
          : "Hors connexion · Sauvegarde locale…";
      tone = this.localError ? "error" : "offline";
    } else if (this.working) {
      message = "Enregistrement…";
      tone = "busy";
    } else if (this.localError) {
      message = this.dirty
        ? "Sauvegarde locale indisponible · En attente du serveur"
        : "Sur Socrato · Sauvegarde locale indisponible";
      tone = "error";
    } else if (this.dirty) {
      message = local
        ? "Sur cet appareil · Synchronisation à venir"
        : "Enregistrement…";
      tone = "busy";
    } else if (this.reconnected) {
      message = "Connexion rétablie · Texte synchronisé";
    }
    this.notify({
      message,
      tone,
      ready: this.ready,
      closed: this.closed,
      blocked: !!this.conflict || this.uncertain,
      retry:
        !this.closed &&
        !!(this.offline || this.failure || this.localError || this.uncertain),
      dialog: this.dialog,
    });
  }
  async start() {
    if (this.closed) {
      await this.device.clear().catch(() => {});
      return;
    }
    try {
      const { copies, failed } = await this.device.read();
      this.localError = failed;
      for (const c of copies.sort((a, b) => b.at - a.at)) {
        if (c.synced && c.version !== this.version) continue;
        if (same(c.draft, this.cloud.draft)) {
          this.previous = five(this.current.draft, [
            ...this.previous,
            ...c.history,
          ]);
          if (c.synced) this.onDisk = this.current.draft;
          else await this.device.remove(c);
        } else if (!c.synced) this.candidates.push(c);
      }
      if (this.candidates.length)
        this.dialog = { kind: "recovery", choices: this.recovered() };
    } catch {
      this.localError = true;
    }
    this.ready = true;
    this.emit();
  }
  private recovered(): Choice[] {
    return this.candidates.map((found) => ({
      found,
      at: found.at,
      draft: found.draft,
      origin: "appareil",
    }));
  }
  private record(point: Snapshot) {
    this.previous = five(this.current.draft, [point, ...this.previous]);
  }
  edit(draft: Draft) {
    if (this.closed || !this.ready || this.conflict || this.uncertain) return;
    const wasDirty = this.dirty;
    if (!wasDirty) {
      this.lastAttempt = Date.now();
      this.lastPoint = Date.now();
    }
    const before = this.current;
    this.current = { draft, at: Date.now() };
    this.reconnected = false;
    if (
      !wasDirty ||
      (!draft.text && before.draft.text) ||
      (!nonempty(draft) && nonempty(before.draft))
    ) {
      this.checkpoint = before;
      this.record(before);
    } else if (before === this.checkpoint) {
      this.record(before);
    }
    if (Date.now() - this.lastWrite >= 1000) this.persist();
    this.emit();
  }
  // Serialize IndexedDB writes independently of a potentially stalled network.
  persist(force = false) {
    if (this.closed || !this.ready || this.dialog?.kind === "recovery")
      return this.localQueue;
    if (!force && this.scheduled === this.current.draft) return this.localQueue;
    if (!force && !this.dirty && !this.scheduled) return this.localQueue;
    const point = this.current;
    const copy: LocalCopy = {
      ...point,
      version: this.version,
      history: this.previous,
      synced: !this.dirty,
    };
    this.scheduled = point.draft;
    this.lastWrite = Date.now();
    this.localQueue = this.localQueue.then(async () => {
      if (this.closed) return;
      try {
        await this.device.put(copy);
        this.localError = false;
        this.onDisk = point.draft;
      } catch {
        this.localError = true;
        if (this.scheduled === point.draft) this.scheduled = undefined;
      }
      this.emit();
    });
    return this.localQueue;
  }
  tick() {
    if (!this.ready || this.closed || this.dialog || this.loadingHistory)
      return;
    const now = Date.now();
    if (this.dirty && now - this.lastPoint >= 10000) {
      this.record(this.checkpoint);
      this.checkpoint = this.current;
      this.lastPoint = now;
    }
    if (!this.localError || now - this.lastWrite >= 10000) this.persist();
    if (
      (this.dirty || this.uncertain || this.offline) &&
      !this.network &&
      !this.conflict &&
      now - this.lastAttempt >= 10000
    )
      void this.flush().catch(() => {});
  }
  connection(online: boolean) {
    if (!this.ready || this.closed) return;
    if (!online) {
      this.offline = true;
      this.persist(true);
      this.emit();
      return;
    }
    if (!this.conflict && !this.dialog && !this.loadingHistory)
      void this.flush().catch(() => {});
  }
  // Also used after a separate progress endpoint confirms completion.
  async finish() {
    this.closed = true;
    this.uncertain = false;
    this.failure = "";
    this.dialog = undefined;
    this.conflict = undefined;
    await this.localQueue;
    await this.device.clear().catch(() => {});
    this.emit();
  }
  private async reconcile(remote?: BackupState) {
    remote ??= await this.api.backups(this.id, this.pupil);
    this.uncertain = false;
    if (remote.submitted) {
      if (remote.draft && !same(remote.draft, this.current.draft)) {
        this.conflict = remote;
        this.dialog = {
          kind: "submitted",
          choices: [
            { draft: remote.draft, at: remote.savedAt, origin: "Socrato" },
          ],
        };
        this.emit();
      } else await this.finish();
      return;
    }
    const other = remote.draft;
    if (other && same(other, this.current.draft)) {
      this.version = remote.version;
      this.cloud = this.current;
      this.persist(true);
      return;
    }
    if (remote.version === this.version) return;
    this.conflict = remote;
    this.dialog = {
      kind: "conflict",
      choices: other
        ? [{ draft: other, at: remote.savedAt, origin: "Socrato" }]
        : [],
    };
    this.emit();
  }
  private async send(submit: boolean) {
    const point = this.current;
    this.lastAttempt = Date.now();
    this.working = true;
    this.failure = "";
    this.persist(submit || this.localError);
    this.emit();
    try {
      if (this.uncertain) {
        await this.reconcile();
        if (this.closed || this.conflict) return;
      }
      if (!submit && !this.dirty) {
        if (this.offline) await this.reconcile();
      } else {
        try {
          const version = await this.api.save(
            this.id,
            point.draft,
            this.version,
            submit,
            this.pupil,
          );
          this.version = version;
          const old = this.cloud;
          this.cloud = point;
          this.record(old);
          if (submit) {
            await this.finish();
            return;
          }
          this.persist(true);
        } catch (e) {
          const code = (e as { status?: number }).status;
          if (code === 409 || (submit && (!code || code >= 500))) {
            if (submit) this.uncertain = true;
            await this.reconcile();
            if (this.closed) return;
            if (submit && !this.conflict)
              throw Object.assign(
                Error("Remise non confirmée. Réessaie l’envoi."),
                { status: 400 },
              );
          } else throw e;
        }
      }
      this.reconnected = this.offline;
      this.offline = false;
    } catch (e) {
      const code = (e as { status?: number }).status;
      if (code && code < 500)
        this.failure =
          code === 403
            ? "Session ou accès à vérifier"
            : code === 413
              ? "Texte ou mise en forme trop volumineux pour Socrato"
              : "Sauvegarde refusée · Vérifie le texte";
      else this.offline = true;
      throw Error(
        this.failure || "Socrato est injoignable. Garde cette page ouverte.",
      );
    } finally {
      this.working = false;
      this.emit();
    }
  }
  async flush(submit = false) {
    while (this.network) await this.network.catch(() => {});
    if (this.closed) return;
    if (!this.ready || this.dialog || this.conflict || this.loadingHistory)
      throw Error("Compare les versions avant de continuer.");
    if (submit && this.offline) {
      await this.persist(true);
      throw Error(
        "Connexion nécessaire pour remettre ton texte. Tu peux continuer à écrire.",
      );
    }
    this.network = this.send(submit);
    try {
      await this.network;
    } finally {
      this.network = undefined;
    }
    if (this.conflict || (this.dirty && submit))
      throw Error("Compare les versions avant de continuer.");
  }
  async history() {
    while (this.network) await this.network.catch(() => {});
    if (this.closed || this.dialog) return;
    let unavailable = false;
    // Suspend periodic writes until the comparison closes.
    this.loadingHistory = true;
    try {
      if (this.offline) throw Error("Hors connexion");
      const state = await this.api.backups(this.id, this.pupil);
      if (state.submitted || state.version !== this.version) {
        await this.reconcile(state);
        if (this.conflict || this.closed) return;
      }
      this.previous = five(this.current.draft, [
        ...this.previous,
        ...state.history,
      ]);
    } catch {
      unavailable = true;
    } finally {
      this.loadingHistory = false;
    }
    this.dialog = {
      kind: "history",
      unavailable,
      choices: [
        ...this.recovered(),
        ...this.previous.map((x) => ({ ...x, origin: "historique" as const })),
      ],
    };
    this.emit();
  }
  choose(choice?: Choice) {
    const old = this.current;
    const recovering = this.dialog?.kind === "recovery";
    if (this.conflict?.submitted && this.conflict.draft) {
      this.cloud = this.current = {
        draft: this.conflict.draft,
        at: this.conflict.savedAt,
      };
      void this.finish();
      return this.current.draft;
    }
    if (this.conflict) {
      this.version = this.conflict.version;
      if (this.conflict.draft)
        this.cloud = { draft: this.conflict.draft, at: this.conflict.savedAt };
      this.conflict = undefined;
    }
    this.dialog = undefined;
    if (choice) {
      if (choice.found)
        this.previous = five(choice.draft, [
          ...choice.found.history,
          ...this.previous,
        ]);
      this.edit(choice.draft);
      this.record(old);
    }
    this.record(this.cloud);
    if (choice?.found || recovering) {
      const resolved = choice?.found
        ? [choice.found]
        : this.candidates.slice(0, 5);
      // Keeping the server version leaves the local alternative in the five
      // checkpoints. Do not discard the old record before the new one commits.
      if (!choice) for (const f of resolved) this.record(f);
      this.candidates = this.candidates.filter((x) => !resolved.includes(x));
      const retained = resolved.filter(
        (f) =>
          choice?.found === f ||
          this.previous.some((x) => same(f.draft, x.draft)),
      );
      void this.persist(true).then(() => {
        if (!this.localError)
          for (const f of retained) void this.device.remove(f).catch(() => {});
      });
    } else if (choice || this.dirty) this.persist(true);
    this.emit();
    if (this.dirty) void this.flush().catch(() => {});
    return this.current.draft;
  }
}
