import { test } from "node:test";
import assert from "node:assert/strict";
import {
  Autosave,
  five,
  starting,
  type Device,
  type Found,
  type SaveView,
} from "../lib/francais/autosave.ts";
import {
  type Paper,
  type Draft,
  type BackupState,
} from "../lib/francais/model.ts";
const draft = (text: string): Draft => ({
  text,
  html: "<b>" + text + "</b>",
  plan: [text, ...Array(7).fill("")],
});
const paper: Paper = {
  id: "t",
  title: "Démo",
  instructions: "Écris.",
  kind: "sommative",
  genre: "opinion",
  pdf: false,
  student: "a",
  version: 1,
  reviewed: false,
  approved: false,
  submitted: false,
  draft: draft("début"),
  review: null,
};
function fixture(found: Found[] = []) {
  let offline = false,
    loseReply = false,
    view: SaveView = starting,
    cleared = false;
  const cloud: BackupState = {
    version: 1,
    submitted: false,
    draft: paper.draft,
    savedAt: 1,
    history: [],
  };
  let pending = found;
  const storage: Device = {
    async read() {
      return { copies: pending, failed: false };
    },
    async put(value) {
      pending = [
        ...pending.filter((x) => x.writer !== "session"),
        { ...value, writer: "session", stamp: "abc" },
      ];
    },
    async remove(saved) {
      pending = pending.filter((x) => x !== saved);
    },
    async clear() {
      cleared = true;
      pending = [];
    },
  };
  const api = {
    async backups() {
      if (offline) throw Error();
      return structuredClone(cloud);
    },
    async save(
      id: string,
      d: Draft,
      v: number,
      submit: boolean,
      pupil: string,
    ) {
      assert.equal(pupil, "a");
      assert.equal(id, "t");
      if (offline) throw Error("panne");
      if (cloud.submitted || cloud.version !== v)
        throw Object.assign(Error("conflict"), { status: 409 });
      if (cloud.draft)
        cloud.history.unshift({ draft: cloud.draft, at: cloud.savedAt });
      cloud.draft = d;
      cloud.version++;
      cloud.submitted = submit;
      cloud.savedAt = Date.now();
      if (loseReply) {
        loseReply = false;
        throw Error("réponse perdue");
      }
      return cloud.version;
    },
  };
  const controller = new Autosave(paper, paper.draft!, api, storage, (v) => {
    view = v;
  });
  return {
    controller,
    storage,
    api,
    cloud,
    view: () => view,
    cleared: () => cleared,
    copies: () => pending,
    disconnect: () => {
      offline = true;
      controller.connection(false);
    },
    connect: () => {
      offline = false;
      controller.connection(true);
    },
    drop: () => {
      loseReply = true;
    },
  };
}
test("Hors connexion, le texte, le plan et la mise en forme restent disponibles. Le retour du réseau synchronise.", async () => {
  const f = fixture(),
    c = f.controller;
  await c.start();
  f.disconnect();
  c.edit(draft("sans Internet"));
  await c.persist();
  await assert.rejects(c.flush());
  assert.deepEqual(f.copies()[0].draft, draft("sans Internet"));
  assert.equal(f.view().tone, "offline");
  assert.equal(f.cloud.draft?.text, "début");
  f.connect();
  await c.flush();
  assert.equal(c.dirty, false);
  assert.deepEqual(f.cloud.draft, draft("sans Internet"));
  assert.equal(f.cloud.version, 2);
});
test("Récupération explicite après fermeture, sans écraser la copie du serveur à l’ouverture", async () => {
  const a = fixture();
  await a.controller.start();
  a.disconnect();
  a.controller.edit(draft("après"));
  await a.controller.persist();
  const b = fixture(a.copies());
  await b.controller.start();
  assert.equal(b.view().dialog?.kind, "recovery");
  assert.equal(b.cloud.version, 1);
  const chosen = b.view().dialog!.choices[0];
  b.controller.choose(chosen);
  await b.controller.flush();
  assert.deepEqual(b.cloud.draft, draft("après"));
});
test("Deux appareils ne s’écrasent pas. Choisir le serveur conserve la version locale dans l’historique.", async () => {
  const f = fixture(),
    c = f.controller;
  await c.start();
  f.cloud.draft = draft("PC");
  f.cloud.version++;
  c.edit(draft("Chromebook"));
  await assert.rejects(c.flush());
  assert.equal(f.view().dialog?.kind, "conflict");
  assert.equal(f.cloud.draft.text, "PC");
  c.choose(f.view().dialog!.choices[0]);
  assert.equal(c.current.draft.text, "PC");
  await c.history();
  assert.ok(
    f.view().dialog?.choices.some((x) => x.draft.text === "Chromebook"),
  );
});
test("Cinq versions distinctes au plus et restauration réversible", async () => {
  const f = fixture(),
    c = f.controller;
  await c.start();
  for (let i = 0; i < 8; i++) {
    c.edit(draft("texte " + i));
    await c.flush();
  }
  await c.history();
  const all = f.view().dialog!.choices;
  assert.equal(all.length, 5);
  assert.equal(five(c.current.draft, [...all, ...all]).length, 5);
  c.choose(all[2]);
  await c.flush();
  assert.deepEqual(f.cloud.draft, all[2].draft);
  assert.equal(f.cloud.history[0].draft.text, "texte 7");
});
test("Aucune remise automatique après une panne et nettoyage seulement après confirmation", async () => {
  const f = fixture(),
    c = f.controller;
  await c.start();
  c.edit(draft("texte final"));
  f.disconnect();
  await assert.rejects(c.flush(true));
  assert.equal(f.cleared(), false);
  assert.equal(f.view().closed, false);
  f.connect();
  await c.flush();
  assert.equal(f.cloud.submitted, false);
  f.drop();
  await c.flush(true);
  assert.equal(f.cloud.submitted, true);
  assert.equal(f.cleared(), true);
  assert.equal(f.view().closed, true);
});
test("Une réponse perdue après sauvegarde ne provoque pas de doublon", async () => {
  const f = fixture(),
    c = f.controller;
  await c.start();
  c.edit(draft("unique"));
  f.drop();
  await assert.rejects(c.flush());
  await c.flush();
  assert.equal(f.cloud.version, 2);
  assert.equal(c.dirty, false);
  assert.equal(f.view().dialog, undefined);
});
test("Stockage local bloqué, la sauvegarde serveur demeure possible", async () => {
  const f = fixture();
  f.storage.read = async () => {
    throw Error();
  };
  f.storage.put = async () => {
    throw Error();
  };
  await f.controller.start();
  f.controller.edit(draft("PC"));
  await f.controller.flush();
  await f.controller.persist();
  assert.equal(f.cloud.draft?.text, "PC");
  assert.match(f.view().message, /locale indisponible/);
});
test("Un retour de requête lente ne remplace pas des modifications plus récentes", async () => {
  const f = fixture(),
    c = f.controller;
  await c.start();
  const orig = f.api.save;
  let finish!: () => void;
  const slow = new Promise<void>((res) => (finish = res));
  f.api.save = async (...args) => {
    await slow;
    return orig(...args);
  };
  c.edit(draft("un"));
  const first = c.flush();
  c.edit(draft("deux"));
  finish();
  await first;
  assert.equal(c.dirty, true);
  await c.persist();
  assert.equal(f.copies()[0].draft.text, "deux");
  await c.flush();
  assert.equal(f.cloud.draft?.text, "deux");
});
test("Le brouillon reste modifiable après une tentative de remise hors ligne", async () => {
  const f = fixture();
  const c = f.controller;
  await c.start();
  c.edit(draft("A"));
  f.disconnect();
  await assert.rejects(c.flush(true), /Connexion nécessaire/);
  assert.equal(f.view().blocked, false);
  c.edit(draft("B"));
  await c.persist();
  assert.equal(f.copies()[0].draft.text, "B");
  f.connect();
  await c.flush();
  assert.equal(f.cloud.draft?.text, "B");
  assert.equal(f.cloud.submitted, false);
});
test("Une remise déjà effectuée ailleurs est présentée avant de retirer le brouillon divergent", async () => {
  const f = fixture();
  const c = f.controller;
  await c.start();
  c.edit(draft("A"));
  f.cloud.submitted = true;
  f.cloud.version++;
  await assert.rejects(c.flush());
  assert.equal(f.view().dialog?.kind, "submitted");
  assert.equal(f.cleared(), false);
  const restored = c.choose(f.view().dialog?.choices[0]);
  assert.equal(restored.text, "début");
  assert.equal(c.submitted, true);
});
test("Pendant une frappe continue, enregistrement local à une seconde et serveur à dix secondes", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: 100000 });
  const f = fixture();
  const c = f.controller;
  await c.start();
  for (let sec = 0; sec < 10; sec++) {
    c.edit(draft(String(sec)));
    c.tick();
    await c.persist();
    assert.equal(f.copies()[0].draft.text, String(sec));
    assert.equal(f.cloud.version, 1);
    t.mock.timers.tick(1000);
  }
  c.edit(draft("10"));
  c.tick();
  await Promise.resolve();
  assert.equal(f.cloud.version, 2);
  assert.equal(f.cloud.draft?.text, "10");
});
test("La suppression du texte entier reste réversible, même avec un plan rempli et hors connexion", async () => {
  const f = fixture(),
    c = f.controller;
  await c.start();
  f.disconnect();
  c.edit(draft("texte à récupérer"));
  c.edit({ ...draft(""), plan: draft("plan conservé").plan });
  await c.history();
  assert.ok(
    f.view().dialog?.choices.some((x) => x.draft.text === "texte à récupérer"),
  );
});
test("Garder la version de Socrato ne détruit pas le brouillon récupéré", async () => {
  const f = fixture([
    {
      writer: "autre",
      stamp: "1",
      version: 1,
      draft: draft("brouillon non envoyé"),
      at: 3,
      synced: false,
      history: [],
    },
  ]);
  const c = f.controller;
  await c.start();
  c.choose();
  await c.persist();
  await c.history();
  assert.equal(f.cloud.version, 1);
  assert.ok(
    f
      .view()
      .dialog?.choices.some((x) => x.draft.text === "brouillon non envoyé"),
  );
});
