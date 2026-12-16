type Accompaniment = { criteria: readonly string[]; hint: string };
const GUIDES: Readonly<Record<string, Accompaniment>> = {
  "document-interpretation-001": {
    criteria: ["Relier deux recommandations de Bagot aux précisions apportées par Ryerson : par exemple, écoles industrielles vers travail agricole et résidence, coopération religieuse vers direction confessionnelle et instruction religieuse. Deux liens fidèles suffisent; ne pas exiger tous les détails du programme, les dates exactes ou la création immédiate du réseau ultérieur des pensionnats. Le projet est celui des autorités coloniales, pas une demande attribuable à tous les parents autochtones."],
    hint: "Dans le premier texte, choisis deux recommandations. Quels passages du second texte les transforment en mesures scolaires plus concrètes?",
  },
  "document-interpretation-002": {
    criteria: ["Relever un changement visible des cheveux OU des vêtements de Thomas Moore et le relier à une volonté de transformation selon les normes eurocanadiennes. Le mot assimilation n’est pas obligatoire si l’idée est expliquée. Un seul changement suffit; ne pas exiger cheveux et vêtements ni une analyse complète de propagande. Ne pas déduire des photographies son consentement, ses sentiments ou une supériorité culturelle."],
    hint: "Compare un seul détail de son apparence sur les deux portraits. Quelle norme l’école cherche-t-elle à lui faire adopter selon la présentation gouvernementale?",
  },
  "document-interpretation-003": {
    criteria: ["Expliquer la séparation ou l’affaiblissement des liens entre enfants et familles en s’appuyant sur un élément observable : clôture, école séparée du campement, tentes ou tipis hors de l’enceinte. Une conséquence et un fait suffisent. La transmission culturelle peut enrichir la réponse mais n’est pas un deuxième effet obligatoire. La notice attribue les campements à des familles avec prudence; ne pas affirmer connaître toutes les personnes ou leur intention de visite."],
    hint: "Où se situent l’école et le campement par rapport à la clôture? Relie cette séparation à un effet possible sur les contacts entre les enfants et leur famille.",
  },
  "document-interpretation-004": {
    criteria: ["Relier un indice religieux de chaque photographie (religieuse ou croix dans la classe et prières au dortoir) à une conséquence culturelle : place imposée au christianisme, marginalisation des spiritualités autochtones ou fragilisation de leur transmission. Une seule conséquence expliquée suffit. Les sources datent du XXe siècle et illustrent un prolongement; ne pas les dater de 1840–1896 ni en déduire une pratique identique chaque année. Ne pas exiger les dates exactes. Les croyances personnelles des enfants et la disparition des cultures ne sont pas prouvées."],
    hint: "Quel signe religieux vois-tu dans chaque espace, classe et dortoir? Comment cette présence dans le quotidien scolaire peut-elle affecter la transmission des traditions des communautés?",
  },
  "document-interpretation-005": {
    criteria: ["Expliquer deux conséquences distinctes : contrôle fédéral des terres ou biens qui réduit l’autonomie de gestion; définition étatique du statut avec perte du statut juridique lors de l’émancipation. Un fait du document 1 et un du document 2 doivent soutenir ces liens. Ne pas exiger une explication du vote : le nouveau second extrait porte sur le statut, pas une règle électorale. Une définition du mot tutelle, les professions ou les conditions de propriété sont facultatives. Statut juridique et identité autochtone ne sont pas équivalents. Cette distinction est une limite d’interprétation, pas un troisième élément demandé : si l’élève ne confond pas les deux, ne pas lui demander de commenter son identité. Après une première réponse juste sur la gestion, une correction limitée à la perte du statut juridique complète la réponse et doit être validée sans réclamer de reformuler la partie déjà acquise."],
    hint: "Dans le premier document, qui contrôle les terres et les biens? Dans le second, qu’arrive-t-il au statut prévu par la loi quand une personne est déclarée émancipée?",
  },
  "document-interpretation-006": {
    criteria: ["Relier la gestion confiée aux commissaires et les opérations de délimitation, arpentage ou mise à part des terres à un contrôle administratif accru. Deux traces visibles du plan suffisent parmi limites, rangs, lots, superficies. Ne pas exiger de citer toutes les opérations, le chiffre de 230 000 acres ni les deux dates de loi. Le plan de 1891 est un résultat ultérieur, non une carte de 1851. Avant 1867, les commissaires relèvent de l’administration coloniale et non du gouvernement fédéral canadien."],
    hint: "Relève qui administre les terres dans le texte, puis deux marques de cette organisation sur le plan. Que révèlent-elles du contrôle de leur gestion?",
  },
  "document-interpretation-007": {
    criteria: ["Relier le pouvoir fédéral de rendre la fréquentation scolaire obligatoire à la hausse des inscriptions et à un encadrement accru de l’éducation ou à une réduction du choix des familles. Deux données, l’une de 1890 ou 1891 et l’autre de 1897, suffisent; accepter des arrondis fidèles sans exiger le calcul de 2 957. La loi de 1894 autorise des règlements, elle ne prouve ni l’application uniforme immédiate ni la cause unique de la hausse. Le tableau rassemble plusieurs types d’écoles, pas seulement les pensionnats."],
    hint: "Compare une inscription avant la loi à celle de 1897. Quel pouvoir le texte donne-t-il au gouvernement sur la fréquentation scolaire et le choix des familles?",
  },
  "document-interpretation-008": {
    criteria: ["Opposer la tutelle ou la transformation dirigée par le gouvernement à la relation d’alliance et à l’autonomie revendiquées par les chefs onondagas. Un détail fidèle de chaque texte suffit, par exemple enfants de l’État versus alliés, ou contrôle fédéral versus anciennes lois. Ne pas exiger de décrire tout le projet gouvernemental de citoyenneté après qu’une différence complète est établie. La pétition exprime la position de ses signataires, pas nécessairement celle de toutes les Premières Nations."],
    hint: "Compare les mots utilisés par chaque auteur pour définir la relation politique. Qui devrait fixer les règles selon le gouvernement et selon les chefs onondagas?",
  },
  "document-interpretation-009": {
    criteria: ["Identifier la création ou la multiplication de nouvelles réserves autorisée par la loi de 1851 et donner un appui cartographique précis : symbole de la légende ou lieu portant ce symbole, comme Maniwaki. Un changement et une observation suffisent sans énumérer toutes les communautés. Le symbole distingue des catégories juridiques, pas l’occupation ancestrale. La loi autorise la mise à part; les attributions se réalisent ensuite, notamment en 1853, et ne créent pas toutes les réserves du Québec."],
    hint: "Repère le symbole lié à la loi de 1851 et un endroit où il figure. Quel changement montre-t-il par rapport aux établissements ou réserves plus anciens?",
  },
};
export function indianAffairsAccompaniment(questionId: string): Accompaniment | undefined {
  if (!questionId.startsWith("question:affaires-indiennes:")) return undefined;
  return GUIDES[questionId.slice("question:affaires-indiennes:".length)];
}
export const INDIAN_AFFAIRS_ACCEPTANCE_RULES = [
  "Évaluer seulement les éléments demandés; accepter les reformulations de quatrième secondaire, les synonymes et les arrondis fidèles. Un appui documentaire peut être paraphrasé sans citation ni numéro de document.",
  "Distinguer faits observables, légendes, intentions des autorités coloniales et expériences des personnes. Ne pas reprendre un jugement colonial comme une vérité ni inférer le consentement des familles. Une réponse juste ne doit pas réciter toutes ces nuances si elle ne les contredit pas.",
  "Préserver les acquis et demander une seule correction locale en orientant vers un document associé. Ne pas fournir d’emblée les faits manquants, inventer un document ou féliciter une affirmation fausse. Ces questions courtes n’utilisent pas ARP.",
] as const;
