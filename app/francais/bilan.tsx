import { useEffect, useRef, useState } from "react";
import type { Review } from "../../lib/francais/model";
import type { Guidance } from "../../lib/francais/revision";
import { recap } from "../../lib/francais/bilan";
import { classDiscussion } from "../../lib/francais/projection";
import { Icon } from "./icons";

export function Bilan({review,options,close,leave,busy,error,newDemo}:{
  newDemo?:()=>void; review:Review; options:Guidance; close:()=>void; leave:()=>void; busy:boolean; error:string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const modal = dialog.current!;
    modal.showModal();
    return ()=>modal.close();
  },[]);
  const result = recap(review,options);
  const discussion = newDemo && classDiscussion(review,options);
  const [restarting, confirmRestart] = useState(false);
  return <dialog ref={dialog} className={newDemo ? "fr-report fp-report" : "fr-report"} aria-labelledby="fr-report-title"
    onCancel={close} onClick={event=>{if(event.target===dialog.current)close();}}>
    <div>
      <header>
        <div><small>{newDemo ? "Socrato · Mode classe" : "Mon bilan de rédaction"}</small>
          <h2 id="fr-report-title">{newDemo ? "Bilan de la révision collective" : "Bravo, ta révision est terminée !"}</h2></div>
        <button autoFocus aria-label="Fermer le bilan" onClick={close}>×</button>
      </header>
      <section>
        {!!result.passages.length && <div className="fr-passages">
          <h3>{newDemo ? "Passages signalés par Socrato" : "Passages à revoir"}</h3>
          {result.passages.map(row=><p key={row.name}><strong>{row.name}</strong>
            {row.rechecked ? <span>{row.start} au départ → {row.end} après révision</span> :
              <span>{row.end===0?"Aucun passage signalé":row.end+" à la première lecture"}</span>}
          </p>)}
        </div>}
        {options.grid && result.max>0 && <>
          <h3>{newDemo ? "Évolution du texte" : "Ma progression"}</h3>
          <table><thead><tr><th>Critère</th><th>Départ</th><th>Fin</th></tr></thead>
            <tbody>{result.rows.map(row=><tr key={row.name}><th scope="row">{row.name}</th>
              <td>{row.start===null?"—":row.start+" / "+row.max}</td>
              <td>{row.end} / {row.max}</td></tr>)}
            </tbody>
            <tfoot><tr><th scope="row">Total estimé</th>
              <td>{result.start===null?"—":result.start+" / "+result.max}</td>
              <td>{result.end} / {result.max}</td></tr></tfoot>
          </table>
        </>}
        {discussion && newDemo ? <>
          <p className="fp-outcome">{discussion.remaining===0 ? "Aucun passage à corriger parmi les aspects vérifiés."
            : discussion.remaining===1 ? "Un passage reste à revoir." : discussion.remaining+" passages restent à revoir."}</p>
          <div className="fr-challenge">
            <h3>{discussion.topic ? "À discuter en classe · "+discussion.topic : "À discuter en classe"}</h3>
            <p>{discussion.question}</p>
          </div>
          {result.sources && <small>Vérifions les faits et les citations dans nos sources.</small>}
          {restarting && <p role="alert">Cette démonstration n’est pas enregistrée. Recommencer effacera le texte et sa correction.</p>}
          <div className="fr-report-actions">
            <button type="button" onClick={()=>restarting ? confirmRestart(false) : close()}>{restarting ? "Annuler" : "Revenir au texte"}</button>
            <button type="button" onClick={()=>restarting ? newDemo() : confirmRestart(true)}>
              {restarting ? "Effacer et recommencer" : "Nouvelle démonstration"}
            </button>
          </div>
        </> : <>
        {!!result.positives.length && <><h3>Mes forces</h3>
          {result.positives.map(item=><p className="fr-strength" key={item}><Icon name="check" size={19}/>{item}</p>)}</>}
        {result.kept > 0 && !result.passages.length && <p className="fr-remaining">Il reste {result.kept===1?"un passage":result.kept+" passages"} à revoir.</p>}
        {result.sources && <small>Vérifie les faits et les citations dans tes sources.</small>}
        <div className="fr-challenge"><h3>Mon défi pour la prochaine rédaction</h3><p>{result.challenge}</p></div>
        {error && <p className="fw-error" role="alert">{error}</p>}
        <div className="fr-report-actions">
          <button type="button" onClick={close}>Revenir à mon texte</button>
          <button type="button" onClick={leave} disabled={busy}>
            {busy ? "Enregistrement…" : "Revenir au tableau de bord"}
          </button>
        </div>
        </>}
      </section>
    </div>
  </dialog>;
}
