// Modèle du Guide à l’intention des parents, HQC 4e secondaire, p. 14, adapté au tutoiement.
// Chaque élément est présenté séparément dans le cahier et dans la conversation.
export function causalInstruction(first: string, second: string, third: string) {
  return [
    "Réponds à la question en précisant les éléments ci-dessous et en les liant entre eux.",
    first, second, third,
  ].join("\n");
}
