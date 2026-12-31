import type { GuideBank } from "./types.ts";

const familyDecision = "Que décident de faire les familles intéressées par ces campagnes?";

export function prairieRecruitmentFollowUp(answer: string) {
  const ad = /affiche|publicité|annonce|publicitaire|brochure|dépliant/iu.test(answer);
  return {
    recognition: ad
      ? "Tu as bien expliqué pourquoi le gouvernement fait de la publicité à l’étranger."
      : /agents?|recrut/iu.test(answer) ? "Tu as bien expliqué pourquoi le gouvernement recrute à l’étranger." : undefined,
    prompt: /\b(?:terres?|gratuites?|gratuits?|offres?|acres?)\b/iu.test(answer)
      ? "Que décident de faire les familles attirées par cette offre?" : familyDecision,
  };
}

export default {
  "question:flux-migratoires:causalite-peuplement-ouest": [
    ["Le gouvernement veut attirer de nouveaux habitants dans l’Ouest. Accepter un but exprimé dans le premier lien.", ["FM-STRATHCONA"], "Quel est le but du gouvernement dans l’Ouest?", "Quel besoin évoqué au début de la lettre le gouvernement veut-il combler dans l’Ouest?"],
    ["Pour atteindre ce but, le gouvernement fait connaître l’Ouest à des candidats à l’immigration à l’étranger. Accepter la publicité, les agents ou une autre forme de recrutement à l’étranger.", ["FM-LAST-BEST-WEST", "FM-STRATHCONA"], "Comment le gouvernement s’y prend-il pour attirer des gens d’autres pays dans l’Ouest?", "Pourquoi le gouvernement propose-t-il un contact à Londres aux personnes qui lisent l’affiche?"],
    ["Les campagnes attirent des immigrants qui s’établissent dans les Prairies et contribuent à la hausse de population. Accepter un effet implicite clair. Les effectifs ne comptent pas uniquement les immigrants.", ["FM-PRAIRIES-1916", "FM-LAST-BEST-WEST"], familyDecision, "Quelle décision des familles intéressées par les terres peut expliquer en partie la hausse du nombre d’habitants?"],
  ],
  "question:flux-migratoires:origines-1901-1921": [
    ["Accepter la diversification des origines ou une évolution exacte de la part d’un groupe parmi les arrivants. Une seule tendance suffit, sans chiffre obligatoire. Relancer sur les origines si l’élève parle uniquement du nombre total.", ["FM-ORIGINES"], "Que remarques-tu en comparant la part des différents groupes en 1905 et en 1914?", "Choisis un groupe dans le tableau. Comment sa place parmi les nouveaux arrivants évolue-t-elle entre la première et la dernière année?"],
  ],
  "question:flux-migratoires:encourager-immigration": [
    ["Un objectif fédéral suffit. Accepter le peuplement de l’Ouest, la mise en culture des terres ou le recrutement de travailleurs. Ne pas confondre un moyen ou un avantage individuel avec le but du gouvernement.", ["FM-160-ACRES", "FM-SIFTON-1902"], "Quel résultat le gouvernement espère-t-il obtenir en attirant des immigrants?", "Relis la fin du discours et observe l’affiche. Quel avenir le gouvernement envisage-t-il pour ces terres?"],
  ],
} satisfies GuideBank;
