import { rubric, type Notion } from "./rubrics.ts";

export const levels = { independent: "Réussi sans aide", guided: "Réussi avec aide", partial: "Partiel", error: "Erreur repérée", unknown: "Indéterminé" };
export const contexts = { none: "Aucun indice particulier", task: "Lecture de la consigne", source: "Lecture du document", unclear: "Réponse ambiguë" };
export type Level = keyof typeof levels;
export type Context = keyof typeof contexts;
export type Decision = { facts: Level[]; reasoning: Level; context: Context };
export type Verdict = Decision & { note: string };
export type Diagnostic = {
  questionId: string; notion: Notion; question: string; operation: string; answer: string;
  parts: { topic: string; criterion: string; hint: string; quote: string }[];
  reasoningQuote: string; contextQuote: string; attempt: number; helped: boolean;
  decision: Decision;
};
export type Entry = { id: string; diagnostic: Diagnostic; verdict?: Verdict; date?: string; history?: string[] };

const codes = ["correct","partial","error","unknown"];
const quote = { type: "string", maxLength: 230 };
const assessment = { type: "string", enum: codes };
export const diagnosticSchema = {
  type: "object", additionalProperties: false,
  required: ["facts","reasoning","reasoningQuote","independentIssue","context","contextQuote"],
  properties: {
    facts: { type: "array", maxItems: 4, items: {
      type: "object", additionalProperties: false, required: ["number","status","quote"],
      properties: { number: { type: "integer", minimum: 1, maximum: 4 }, status: assessment, quote },
    } },
    reasoning: assessment, reasoningQuote: quote, independentIssue:{type:"boolean"}, context: { type: "string", enum: Object.keys(contexts) }, contextQuote: quote,
  },
};
export const diagnosticInstructions = `
Dans diagnostic seulement, observe séparément les faits et l’opération intellectuelle dans la dernière réponse. Ne change ni la correction, ni ses exigences. Pour facts, une entrée par numéro de elements. Évalue uniquement le contenu historique mobilisé pour cet élément, même si le lien est incomplet. Pour reasoning, évalue la démarche demandée indépendamment d’une prémisse erronée. correct = démonstration suffisante, partial = début juste mais incomplet, error = contradiction explicite, unknown = absent, ambigu, non isolable ou insuffisant. Un fait absent n’est pas faux. Si le fait et l’opération ne sont pas dissociables, réserve le verdict sur l’opération. Si l’on remplaçait le fait faux par le fait juste, le raisonnement serait-il encore en défaut ? independentIssue=true uniquement pour une erreur de démarche distincte, appuyée par une autre proposition de la réponse. Un lieu d’échange erroné qui fausse la conclusion sur le marché intérieur ne suffit pas à invalider la causalité. N’infère pas une difficulté de lecture d’un simple oubli. context=task si la réponse montre une autre compréhension de la consigne, source pour une lecture fautive d’un document, unclear si ambigu, none sinon. Cite un passage exact du dernier message pour chaque jugement, chaîne vide si indéterminé ou aucun indice. Ne reprends jamais la consigne ou une réponse antérieure comme preuve. En cas de confusion de consigne, la relance peut inviter à reformuler la tâche, sans révéler la réponse.`;

type Input = Pick<Diagnostic,"questionId"|"question"|"operation"|"answer"|"attempt"|"helped">;
export function diagnose(input: Input, raw: unknown, uncertain = false): Diagnostic | undefined {
  const grid = rubric(input.questionId);
  if (!grid) return;
  const data = raw as { facts?: {number:number; status:string; quote:string}[]; reasoning?:string; reasoningQuote?:string; independentIssue?:boolean; context?:Context; contextQuote?:string } | undefined;
  const exact = (value: unknown) => !uncertain && typeof value === "string" && value.trim().length > 1
    && value.length <= 230 && input.answer.includes(value.trim()) ? value.trim() : "";
  const contextQuote = exact(data?.contextQuote);
  const context = uncertain ? "unclear" : contextQuote && data?.context && Object.hasOwn(contexts,data.context) ? data.context : "none";
  const level = (status: unknown, proof: string): Level => {
    if (!proof || context === "unclear") return "unknown";
    if (status === "correct") return input.helped ? "guided" : "independent";
    if (status !== "partial" && status !== "error") return "unknown";
    // Ne pas pénaliser deux fois une mauvaise lecture.
    return context === "none" ? status : "unknown";
  };
  const facts: Level[] = [];
  const parts = grid.parts.map((part,i) => {
    const matches = Array.isArray(data?.facts) ? data.facts.filter(f=>f?.number === i+1) : [];
    const found = matches.length === 1 ? matches[0] : undefined;
    const proof = exact(found?.quote);
    facts.push(level(found?.status,proof));
    return {...part,quote:proof};
  });
  let reasoningQuote = exact(data?.reasoningQuote);
  let reasoning = level(data?.reasoning,reasoningQuote);
  if (difficult(reasoning) && facts.some(difficult)) {
    const distinct = data?.independentIssue && parts.every((p,i)=>{
      if (!difficult(facts[i])) return true;
      const index = input.answer.indexOf(p.quote);
      const start = input.answer.indexOf(reasoningQuote);
      return start >= index+p.quote.length || index >= start+reasoningQuote.length;
    });
    if (!distinct) {
      reasoning = "unknown";
      reasoningQuote = "";
    }
  }
  return { ...input, parts, notion:grid.notion, contextQuote, reasoningQuote,
    decision: {facts, reasoning, context} };
}

export const difficult = (v:Level) => v === "error" || v === "partial";
export function advice(d: Diagnostic, decision = d.decision) {
  const fact = decision.facts.findIndex(difficult);
  const op = difficult(decision.reasoning);
  if (decision.context === "task") return ["Vérifier la consigne", "Dans tes mots, qu’est-ce que tu dois trouver dans cette question ?"];
  if (decision.context === "source") return ["Revoir le document", "Quel passage ou quel chiffre te permet de le dire ?"];
  if (decision.context === "unclear") return ["Demander une précision", "Peux-tu préciser ton idée dans tes mots ?"];
  if (fact >= 0) return [op ? "Connaissances et opération" : "Connaissance à vérifier", d.parts[fact].hint];
  if (op) return ["Opération à travailler", d.operation + " · Reprendre le raisonnement avec des faits déjà établis."];
  if (decision.facts.includes("unknown") || decision.reasoning === "unknown") return ["À préciser", "Les indices ne suffisent pas pour conclure sur les deux dimensions."];
  return [d.helped ? "Réussite accompagnée" : "Réussite autonome", d.helped ? "Proposer une autre question sans indice." : "Aucune révision ciblée pour cette réponse."];
}

export function validVerdict(v: Verdict, d: Diagnostic) {
  return !!v && typeof v.note === "string" && v.note.length <= 500 && typeof v.context==="string" && Object.hasOwn(contexts,v.context)
    && Array.isArray(v.facts) && v.facts.length === d.parts.length
    && [...v.facts,v.reasoning].every(l=>typeof l === "string" && Object.hasOwn(levels,l));
}

// Conserver la dernière observation exploitable par question, tous essais et
// activités confondus. Une réussite autonome peut lever une alerte antérieure.
export function historyFor(current: Diagnostic, chronological: Entry[]) {
  const tracks = [...new Set(current.parts.map(p=>p.topic)), current.operation];
  return tracks.flatMap(label => {
    const observed = new Map<string,Level>();
    for (const row of chronological) {
      const d = row.diagnostic, v = row.verdict ?? d.decision;
      const scores = d.operation === label ? [v.reasoning] : d.parts.flatMap((p,i)=>p.topic===label && d.notion===current.notion ? [v.facts[i]] : []);
      const score = scores.find(difficult) ?? scores.find(s=>s!=="unknown");
      if (score) observed.set(d.questionId,score);
    }
    const values = [...observed.values()];
    const errors = values.filter(difficult).length;
    if (!values.length) return [];
    const status = errors >= 2 ? "difficulté récurrente" : errors ? "à confirmer" : "aucune difficulté repérée";
    return [label + " · " + status + " (" + errors + "/" + values.length + " question" + (values.length > 1 ? "s" : "") + ")"];
  });
}
