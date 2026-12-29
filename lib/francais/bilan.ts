import { selected, targeted, targets, languageCodes } from "./targets.ts";
import { criteria, scales, type Review } from "./model.ts";
import { languageCounts, type Guidance, type Role } from "./revision.ts";

const strengths: Partial<Record<Role,string>> = {
  adaptation:"Tu tiens compte de la consigne.", coherence:"Tu relies clairement tes idées.",
  thesis: "Tu exprimes clairement ta position.",
  argument: "Tu présentes une affirmation qui soutient ta position.",
  explanation: "Tu expliques pourquoi ton argument est pertinent.",
  support: "Tu relies une preuve ou un appui à ton argument.",
  link: "Tu relies ton argument à ta thèse.",
  summary: "Ta conclusion reprend les idées principales.",
};
const practice: Record<Role,string> = {
  adaptation:"Relis la consigne et vérifie l’effet que tu veux produire.", coherence:"Vérifie comment chaque idée prépare la suivante.",
  context: "Aide ton destinataire à comprendre l’enjeu dont tu parles.",
  issue: "Vérifie que le sujet du débat est clair pour ton destinataire.",
  thesis: "Relis ton texte en te demandant quelle position ton destinataire retiendra.",
  outline: "Annonce les idées que tu développeras ensuite.",
  argument: "Pour chaque argument, formule une affirmation qui défend ta thèse.",
  explanation: "Explique pourquoi ton affirmation soutient ta position.",
  support: "Demande-toi comment ton exemple, ton expérience ou ton fait soutient ton argument.",
  link: "Relie chaque argument à la position que tu défends.",
  reminder: "Compare ta conclusion à ta thèse pour vérifier que tu défends la même position.",
  summary: "Montre dans ta conclusion pourquoi ta position mérite d’être retenue.",
  opening: "Relie ton ouverture au sujet que tu viens de défendre.",
};
const languagePractice = [
  "Relis les mots importants et vérifie leur sens dans la phrase.",
  "Relis chaque phrase en repérant le sujet et le verbe principal.",
  "Repère les groupes en début de phrase et vérifie où placer les virgules.",
  "Vérifie tes accords en reliant chaque verbe à son sujet et chaque adjectif au nom qu’il qualifie.",
];

export function recap(review: Review, options: Guidance) {
  const stages = review.stages;
  const rows = criteria.flatMap(([name],i)=>{
    if ((options.codes && targeted(options)) || !(i<2 ? options.structure : options.language) || review.scores[i] < 0) return [];
    const start = stages?.firstScores?.[i];
    return [{ name, start: start !== undefined && start >= 0 ? start : null, end: review.scores[i], max: scales[i][0] }];
  });
  const parts = options.structure ? stages?.structure?.sections.flatMap(s=>s.parts) ?? [] : [];
  const remaining = parts.filter(p=>p.status==="improve");
  const positives: string[] = [];
  const focus = stages?.firstFocus;
  const roles: Role[] = [...(focus ? [focus] : []), "support","thesis","explanation","argument","link","summary","adaptation","coherence"];
  for (const role of new Set(roles)) {
    const skill = strengths[role];
    if (skill && parts.some(p=>p.role===role && p.status==="ok") && !remaining.some(p=>p.role===role)) {
      positives.push(skill);
      break;
    }
  }
  const first = stages?.firstLanguageCounts;
  const now = languageCounts(review.marks);
  const passages:{name:string;start:number;end:number;rechecked:boolean}[]=[];
  if (targeted(options)) {
    if (options.structure && stages?.structure) {
      passages.push({name:selected(options,"A") && selected(options,"C") ? "Contenu" : selected(options,"A") ? targets.A : targets.C,
        start:stages.firstIssues?.structure ?? remaining.length,end:remaining.length,rechecked:stages.readings?.structure===2});
    }
    if (options.language && stages?.language) {
      const labels=[targets.V,targets.S,targets.P,selected(options,"U") && selected(options,"G") ? "Orthographe" : selected(options,"G") ? targets.G : targets.U];
      const enabled=[selected(options,"V"),selected(options,"S"),selected(options,"P"),selected(options,"U") || selected(options,"G")];
      for (const [i,name] of labels.entries()) if (enabled[i]) {
        passages.push({name,start:first?.[i] ?? now[i],end:now[i],rechecked:stages.readings?.language===2});
      }
    }
  }
  const restricted=languageCodes.some(c=>!selected(options,c));
  if (options.language && stages?.language) {
    if (!review.marks.length) {
      const n = stages.firstIssues?.language ?? 0;
      positives.push(restricted ? "Aucune erreur repérée pour les aspects de langue choisis." : n > 1 ? "Socrato avait repéré "+n+" erreurs de langue. Il n’en repère plus dans ta dernière version."
        : "Socrato n’a repéré aucune erreur de langue dans ta dernière version.");
    }
    else if (first && first.reduce((n,c)=>n+c,0) > review.marks.length) positives.push("Ta dernière version contient moins d’erreurs de langue repérées.");
  }
  const counts = review.marks.length ? now : first ?? now;
  const main = counts.indexOf(Math.max(...counts));
  const tip=(i:number)=>i===3 && !selected(options,"G") ? "Vérifie la graphie des mots dans le dictionnaire." : languagePractice[i];
  const challenge = remaining[0] ? practice[remaining[0].role]
    : options.language && counts[main] ? tip(main)
    : options.structure && focus ? practice[focus]
    : options.structure ? parts.some(p=>p.role==="adaptation" || p.role==="coherence") ? practice[parts[0].role] : practice.link
    : tip([selected(options,"V"),selected(options,"S"),selected(options,"P"),true].findIndex(Boolean));
  return {
    rows, passages, positives, challenge,
    start: rows.every(r=>r.start !== null) ? rows.reduce((sum,r)=>sum+(r.start ?? 0),0) : null,
    end: rows.reduce((sum,r)=>sum+r.end,0),
    max: rows.reduce((sum,r)=>sum+r.max,0),
    kept: remaining.length + (options.language ? review.marks.length : 0),
    sources: parts.some(p=>p.source),
  };
}
