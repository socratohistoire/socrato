"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";

type Tool = "pointer" | "pen" | "marker" | "eraser";
type Line = { path: string; color: string; marker: boolean };
type Drawing = { lines: Line[]; undo: Line[][] };
const empty: Drawing = { lines: [], undo: [] };
const colors = [["Rouge","#e63846"],["Bleu","#2788ed"],["Vert","#129771"],["Noir","#192c44"]] as const;

export function ProjectionInk({scene,zoom,setZoom}: {scene:string;zoom:number;setZoom:(value:number)=>void}) {
  const [expanded, show] = useState(false);
  const [tool, select] = useState<Tool>("pointer");
  const [color, choose] = useState<string>(colors[0][1]);
  const [drawings, save] = useState<Record<string,Drawing>>({});
  const [offset, scroll] = useState("");
  const bar = useRef<HTMLElement>(null);
  const active = useRef<{pointer:number;path:string} | null>(null);
  const preview = useRef<SVGPathElement>(null);
  // En quittant le document, le premier toucher doit agir sur l’activité.
  const [drawingScene, setDrawingScene] = useState(scene);
  if (drawingScene !== scene) {
    setDrawingScene(scene);
    select("pointer");
    show(false);
  }
  // Ne jamais superposer un trait à un autre passage après un déplacement du texte.
  useEffect(() => {
    const root = bar.current!.parentElement!;
    const measure = () => {
      const panels = root.querySelectorAll<HTMLElement>(scene.startsWith("doc-")
        ? ".hp-reader .hp-paper,.hp-reader .document-image-viewer__viewport"
        : ".hp-stage,.hp-side .hp-paper,.message-list,.question-pane,.documents-pane");
      scroll([root.clientWidth,root.clientHeight,...Array.from(panels,p=>[p.scrollLeft,p.scrollTop].join(","))].join(":"));
    };
    measure();
    root.addEventListener("scroll",measure,true);
    window.addEventListener("resize",measure);
    const escape = (event: KeyboardEvent) => {
      if(event.key==="Escape") { select("pointer");show(false); }
    };
    window.addEventListener("keydown",escape);
    return () => {
      root.removeEventListener("scroll",measure,true);
      window.removeEventListener("resize",measure);
      window.removeEventListener("keydown",escape);
    };
  },[scene]);
  const key = [scene,zoom,offset].join("/");
  const {lines,undo} = drawings[key] ?? empty;
  const drawing = tool !== "pointer";
  const toggleLabel = drawing ? "Revenir au pointeur" : "Activer le stylet";
  function update(next:Line[],history=[...undo.slice(-39),lines]) {
    save(old=>({...old,[key]:{lines:next,undo:history}}));
  }
  function point(e:PointerEvent<SVGSVGElement>){
    const box = e.currentTarget.getBoundingClientRect();
    return Math.round(e.clientX-box.left)+" "+Math.round(e.clientY-box.top);
  }
  function finish(e:PointerEvent<SVGSVGElement>) {
    const line = active.current;
    if (!line || e.pointerId!==line.pointer) return;
    active.current=null;
    preview.current?.removeAttribute("d");
    update([...lines,{path:line.path+" L"+point(e),color:tool==="marker"?"#ffd526":color,marker:tool==="marker"}]);
    show(false);
  }
  return <>
    <svg className="hp-ink" aria-hidden="true" data-tool={tool} strokeLinecap="round" strokeLinejoin="round" fill="none"
      onPointerDown={e=>{
        if(tool==="eraser" || tool==="pointer" || active.current) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        active.current={pointer:e.pointerId,path:"M"+point(e)};
      }}
      onPointerMove={e=>{
        if(active.current?.pointer!==e.pointerId) return;
        active.current.path+=" L"+point(e);
        preview.current?.setAttribute("d",active.current.path);
      }}
      onPointerCancel={()=>{active.current=null;preview.current?.removeAttribute("d");}}
      onPointerUp={finish}>
      {lines.map((line,i)=><path key={i} d={line.path} stroke={line.color} opacity={line.marker ? 0.44 : 1}
        strokeWidth={line.marker?23:4} onPointerDown={()=>{if(tool==="eraser")update(lines.filter((_,n)=>n!==i));}}/>)}
      <path ref={preview} stroke={tool==="marker"?"#ffd526":color} strokeWidth={tool==="marker"?23:4} opacity={tool==="marker" ? 0.44 : 1}/>
    </svg>
    <aside ref={bar} className="hp-tools" aria-label="Outils du tableau">
      <button title={toggleLabel} aria-label={toggleLabel} onClick={()=>{
        select(drawing ? "pointer" : "pen");
        show(!drawing);
      }}>
        <svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
          {drawing ? <path d="M4 3l16 10-7 1 4 7-3 1-4-7-5 5z" fill="currentColor"/> :
            <path d="m4 16 13-13 4 4-13 13-5 1zM14 6l4 4M13 21h9"/>}
        </svg>
      </button>
      {drawing && <button className="hp-ink-choice" aria-expanded={expanded} title="Outils du stylet"
        aria-label="Outils du stylet" onClick={()=>show(!expanded)}>
        {tool==="eraser" ?
          <svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m3 15 12-12 7 7-10 10H8zM8 10l7 7M12 20h10"/></svg> :
          <span style={{background:tool==="marker" ? "#ffd526" : color}}/>}
      </button>}
      <button onClick={()=>setZoom(Math.round(zoom*10-1)/10)} disabled={zoom<=.8} aria-label="Réduire le texte">A−</button>
      <button onClick={()=>setZoom(Math.round(zoom*10+1)/10)} disabled={zoom>=1.6} aria-label="Agrandir le texte">A+</button>
      {expanded && <div className="hp-palette">
        <div>{colors.map(([label,ink])=><button key={ink} title={label} aria-label={label} aria-pressed={tool==="pen" && color===ink} onClick={()=>{choose(ink);select("pen");show(false);}}><span style={{background:ink}}/></button>)}</div>
        <button aria-pressed={tool==="marker"} onClick={()=>{select("marker");show(false);}}>Surligneur</button>
        <button aria-pressed={tool==="eraser"} onClick={()=>{select("eraser");show(false);}}>Efface</button>
        <button disabled={!undo.length} onClick={()=>update(undo[undo.length-1],undo.slice(0,-1))}>↶ Annuler</button>
        <button disabled={!lines.length} onClick={()=>update([])}>Tout effacer</button>
      </div>}
    </aside>
  </>;
}
