import type { ApprovedQuestion } from "../pedagogical-reference/types.ts";

// Préparer la banque une fois à la création de la séance, sans toucher au corrigé.
export function sessionAssociation(question?: Pick<ApprovedQuestion, "id" | "associationInteraction">) {
  const interaction = question?.associationInteraction;
  if (!interaction || question?.id !== "question:acte-union:interactive-association-001") return interaction;
  const items = [...interaction.items];
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  if (items.length > 1 && items.every(({ id }, i) => id === interaction.targets[i]?.correctItemId)) {
    [items[0], items[1]] = [items[1], items[0]];
  }
  return { ...interaction, items };
}
