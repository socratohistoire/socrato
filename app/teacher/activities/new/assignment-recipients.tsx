"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { listAssignmentStudents } from "./actions";
import "./assignment-recipients.css";

type Student = { studentId: string; displayLabel: string };
export type Recipient = Student & { groupId: string };

function StudentSelect({ groupId, student, onChange }: {
  groupId: string;
  student: Recipient | null;
  onChange: (student: Recipient | null) => void;
}) {
  const [students, setStudents] = useState<Student[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    listAssignmentStudents(groupId).then(
      rows => { if (active) setStudents(rows); },
      () => { if (active) setFailed(true); },
    );
    return () => { active = false; };
  }, [groupId]);

  return <>
    <select disabled={!students?.length} value={student?.studentId ?? ""} onChange={event => {
      const id = event.target.value;
      if (!id) return onChange(null);
      const row = students?.find(s => s.studentId === id);
      if (row) onChange({ ...row, groupId });
    }}>
      <option value="">Tout le groupe</option>
      {student && !students?.some(s => s.studentId === student.studentId) &&
        <option value={student.studentId}>{student.displayLabel}</option>}
      {students?.map(s => <option key={s.studentId} value={s.studentId}>{s.displayLabel}</option>)}
    </select>
    {failed ? <small role="alert">Liste indisponible. Sélectionnez le groupe de nouveau.</small>
      : !students ? <small role="status">Chargement des élèves…</small>
      : !students.length ? <small>Aucun élève actif dans ce groupe.</small> : null}
  </>;
}

export function AssignmentRecipients({ groups, groupIds, onGroups, student, onStudent, disabled, editing }: {
  groups: { id: string; name: string; studentCount?: number }[];
  groupIds: string[];
  onGroups: (ids: string[]) => void;
  student: Recipient | null;
  onStudent: (student: Recipient | null) => void;
  disabled: boolean;
  editing?: boolean;
}) {
  const [custom, setCustom] = useState(false);
  const single = groupIds.length === 1 ? groupIds[0] : "";
  const choice = custom ? "multiple" : single || (!groupIds.length ? "" : groupIds.length === groups.length ? "all" : "multiple");

  function changeGroups(ids: string[]) {
    onStudent(null);
    onGroups(ids);
  }

  if (!groups.length) return <p>Aucun groupe disponible. <Link href="/teacher#groupes">Gérer mes groupes</Link></p>;
  return <fieldset className="assignment-recipients" disabled={disabled} aria-label="Destinataires">
    <div className="assignment-fields">
      <label>Groupes
        <select value={choice} onChange={event => {
          const value = event.target.value;
          setCustom(value === "multiple");
          changeGroups(value === "all" ? groups.map(g => g.id)
            : value === "multiple" ? (single ? [single] : []) : value ? [value] : []);
        }}>
          <option value="">Choisir un groupe</option>
          {groups.length > 1 && <option value="all">Tous les groupes</option>}
          {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
          {groups.length > 1 && <option value="multiple">Choisir plusieurs groupes…</option>}
        </select>
      </label>
      {!editing && <label>Destinataire
        {single && choice !== "multiple"
          ? <StudentSelect key={single} groupId={single} student={student} onChange={onStudent}/>
          : <select disabled><option>{groupIds.length ? "Tous les élèves" : "Choisir un groupe d’abord"}</option></select>}
      </label>}
    </div>
    {choice === "multiple" && <div className="assignment-groups">{groups.map(group =>
      <label key={group.id}>
        <input type="checkbox" checked={groupIds.includes(group.id)} onChange={e => changeGroups(e.target.checked
          ? [...groupIds, group.id] : groupIds.filter(id => id !== group.id))}/>
        <span>{group.name}</span>
        {group.studentCount !== undefined && <small>{group.studentCount} élève{group.studentCount > 1 ? "s" : ""}</small>}
      </label>)}</div>}
  </fieldset>;
}
