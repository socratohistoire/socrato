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
    criteria: [
      "Expliquer que l’appui de la majorité des élus au ministère conduit Elgin à respecter son choix ou à le laisser gouverner. Accepter toute formulation équivalente qui relie cet appui à une décision d’Elgin.",
      "Exiger un seul fait précis du dossier : nomination de La Fontaine et Baldwin au Conseil exécutif (1848) OU décision de laisser présenter ou de sanctionner la loi d’indemnisation (1849). Une seule phrase peut établir le lien et donner le fait. Ne pas exiger les deux exemples, une date, une citation, un numéro de document ou la mention de la dette. La seule mention de la majorité répète le principe et ne fournit pas de décision concrète.",
      "Si la décision est juste mais isolée, la valider et demander seulement pourquoi Elgin respecte le choix des ministres. Si seul le principe est expliqué, le valider et demander uniquement un fait du dossier. Accepter un complément donné au tour suivant sans répétition.",
    ],
    hint: "Qu’est-ce qui guide le choix d’Elgin? Cherche une décision concrète dans l’un des deux documents.",
  },
  "document-interpretation-004": {
    criteria: ["Relier l’appel d’Elgin à La Fontaine–Baldwin, la confiance parlementaire de leur administration et son soutien constitutionnel. La confiance du Parlement peut être reformulée comme l’appui de la majorité des députés. Ne pas exiger le récit des élections ou des démissions précédentes si le lien essentiel est déjà expliqué."],
    hint: "Dans la lettre, quelle condition Elgin associe-t-il à la nouvelle administration? Quel soutien promet-il au ministère qui la respecte?",
  },
  "short-answer-004": {
    criteria: ["Expliquer une différence d’attitude : Metcalfe refuse l’avis ministériel tandis qu’Elgin laisse gouverner le ministère appuyé par les élus. Donner aussi une continuité : le gouverneur reste représentant de la Couronne et conserve ses fonctions ou pouvoirs officiels. Une continuité juste suffit; ne pas exiger toutes les prérogatives ni le mot nominations absent de l’extrait de Metcalfe. Si seule la continuité manque, conserver la comparaison déjà juste et demander uniquement ce qui demeure."],
    hint: "Compare qui décide face au désaccord dans chaque document. Malgré ce changement de pratique, quelle fonction officielle du gouverneur demeure?",
  },
  "short-answer-005": {
    criteria: [
      "Premier lien : montrer comment la perte de l’appui des députés fragilise les ministères. Des défaites sur des votes importants ou la perte de confiance de l’Assemblée poussent des gouvernements à démissionner et à se succéder rapidement. Accepter une formulation simple qui explique ce mécanisme.",
      "Deuxième lien : montrer comment les changements répétés de gouvernement sans solution durable poussent des adversaires à s’allier dans la Grande Coalition pour sortir de l’impasse en 1864. Le terme coalition peut être reformulé si l’alliance est claire.",
      "Évaluer les trois éléments et les deux liens. Une énumération ne suffit pas. Valider chaque lien juste et demander seulement ce qui manque. La double majorité est une pratique politique recherchée, non une obligation légale. Le terme double majorité, les dates déjà fournies, une réforme constitutionnelle et la citation des documents ne sont pas exigés.",
    ],
    hint: "Que peut-il arriver à un ministère qui perd l’appui de l’Assemblée lors d’un vote important?",
  },
  "document-interpretation-001": {
    criteria: ["Une seule décision suffit. Valider immédiatement « la sanction de la loi d’indemnisation », « il signe la loi d’indemnisation », « il approuve le dédommagement des victimes des rébellions » et toute expression équivalente. Le nom du gouverneur est dans la question. Ne demander ni description de l’image, ni réaction des opposants, ni explication supplémentaire, ni date, ni citation. Si l’élève parle uniquement du feu ou de la foule, le ramener à la nouvelle annoncée par les témoins. En cas de confusion sur le sens de la décision, lui faire déduire le geste du gouverneur à partir du sort du projet. Ne pas exiger le nombre de lois."],
    hint: "Dans le document 2, qu’apprend la foule au sujet du projet contesté?",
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
