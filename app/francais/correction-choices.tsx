import { allCodes, contentCodes, contentTitle, selected, targets, toggleCodes, withCodes, type Code, type Guidance } from "../../lib/francais/targets";
import type { Genre } from "../../lib/francais/model";

export function CorrectionChoices({genre,value,change,classroom=false}:{classroom?:boolean;genre:Genre; value:Guidance;change:(next:Guidance)=>void}) {
  const all=allCodes.every(c=>selected(value,c));
  function choice(codes:readonly Code[],label:string) {
    const state=codes.every(c=>selected(value,c)) ? true : codes.some(c=>selected(value,c)) ? "mixed" : false;
    return <button type="button" key={label} aria-pressed={state} onClick={()=>change(toggleCodes(value,codes))}>
      <span aria-hidden="true">{state===true?"✓":state==="mixed"?"−":""}</span>{label}</button>;
  }
  return <fieldset className="ft-guidance">
    <legend>Que doit corriger Socrato ?</legend>
    <div className="ft-target-intro">
      <small aria-live="polite">{all?"Tout est sélectionné. Cliquez sur un aspect pour le travailler seul.":"Ajoutez ou retirez des aspects en cliquant sur les boutons."}</small>
      <button type="button" disabled={all} onClick={()=>change(withCodes(value,allCodes))}>Tout sélectionner</button>
    </div>
    <div className="ft-targets" role="group" aria-label="Contenu">
      {choice(contentCodes,contentTitle[genre])}
      {choice(["A"],targets.A)}{choice(["C"],targets.C)}
    </div>
    <div className="ft-targets" role="group" aria-label="Langue">
      {choice(["V"],targets.V)}{choice(["S"],targets.S)}{choice(["P"],targets.P)}
      {choice(["U","G"],"Orthographe")}{choice(["U"],targets.U)}{choice(["G"],targets.G)}
    </div>
    {!value.structure && !value.language && <p role="alert">Choisissez au moins un aspect à travailler.</p>}
    {all ? <>
    <label><input type="checkbox" checked={value.grid} onChange={e=>change({...value,grid:e.target.checked,showScore:e.target.checked && value.showScore})}/>Grille d’évaluation évolutive</label>
    {value.grid && <label><input type="checkbox" checked={!!value.showScore}
      onChange={e=>change({...value,showScore:e.target.checked})}/>Afficher aussi la note pendant la révision</label>}
    </> : (value.structure || value.language) && <p className="ft-practice">{classroom ? "Révision ciblée sans grille ni note." : "Révision ciblée · L’élève corrige les passages signalés et suit ses progrès, sans grille ni note."}</p>}
    {!classroom && <small>Le dossier PDF reste à la disposition des élèves. Socrato ne l’analyse pas.</small>}
  </fieldset>;
}
