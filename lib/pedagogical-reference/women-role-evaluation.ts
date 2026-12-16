type Accompaniment = { criteria: readonly string[]; hint: string };

const GUIDES: Readonly<Record<string, Accompaniment>> = {
  "short-answer-001": {
    criteria: ["Expliquer UNE limite à l’autonomie de la femme mariée à partir du Code : autorisation ou assistance du mari pour agir en justice, participation ou consentement du mari pour certains contrats ou biens, ou obéissance qui la place sous l’autorité maritale. Une disposition reliée à la dépendance suffit; la reformulation peut contenir à la fois le fait et son effet. Ne pas exiger les trois exemples, un numéro d’article ou les exceptions judiciaires. Ne pas étendre l’incapacité à toutes les femmes ni affirmer absence totale de droits ou impossibilité de posséder un bien. La séparation de biens n’est pas la séparation des époux. Un propos sur le vote seul ne répond pas au statut juridique dans le mariage."],
    hint: "Choisis une décision qu’une femme mariée ne peut normalement prendre seule dans le document. De quelle autorisation dépend-elle?",
  },
  "short-answer-002": {
    criteria: ["Comparer avant et après : certaines femmes propriétaires remplissant les conditions électorales pouvaient voter, puis la loi de 1849 les exclut du vote aux élections de l’Assemblée législative de la Province du Canada. Ces deux éléments suffisent. Accepter une référence claire à certaines propriétaires ou à des femmes admissibles, sans exiger une liste de conditions, le nom de l’assemblée ou un article de loi. Le document établit l’interdiction après 1849; l’état antérieur relève aussi des connaissances et de la monographie, pas d’une citation à inventer dans le texte. Le retrait seul sans situation antérieure est partiel. Ne pas affirmer que toutes les femmes votaient auparavant, qu’elles gagnent ce droit en 1849 ou que le suffrage universel masculin est alors instauré."],
    hint: "Distingue les femmes qui pouvaient voter auparavant et celles que la nouvelle loi exclut. Est-ce un gain ou un retrait?",
  },
  "short-answer-004": {
    criteria: ["Deux associations secteur–emploi distinctes suffisent : commerce–commis, manufacture/industrie–ouvrière, éducation–enseignante, confection–couturière, service domestique–domestique, santé–infirmière/hospitalière. Accepter des formulations usuelles comme école, magasin ou usine si le secteur et le travail sont compréhensibles, sans exiger l’étiquette technique. Une simple liste de métiers sans aucun secteur ou lieu d’activité reste partielle. Deux métiers d’un même secteur ne font pas deux secteurs. Les deux associations peuvent venir du même document; ne pas imposer une religieuse en plus de deux associations complètes tirées du recensement. Ne pas exiger toutes les professions, les dates ni la question du travail domestique non recensé. Les religieuses exercent ces activités sans qu’un salaire individuel soit nécessaire. Le tiret n’est pas la preuve que les femmes au foyer ne travaillent pas."],
    hint: "Associe chaque travail nommé au milieu où il s’exerce. Tes deux exemples représentent-ils deux secteurs différents?",
  },
  "short-answer-007": {
    criteria: ["Deux domaines différents, avec un service concret pour chacun : éducation–enseignement aux filles ou aux filles sourdes; santé–soins/visites aux malades ou intervention en épidémie; assistance sociale/charité–hébergement des femmes âgées ou des orphelines, aide aux pauvres. Les domaines peuvent être exprimés par les activités elles-mêmes : enseigner aux filles et soigner les malades constitue une réponse complète sans répéter les mots éducation et santé. Ne pas exiger le troisième domaine, les dates, la fondatrice ou un bilan de l’autorité religieuse. Deux services dans un seul domaine ne suffisent pas à répondre à deux domaines. Le document est une synthèse actuelle sur la Providence, pas une déclaration de Gamelin; ne pas attribuer ces services automatiquement à toutes les communautés."],
    hint: "Classe deux services du texte selon les besoins auxquels ils répondent : apprendre, être soigné ou recevoir une aide pour vivre. Choisis deux domaines différents.",
  },
  "short-answer-009": {
    criteria: ["Deux objectifs distincts, chacun relié à une action documentaire, suffisent : accès à l’éducation–cours universitaires, examens, certificats ou cours de base; accès à l’emploi–formation professionnelle ou placement; meilleures conditions de vie/assistance–logement ou maternelle gratuite. Accepter la paraphrase, sans nom exact des organismes, date ni niveau universitaire obligatoire si un autre exemple éducatif juste est utilisé. Les deux objectifs peuvent être appuyés par le seul YWCA : ne pas imposer le commentaire des deux documents. Deux moyens d’un même objectif, tels formation professionnelle et placement au service de l’emploi, ne sont pas automatiquement deux objectifs distincts. Ne pas exiger un effet de long terme, le droit de vote ou les trois objectifs. Les sources ne prouvent pas une égalité déjà obtenue ni le suffrage provincial avant 1896."],
    hint: "Pour deux actions des associations, demande-toi ce qu’elles veulent améliorer dans la vie des femmes. Distingue le moyen utilisé du but recherché.",
  },
};

const PREFIX = "question:role-des-femmes:";
export function womenRoleAccompaniment(questionId: string): Accompaniment | undefined {
  return questionId.startsWith(PREFIX) ? GUIDES[questionId.slice(PREFIX.length)] : undefined;
}

export function womenRoleRequiredDocuments(questionId: string): readonly string[] | undefined {
  // Multiple documents offer alternative examples, not a compulsory source per pair.
  if (questionId === `${PREFIX}short-answer-004` || questionId === `${PREFIX}short-answer-009`) return [];
  return undefined;
}

export const WOMEN_ROLE_ACCEPTANCE_RULES = [
  "Évaluer uniquement les éléments demandés par la consigne et accepter les formulations équivalentes de quatrième secondaire. Un fait fidèlement reformulé peut déjà constituer l’appui; ne pas demander une citation littérale ou un numéro de document en plus. Les nuances facultatives de la monographie ne deviennent pas des éléments obligatoires.",
  "Distinguer femmes mariées et ensemble des femmes, norme juridique et travail réel, objectif et action. Respecter la période 1840–1896; les synthèses actuelles décrivent des faits anciens sans devenir des témoignages d’époque.",
  "Conserver les éléments justes des tours précédents et demander une seule correction essentielle à la fois, en orientant vers une disposition ou une action pertinente des documents. Ne pas faire recopier une réponse déjà donnée ni fournir d’emblée tout le corrigé. Ces questions courtes n’utilisent pas ARP.",
  "Désigner les documents par leur titre abrégé, leur type ou l’organisme concerné, pas par le suffixe de l’identifiant RF-D-x : les numéros visibles recommencent à 1 dans chaque question. Quand les faits sont faux, signaler ce qui est à vérifier sans féliciter la forme ou le nombre d’éléments proposés.",
] as const;
