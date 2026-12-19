/** Vérification effectuée dans l'analyse initiale, jamais par une seconde requête. */
export const beforeRefusal = `VÉRIFICATION PÉDAGOGIQUE avant tout refus, pour chaque élément de l'étape en cours :
1. Vérifie le sens historique selon les sources, le programme et le contexte. Ne confonds pas omission et contradiction.
2. Relis la consigne et les acquis de l'élève. Quel minimum reste réellement à démontrer ?
3. Accepte les équivalents, même brefs, maladroits, implicites mais nets, ou répartis entre plusieurs phrases. N'invente pas un lien absent.
4. N'impose ni vocabulaire modèle, ni détail facultatif, ni justification supplémentaire. Si le minimum est atteint, valide.
5. Vérifie que l'indice vise uniquement la difficulté réelle, avec un document pertinent s'il y a lieu. En cas de doute, demande une précision sans déclarer d'erreur. Ne montre pas ces vérifications.`;

const grounds = {
  explicite: ["accepted", "juste", "present"],
  equivalent: ["accepted", "juste", "present"],
  manque: ["partial", "missing", "incomplet", "repeated", "unrelated"],
  contradiction: ["incorrect", "errone"],
  doute: ["unsure", "ambigu", "unclear"],
  inchange: ["unchanged"],
};

export const controlSchema = { type: "string", enum: Object.keys(grounds) };
export const pedagogicalCheck = beforeRefusal + `
Dans controle, indique le fondement avant le verdict : explicite ou equivalent si suffisant, manque pour une exigence absente ou un lien non démontré, contradiction pour un fait ou lien effectivement faux, doute si ambigu. Réserve inchange au statut unchanged. N'ajoute aucune justification de ce contrôle.`;

/** Un contrôle absent ou incompatible ne doit ni retirer un acquis ni coûter un essai. */
export function consistentCheck(control: unknown, status: string): boolean {
  return typeof control === "string" && Object.hasOwn(grounds, control)
    && grounds[control as keyof typeof grounds].includes(status);
}
