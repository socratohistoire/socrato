import type { Review } from "./model.ts";
import { roles, type Step, type Part, type Guidance } from "./revision.ts";
import { targets } from "./targets.ts";

export type ProjectedPoint = {
  part: number;
  section: number;
  id: string;
  label: string;
  status: Part["status"];
  hint: string;
};

// Conserver les indices de la copie, même si des points réussis sont masqués.
export function projectionPoints(review: Review | null, step: Step): ProjectedPoint[] {
  if (!review) return [];
  if (step === "language") {
    return review.marks.map((m, part) => ({
      section: 0, part, id: "l-"+part, hint: m.hint, status: "improve",
      label: m.criterion === 2 ? targets.V : m.criterion === 3 ? (m.punctuation ? targets.P : targets.S)
        : m.unit?.startsWith("G") ? targets.G : m.unit?.startsWith("U") ? targets.U : "Orthographe",
    }));
  }
  const sections = review.stages?.structure?.sections ?? [];
  return sections.flatMap((s, section) => s.parts.flatMap((p, part) =>
    p.status === "ok" ? [] : [{
      section, part, id: "s-"+section+"-"+part, hint: p.hint, status: p.status,
      label: s.kind === "argument" ? "Argument "+section+" · "+roles[p.role] : roles[p.role],
    }]
  )).sort((a,b) => priority[a.status] - priority[b.status]);
}
const priority = {improve:0, verify:1, advice:2, ok:3};

// Ne pas déduire une réussite d’une formulation conservée ou d’un simple clic.
export function classDiscussion(review:Review, options:Pick<Guidance,"structure"|"language">) {
  const content = options.structure ? projectionPoints(review,"structure") : [];
  const language = options.language ? projectionPoints(review,"language") : [];
  const focus = content.find(p=>p.status==="improve") ?? language[0] ?? content[0];
  const remaining = language.length + content.filter(p=>p.status==="improve").length;
  const checked = (options.structure && review.stages?.readings?.structure===2)
    || (options.language && review.stages?.readings?.language===2);
  const question = focus?.status==="verify" ? "Quelle source pourrions-nous consulter pour vérifier ce passage ?"
    : focus?.status==="advice" ? "Quel effet cette suggestion aurait-elle sur le lecteur ?"
    : focus && language.includes(focus) ? "Comment justifier notre choix dans ce passage ?"
    : focus ? "Quelle reformulation rendrait notre idée plus claire pour le lecteur ?"
    : checked ? "Quelle modification a le plus amélioré le texte ? Pourquoi ?"
    : "Quelle stratégie de relecture pourrions-nous réutiliser dans un autre texte ?";
  return {remaining, question, topic:focus?.label};
}
