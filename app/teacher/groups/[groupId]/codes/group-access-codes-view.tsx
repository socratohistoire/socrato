"use client";

import Link from "next/link";
import { useState } from "react";
import { addStudentToGroup, regenerateGroupAccessCodes, type AddedStudentCode, type RegeneratedStudentCode } from "../../access-code-actions";
import "./group-access-codes.css";

export function GroupAccessCodesView({ groupId, groupName, students, startAdding = false }: { startAdding?: boolean; groupId: string; groupName: string; students: { alias: string; code: string | null }[] }) {
  const [printing, setPrinting] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(startAdding);
  const [firstName, setFirstName] = useState("");
  const [familyName, setFamilyName] = useState("");
  const [addedStudent, setAddedStudent] = useState<AddedStudentCode | null>(null);
  const [generatedCodes, setGeneratedCodes] = useState<RegeneratedStudentCode[]>([]);
  const rows = students.map(({ alias, code }) => ({
    alias,
    code: generatedCodes.find(item => item.alias === alias)?.code ?? (addedStudent?.alias === alias ? addedStudent.code : code),
  }));
  async function printCodes() {
    setPrinting(true);
    setError("");
    try {
      const { downloadCodesPdf } = await import("@/lib/teacher-onboarding/access-codes-pdf");
      await downloadCodesPdf(groupName, rows);
    } catch {
      setError("Impossible de créer le PDF. Réessayez dans un instant.");
    } finally {
      setPrinting(false);
    }
  }
  async function addStudent() {
    setPending(true); setError(""); setAddedStudent(null);
    const result = await addStudentToGroup(groupId, firstName, familyName);
    setPending(false);
    if (!result.ok) { setError(result.error); return; }
    setAddedStudent(result.student); setFirstName(""); setFamilyName(""); setAdding(false);
  }
  async function regenerateAll() {
    if (!window.confirm("Tous les codes d’accès actuels seront définitivement désactivés et remplacés. Les élèves devront utiliser les nouveaux codes. Voulez-vous vraiment continuer?")) return;
    setPending(true); setError("");
    const result = await regenerateGroupAccessCodes(groupId);
    setPending(false);
    if (!result.ok) { setError(result.error); return; }
    setGeneratedCodes(result.generatedCodes);
  }
  return <main className="group-codes-page">
    <section className="group-codes-card" aria-labelledby="group-codes-title">
      <Link className="group-codes-back" href={`/teacher/groups/${encodeURIComponent(groupId)}`}>← Retour au groupe</Link>
      <p className="group-codes-eyebrow">Codes d’accès élèves</p>
      <h1 id="group-codes-title">{groupName}</h1>
      <div className="group-codes-actions">
        <button className="group-codes-secondary" type="button" onClick={() => setAdding(value => !value)}>{adding ? "Annuler" : "+ Ajouter un élève"}</button>
        <button className="group-codes-print" type="button" onClick={printCodes}
          disabled={pending || printing || !rows.some(row => row.code)} title="Télécharger la liste des codes en PDF pour l’imprimer">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
            <path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 13h12v8H6zM16 10.5h2"/>
          </svg>
          {printing ? "Préparation…" : "Imprimer"} <span>PDF</span>
        </button>
      </div>
      {adding ? <div className="group-codes-add-form"><label>Prénom<input value={firstName} onChange={(event) => setFirstName(event.target.value)} autoComplete="off" /></label><label>Nom de famille<input value={familyName} onChange={(event) => setFamilyName(event.target.value)} autoComplete="off" /></label><button className="group-codes-primary" type="button" disabled={pending || printing || !firstName.trim() || !familyName.trim()} onClick={() => void addStudent()}>{pending ? "Ajout…" : "Ajouter et créer son code"}</button></div> : null}
      {addedStudent ? <div className="group-codes-success" role="status"><strong>{addedStudent.alias} a été ajouté.</strong><p>Son code d’accès est <b>{addedStudent.code}</b>. Notez-le maintenant : il ne sera plus affiché après avoir quitté cette page.</p></div> : null}
      {error ? <p className="group-codes-error" role="alert">{error}</p> : null}
      <p className="group-codes-intro">Ce groupe compte actuellement {students.length} élèves. L’ajout d’un élève ne modifie jamais les codes d’accès déjà attribués.</p>
      <div className="group-codes-list" aria-label="Codes d’accès du groupe">
        {rows.map(({ alias, code }) => <p key={alias}><span>{alias}</span><strong>{code ?? "À remplacer une dernière fois"}</strong></p>)}
      </div>
      {rows.some(({ code }) => !code) ? <p className="group-codes-security-note">Les codes créés avant cette mise à jour ne peuvent pas être reconstruits. Remplacez-les une dernière fois; les nouveaux resteront ensuite consultables ici.</p> : null}
      <div className="group-codes-regenerate"><h2>Remplacer tous les codes</h2><p>Cette action désactive les codes actuels de tous les élèves et en crée de nouveaux.</p><button className="group-codes-danger" type="button" disabled={pending || printing} onClick={() => void regenerateAll()}>{pending ? "Régénération…" : "Générer de nouveaux codes d’accès"}</button></div>
    </section>
  </main>;
}
