import type { Service } from "../../lib/francais/model";
async function request<T>(body: object): Promise<T> {
  const upload = body instanceof FormData;
  const response = await fetch("/api/francais", {
    method: "POST",
    headers: upload
      ? { "x-socrato-writing": "1" }
      : { "x-socrato-writing": "1", "Content-Type": "application/json" },
    body: upload ? body : JSON.stringify(body),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || result === null)
    throw new Error(
      result?.error || "Impossible de joindre Socrato. Réessayez.",
    );
  return result;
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
  save: (id, draft, version, submit) =>
    request({ id, draft, version, action: submit ? "submit" : "save" }),
  correct: (id, student, version) =>
    request({ id, student, version, action: "correct" }),
  approve: (id, student, version, review) =>
    request({ id, student, version, review, action: "approve" }),
  pdf: (id) => "/api/francais?pdf=" + encodeURIComponent(id),
};
