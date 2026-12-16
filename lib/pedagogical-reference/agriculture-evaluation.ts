type Accompaniment = { criteria: readonly string[]; hint: string };
const GUIDES: Readonly<Record<string, Accompaniment>> = {
  "machines-travail-cultivateurs": {
    criteria: ["Expliquer UNE conséquence de la mécanisation sur le travail : effectuer une tâche plus vite et traiter davantage de céréales dans le même temps; OU réduire l’effort physique en confiant une opération à une machine; OU réduire la main-d’œuvre nécessaire pour une même tâche. Une formulation concise reliant la batteuse à l’effet suffit : le fait peut être intégré à l’explication. Ne pas imposer les trois effets, les deux photographies, le fléau, la courroie, un chiffre, une date ou une citation. Nommer une machine sans effet sur le travail reste partiel. Les deux photographies datent de 1887 : pas un avant et un après; la seconde ne mesure pas la productivité. La mécanisation ne supprime pas tout travail manuel et ne touche pas immédiatement toutes les fermes. Il ne s’agit pas d’un tracteur moderne."],
    hint: "Observe la batteuse : quelle opération fait-elle à la place des cultivateurs? Explique un effet sur la vitesse du travail ou sur l’effort nécessaire.",
  },
  "transformation-lait-beurre-fromage": {
    criteria: ["Expliquer DEUX éléments distincts : un intérêt matériel (mieux conserver les produits et faciliter leur transport depuis les fermes éloignées) ET un intérêt économique (vendre sur des marchés demandeurs, notamment en Europe, et obtenir des revenus). Une réponse courte combinant conservation plus longue et vente rémunératrice sur un marché éloigné suffit; les faits des extraits peuvent être intégrés. Conservation et transport relèvent du même élément matériel; ne pas compter deux reformulations comme deux raisons. Ne pas exiger les 672 fabriques, les 8 millions, la Belgique, un procédé de fabrication ou une citation. Ne pas imposer de rappeler que le manuel est français si l’élève ne le situe pas faussement au Québec. La transformation n’assure pas une conservation infinie, n’entraîne pas l’exportation de tout le lait et ne fait pas disparaître les ventes de lait frais. L’appréciation de rentabilité est celle de Labelle, sans garantie universelle de profit. Si un motif est juste, conserver celui-ci et demander uniquement l’autre."],
    hint: "Distingue deux intérêts : que devient la conservation des produits dans le manuel? Que permet ensuite leur vente sur les marchés décrits par Labelle?",
  },
  "abolition-seigneuriale-changement-continuite": {
    criteria: ["Indiquer UN changement ET UNE continuité entre avant et après la réforme. Changement : fin d’une obligation féodale, par exemple les corvées, les droits lors de la vente ou l’utilisation obligatoire du moulin du seigneur. Continuité : un paiement annuel reste dû au seigneur, sous la nouvelle forme de la rente constituée. Un exemple de changement et la persistance du paiement annuel suffisent; accepter ces idées sans les termes franc-aleu roturier, lods et ventes ou rente constituée, ni une liste de toutes les charges. Le contraste peut intégrer directement les faits des deux extraits, sans citations séparées. Les deux textes proviennent de la loi de 1854 : le premier décrit les obligations antérieures, il n’est pas publié avant l’abolition. Ne pas assimiler le maintien d’une charge financière au maintien de toutes les anciennes obligations ni affirmer que tout paiement disparaît. La rente n’est ni la dîme, ni un loyer d’habitation, ni un impôt à l’État. Les formalités et le rachat sont des nuances facultatives, sauf si l’élève affirme une conversion instantanée partout. Conserver le changement juste lorsque seule la continuité manque, et inversement."],
    hint: "Compare ce qui n’est plus obligatoire avec ce qui doit encore être versé chaque année. Il faut un changement et une continuité, sans énumérer tous les droits.",
  },
};
const PREFIX = "question:exploitations-agricoles:";
export function agricultureAccompaniment(questionId: string): Accompaniment | undefined {
  return questionId.startsWith(PREFIX) ? GUIDES[questionId.slice(PREFIX.length)] : undefined;
}
export function agricultureRequiredDocuments(questionId: string): readonly string[] | undefined {
  return questionId === `${PREFIX}machines-travail-cultivateurs` ? ["AGR-I-001"] : undefined;
}
const SECTIONS: Readonly<Record<string, readonly string[]>> = {
  "machines-travail-cultivateurs": ["agr-machines"],
  "transformation-lait-beurre-fromage": ["agr-dairy"],
  "abolition-seigneuriale-changement-continuite": ["agr-tenure"],
};
export function agricultureMonographSections(questionId: string): readonly string[] | undefined {
  return questionId.startsWith(PREFIX) ? SECTIONS[questionId.slice(PREFIX.length)] : undefined;
}
export const AGRICULTURE_ACCEPTANCE_RULES = [
  "Accepter les formulations équivalentes de quatrième secondaire. Évaluer seulement le nombre d’éléments et les liens demandés; les exemples du corrigé sont des alternatives et les nuances facultatives ne sont pas toutes des exigences. Un fait documentaire reformulé et intégré au raisonnement vaut un appui sans citation, titre ni numéro.",
  "Conserver les éléments justes des tours précédents et demander une seule correction essentielle à la fois. Accepter un complément limité à ce qui manque sans faire recopier l’ensemble. Orienter vers un passage ou un détail visuel sans donner immédiatement tout le corrigé. Ces trois questions ne sont pas des développements de 150 mots et n’utilisent pas ARP.",
  "Distinguer observation visible, description éditoriale et affirmation d’auteur. Ne pas inventer de chiffre ou de détail visuel. Nommer les documents par leur type, leur auteur ou un titre abrégé; les identifiants AGR ne correspondent pas aux numéros affichés.",
] as const;
