"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { Subjects } from "../francais/subjects";
import { downloadCodesPdf } from "@/lib/teacher-onboarding/access-codes-pdf";
import { createStudentAliasPreview } from "@/lib/teacher-onboarding/student-aliases";
import { completeTeacherOnboarding, createTeacherGroupWithCodes, type GeneratedStudentCode } from "./onboarding-actions";

type GroupDraft = { name: string; pastedRoster: string };
const emptyGroup = (): GroupDraft => ({ name: "", pastedRoster: "" });

export function TeacherWelcomeWizard({ initiallyOpen, teacherName, initialSubjects=[] }: { initialSubjects?: string[]; initiallyOpen: boolean; teacherName: string }) {
  const [subjects,setSubjects]=useState<string[]>(initiallyOpen?[]:initialSubjects);
  const [open, setOpen] = useState(initiallyOpen);
  const [step, setStep] = useState(0);
  const [displayName, setDisplayName] = useState(teacherName);
  const [group, setGroup] = useState<GroupDraft>(emptyGroup);
  const [codes, setCodes] = useState<GeneratedStudentCode[]>([]);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const preview = useMemo(() => createStudentAliasPreview(group.pastedRoster), [group.pastedRoster]);

  useEffect(() => { const reopen = () => { setStep(0); setCodes([]); setGroup(emptyGroup()); setError(""); setOpen(true); }; window.addEventListener("socrato:reopen-teacher-welcome", reopen); return () => window.removeEventListener("socrato:reopen-teacher-welcome", reopen); }, []);
  useEffect(() => { if (open) titleRef.current?.focus(); }, [open, step, codes.length]);
  if (!open) return null;

  function advance() { setError(""); if(step===1&&!subjects.length)return setError("Choisissez au moins une matière."); if (step === 1 && !displayName.trim()) return setError("Inscrivez votre nom pour continuer."); setStep((value) => value + 1); }
  function createGroup() {
    if (!group.name.trim() || !preview.aliases.length) return setError("Ajoutez un nom de groupe et au moins un élève valide.");
    setError(""); startTransition(async () => { try { const result = await createTeacherGroupWithCodes({ displayName: displayName.trim(), group: { name: group.name.trim(), aliases: preview.aliases } }); if (!result.ok) return setError(result.error); setGroup((value) => ({ ...value, pastedRoster: "" })); setCodes(result.generatedCodes); } catch { setError("La connexion au serveur a été interrompue. Réessayez."); } });
  }
  function finishImport() { if(!displayName.trim()||!subjects.length)return setError("Inscrivez votre nom et choisissez au moins une matière.");setError(""); startTransition(async () => { const result = await completeTeacherOnboarding(displayName,subjects); if (!result.ok) return setError(result.error); window.location.assign(subjects.length===1&&subjects[0]==="francais"?"/francais":"/teacher?welcome=1"); }); }

  return <div className="teacher-welcome-backdrop"><section className="teacher-welcome-dialog" role="dialog" aria-modal="true" aria-labelledby="teacher-welcome-title">
    <div className="teacher-welcome-progress" aria-label={`Étape ${step + 1} sur 3`}>{[0,1,2].map((index)=><span key={index} className={index<=step?"is-active":""}/>)}</div>
    {step===0&&<><p className="teacher-welcome-eyebrow">Configuration initiale</p><h2 id="teacher-welcome-title" ref={titleRef} tabIndex={-1}>Bienvenue dans Socrato !</h2><p>En quelques minutes, nous allons préparer votre espace de travail. À la fin, vos élèves pourront déjà se connecter avec leur code d’accès et réaliser leur première activité.</p><p>⏱️ Temps estimé : <strong>5 minutes</strong></p></>}
    {step===1&&<><p className="teacher-welcome-eyebrow">Étape 2 sur 3</p><h2 id="teacher-welcome-title" ref={titleRef} tabIndex={-1}>Quel est votre nom ?</h2><p>Il servira à personnaliser votre espace enseignant.</p><label className="teacher-welcome-field">Nom de l’enseignant<input value={displayName} onChange={(event)=>setDisplayName(event.target.value)} autoComplete="name"/></label><Subjects value={subjects} change={setSubjects}/></>}
    {step===2&&!codes.length&&<><p className="teacher-welcome-eyebrow">Étape 3 sur 3</p><h2 id="teacher-welcome-title" ref={titleRef} tabIndex={-1}>Ajoutez un groupe</h2><div className="teacher-welcome-groups"><fieldset><legend>Nouveau groupe</legend><label className="teacher-welcome-field">Nom du groupe<input value={group.name} onChange={(event)=>setGroup((value)=>({...value,name:event.target.value}))} placeholder="Ex. Groupe 404"/></label><label className="teacher-welcome-field">Copiez et collez votre liste ci-dessous à partir de Mozaïk ou GPI<textarea value={group.pastedRoster} onChange={(event)=>setGroup((value)=>({...value,pastedRoster:event.target.value}))} placeholder={'Pelletier, Mathieu\nRoy, Camille'}/></label><small className="teacher-welcome-paste-note">Le copier-coller provenant d’un PDF peut modifier la mise en page et n’est pas recommandé.</small><p className="teacher-welcome-aliases">Aperçu : {preview.aliases.join(", ")||"Aucun élève détecté"}</p></fieldset></div></>}
    {step===2&&codes.length>0&&<><p className="teacher-welcome-eyebrow">Groupe créé</p><h2 id="teacher-welcome-title" ref={titleRef} tabIndex={-1}>Les codes sont prêts</h2><p>Téléchargez les codes de ce groupe, puis ajoutez un autre groupe ou terminez l’importation.</p><div className="teacher-welcome-code-list">{codes.map((item)=><p key={item.alias}><span>{item.alias}</span><strong>{item.code}</strong></p>)}</div><button type="button" className="teacher-welcome-download" onClick={()=>void downloadCodesPdf(codes[0].groupName, codes)}>Télécharger le PDF des codes</button></>}
    {error&&<p className="teacher-welcome-error" role="alert">{error}</p>}
    <div className="teacher-welcome-actions">
      {!initiallyOpen&&!codes.length&&<button type="button" className="teacher-welcome-secondary" disabled={pending} onClick={()=>setOpen(false)}>Fermer</button>}
      {!initiallyOpen&&step===1&&<button type="button" className="teacher-welcome-primary" disabled={pending} onClick={finishImport}>Enregistrer</button>}
      {step>0&&!codes.length&&<button type="button" className="teacher-welcome-secondary" onClick={()=>setStep((value)=>value-1)}>Précédent</button>}
      {!codes.length&&<button type="button" className="teacher-welcome-primary" disabled={pending} onClick={step===2?createGroup:advance}>{step===0?"Commencer la configuration →":step===1?"Continuer →":pending?"Création…":"Créer les élèves et les codes pour ce groupe"}</button>}
      {codes.length>0&&<><button type="button" className="teacher-welcome-secondary" onClick={()=>{setCodes([]);setGroup(emptyGroup());setError("");}}>Ajouter le groupe suivant</button><button type="button" className="teacher-welcome-primary" disabled={pending} onClick={finishImport}>{pending?"Enregistrement…":"Importation des groupes terminée"}</button></>}
    </div>
  </section></div>;
}
