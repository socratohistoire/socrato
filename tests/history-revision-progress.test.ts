import { test } from "node:test";
import assert from "node:assert/strict";
import { revisionBank } from "../lib/history-revisions/bank.ts";
import { buildQuiz } from "../lib/history-revisions/exercise.ts";
import { restoreStep, type RevisionStep } from "../lib/history-revisions/progress.ts";
import { nextRevision, pendingRevisions, prioritizeDashboardActivities, revisionStatus, reportDate } from "../lib/student-dashboard/selection.ts";
import { createDemoStudentDashboard } from "../lib/student-dashboard/demo-provider.ts";

const items = revisionBank.slice(0,3);
function ready(n:number):RevisionStep {
  const rs = items.slice(0,n);
  return {
    stage:1,current:n-1,slots:rs.map(r=>r.answers.map(a=>r.words.indexOf(a))),
    completed:rs.map((_,i)=>i),offset:0,choices:[],first:[],retries:rs.map(()=>[]),selection:[],
  };
}

test("Le suivi reprend les mots et les choix incomplets, sans valider prématurément",()=>{
  const step=ready(2);
  step.stage=0;
  step.completed=[0];
  step.slots[1][2]=-1;
  const rs=items.slice(0,2);
  const resumed=restoreStep(rs,step)!;
  assert.equal(resumed.finished,false);
  assert.deepEqual(resumed.words[0],rs[0].answers);
  assert.equal(resumed.words[1][2],"");
  assert.equal(restoreStep(rs,{...step,completed:[0,1]}),undefined);
  assert.equal(restoreStep(rs,{...step,stage:1}),undefined);
  assert.deepEqual(restoreStep(rs,{...ready(2),choices:[-1,0,2]})?.step.choices,[-1,0,2]);
});

test("Une à trois précisions, résultat final après la dernière reprise seulement",()=>{
  for (const n of [1,2,3]) {
    const rs=items.slice(0,n);
    const first=buildQuiz(rs).map(q=>q.answer);
    const step={...ready(n),stage:2,first};
    assert.equal(restoreStep(rs,step)?.finished,true);
    for(let i=0;i<n;i++) first[i]=(first[i]+1)%4;
    for(let i=0;i<n;i++) {
      assert.equal(restoreStep(rs,step)?.finished,false);
      assert.equal(restoreStep(rs,{...step,selection:[i],current:0,stage:1})?.targets[0],rs[i]);
      step.retries[i]=[0,1,2];
    }
    assert.equal(restoreStep(rs,step)?.finished,true);
    assert.equal(restoreStep(rs,step)?.history.length,3*n);
    assert.equal(restoreStep(rs,{...step,current:n}),undefined);
  }
});

test("L’activité récemment assignée passe devant une reprise et les archives restent distinctes",()=>{
  const base=createDemoStudentDashboard().activities[0];
  const recent={...base,id:"new",isRecent:true,origin:"teacher_assigned",activityStatus:"not_started"} as const;
  const ongoing={...recent,id:"started",isRecent:false,activityStatus:"in_progress"} as const;
  const older={...recent,id:"older",isRecent:false};
  const past={...recent,id:"past",activityStatus:"completed",revisionTitles:["Westminster"]} as const;
  const suggested={...past,revisionTitles:[...past.revisionTitles]};
  const started={...suggested,id:"a",revisionSave:{key:"a",finished:false,updated:1,step:ready(1)}};
  const done={...started,id:"b",revisionSave:{...started.revisionSave,finished:true}};
  assert.deepEqual(prioritizeDashboardActivities([done,recent,older,ongoing]),[recent,ongoing,older,done]);
  assert.deepEqual([suggested,started,done].map(revisionStatus),["suggested","started","done"]);
  assert.equal(nextRevision([suggested,done,started]),started);
  assert.equal(nextRevision([done]),undefined);
  assert.deepEqual(pendingRevisions([suggested,done,started]),[started,suggested]);
  assert.deepEqual(pendingRevisions([suggested,done,started],started.id),[suggested]);
  assert.deepEqual(pendingRevisions([recent,done,ongoing]),[]);
  assert.equal(reportDate("2026-12-13T02:00:00Z"),"12 décembre 2026");
});
