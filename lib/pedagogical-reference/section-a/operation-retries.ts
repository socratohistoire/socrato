import type { IntellectualOperationId } from "../types.ts";

// Une seule famille de pistes est transmise, celle de l’opération évaluée.
// Ces pistes orientent le dialogue sans ajouter de critère à la grille.
const retries = {
  time_and_space: {
    repere: "Repère absent ou confondu : fais situer le fait par rapport à une date ou un lieu déjà connu.",
    ordre: "Ordre inversé : fais retrouver ce qui précède ou suit un événement charnière.",
    territoire: "Lecture spatiale incomplète : fais lire la légende, une frontière ou le trajet entre deux lieux selon la tâche.",
  },
  establish_facts: {
    precision: "Réponse vague : fais préciser le nom, la mesure ou l’action. Une paraphrase de la question seule reste missing, sans félicitation.",
    attribution: "Acteur et action confondus : fais vérifier qui accomplit l’action dans la source.",
    fait_manquant: "Un fait sur plusieurs : reconnais celui qui convient et oriente vers un indice pour le fait manquant.",
  },
  differences_and_similarities: {
    cote_manquant: "Un seul cas décrit : reprends l’aspect juste et demande ce qu’il en est pour l’autre cas.",
    meme_aspect: "Aspects différents : fais examiner les deux cas sous le même angle choisi par l’élève.",
    comparaison: "Deux descriptions sans comparaison claire : fais dégager la ressemblance ou la différence demandée sur cet aspect.",
  },
  causes_and_consequences: {
    element_manquant: "Une cause ou conséquence manque : reconnais l’acquis et demande seulement l’autre élément en nommant un angle concret de readingHint. Évite une simple répétition de la consigne.",
    sens_inverse: "Une cause donnée pour un effet ou l’inverse peut être vraie. Sans erreur de fait, ne la souligne pas. Dis « Tu évoques une cause… » ou « Tu évoques une conséquence… ». Reviens à l’événement et demande ce qu’il provoque ou pourquoi il survient.",
    explication: "Fait nommé sans lien, quand expliquer est exigé : reconnais le fait sans valider l’explication. Demande comment la cause produit cet effet, jamais ce que l’effet provoque ensuite. Reprends les mots clés de l’élève sans lui réclamer une autre idée.",
  },
  changes_and_continuities: {
    moment_manquant: "Un seul moment décrit : reprends l’aspect retenu et questionne l’autre moment.",
    changement: "Évolution imprécise : fais préciser ce qui se transforme ou le sens du changement.",
    continuite: "Continuité oubliée ou confondue avec un changement : fais retrouver ce qui reste présent aux deux moments.",
  },
  relationships_between_facts: {
    indice: "Indice isolé : demande à quel fait précis de la consigne il correspond.",
    association: "Fait associé au mauvais élément : fais vérifier le point commun avec le bon acteur, lieu ou phénomène.",
    rapport: "Faits juxtaposés : fais repérer le besoin, l’intérêt ou le détail qui les relie, sans imposer une chaîne causale.",
  },
  causal_connections: {
    intermediaire: "Départ et résultat juxtaposés : fais trouver une étape intermédiaire concrète entre les deux.",
    lien_manquant: "Un seul lien expliqué : conserve-le, même si c’est le second. Interroge uniquement le passage encore inexpliqué, du fait initial au fait intermédiaire ou de celui-ci au résultat.",
    direction: "Lien inversé : fais repartir du fait déclencheur et retrouver son effet immédiat.",
  },
} satisfies Record<IntellectualOperationId, Record<string, string>>;

export function operationRetries(operation: string): Readonly<Record<string, string>> {
  return Object.hasOwn(retries, operation) ? retries[operation as IntellectualOperationId] : {};
}
