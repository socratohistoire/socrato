import type { Service } from "../../lib/francais/model";
const studentEndpoint = "/eleve/francais/api";
async function request<T>(body: object, endpoint = "/api/francais"): Promise<T> {
  const upload = body instanceof FormData;
  const controller = new AbortController();
  const timeout = window.setTimeout(
    () => controller.abort(),
    upload
      ? 60000
      : "action" in body && body.action === "correct"
        ? 90000
        : 15000,
  );
  try {
    const response = await fetch(endpoint, {
      signal: controller.signal,
      method: "POST",
      headers: upload
        ? { "x-socrato-writing": "1" }
        : { "x-socrato-writing": "1", "Content-Type": "application/json" },
      body: upload ? body : JSON.stringify(body),
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || result === null)
      throw Object.assign(
        new Error(result?.error || "Impossible de joindre Socrato. Réessayez."),
        { status: response.status },
      );
    return result;
  } finally {
    window.clearTimeout(timeout);
  }
}
export const service: Service = {
  refresh: () => request({ action: "refresh" }),
  assign(input) {
    const data = new FormData();
    for (const [k, v] of Object.entries(input))
      if (v !== undefined) data.append(k, v);
    return request(data);
  },
  read: (id, student) => request({ id, student, action: "read" }),
  backups: (id, pupil) => request({ action: "backups", id, pupil }, studentEndpoint),
  save: (id, draft, version, submit, pupil) =>
    request({ id, draft, version, pupil, action: submit ? "submit" : "save" }, studentEndpoint),
  correct: (id, student, version, pupil) =>
    request({ id, student, version, pupil, action: "correct" }, student ? undefined : studentEndpoint),
  approve: (id, student, version, review) =>
    request({ id, student, version, review, action: "approve" }),
  pdf: (id) => studentEndpoint + "?pdf=" + encodeURIComponent(id),
};
