type Accompaniment = { criteria: readonly string[]; hint: string };

const GUIDES: Readonly<Record<string, Accompaniment>> = {
  "short-answer-001": {
    criteria: ["Expliquer que l’Assemblée commune oblige les réformistes à réunir des appuis des deux sections pour constituer une majorité et faire avancer leurs réformes. Relier le schéma à l’unité d’action évoquée par La Fontaine et à l’appui recherché par Baldwin. Le chiffre de 42 et la citation des deux textes sont facultatifs; des reformulations fidèles suffisent. Ne pas prétendre que tous les députés de chaque section appartiennent au même parti."],
    hint: "Dans le schéma, compare le nombre de sièges des deux sections. Pourquoi l’unité d’action recherchée par La Fontaine et Baldwin aiderait-elle les réformistes à gouverner?",
  },
  "development-001": {
    criteria: ["Relier les six étapes demandées : Parlement commun sans responsabilité immédiate, alliance pour une majorité, reconnaissance de la responsabilité en 1848, application controversée en 1849, coalitions fragiles dans les années 1850–1860, alliance de 1864 pour sortir de l’impasse. L’incendie n’est pas la cause directe de la Grande Coalition. La responsabilité devant l’Assemblée ne cause pas automatiquement l’instabilité. Une cible de 150 mots reste indicative; évaluer les liens plutôt que la récitation des dates."],
    hint: "Distingue l’obtention d’un ministère appuyé par les élus, sa mise à l’épreuve en 1849, puis les difficultés à maintenir cet appui plus tard. Quel problème la coalition de 1864 cherche-t-elle à régler?",
  },
  "short-answer-003": {
    criteria: ["Relier les quatre éléments : le parti majoritaire fournit le gouvernement, son chef choisit les ministres du Conseil exécutif, le gouverneur les nomme officiellement, et le ministère doit conserver la confiance de l’Assemblée. Son rôle d’administration ou d’application des lois peut être formulé simplement. Démission et dissolution après une perte de confiance sont un enrichissement facultatif, car la consigne ne les demande pas."],
    hint: "Dans le schéma, suis le choix des ministres et leur nomination, puis le lien entre le Conseil exécutif et l’Assemblée. De quel appui le ministère dépend-il?",
  },
  "document-interpretation-003": {
    criteria: ["Distinguer la responsabilité du ministère devant les élus du droit de choisir ces élus, puis illustrer une exclusion documentée : femmes, personnes de moins de 21 ans ou personnes qui ne sont pas sujets britanniques. Une seule restriction bien expliquée suffit; ne pas exiger les trois ni les conditions de propriété absentes de l’extrait. Ne pas dire que toutes les femmes votaient avant l’interdiction de 1849."],
    hint: "Le texte traite-t-il de la confiance envers les ministres ou des personnes autorisées à voter? Quelle condition montre que tous les habitants ne peuvent pas choisir les députés?",
  },
  "short-answer-008": {
    criteria: ["Expliquer qu’Elgin appelle La Fontaine et Baldwin, dirigeants de la majorité réformiste, à former un ministère appuyé par l’Assemblée. Accepter « il respecte le choix de la majorité en nommant leur gouvernement ». Nommer seulement des ministres sans lien avec la majorité reste incomplet. Les postes de procureur général et le détail de tous les pouvoirs du gouverneur sont facultatifs."],
    hint: "La nomination officielle est faite par qui? Relie les deux chefs nommés à la majorité issue des élections, sans attribuer tout le changement au seul gouverneur.",
  },
  "document-interpretation-004": {
    criteria: ["Relier l’appel d’Elgin à La Fontaine–Baldwin, la confiance parlementaire de leur administration et son soutien constitutionnel. La confiance du Parlement peut être reformulée comme l’appui de la majorité des députés. Ne pas exiger le récit des élections ou des démissions précédentes si le lien essentiel est déjà expliqué."],
    hint: "Dans la lettre, quelle condition Elgin associe-t-il à la nouvelle administration? Quel soutien promet-il au ministère qui la respecte?",
  },
  "document-interpretation-005": {
    criteria: ["Expliquer que les crises ministérielles et les désaccords entre les sections empêchent de gouverner durablement et poussent les anciens adversaires à s’allier pour sortir de l’impasse. Une reformulation fidèle du discours de Brown suffit. Une solution constitutionnelle ou la future fédération peut enrichir la réponse, mais n’est pas une précision obligatoire. Ne pas créer la Confédération dès 1864."],
    hint: "Dans le discours, les changements de gouvernements et les élections ont-ils réglé les difficultés? Pourquoi des adversaires décident-ils alors de travailler ensemble?",
  },
  "short-answer-004": {
    criteria: ["Expliquer une différence d’attitude : Metcalfe refuse l’avis ministériel tandis qu’Elgin laisse gouverner le ministère appuyé par les élus. Donner aussi une continuité : le gouverneur reste représentant de la Couronne et conserve ses fonctions ou pouvoirs officiels. Une continuité juste suffit; ne pas exiger toutes les prérogatives ni le mot nominations absent de l’extrait de Metcalfe. Si seule la continuité manque, conserver la comparaison déjà juste et demander uniquement ce qui demeure."],
    hint: "Compare qui décide face au désaccord dans chaque document. Malgré ce changement de pratique, quelle fonction officielle du gouverneur demeure?",
  },
  "short-answer-005": {
    criteria: ["Relier les intérêts divergents des sections et la recherche de leur appui, les coalitions fragiles, les défaites importantes suivies de démissions et la Grande Coalition pour sortir de l’impasse. La double majorité est une pratique politique recherchée ou défendue, non une obligation légale universellement appliquée. Ne pas confondre cette pratique avec les 42 sièges par section, ni attribuer automatiquement l’instabilité à tout gouvernement responsable."],
    hint: "Distingue le nombre de députés par section de l’appui qu’un ministère cherche à obtenir. Que se passe-t-il quand cet appui fragile disparaît lors d’un vote important?",
  },
  "document-interpretation-001": {
    criteria: ["Identifier la sanction ou approbation de la loi d’indemnisation par Elgin, la colère des opposants puis l’incendie volontaire du Parlement. Décrire un seul élément visible (flammes, bâtiment, foule ou pompiers) suffit. Ne pas exiger en plus une définition du gouvernement responsable ni tous les détails de l’image. Ce sont des émeutiers qui mettent le feu, pas Elgin ni La Fontaine."],
    hint: "Repère un élément visible sur l’image, puis distingue la décision politique prise par Elgin de la réaction des opposants décrite dans l’article.",
  },
  "short-answer-006": {
    criteria: ["Expliquer l’opposition des Tories à la loi perçue comme une récompense aux rebelles, leur mobilisation, puis le passage à l’émeute et à l’incendie. Les journaux, les noms de dirigeants et la caricature ne sont pas obligatoires. Une explication de la colère et du passage à la violence suffit; distinguer les opposants en général des incendiaires."],
    hint: "Dans les textes, quelle raison les Tories donnent-ils à leur opposition? Comment les protestations passent-elles d’une mobilisation politique à la violence?",
  },
  "document-interpretation-002": {
    criteria: ["Relier la sanction de la loi à la colère des Tories, leur mobilisation et l’incendie par des émeutiers. La caricature est facultative, conformément à la consigne; ne pas imposer son analyse. Si elle est utilisée, reconnaître sa satire : son accusation contre La Fontaine n’est pas une preuve qu’il a allumé le feu. Ne pas exiger des noms de journaux ou de dirigeants."],
    hint: "Sépare le motif de colère des opposants, leur rassemblement et le geste des émeutiers. Si tu utilises la caricature, représente-t-elle un fait ou une accusation politique?",
  },
};

export function responsibleGovernmentAccompaniment(questionId: string): Accompaniment | undefined {
  if (!questionId.startsWith("question:gouvernement-responsable:")) return undefined;
  return GUIDES[questionId.slice("question:gouvernement-responsable:".length)];
}

export const RESPONSIBLE_GOVERNMENT_ACCEPTANCE_RULES = [
  "Accepter les synonymes, les formulations simples et les fautes qui ne changent pas le sens. Les détails supplémentaires du corrigé sont facultatifs lorsqu’ils ne sont pas demandés. Un numéro de document ou une citation littérale ne sont pas nécessaires.",
  "Conserver les acquis d’une réponse partielle et demander une seule correction locale. Si une réponse est historiquement fausse, préciser la confusion sans la féliciter; ne pas donner la réponse complète avant la réussite.",
  "Renvoyer aux documents réellement associés. Pour ARP uniquement, utiliser des citations courtes et contiguës du texte reçu sans assembler ou reformuler des passages. Les autres formats n’utilisent pas l’accompagnement ARP.",
] as const;
