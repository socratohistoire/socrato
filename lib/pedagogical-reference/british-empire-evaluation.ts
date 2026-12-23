type Accompaniment = { criteria: readonly string[]; hint: string; secondHint?: string };
const GUIDES: Readonly<Record<string, Accompaniment>> = {
  "imperialistes-soutien-guerres": {
    criteria: ["Expliquer UNE motivation impérialiste : loyauté ou attachement au Royaume-Uni et à la Couronne, solidarité avec la famille britannique, OU défense de l’unité, de la puissance et des intérêts communs de l’Empire auquel appartient le Canada. Une courte phrase reliant cet attachement à l’aide militaire suffit, même avec des mots simples comme ils aiment la Grande-Bretagne et veulent l’aider. Ne pas imposer plusieurs raisons, les deux documents, une citation, Chamberlain, une date ou une liste de dominions. La carte situe le Canada dans l’Empire, mais ne prouve pas à elle seule les intentions des impérialistes ni l’accord de tous les peuples colonisés. Parce que le Canada est obligé, sans motivation exprimée, reste partiel : distinguer un argument de loyauté de l’entrée juridique en guerre en 1914. Ne pas généraliser ce point de vue à tous les anglophones. Le discours date de 1897 et la carte de synthèse représente 1914; ce n’est pas une carte d’époque."],
    hint: "Quels liens Chamberlain décrit-il entre les colonies et le Royaume-Uni?",
    secondHint: "Chamberlain parle de « parenté ». Pourquoi ce sentiment pourrait-il pousser le Canada à aider le Royaume-Uni en temps de guerre?",
  },
  "positions-imperialistes-nationalistes": {
    criteria: ["Dégager UNE différence en présentant les DEUX positions sur la participation aux guerres : les impérialistes veulent aider militairement le Royaume-Uni ou défendre l’Empire; les nationalistes représentés par Bourassa refusent les conflits impériaux étrangers aux intérêts du Canada et privilégient sa propre défense ou sa liberté de décision. Une phrase comparative courte suffit, avec les détails des extraits intégrés; ne pas imposer une similitude, tous les motifs, les noms, les dates, une citation ou une preuve séparée par groupe. Une seule position reste partielle : la conserver et demander seulement l’autre. Bourassa ne refuse pas toute défense du Canada ni toute guerre en toutes circonstances et ne demande pas ici une rupture immédiate de tous les liens britanniques. Ne pas confondre les positions des acteurs avec celles de tous les francophones ou anglophones."],
    hint: "Dans chaque extrait, repère le passage où l’auteur parle du rôle des soldats canadiens.",
    secondHint: "À qui Denison veut-il venir en aide et dans quelles circonstances Bourassa accepte-t-il de défendre le Canada?",
  },
  "laurier-compromis-guerre-boers": {
    criteria: ["Identifier le compromis : une aide militaire au Royaume-Uni par l’envoi de volontaires, sans imposer le départ aux Canadiens. Une courte réponse comme il envoie seulement des volontaires suffit; le volontariat exprime déjà la limite et ne nécessite pas une seconde phrase répétant sans conscription. Accepter aussi un contingent volontaire limité sans engagement automatique pour les guerres futures. Ne pas exiger le financement, les groupes opposés, le nombre de soldats, le mot compromis ou une citation. Le discours mentionne le transport, pas toutes les dépenses du contingent : ne pas demander des modalités absentes. Le récit de Mahan situe la guerre et n’est pas une preuve obligatoire du compromis. Un simple envoi de soldats sans volontariat ou limite reste partiel. Refuser la conscription, le refus de toute aide ou un engagement imposé dans toutes les guerres britanniques. Le discours de mars 1900 explique la décision de 1899; ne pas le dater faussement de 1899."],
    hint: "Dans le discours de Laurier, qu’est-ce qui montre que l’aide au Royaume-Uni n’impose pas un départ à tous les Canadiens?",
  },
  "marine-canadienne-desaccords-1910": {
    criteria: ["Comparer les DEUX points de vue. Borden juge l’aide du projet à l’Empire insuffisante ou trop tardive, ou propose une aide directe à la marine britannique. Bourassa craint que la flotte serve aux guerres britanniques, échappe au contrôle du Canada ou ne serve plus en priorité à défendre le Canada. Une idée juste par auteur suffit si la différence est claire, même sans mot de liaison. Accepter aussi les termes impérialistes et nationalistes canadiens-français si les positions sont bien attribuées. Ne pas exiger de nommer les courants, de similitude, de citation, de date ou de nombre de cuirassés. Si une position est juste, la conserver et demander seulement l’autre. Accepter un complément sans répétition. Une opposition commune au projet ne suffit pas. Distinguer la crainte de Bourassa des dispositions de la loi, qui exigent une décision canadienne pour mettre les navires à disposition britannique. Ne pas exiger de précision juridique si l’élève ne prétend pas que le transfert est automatique. Ne pas confondre les propositions de 1910 et de 1912."],
    hint: "Quelle différence vois-tu entre les préoccupations de Borden et celles de Bourassa au sujet de cette marine?",
    secondHint: "Dans le premier texte, quelle aide Borden souhaite-t-il offrir? Dans le second, que pourrait-il arriver aux navires en temps de guerre selon Bourassa?",
  },
  "westminster-autonomie-1931": {
    criteria: ["Exiger les DEUX idées sur les pouvoirs du Parlement canadien. Changement : ses lois restent valides même si elles contredisent une loi britannique, ou le Royaume-Uni ne peut plus lui imposer de nouvelles lois sans l’accord du Canada. Accepter qu’il peut faire ses propres lois indépendamment de Londres. Continuité : il ne peut toujours pas modifier seul toute la Constitution, ou certaines modifications exigent encore l’intervention du Parlement britannique. Accepter les mots simples et une seule phrase. Le texte de loi suffit pour les deux idées. Ne pas exiger les deux sources, une citation ou le numéro des articles. L’égalité des dominions ou la politique extérieure seule ne précise pas le pouvoir législatif. Le maintien de la Couronne seul ne précise pas la limite constitutionnelle. Si une idée est juste, la reconnaître et demander seulement l’autre. Si le changement manque, orienter vers la validité des lois canadiennes. Si la continuité manque, orienter vers la dernière phrase du Statut. Accepter le complément sans faire réécrire le reste. Corriger seulement une erreur exprimée, par exemple une absence totale de pouvoirs avant 1931 ou une rupture de tous les liens en 1931."],
    hint: "Dans le texte de loi, quels mots signalent un changement et quel mot introduit une limite?",
    secondHint: "Compare ce qui arrive à une loi canadienne qui contredit une loi britannique avec la règle qui s’applique encore aux Lois de l’Amérique du Nord britannique.",
  },
};
const PREFIX = "question:statut-du-canada-dans-l-empire-britannique:";
export function britishEmpireAccompaniment(questionId: string): Accompaniment | undefined {
  return questionId.startsWith(PREFIX) ? GUIDES[questionId.slice(PREFIX.length)] : undefined;
}
export function britishEmpireHintSequence(questionId: string) {
  const guide = britishEmpireAccompaniment(questionId);
  return guide?.secondHint ? { 1: guide.hint, 2: guide.secondHint } : undefined;
}
const REQUIRED: Readonly<Record<string, readonly string[]>> = {
  "imperialistes-soutien-guerres": [],
  "laurier-compromis-guerre-boers": ["EMPIRE-LAURIER-COMPROMIS-1900"],
  "westminster-autonomie-1931": [],
};
export function britishEmpireRequiredDocuments(questionId: string): readonly string[] | undefined {
  return questionId.startsWith(PREFIX) ? REQUIRED[questionId.slice(PREFIX.length)] : undefined;
}
export const BRITISH_EMPIRE_ACCEPTANCE_RULES = [
  "Accepter les formulations équivalentes de quatrième secondaire et les fautes de langue qui ne changent pas le sens. Les exemples du corrigé sont des alternatives, non une liste cumulative d’exigences. Un détail documentaire reformulé et intégré à la réponse vaut un appui sans citation, titre ni numéro.",
  "Conserver les éléments justes des tours précédents et demander une seule correction essentielle à la fois. Accepter un complément limité à la position ou au lien manquant, sans faire recopier l’ensemble. Orienter vers un passage sans livrer immédiatement le corrigé. Ces cinq questions courtes de section A n’utilisent ni ARP ni exigence de 150 mots.",
  "Distinguer opinion d’un auteur, crainte politique et disposition juridique. Ne pas inventer de fait ni de détail visuel. Nommer les documents par leur auteur, type ou titre abrégé, jamais par leur identifiant EMPIRE. Une nuance facultative ne doit pas empêcher de reconnaître une réponse satisfaisante.",
] as const;
