import { validLocalDraft, type Paper } from "../../lib/francais/model";
import type { LocalCopy, Device } from "../../lib/francais/autosave";

type Entry = {
  scope: string;
  writer: string;
  stamp: string;
  iv: Uint8Array<ArrayBuffer>;
  payload: ArrayBuffer;
};
let opening: Promise<IDBDatabase> | undefined;
function connect() {
  if (!opening)
    opening = new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("socrato-writing", 1);
      const timeout = window.setTimeout(
        () => reject(Error("Stockage indisponible")),
        4500,
      );
      request.onupgradeneeded = () => {
        const store = request.result.createObjectStore("drafts", {
          keyPath: ["scope", "writer"],
        });
        store.createIndex("scope", "scope");
      };
      request.onerror = request.onblocked = () =>
        reject(new Error("Stockage indisponible"));
      request.onsuccess = () => {
        window.clearTimeout(timeout);
        const db = request.result;
        db.onversionchange = () => {
          db.close();
          opening = undefined;
        };
        db.onclose = () => {
          opening = undefined;
        };
        resolve(db);
      };
    }).catch((e) => {
      opening = undefined;
      throw e;
    });
  return opening;
}
async function run<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
) {
  const db = await connect();
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction("drafts", mode);
    tx.onabort = () => reject(tx.error);
    const result = action(tx.objectStore("drafts"));
    tx.oncomplete = () => resolve(result.result);
  });
}

// A separate writer per tab avoids replacing an outstanding draft from a second tab.
// Only the authenticated editor receives the key. It is never written to IndexedDB.
export function deviceFor(paper: Pick<Paper, "id" | "student" | "deviceKey">): Device {
  const scope = JSON.stringify([paper.student, paper.id]);
  let secret: Promise<CryptoKey> | undefined;
  let writer = "";
  function key() {
    const material = paper.deviceKey;
    if (!material || !/^[a-f0-9]{64}$/i.test(material))
      throw Error("Clé de sauvegarde indisponible");
    return (secret ??= crypto.subtle.importKey(
      "raw",
      Uint8Array.from(material.match(/../g)!, (h) => parseInt(h, 16)),
      "AES-GCM",
      false,
      ["encrypt", "decrypt"],
    ));
  }
  const aad = (id: string) =>
    new TextEncoder().encode(JSON.stringify([scope, id]));
  return {
    async read() {
      const k = await key();
      const entries: Entry[] = await run("readonly", (s) =>
        s.index("scope").getAll(scope),
      );
      const results = await Promise.allSettled(
        entries.map(async (entry) => {
          const bytes = await crypto.subtle.decrypt(
            {
              name: "AES-GCM",
              iv: entry.iv,
              additionalData: aad(entry.writer),
            },
            k,
            entry.payload,
          );
          const copy: LocalCopy = JSON.parse(new TextDecoder().decode(bytes));
          if (
            !validLocalDraft(copy.draft) ||
            !Number.isFinite(copy.at) ||
            !copy.history.every((x) => validLocalDraft(x.draft))
          )
            throw Error("Brouillon invalide");
          return { ...copy, writer: entry.writer, stamp: entry.stamp };
        }),
      );
      return {
        copies: results.flatMap((x) =>
          x.status === "fulfilled" ? [x.value] : [],
        ),
        failed: results.some((x) => x.status === "rejected"),
      };
    },
    async put(copy) {
      const k = await key();
      writer ||= crypto.randomUUID();
      const id = copy.synced ? "synced" : writer;
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const payload = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv, additionalData: aad(id) },
        k,
        new TextEncoder().encode(JSON.stringify(copy)),
      );
      await run("readwrite", (s) => {
        if (copy.synced) s.delete([scope, writer]);
        return s.put({
          scope,
          writer: id,
          stamp: crypto.randomUUID(),
          iv,
          payload,
        });
      });
    },
    async remove(copy) {
      await run("readwrite", (s) => {
        const req = s.get([scope, copy.writer]);
        req.onsuccess = () => {
          if (req.result?.stamp === copy.stamp) s.delete([scope, copy.writer]);
        };
        return req;
      });
    },
    async clear() {
      await run("readwrite", (s) => {
        const request = s.index("scope").openKeyCursor(scope);
        request.onsuccess = () => {
          const cursor = request.result;
          if (cursor) {
            s.delete(cursor.primaryKey);
            cursor.continue();
          }
        };
        return request;
      });
    },
  };
}
