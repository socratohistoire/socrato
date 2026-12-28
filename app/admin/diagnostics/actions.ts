"use server";

import { requireAdminActor } from "@/lib/authentication/teacher-access";
import { getSocratoDatabase } from "@/lib/server/database";
import { validVerdict, type Diagnostic, type Verdict } from "@/lib/history-diagnostics/diagnosis";
import { notions, rubric } from "@/lib/history-diagnostics/rubrics";
import { createCatalogLearningSessionQuestions } from "@/lib/student-learning-session/demo-provider";
import { createPedagogicalQuestionDefinition } from "@/lib/pedagogical-session-engine/question-context";
import { createConfiguredOpenAIPedagogicalAnalyzer } from "@/lib/pedagogical-session-engine/openai-analyzer";

export async function setActive(enabled:boolean) {
  const actor = await requireAdminActor();
  if (typeof enabled !== "boolean") return false;
  const sql = getSocratoDatabase();
  if (enabled) await sql`insert into socrato.diagnostic_pilots(teacher_id)
    values (${actor.id}) on conflict do nothing`;
  else await sql`delete from socrato.diagnostic_pilots where teacher_id=${actor.id}`;
  return true;
}

export async function saveVerdict(id:string, verdict:Verdict, previous?:Verdict) {
  const actor = await requireAdminActor();
  if (typeof id !== "string" || !/^[a-f0-9-]{36}$/.test(id)) return false;
  const sql = getSocratoDatabase();
  const [row] = await sql<{diagnostic:Diagnostic}[]>`select o.diagnostic from socrato.diagnostic_observations o
    join socrato.activities a on a.id=o.activity_id where o.id=${id} and a.teacher_id=${actor.id}`;
  if (!row || !validVerdict(verdict,row.diagnostic)) return false;
  const result = await sql`update socrato.diagnostic_observations o set verdict=${sql.json(verdict)},reviewed_at=now()
    from socrato.activities a where a.id=o.activity_id and a.teacher_id=${actor.id} and o.id=${id}
    and o.verdict is not distinct from ${previous ? sql.json(previous) : null}::jsonb returning o.id`;
  return result.length === 1;
}

// Essai volontaire sur une réponse fictive, isolé des séances et de la progression.
export async function tryResponse(id:string, answer:string) {
  await requireAdminActor();
  if (typeof id !== "string" || typeof answer !== "string" || !answer.trim() || answer.length>2000 ||
    process.env.SOCRATO_PEDAGOGICAL_ANALYZER !== "openai") return null;
  const grid = rubric(id);
  if (!grid) return null;
  const catalog = createCatalogLearningSessionQuestions([id]);
  if (!catalog.questions.length) return null;
  const q = createPedagogicalQuestionDefinition(catalog.questions[0],grid.notion,notions[grid.notion],catalog.documents);
  let result:Diagnostic | undefined;
  await createConfiguredOpenAIPedagogicalAnalyzer().analyze({
    sessionId:"diagnostic-preview",activityId:"diagnostic-preview",questionId:id,notionId:grid.notion,
    primaryOperationId:q.primaryOperationId,operationIds:q.operationIds,historicalKnowledgeIds:q.historicalKnowledgeIds,
    documentIds:q.documentIds,attemptNumber:1,hintLevel:0,content:answer,
  },q,undefined,d=>{result=d;});
  return result ?? null;
}
