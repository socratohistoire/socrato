import { CAUSES_CONSEQUENCES_LEARNING_QUESTION } from "../teacher-activity-creator/intellectual-operation-learning.ts";
import { sectionAReferences } from "../pedagogical-reference/section-a/references.ts";
import { PEDAGOGICAL_QUESTION_CATALOG } from "../pedagogical-reference/question-catalog.ts";
import { INTELLECTUAL_OPERATIONS } from "../pedagogical-reference/intellectual-operations.ts";
import { diagnose, type Entry } from "./diagnosis.ts";
import { rubric } from "./rubrics.ts";

const rail = "question:politique-nationale:document-interpretation-006";
const voices = "question:acte-union:document-interpretation-003";
const war = "question:premiere-guerre-mondiale:causalite-creation-sdn";

export const questions = [...PEDAGOGICAL_QUESTION_CATALOG, CAUSES_CONSEQUENCES_LEARNING_QUESTION].filter(q=>sectionAReferences[q.id] && rubric(q.id)).map(q=>({
  id:q.id, prompt:q.prompt, notion:rubric(q.id)!.notion,
  operation:INTELLECTUAL_OPERATIONS.find(op=>op.id===q.operationId)!.officialLabel,
}));

// Observations fictives explicites pour tester l’interface sans requête payante.
type Observation = ["correct"|"partial"|"error"|"unknown", string];
function example(id:string, questionId:string, answer:string, facts:Observation[], reasoning:Observation,
  context = "none", contextQuote = "", helped = false):Entry {
  const q = questions.find(q=>q.id===questionId)!;
  const diagnostic = diagnose({questionId,question:q.prompt,operation:q.operation,answer,helped,attempt:helped?2:1},{
    facts:facts.map(([status,quote],i)=>({number:i+1,status,quote})),
    reasoning:reasoning[0], reasoningQuote:reasoning[1],context,contextQuote,
  })!;
  return {id,diagnostic};
}
const unknown:Observation = ["unknown",""];
export const examples:Entry[] = [
  example("rail-fait",rail,"Le train permet aux familles de s’installer dans l’Ouest. Elles vendent alors leur blé aux États-Unis, ce qui développe le marché intérieur canadien.",
    [["correct","Le train"],["correct","permet aux familles de s’installer dans l’Ouest"],["error","aux États-Unis, ce qui développe le marché intérieur canadien"]],
    ["partial","Elles vendent alors leur blé aux États-Unis"]),
  example("union-positions",voices,"Russell appuie l’Union parce qu’un seul Parlement pourrait régler les problèmes politiques. La Fontaine est lui aussi en faveur de l’Union.",
    [["correct","Russell appuie l’Union"],["error","La Fontaine est lui aussi en faveur de l’Union"]],unknown),
  example("guerre-lien",war,"Il y a eu beaucoup de morts. Les pays veulent la paix. La Société des Nations réunit les États pour négocier.",
    [["correct","beaucoup de morts"],["correct","Les pays veulent la paix"],["correct","La Société des Nations réunit les États pour négocier"]],
    ["partial","Il y a eu beaucoup de morts. Les pays veulent la paix."]),
  example("rail-document",rail,"J’ai choisi la lettre sur le transport des soldats parce qu’elle parle du train. Donc elle montre le commerce du blé.",
    [unknown,unknown,unknown],unknown,"source","la lettre sur le transport des soldats"),
  example("union-consigne",voices,"Je dois nommer les deux colonies réunies. Ce sont le Haut-Canada et le Bas-Canada.",
    [unknown,unknown],unknown,"task","Je dois nommer les deux colonies réunies"),
  example("guerre-aide",war,"Pour éviter de nouvelles pertes humaines, les États cherchent à maintenir la paix. Ils fondent donc la SDN pour régler leurs conflits par la négociation.",
    [["correct","pertes humaines"],["correct","maintenir la paix"],["correct","la SDN pour régler leurs conflits par la négociation"]],
    ["correct","Pour éviter de nouvelles pertes humaines, les États cherchent à maintenir la paix. Ils fondent donc la SDN"],"none","",true),
  example("rail-inconnu",rail,"Il aide les gens.",[unknown,unknown,unknown],unknown,"unclear","Il aide les gens"),
  example("union-reussie",voices,"Russell approuve l’Union pour résoudre les difficultés politiques, alors que La Fontaine la rejette parce que le Bas-Canada n’a pas donné son accord.",
    [["correct","Russell approuve l’Union pour résoudre les difficultés politiques"],["correct","La Fontaine la rejette parce que le Bas-Canada n’a pas donné son accord"]],
    ["correct","Russell approuve l’Union pour résoudre les difficultés politiques, alors que La Fontaine la rejette"]),
  example("guerre-erreur",war,"Pour éviter de nouveaux morts, plusieurs pays veulent maintenir la paix. Ils créent donc l’ONU en 1919 pour négocier.",
    [["correct","éviter de nouveaux morts"],["correct","maintenir la paix"],["error","l’ONU en 1919"]],
    ["correct","Pour éviter de nouveaux morts, plusieurs pays veulent maintenir la paix. Ils créent donc l’ONU"]),
];
