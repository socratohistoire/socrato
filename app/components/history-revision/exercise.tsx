"use client";

import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { latestSave, restoreStep, type RevisionSave, type RevisionStep } from "@/lib/history-revisions/progress";
import { Fragment, useEffect, useRef, useState, type PointerEvent } from "react";
import { ThemeToggle } from "@/app/eleve/tableau-de-bord/theme-toggle";
import { readingNotes, type VocabularyNote } from "@/lib/history-revisions/vocabulary";
import type { Revision } from "@/lib/history-revisions/bank";
import { buildQuiz, checkText, gradeQuiz, nearestSlot, nextTextIndex, placeWord, pageSize, quizPage, revisionsToRetry, textsBeforeRetry, scoresByRevision } from "@/lib/history-revisions/exercise";
import s from "./exercise.module.css";

type Answered = ReturnType<typeof buildQuiz>[number] & { choice: number };

function focusTop() {
  requestAnimationFrame(() => {
    window.scrollTo(0,0);
    document.getElementById("revision-title")?.focus({preventScroll:true});
  });
}

function Photo({revision}: {revision: Revision}) {
  if (!revision.photo) return null;
  return <span aria-hidden="true" className={s.art} data-art={revision.id}>
    <Image src={revision.photo.src} alt="" fill unoptimized/>
  </span>;
}

type ExerciseProps = {
  revisions: Revision[];
  returnTo?: string;
  storageKey?: string;
  saved?: RevisionSave;
  saveAction?: (save: RevisionSave) => Promise<boolean>;
};

export function RevisionExercise(props: ExerciseProps) {
  const {storageKey,saved} = props;
  const [loaded,setLoaded] = useState<{save?:RevisionSave} | null>(storageKey ? null : {});
  useEffect(()=>{
    if (storageKey) void Promise.resolve().then(()=>setLoaded({save:latestSave(storageKey,saved)}));
  },[storageKey,saved]);
  if (!loaded) return <main className={s.page} aria-busy="true">Préparation de ta révision…</main>;
  return <Exercise {...props} saved={loaded.save}/>;
}

function Exercise({ revisions: original, returnTo, storageKey, saved, saveAction }: ExerciseProps) {
  const [resume] = useState(()=>restoreStep(original,saved?.step));
  const [selection,setSelection] = useState<Revision[] | null>(resume?.targets.length ? resume.targets : null);
  const revisions = selection ?? original;
  const combined = revisions.length > 1;
  const [current, setCurrent] = useState(resume?.step.current ?? 0);
  const [words, setWords] = useState(()=>resume?.words ?? original.map(r=>r.answers.map(()=>"")));
  const [stage,setStage] = useState(resume?.step.stage ?? 0);
  const [choices,setChoices] = useState<number[]>(()=>resume?.step.choices.reduce<number[]>((a,v,i)=>{
    if (v>=0) a[i]=v;
    return a;
  },[]) ?? []);
  const [completed,setCompleted] = useState<string[]>(resume?.completed ?? []);
  const [offset,setOffset] = useState(resume?.step.offset ?? 0);
  const [history,setHistory] = useState<Answered[]>(resume?.history ?? []);
  const [retried,setRetried] = useState<string[]>(resume?.retried ?? []);
  const [firstScores,setFirstScores] = useState<ReturnType<typeof scoresByRevision>>(resume?.firstScores ?? []);
  const [first,setFirst] = useState<number[]>(resume?.step.first ?? []);
  const [saveIssue,setSaveIssue] = useState("");
  const readings = selection ? textsBeforeRetry(selection,firstScores) : [];
  const steps = [selection ? "Relecture" : combined ? "Textes à trous" : "Texte à trous", selection ? "Reprise" : "Questions", "Résultat"];
  const firstStep = selection && !readings.length ? 1 : 0;
  const questions = buildQuiz(revisions, !!selection);
  const { end,last,missing } = quizPage(questions.length,offset,choices);
  const periods = [...new Set((stage===2 ? original : revisions).map(r=>r.period))].join(" · ");
  const ready = completed.length === revisions.length;
  const multiHeader = stage===2 ? original.length>1 : combined;
  const step: RevisionStep = {
    stage, current, offset, completed:completed.map(id=>original.findIndex(r=>r.id===id)),
    slots:words.map((row,i)=>row.map(word=>original[i].words.indexOf(word))),
    choices:Array.from(choices,c=>c ?? -1), first,
    retries:original.map(r=>retried.includes(r.id) ? history.filter(q=>q.revisionId===r.id).map(q=>q.choice) : []),
    selection:selection?.map(r=>original.indexOf(r)) ?? [],
  };
  const snapshot = JSON.stringify(step);
  const previous = useRef(snapshot);
  useEffect(()=>{
    if (!storageKey || previous.current===snapshot) return;
    previous.current=snapshot;
    const restored=restoreStep(original,JSON.parse(snapshot));
    if (!restored) return;
    const save={key:storageKey,updated:Date.now(),step:restored.step,finished:restored.finished};
    let cached=false;
    try {
      sessionStorage.setItem(storageKey,JSON.stringify(save));
      cached=true;
    } catch { /* La sauvegarde serveur est indépendante. */ }
    const warning = cached ? "Révision sauvegardée dans cet onglet seulement." : "Sauvegarde indisponible. Garde cet onglet ouvert.";
    const report = (ok:boolean)=>{ if (previous.current===snapshot) setSaveIssue(ok ? "" : warning); };
    if (!saveAction) { void Promise.resolve().then(()=>report(cached)); return; }
    const sync=()=>void saveAction(save).then(report,()=>report(false));
    if (save.finished || stage===2) { sync(); return; }
    const timer=setTimeout(sync,350);
    const flush=()=>{clearTimeout(timer); sync();};
    window.addEventListener("pagehide",flush);
    return ()=>{ clearTimeout(timer); window.removeEventListener("pagehide",flush); };
  },[snapshot,storageKey,original,saveAction,stage]);

  function advance(index: number) {
    const remaining = nextTextIndex(revisions, completed, index);
    if (remaining < 0) {
      setStage(1);
      focusTop();
      return;
    }
    setCurrent(remaining);
    requestAnimationFrame(() => {
      const target = document.getElementById(revisions[remaining].id);
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: "nearest" });
    });
  }
  function start(targets: Revision[] | null) {
    if (!targets) {
      setHistory([]);
      setRetried([]);
      setFirstScores([]);
      setFirst([]);
      setCompleted([]);
      setWords(original.map(r=>r.answers.map(()=>"")));
    }
    setSelection(targets);
    setChoices([]);
    setCurrent(0);
    setOffset(0);
    setStage(targets && !textsBeforeRetry(targets,firstScores).length ? 1 : 0);
    focusTop();
  }
  function submitPage() {
    if (missing.length) return;
    if (last) {
      const results = gradeQuiz({questions},choices);
      if (selection) setRetried(prev=>[...prev,...selection.map(r=>r.id)]);
      else { setFirst(choices); setFirstScores(scoresByRevision(original,questions,results)); }
      // Seules les précisions reprises remplacent leur corrigé précédent.
      setHistory(previous=>[
        ...previous.filter(q=>!revisions.some(r=>r.id===q.revisionId)),
        ...questions.map((q,i)=>({...q,choice:choices[i]})),
      ]);
      setStage(2);
    } else setOffset(end);
    focusTop();
  }
  return <main className={s.page}>
    <header className={s.header}>
      <div className={s.top}>
        <div className={s.logo}>
          <Image src="/logos/socrato-logo-blanc-recadre.png" alt="" width={28} height={40} priority unoptimized/>
          <span className="socrato-wordmark">SOCRATO</span>
          <small>Histoire</small>
        </div>
        <span className={s.preview}>{returnTo ? "Révision ciblée" : "Aperçu élève"}</span>
        <ThemeToggle/>
        {returnTo
          ? <a href={returnTo}>← Mon bilan</a>
          : <Link href="/admin/revisions">← Banque de révisions</Link>}
      </div>
    </header>
    <div className={s.shell}>
      {saveIssue && <p role="status">{saveIssue}</p>}
      <div className={multiHeader ? s.combinedHeader : s.singleHeader}>
        <div className={s.hero}>
          {!multiHeader && <Photo revision={revisions[0]}/>}
          <div className={s.topic}>{selection && stage!==2 ? "Reprise ciblée" : multiHeader ? "Histoire" : "Révision ciblée"} <span>·</span> {periods}</div>
          <h1 id="revision-title" tabIndex={-1}>{multiHeader ? "Ma révision ciblée" : revisions[0].title}</h1>
        </div>
        <ol className={s.steps} aria-label="Progression">
          {steps.map((step,i)=>i>=firstStep && <li key={step} aria-current={stage===i?"step":undefined} data-done={i<stage}>
            <b>{i<stage?"✓":i+1-firstStep}</b>{step}
          </li>)}
        </ol>
      </div>
      {stage===0 && selection ? <section className={s.reread} aria-label="Relecture avant la reprise">
        <div className={s.quizHead}>
          <h2>{readings.length>1 ? "Relis ces textes avant de réessayer" : "Relis ce texte avant de réessayer"}</h2>
          <span role="status">Texte {current+1} sur {readings.length}</span>
        </div>
        <article className={s.card} key={readings[current].id}>
          <h3>{readings[current].title}</h3>
          <CompletedText item={readings[current]}/>
        </article>
        <p>Repère les mots surlignés et résume l’idée principale dans tes mots. Le texte disparaîtra quand tu commenceras les questions.</p>
        <div className={s.end}>
          {current>0 && <button className={s.back} onClick={()=>{setCurrent(current-1);focusTop();}}>← Texte précédent</button>}
          {current+1<readings.length ?
            <button className={s.primary} onClick={()=>{setCurrent(current+1);focusTop();}}>Relire le texte suivant →</button> :
            <button className={s.primary} onClick={()=>{setStage(1);focusTop();}}>Commencer les {questions.length} nouvelles questions →</button>}
        </div>
      </section> : stage===0 ? <>
        {combined && <div className={s.guide}>
          <p>{ready ? "Toutes les précisions sont révisées. Tu peux les relire avant de passer aux questions." :
            "Clique sur les mots ou glisse-les dans les cases. Vérifie tes réponses pour chaque précision avant les " + questions.length + " questions."}</p>
          <strong role="status">{completed.length} / {revisions.length} précisions révisées</strong>
        </div>}
        {combined && <nav className={s.switcher} data-pair={revisions.length===2} aria-label="Précisions à réviser">
          {revisions.map((r,i)=>{
            const done=completed.includes(r.id);
            return <button key={r.id} data-art={r.id} aria-controls={r.id} data-done={done}
              aria-current={current===i ? "step" : undefined} onClick={()=>setCurrent(i)}>
              <Photo revision={r}/>
              <small>Précision {i+1} · {done ? "✓ Révisée" : words[i].some(Boolean) ? `${words[i].filter(Boolean).length} / ${r.answers.length} mots` : i===current ? "En cours" : "À faire"}</small>
              <strong>{r.title}</strong>
            </button>;
          })}
        </nav>}
        <div className={combined ? s.focused : undefined}>
          {revisions.map((revision,i)=><Cloze key={revision.id} revision={revision} number={combined ? i+1 : 0}
            hidden={current!==i}
            slots={words[i]} saveSlots={row=>setWords(prev=>prev.map((old,j)=>i===j ? row : old))}
            done={completed.includes(revision.id)} ready={ready}
            onSuccess={()=>setCompleted(previous=>previous.includes(revision.id) ? previous : [...previous,revision.id])}
            onAdvance={()=>advance(i)}/>)}
        </div>
      </> :
        stage===1 ? <form className={s.quiz} onSubmit={event=>{event.preventDefault();submitPage();}}>

          <div className={s.quizHead}>
            <h2>{selection ? "Nouvelles questions" : "Vérifie tes connaissances"}</h2>
            <div role="status" className={s.pageCount}>
              Questions {offset+1} à {end} sur {questions.length}
              <span aria-hidden="true">{questions.map((_,i)=>
                <i key={i} data-on={i>=offset && i<end} data-filled={choices[i]!==undefined}/>)}</span>
            </div>
          </div>
          {questions.slice(offset,end).map((q,index)=>{
            const i=offset+index;
            return <fieldset id={`question-${i}`} className={s.card} key={q.revisionId+q.index}>
              <legend className="sr-only">Question {i+1}. {q.prompt}</legend>
              <div aria-hidden="true" className={s.prompt}><b>{i+1}</b>{q.prompt}</div>
              <div className={s.options}>{q.choices.map((choice,j)=><label key={choice}>
                <input type="radio" name={String(i)} checked={choices[i]===j} onChange={()=>{
                  const next=[...choices];next[i]=j;setChoices(next);
                }}/>
                <span>{String.fromCharCode(65+j)}</span>{choice}
              </label>)}</div>
            </fieldset>;
          })}
          <div className={s.end}>
            {offset>0 && <button type="button" className={s.back} onClick={()=>{setOffset(offset-pageSize);focusTop();}}>← Précédent</button>}
            {missing.length>0 && <button type="button" className={s.missing} onClick={()=>{
              const question=document.getElementById(`question-${missing[0]}`);
              question?.querySelector("input")?.focus({preventScroll:true});
              question?.scrollIntoView({block:"center"});
            }}>Répondre à la question {missing[0]+1} ↑</button>}
            <button className={s.primary} disabled={missing.length>0}>{last ? selection ? "Terminer ma reprise" : "Terminer ma révision" : "Continuer"} →</button>
          </div>
        </form> :
        <Report returnTo={returnTo} revisions={original} history={history} firstScores={firstScores} retried={retried} start={start}/>}
      {stage!==1 && (stage===2 ? original : revisions).some(r=>r.photo) && <details className={s.credits}>
        <summary>{multiHeader ? "Documents historiques" : "Document historique"}</summary>
        {(stage===2 ? original : revisions).map(r=>r.photo && <figure key={r.id}>
          <Image src={r.photo.src} width={200} height={156} unoptimized alt={r.photo.caption}/>
          <figcaption><strong>{r.title}</strong><p>{r.photo.caption}</p>
            <a href={r.photo.href} target="_blank" rel="noreferrer">{r.photo.credit} ↗</a>
          </figcaption>
        </figure>)}
      </details>}
    </div>
  </main>;
}

function Reference({ note }: { note?: VocabularyNote }) {
  return note ? <sup className={s.reference} aria-hidden="true">{note.number}</sup> : null;
}

function PassagePart({ parts }: { parts: ReturnType<typeof readingNotes>["parts"][number] }) {
  return parts.map(({text,note},i) => note
    ? <span key={i} className={s.term}>{text}<Reference note={note}/></span> : text);
}

function Vocabulary({ notes }: { notes: VocabularyNote[] }) {
  if (!notes.length) return null;
  return <aside className={s.vocabulary} aria-label="Vocabulaire">
    <h3>Vocabulaire</h3>
    <ol>{notes.map(note=><li key={note.term}>
      <strong>{note.term}</strong> — {note.definition}
    </li>)}</ol>
  </aside>;
}

function CompletedText({item}:{item:Revision}) {
  const {parts, bank, notes} = readingNotes({...item,words:item.answers});
  return <div className={s.completedText}><p>
    {parts.map((part,i)=><Fragment key={i}><PassagePart parts={part}/>{item.answers[i] &&
      <mark>{item.answers[i]}<Reference note={bank.get(item.answers[i])}/></mark>}</Fragment>)}
  </p><Vocabulary notes={notes}/></div>;
}

function Report({revisions, history, firstScores, retried, start, returnTo}: {
  returnTo?:string;
  revisions: Revision[];
  history: Answered[];
  firstScores: ReturnType<typeof scoresByRevision>;
  retried: string[];
  start: (targets: Revision[] | null) => void;
}) {
  const results=history.map(q=>q.choice===q.answer);
  const scores=scoresByRevision(revisions,history,results);
  const retry = retried.length>0;
  const remaining=revisionsToRetry(revisions,scores,retried);
  const readings=textsBeforeRetry(remaining,firstScores);
  const score=results.filter(Boolean).length;
  const review=(ok:boolean)=>history.map((q,i)=>results[i]===ok &&
    <article key={q.revisionId+q.index} className={s.review} data-ok={ok}>
      <h3>{ok?"✓":"À revoir ·"} {q.prompt}</h3>
      {!ok && <p>Tu as choisi « {q.choices[q.choice]} »</p>}
      {!ok && q.feedback?.[q.choice] && <p>{q.feedback[q.choice]}</p>}
      <strong>{q.choices[q.answer]}</strong>
      <p>{q.explanation}</p>
    </article>);
  const message=readings.length
    ? (readings.length===1 ? "Relis le texte indiqué" : "Relis les textes indiqués")+" avant de répondre aux nouvelles questions de mémoire."
    : remaining.length
    ? (remaining.length===1 ? "Lis l’explication de ton erreur, puis essaie trois nouvelles questions de mémoire." : "Lis les explications, puis essaie trois nouvelles questions par précision à revoir.")
    : score===history.length ? "Bravo, tu as trouvé toutes les bonnes réponses !"
    : history.length-score===1
    ? "Bravo, tu as terminé ! Lis l’explication ci-dessous pour comprendre ton erreur."
    : "Bravo, tu as terminé ! Relis les explications ci-dessous pour comprendre tes erreurs.";
  return <div className={s.quiz}>
    <section className={s.finish}>
      <strong>{score}/{history.length}</strong>
      <div>
        <h2>{remaining.length ? retry ? "Ton progrès" : "Ton premier résultat" : retry ? "Ta reprise est terminée !" : "Ta révision est terminée !"}</h2>
        <p>{message}</p>
        {retry && <small>Le résultat tient compte du dernier essai pour chaque précision.</small>}
      </div>
      {/* Le serveur relit la session au retour, même si le compte a changé dans un autre onglet. */}
      {remaining.length ? <button className={s.primary} onClick={()=>start(remaining)}>
        {readings.length ? readings.length===1 ? "Relire le texte" : "Relire les "+readings.length+" textes" : "Essayer "+remaining.length*3+" nouvelles questions"} →
      </button> : <a className={s.primary} href={returnTo ?? "/admin"}>
        <span aria-hidden="true">←</span> Retour au tableau de bord
      </a>}
    </section>
    {(revisions.length>1 || retry) && <div className={s.breakdown} data-grouped={revisions.length>=3}>
      {scores.map((item,i)=><div key={item.id} data-art={item.id}>
        <Photo revision={revisions[i]}/>
        <span>{item.title}</span>
        <strong>{item.correct} / {item.total} {item.correct===item.total && "✓"}</strong>
        {item.correct<item.total && !retried.includes(item.id) && <small>
          {item.correct<2 ? "Relecture puis 3 questions" : "3 nouvelles questions"}
        </small>}
        {retry && <small>Premier essai · {firstScores[i].correct} / {item.total}</small>}
        {remaining.length>1 && remaining.some(r=>r.id===item.id) && <button onClick={()=>start([revisions[i]])}
          aria-label={`Revoir seulement · ${item.title}`}>{item.correct<2 ? "Relire ce texte" : "Essayer les questions"} →</button>}
      </div>)}
    </div>}
    {review(false)}
    {score>0 && <details className={s.correct}>
      <summary>Voir mes bonnes réponses ({score})</summary>
      {review(true)}
    </details>}
    {!returnTo && <div className={s.end}>
      <Link href="/admin/revisions">← Retour à la banque</Link>
      <button className={s.reset} onClick={()=>start(null)}>Tout recommencer ↻</button>
    </div>}
  </div>;
}

type ClozeProps = {
  revision: Revision;
  ready: boolean;
  onSuccess: () => void;
  onAdvance: () => void;
  number: number;
  done: boolean;
  hidden: boolean;
  slots: string[];
  saveSlots: (row:string[])=>void;
};

function Cloze({revision:r,ready,onSuccess,onAdvance,number,done,hidden,slots,saveSlots}:ClozeProps) {
  const vocabulary = readingNotes(done ? {...r,words:slots} : r);
  const card = useRef<HTMLElement>(null);
  function setSlots(updated:string[]) {
    setNotice("");
    saveSlots(updated);
  }
  const [active,setActive]=useState(()=>slots.indexOf(""));
  const bank = useRef<HTMLDivElement>(null);
  const [notice,setNotice]=useState("");
  const [checked,setChecked]=useState<boolean[]>(()=>done ? slots.map(()=>true) : []);
  const pointer = useRef<{id:number;x:number;y:number;moving:boolean} | null>(null);
  const suppressClick = useRef(false);
  const [ghost,setGhost]=useState<{word:string;x:number;y:number;target:number;returning:boolean} | null>(null);
  const count=slots.filter(Boolean).length;
  const full=count===slots.length;
  const retry=checked.length>0 && !done;
  const right=checked.filter(Boolean).length;
  const hint=checked[active]===false ? r.hints[active] : "";
  function put(index:number,word:string) {
    if(index<0 || checked[index] || checked[slots.indexOf(word)] || !word) return;
    const updated=placeWord(slots,index,word,r.words);
    setSlots(updated);
    setActive(updated.indexOf(""));
  }
  function destination(event: PointerEvent, word: string) {
    const {clientX:x, clientY:y} = event;
    const bounds = Array.from(card.current?.querySelectorAll<HTMLButtonElement>("[data-slot]") ?? [],
      slot => slot.getBoundingClientRect());
    const index = nearestSlot(x, y, bounds);
    const rect = bounds[index];
    if (rect && !checked[index]) {
      return {word, x:rect.left+rect.width/2, y:rect.top+rect.height/2, target:index, returning:false};
    }
    const tray = bank.current?.getBoundingClientRect();
    const returning = slots.includes(word) && !!tray &&
      x>=tray.left && x<=tray.right && y>=tray.top && y<=tray.bottom;
    return {word,x,y,target:-1,returning};
  }
  function stopDrag() {
    pointer.current=null;
    setGhost(null);
  }
  function dragProps(word:string) {
    return {
      onPointerDown(event:PointerEvent<HTMLButtonElement>) {
        if (!event.isPrimary || event.button!==0) return;
        pointer.current={id:event.pointerId,x:event.clientX,y:event.clientY,moving:false};
        event.currentTarget.setPointerCapture(event.pointerId);
      },
      onPointerMove(event:PointerEvent<HTMLButtonElement>) {
        const start=pointer.current;
        if(!start || event.pointerId!==start.id || !event.buttons) return;
        if(!start.moving && Math.hypot(start.x-event.clientX,start.y-event.clientY)<5) return;
        start.moving=true;
        setGhost(destination(event,word));
      },
      onPointerUp(event:PointerEvent<HTMLButtonElement>) {
        const start=pointer.current;
        if(!start || event.pointerId!==start.id) return;
        // Un geste rapide peut se terminer avant le premier pointermove.
        const moved=start.moving || Math.hypot(start.x-event.clientX,start.y-event.clientY)>=5;
        stopDrag();
        if(!moved) return;
        suppressClick.current=true;
        const {target,returning}=destination(event,word);
        if(returning) {
          const index=slots.indexOf(word);
          setSlots(slots.map((w,i)=>i===index?"":w));
          setActive(index);
        } else if(target>=0) {
          put(target,word);
        } else {
          setNotice("Glisse le mot jusqu’à ce que la case s’allume, puis relâche-le.");
        }
      },
      onLostPointerCapture(event:PointerEvent<HTMLButtonElement>) {
        if(pointer.current?.id===event.pointerId) stopDrag();
      },
      onPointerCancel:stopDrag,
    };
  }
  function check(){
    if(!full || done)return;
    setNotice("");
    const correct=checkText(r,slots);
    setChecked(correct);
    if(correct.every(Boolean)){
      onSuccess();
      requestAnimationFrame(()=>{
        const success=card.current?.querySelector<HTMLElement>("[data-success]");
        success?.focus({preventScroll:true});
        success?.scrollIntoView({block:"nearest"});
      });
      return;
    }
    setSlots(slots.map((word,i)=>correct[i]?word:""));
    setActive(correct.indexOf(false));
  }
  return <section className={s.card} ref={card} id={r.id} hidden={hidden} data-dragging={!!ghost}
    onPointerDownCapture={event=>{if(event.isPrimary) suppressClick.current=false;}}
    onClickCapture={event=>{
      // La case source peut déjà être vide lorsque le navigateur envoie le clic.
      if(event.detail && suppressClick.current) event.stopPropagation();
      suppressClick.current=false;
    }} aria-labelledby={r.id+"-title"} tabIndex={-1} data-done={done}>
    <div className={s.heading}>
      <h2 id={r.id+"-title"}>{number ? r.title : "Complète le texte"}</h2>
      <div className={s.meter} aria-live="polite">
        <div>{slots.map((_,i)=><i key={i} data-filled={i<count}/>)}</div>
        {count} / {slots.length}
      </div>
    </div>
    {!number && !done && <p className={s.instruction}>Clique sur un mot pour remplir la case active ou glisse-le dans la case de ton choix.</p>}
    {ghost && !hidden && createPortal(
      <span aria-hidden="true" className={s.ghost} data-snap={ghost.target>=0}
        style={{left:ghost.x,top:ghost.y}}>{ghost.word}</span>,document.body)}
    <div className={s.passage}>
      {vocabulary.parts.map((part,i)=><Fragment key={i}><PassagePart parts={part}/>{i<slots.length &&
        <button className={s.slot} disabled={checked[i]} data-retry={checked[i]===false && !slots[i]} data-active={!ghost && active===i} data-over={ghost?.target===i}
          data-filled={!!slots[i]} aria-label={`Case ${i+1}, ${slots[i] || "vide"}${checked[i]?", bonne réponse":slots[i]?", retirer":""}`}
          aria-pressed={active===i}
          {...(slots[i] && !checked[i]?dragProps(slots[i]):{})}
          data-slot={i}
          onClick={()=>{
            setNotice("");
            if(slots[i])setSlots(slots.map((w,j)=>j===i?"":w));
            setActive(i);
          }}>
          {slots[i] || i+1}<Reference note={vocabulary.bank.get(slots[i])}/>{slots[i] && <small aria-hidden="true">{checked[i]?"✓":"×"}</small>}
        </button>}
      </Fragment>)}
    </div>
    {done ? <div className={s.success} data-success="" tabIndex={-1}>
      <div className={s.congrats} role="status">
        <span className={s.checkmark} aria-hidden="true">✓</span>
        <div>
          <strong>Bravo !</strong>
          <p>{r.takeaway}</p>
        </div>
      </div>
      <button className={s.primary} onClick={onAdvance}>
        {ready ? "Passer aux questions" : "Précision suivante"} <span aria-hidden="true">→</span>
      </button>
    </div> : <>
    <div ref={bank} className={s.bank} data-return={ghost?.returning}>
      <div className={s.heading}>
        <h3><svg aria-hidden="true" viewBox="0 0 24 24" width="21" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/></svg>Banque de mots</h3>
        <button className={s.reset} disabled={!slots.some((w,i)=>w&&!checked[i])} onClick={()=>{
          const cleared=slots.map((w,i)=>checked[i]?w:"");
          setSlots(cleared);setActive(cleared.indexOf(""));
        }}>↺ Effacer mes choix</button>
      </div>
      <div className={s.words}>{r.words.map(word=>{
        const used=slots.includes(word);
        return <button key={word} disabled={used} {...(!used?dragProps(word):{})} onClick={()=>{
          if(full) setNotice("Glisse ce mot sur celui à remplacer ou clique sur un mot placé pour le retirer.");
          else put(active,word);
        }}>
          <span aria-hidden="true">{used?"✓":"⠿"}</span>{word}<Reference note={vocabulary.bank.get(word)}/>
        </button>;
      })}</div>
    </div>
    <div className={s.foot} data-retry={retry}>
      <p role="status">
        {retry && <strong>{right===0 ? "Reprends le texte une case à la fois." :
          right===1 ? "Tu as déjà placé un mot correctement !" :
          `Tu as déjà placé ${right} mots correctement !`} </strong>}
        {hint ? <>Revois la case {active+1}. {hint}</> :
          notice || (full ? (retry ? "Vérifie tes corrections." : "Tout est rempli ! Vérifie tes réponses.") :
          count ? "Clique sur un mot placé pour le retirer." : `Attention, il y a ${r.words.length-r.answers.length} mots en trop.`)}
      </p>
      <button className={s.primary} disabled={!full} onClick={check}>
        {retry ? "Vérifier à nouveau" : number ? `Vérifier la précision ${number}` : "Vérifier mes réponses"} <span aria-hidden="true">→</span>
      </button>
    </div>
    </>}
    <Vocabulary notes={vocabulary.notes}/>
  </section>;
}
