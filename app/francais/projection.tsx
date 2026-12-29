import { useEffect, useRef, useState, type PointerEvent } from "react";
import { projectionPoints } from "../../lib/francais/projection";
import type { Review } from "../../lib/francais/model";
import type { Batch } from "../../lib/francais/batch";
import type { Step } from "../../lib/francais/revision";
import type { Selection } from "./revision";
import { Icon } from "./icons";
import "./projection.css";

const colors = [["Rouge","#dc3046"],["Bleu","#1456d5"],["Vert","#008460"],["Jaune","#f2ab0c"]] as const;
type Stroke = { color: string; path: string };

export function ProjectionBar({title, tools, toggleTools, exit, scene, zoom, setZoom}: {
  title:string; tools:boolean; toggleTools:()=>void; exit:()=>void; scene:string; zoom:number; setZoom:(value:number)=>void;
}) {
  const [penMode, setPenMode] = useState<"off"|"open"|"compact">("off");
  const drawing = penMode !== "off";
  const expanded = penMode === "open";
  const [color, choose] = useState<string>(colors[0][1]);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const active = useRef<{pointer:number; path:string} | null>(null);
  const line = useRef<SVGPathElement>(null);
  const bar = useRef<HTMLElement>(null);
  function clear() {
    active.current = null;
    line.current?.removeAttribute("d");
    setStrokes(old => old.length ? [] : old);
  }
  useEffect(() => {
    const page = bar.current!.parentElement!;
    // L’encre est attachée à la vue, jamais au contenu transmis pour correction.
    function resumeEditing() {
      if (page.querySelector(".fw-text") === document.activeElement) setPenMode("off");
    }
    page.addEventListener("focusin",resumeEditing);
    page.addEventListener("input",clear);
    function scroll(e:Event) {
      if (!(e.target instanceof Element && e.target.closest(".fp-pen"))) clear();
    }
    page.addEventListener("scroll",scroll,true);
    window.addEventListener("resize",clear);
    return () => {
      page.removeEventListener("focusin",resumeEditing);
      page.removeEventListener("input",clear);
      page.removeEventListener("scroll",scroll,true);
      window.removeEventListener("resize",clear);
    };
  }, []);
  useEffect(() => () => clear(), [scene]);
  useEffect(() => {
    function escape(e:KeyboardEvent) {
      if (e.key !== "Escape" || document.querySelector("dialog[open]")) return;
      if (drawing) setPenMode("off");
      else if (tools) toggleTools();
      else exit();
    }
    window.addEventListener("keydown",escape);
    return () => window.removeEventListener("keydown",escape);
  }, [drawing,tools,toggleTools,exit]);

  function point(e:PointerEvent<SVGSVGElement>) {
    const rect=e.currentTarget.getBoundingClientRect();
    return (e.clientX-rect.left).toFixed(1)+" "+(e.clientY-rect.top).toFixed(1);
  }
  function finish(e:PointerEvent<SVGSVGElement>) {
    const pen=active.current;
    if (pen?.pointer!==e.pointerId) return;
    active.current=null;
    line.current?.removeAttribute("d");
    setStrokes(history=>[...history,{path:pen.path,color}]);
    setPenMode("compact");
  }
  return <>
    <header ref={bar} className="fp-bar">
      <div className="fp-title"><i className="fw-symbol"/><h1 title={title}>{title}</h1></div>
      <button aria-pressed={tools} onClick={()=>{setPenMode("off");toggleTools();}}><Icon name="sliders"/>Outils</button>
      <button aria-label="Quitter la projection" title="Quitter la projection" onClick={exit}>
        <Icon name="shrink"/><span>Quitter</span>
      </button>
    </header>
    <div role="group" aria-label="Stylet et taille du texte" className="fp-pen" data-mode={penMode}>
      <button className="fp-pencil" aria-label="Stylet" aria-expanded={expanded} aria-pressed={drawing}
        title={expanded ? "Réduire la palette" : "Stylet"}
        onClick={()=>setPenMode(expanded ? "compact" : "open")}>
        <Icon name="pencil" size={24}/><small>Stylet</small>
        {drawing && <i style={{background:color}}/>}
      </button>
      <div className="fp-size" role="group" aria-label="Taille du texte">
        <button aria-label="Réduire le texte" disabled={zoom<=-8} onClick={()=>setZoom(zoom-4)}>A−</button>
        <button aria-label="Agrandir le texte" disabled={zoom>=16} onClick={()=>setZoom(zoom+4)}>A+</button>
      </div>
      {expanded && <div className="fp-palette">
        <div role="group" aria-label="Couleur du stylet" className="fp-colors">
          {colors.map(([label,ink])=><button key={label} aria-label={label} title={label}
            aria-pressed={ink===color} onClick={()=>choose(ink)}>
            <i style={{background:ink}}>{ink===color && <Icon name="check" size={18}/>}</i>
          </button>)}
        </div>
        <button aria-label="Annuler le dernier trait" title="Annuler le dernier trait" disabled={!strokes.length}
          onClick={()=>setStrokes(s=>s.slice(0,-1))}><Icon name="undo"/></button>
        <button aria-label="Effacer les dessins" title="Effacer les dessins" disabled={!strokes.length}
          onClick={clear}><Icon name="clear"/></button>
      </div>}
      {drawing && <button className="fp-finish" title="Revenir au texte" aria-label="Terminer le dessin"
        onClick={()=>setPenMode("off")}><Icon name="check" size={24}/><small>Fini</small></button>}
    </div>
    <svg className="fp-ink" data-drawing={drawing} aria-label="Dessin temporaire" aria-hidden={!drawing}
      fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="5"
      onPointerDown={e=>{
        if (e.button!==0 || active.current) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        const path="M"+point(e)+"l0.01 0";
        active.current={pointer:e.pointerId,path};
        line.current?.setAttribute("d",path);
      }}
      onPointerMove={e=>{
        const pen=active.current;
        if (pen?.pointer!==e.pointerId) return;
        pen.path+="L"+point(e);
        line.current?.setAttribute("d",pen.path);
      }}
      onPointerUp={finish} onLostPointerCapture={finish} onPointerCancel={finish}>
      {strokes.map(({color,path},i)=><path key={i} stroke={color} d={path}/>)}
      <path ref={line} stroke={color}/>
    </svg>
  </>;
}

type PanelProps = {
  review:Review; step:Step; selection:Selection; select:(s:Selection)=>void;
  batch:Batch; edit:()=>void; loading:Step|null;
  decide:(id:string,decision:"kept"|"added")=>void;
};
export function ProjectionPanel({review,step,selection,select,batch,edit,loading,decide}:PanelProps) {
  const [phase, setPhase] = useState(0);
  const points=projectionPoints(review,step);
  const index=points.findIndex(p=>p.section===selection.section && p.part===selection.part);
  const point=points[index];
  const final=review.stages?.readings?.[step]===2;
  const status=point && batch.statuses[point.id];
  const editable=!!status && step===batch.active && !final && !loading;
  const added=point && batch.decisions.added.includes(point.id);
  const move=(i:number)=>select({section:points[i].section,part:points[i].part});
  const changed=status==="modified";
  const stages=["Observer","Identifier","Comprendre"];
  const prompt=step==="language" ? "Que remarquez-vous dans ce passage ?" : "Comment améliorer ce texte ?";
  return <section className="fp-panel" aria-label="Correction collective" data-revealed={!!point && phase>0 && !changed}>
    <header>
      <strong><i className="fw-symbol"/> Socrato</strong>
      {point && <span>Passage {index+1} sur {points.length}</span>}
    </header>
    <div className="fp-body" aria-live="polite">
      {!point ? <>
        <h2><Icon name="check"/> {step==="language"?"Langue":"Contenu"}</h2>
        <p>{review.stages?.[step]?.priority || review.priority}</p>
      </> : <>
        {changed ? <h2>Passage modifié</h2> : <>
          <div className="fp-steps" role="group" aria-label="Étapes de la correction">
            {stages.map((label,i)=><button key={label} type="button" disabled={i>phase+1}
              aria-current={phase===i?"step":undefined} onClick={()=>setPhase(i)}>
              <span aria-hidden="true">{i+1}</span>{label}
            </button>)}
          </div>
          {status==="kept" ? <small>Formulation conservée</small> :
            point.status==="advice" ? <small>Conseil facultatif</small> :
            point.status==="verify" ? <small>À vérifier</small> : null}
          <h2>{phase===0 ? prompt : point.label}</h2>
          {phase===2 && <p className="fp-hint">{point.hint}</p>}
          <button className={phase===2 ? "fp-hide" : "fp-gold"} type="button"
            onClick={()=>setPhase((phase+1)%3)}>
            <Icon name={phase===2?"undo":"light"}/>
            {phase===0 ? step==="language" ? "Révéler le code" : "Révéler le critère"
              : phase===1 ? final ? "Afficher la correction" : "Afficher l’indice"
              : "Masquer les indices"}
          </button>
        </>}
        {editable && <div className="fp-options">
          {status==="pending" && <button onClick={edit}><Icon name="pencil"/>Modifier le passage</button>}
          {batch.dirty && (added || status==="pending") &&
            <button onClick={()=>decide(point.id,"added")}>{added?"Annuler l’ajout déclaré":"J’ai complété ailleurs"}</button>}
          {status!=="modified" && <button onClick={()=>decide(point.id,"kept")}>
            {status==="kept"?"Revoir ce passage":"Conserver la formulation"}
          </button>}
        </div>}
      </>}
    </div>
    {points.length>1 && <nav aria-label="Passages à revoir">
      <button disabled={!!loading || index<=0} onClick={()=>move(index-1)}><Icon name="back"/>Précédent</button>
      <button disabled={!!loading || index>=points.length-1} onClick={()=>move(index+1)}>Suivant<Icon name="arrow"/></button>
    </nav>}
  </section>;
}
