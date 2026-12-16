type Accompaniment = { criteria: readonly string[]; hint: string };
const GUIDES: Readonly<Record<string, Accompaniment>> = {
  "short-answer-001": {
    criteria: ["Expliquer UNE divergence sur l’autorité religieuse dans la vie intellectuelle : Bourget veut des lectures/bibliothèques approuvées ou surveillées par l’Église, tandis que Dessaulles défend la liberté de penser ou refuse la censure religieuse. Un fait de chaque extrait intégré à cette opposition suffit. Ne pas exiger toutes les directives de Bourget, toutes les libertés de Dessaulles, le rôle du pape, des citations ou les dates. Les noms des auteurs sont facultatifs si les deux points de vue sont identifiables. Ne pas assimiler anticléricalisme et athéisme obligatoire, ni surveillance des lectures et interdiction de tout livre. Les nuances sur la diversité des catholiques ne sont pas exigées si l’élève ne généralise pas à tous."],
    hint: "Compare qui doit décider des lectures selon Bourget et quelle liberté Dessaulles veut protéger. Formule une seule opposition entre eux.",
  },
  "short-answer-002": {
    criteria: ["Expliquer deux actions distinctes et leur effet identitaire en s’appuyant sur les deux textes : discours de Laflèche qui associe l’identité/la mission nationale à la foi catholique; enseignement religieux ou moral à l’école qui transmet cette foi/ces valeurs aux générations suivantes. Un fait de chaque source intégré à l’explication suffit. Les mots nationalisme de survivance, le nom du curé, toutes les matières et les dates sont facultatifs. Ne pas exiger langue, famille, colonisation ou hôpitaux : ils ne sont pas les actions établies par ces extraits. Enseignement de la religion et catéchisme peuvent nommer le même mécanisme, pas deux actions indépendantes. Accepter toute autre paire distincte réellement étayée par les textes et reliée à l’identité, sans imposer le corrigé mot pour mot. Le point de vue de Laflèche n’est pas celui de tous les Canadiens français."],
    hint: "Distingue une idée diffusée sur la nation et une action éducative. Pour chacune, explique comment la foi ou les valeurs se transmettent.",
  },
  "short-answer-004": {
    criteria: ["Relier la majorité catholique et l’existence d’une minorité protestante à deux secteurs scolaires parallèles, catholique et protestant. Le schéma fournit les deux comités/secteurs et le tableau établit la majorité et la minorité : ce lien et ces faits suffisent. Un pourcentage arrondi fidèle est recevable; les chiffres exacts, les nombres absolus, le nom de toutes les confessions et la chronologie des lois ne sont pas obligatoires. Majorité catholique et présence d’une minorité protestante sont déjà un appui qualitatif au tableau, sans demander de répéter un chiffre. Ne pas affirmer que tous les non-catholiques sont protestants; ne pas réclamer une liste des autres groupes si l’élève ne fait pas cette généralisation. L’organisation selon la religion n’est pas une division simplement linguistique ni une preuve que les groupes sont aussi nombreux. La composition religieuse éclaire les deux secteurs sans suffire à expliquer seule toutes les décisions politiques."],
    hint: "Repère le groupe majoritaire dans le tableau, puis les deux branches du schéma. Quel lien peux-tu faire avec les écoles de chaque groupe religieux?",
  },
  "short-answer-005": {
    criteria: ["Décrire UN changement OU UNE continuité, au choix, avec un fait de chaque époque suffit. Continuité : l’influence catholique en éducation demeure, de la volonté de Bourget de former des maîtres/conserver l’éducation en 1841 aux règlements donnant la priorité à la religion ou un rôle au curé vers 1888. Changement : une revendication ou initiative épiscopale devient une autorité plus formalisée par un comité catholique et des règles scolaires. Ne pas exiger à la fois changement et continuité, toutes les règles, les dates exactes ou l’histoire complète des institutions. Les repères avant/plus tard sont recevables si la comparaison est claire. Une circulaire rapporte des objectifs, pas leur application générale; l’Église n’est pas absente de l’éducation en 1841 et la loi ne remplace pas alors entièrement l’État."],
    hint: "Choisis ce qui demeure ou ce qui devient plus organisé. Compare l’objectif de Bourget au début de la période et une règle scolaire à la fin.",
  },
};
const PREFIX = "question:presence-de-l-eglise-catholique:";
export function churchPresenceAccompaniment(questionId: string): Accompaniment | undefined {
  return questionId.startsWith(PREFIX) ? GUIDES[questionId.slice(PREFIX.length)] : undefined;
}
export const CHURCH_PRESENCE_ACCEPTANCE_RULES = [
  "Accepter les formulations équivalentes de quatrième secondaire et les faits documentaires paraphrasés. Une explication peut intégrer son appui sans citation littérale, numéro de document ou phrase supplémentaire. Les exemples et nuances facultatifs ne sont pas tous des conditions de réussite.",
  "Conserver les éléments justes d’un tour précédent et demander une seule correction essentielle à la fois. Orienter vers un passage ou une branche du schéma, sans faire recopier toute la réponse ni donner immédiatement tout le corrigé. Ces questions courtes n’utilisent pas ARP.",
  "Nommer les documents par leur auteur, leur type ou leur titre abrégé : les identifiants EGL-T-x ne sont pas les numéros affichés dans chaque question. Ne pas féliciter la forme d’une réponse historiquement fausse. Distinguer une position d’auteur, une règle prescrite et sa mise en application; ne pas attribuer à tout un groupe une position particulière.",
] as const;
