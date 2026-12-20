import test from "node:test";
import assert from "node:assert/strict";
import { resolveRole, sessionDecision, checkTeacherSession } from "../lib/authentication/teacher-policy.ts";
import { sendTeacherInvitation } from "../lib/authentication/teacher-invitation.ts";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Sql } from "postgres";

const active = { active: true, role: "teacher" as const, prior_session: false, idle: false };
const fakeUser = { auth: { getClaims: async () => ({ data: { claims: {
  role: "authenticated", sub: "user-id", session_id: "session-id", email: "TEST@example.invalid",
  user_metadata: { role: "admin" },
} } }) } } as unknown as SupabaseClient;

test("Le retrait prime sur la configuration et le rôle vient de la base", () => {
  assert.equal(resolveRole({role: "teacher", active: false}, "admin"), null);
  assert.equal(resolveRole(undefined, "teacher"), "teacher");
  assert.equal(resolveRole(undefined, null), null);
  assert.equal(resolveRole(active, "admin"), "teacher");
});

test("Aucun ancien appareil ne se reconnecte par simple réinvitation", () => {
  assert.equal(sessionDecision(undefined, "admin").error, "login-required");
  assert.equal(sessionDecision({...active, active:false}, "admin").error, "access-removed");
  assert.equal(sessionDecision({...active, prior_session:true}, "teacher").error, "access-removed");
  assert.equal(sessionDecision(active, null).role, "teacher");
});

test("La consultation passive ne renouvelle rien et une interaction ne ressuscite pas la session", async () => {
  let touches = 0;
  let idle = false;
  const sql = (async (parts: TemplateStringsArray) => {
    if (parts[0].includes("insert into")) touches++;
    return [{...active, idle}];
  }) as unknown as Sql;
  const access = await checkTeacherSession(fakeUser, false, sql);
  assert.equal(access.role, "teacher");
  assert.equal(touches, 0);
  await checkTeacherSession(fakeUser, true, sql);
  assert.equal(touches, 1);
  idle = true;
  assert.equal((await checkTeacherSession(fakeUser, true, sql)).error, "inactive");
  assert.equal(touches, 1);
});

test("Une invitation utilise le bon destinataire et la page de saisie sans toucher au compte admin", async () => {
  const calls: unknown[] = [];
  const mailer = { signInWithOtp: async (payload: unknown) => {
    calls.push(payload);
    return {data:{user:null,session:null},error:null};
  } };
  const result = await sendTeacherInvitation("prof@example.invalid","https://test.invalid",mailer);
  assert.equal(result,"sent");
  assert.deepEqual(calls,[{email:"prof@example.invalid",options:{
    shouldCreateUser:true, emailRedirectTo:"https://test.invalid/teacher/login?invitation=1",
  }}]);
});

test("Une panne de courriel ou une limite d’envoi ne produit pas de fausse confirmation", async () => {
  const failure = {signInWithOtp: async () => {throw Error("offline");}};
  assert.equal(await sendTeacherInvitation("prof@example.invalid","https://test.invalid",failure),"failed");
  const limited = {signInWithOtp: async () => ({error:{status:429}})} as unknown as Pick<SupabaseClient["auth"],"signInWithOtp">;
  assert.equal(await sendTeacherInvitation("prof@example.invalid","https://test.invalid",limited),"limited");
  assert.equal(await sendTeacherInvitation("prof@example.invalid","http://test.invalid",limited),"configuration");
});
