import type { SECTION_B_ACCEPTED_ANSWERS, SectionBTemplate } from "../section-b-validation.ts";
import { MIGRATIONS_CORRECTION } from "../migrations-partie-b-correction.ts";
import { POLITIQUE_NATIONALE_ANSWERS } from "../politique-nationale-partie-b.ts";

// Numéros visibles par l'élève, après la mise en ordre des dossiers.
type Limits = { exempleIncomplet: string; exempleErrone: string; facultatif: string };
type Criterion = Limits & { documents: number[]; minimum: string; variantes: string[] };
function accept(documents: number[], minimum: string, limites: Limits, ...variantes: string[]): Criterion {
  return { documents, minimum, ...limites, variantes };
}
type Rubrics = { [T in SectionBTemplate]: Record<keyof typeof SECTION_B_ACCEPTED_ANSWERS[T], Criterion> };

export const SECTION_B_RUBRICS: Rubrics = {
  industrialisation: {
    object: accept([1, 2, 5], "Le phénomène général suffit. L’urbanisation seule est une conséquence.", {
      exempleIncomplet: "Les usines se multiplient.",
      exempleErrone: "La désindustrialisation du Québec.",
      facultatif: "Numéro de la phase et dates.",
    }, "La révolution industrielle", "La première industrialisation"),
    central1: accept([8], "Une organisation collective durable. Une grève seule décrit une action.", {
      exempleIncomplet: "Les ouvriers se réunissent pour protester.",
      exempleErrone: "Les patrons créent des syndicats pour imposer leurs salaires aux ouvriers.",
      facultatif: "Nom du syndicat ou année de création.",
    }, "Ils se syndiquent", "Ils créent des associations ouvrières pour défendre leurs droits"),
    detail1: accept([4, 8, 9], "Une difficulté précise. Accepter aussi une condition attestée dans les manufactures de la période.", {
      exempleIncomplet: "Il y a des problèmes avec les horaires.",
      exempleErrone: "Les ouvriers s’organisent parce que le travail des enfants est déjà interdit partout et cette interdiction respectée.",
      facultatif: "Durée exacte, âge, montant ou deuxième condition.",
    }, "Plus de dix heures par jour", "Retenues sur la paie", "Conditions dangereuses", "Des enfants travaillent très jeunes"),
    detail2: accept([8], "Une action collective concrète. L’organisation seule ou l’objectif de neuf heures seul ne suffit pas.", {
      exempleIncomplet: "Ils veulent travailler neuf heures par jour.",
      exempleErrone: "Le patron ferme l’usine pour faire pression sur les ouvriers.",
      facultatif: "Nom de l’organisation, ville et résultat de l’action.",
    }, "Un arrêt collectif de travail", "Une manifestation ouvrière", "Une pétition collective"),
    central2: accept([1, 5], "Une transformation identifiable de la fabrication, du lieu ou du partage des tâches.", {
      exempleIncomplet: "Il y a des machines dans la manufacture.",
      exempleErrone: "On abandonne les manufactures pour revenir à la fabrication artisanale à domicile.",
      facultatif: "Source d’énergie et exemple d’usine.",
    }, "On mécanise la production", "Les ouvriers se spécialisent dans une étape", "On passe à la production en série"),
    detail3: accept([2, 5], "Identifier le milieu urbain. Un exemple de grande ville industrielle qui situe ce milieu convient.", {
      exempleIncomplet: "Près des voies de transport.",
      exempleErrone: "Dans les campagnes agricoles éloignées des villes.",
      facultatif: "Nom de ville si le milieu urbain est clair.",
    }, "En ville", "Dans les quartiers industriels de Montréal"),
    detail4: accept([2, 5], "Un aménagement concret qui dessert Montréal à cette époque. Accepter aussi une autre infrastructure montréalaise pertinente. Le fleuve seul est naturel.", {
      exempleIncomplet: "Une voie de transport.",
      exempleErrone: "La voie maritime du Saint-Laurent inaugurée en 1959.",
      facultatif: "Date de construction et explication du fonctionnement.",
    }, "Les écluses du canal de Lachine", "Le port de Montréal", "Le pont ferroviaire Victoria"),
  },
  "politique-nationale": {
    object: accept([2, 5, 7], "Nom de la politique de 1879. Le protectionnisme seul est un volet.", {
      exempleIncomplet: "La politique des tarifs douaniers.",
      exempleErrone: "La politique de libre-échange avec les États-Unis.",
      facultatif: "Nom de Macdonald, date et détail des trois volets.",
    }, "La Politique nationale de Macdonald", "National Policy"),
    context: accept([1], POLITIQUE_NATIONALE_ANSWERS.context, {
      exempleIncomplet: "Le prix des bouvillons baisse.",
      exempleErrone: "La Grande Dépression de 1929.",
      facultatif: "Année exacte si la crise de la période est claire, données du tableau.",
    }, "La récession des années 1870", "La crise économique marquée par des faillites"),
    trade: accept([9], POLITIQUE_NATIONALE_ANSWERS.trade, {
      exempleIncomplet: "Le blé est transporté par le train.",
      exempleErrone: "Le blé cultivé dans les Prairies est expédié de l’Est vers l’Ouest.",
      facultatif: "L’autre sens de circulation et les villes précises.",
    }, "Le blé des Prairies est vendu dans l’Est", "L’Est expédie ses biens manufacturés vers l’Ouest"),
    industrial: accept([4], POLITIQUE_NATIONALE_ANSWERS.industrial, {
      exempleIncomplet: "Le secteur du textile.",
      exempleErrone: "Les manufactures disparaissent le long du canal de Lachine.",
      facultatif: "Chiffres ou explication du mécanisme douanier.",
    }, "Plus de manufactures le long du canal", "L’industrie textile prend de l’ampleur"),
    tariff: accept([2], "La hausse des tarifs sur les importations suffit. Les produits venus de l’étranger désignent les importations. Le but et les taux ne sont pas demandés.", {
      exempleIncomplet: "Des taxes.",
      exempleErrone: "Le gouvernement abolit les droits de douane pour encourager les importations.",
      facultatif: "Taux précis et produits cités si la mesure est claire.",
    }, "On taxe davantage les produits étrangers", "Des tarifs douaniers protègent les fabricants du pays"),
    railway: accept([5], POLITIQUE_NATIONALE_ANSWERS.railway, {
      exempleIncomplet: "Le chemin de fer transcontinental.",
      exempleErrone: "Le Grand Tronc.",
      facultatif: "Nom complet si le sigle est reconnaissable et année d’achèvement.",
    }, "CP", "CPR", "Canadian Pacific"),
    settlement: accept([7], POLITIQUE_NATIONALE_ANSWERS.settlement, {
      exempleIncomplet: "On encourage les gens à aller dans l’Ouest.",
      exempleErrone: "On interdit aux colons d’obtenir des terres dans les Prairies.",
      facultatif: "Superficie des lots, conditions détaillées et lieu exact.",
    }, "Faire de la publicité pour attirer des colons dans les Prairies", "Promouvoir l’accès à des terres agricoles dans l’Ouest"),
  },
  migrations: {
    object: accept([2, 4, 7], "Notion qui englobe arrivées, départs et déplacements internes. Une seule direction est partielle.", {
      exempleIncomplet: "L’émigration.",
      exempleErrone: "Le vieillissement de la population.",
      facultatif: "Liste des flux ou des lieux.",
    }, "Les déplacements migratoires de la population"),
    us_destination: accept([2], MIGRATIONS_CORRECTION.us_destination.criteria, {
      exempleIncomplet: "Les États-Unis.",
      exempleErrone: "La Californie.",
      facultatif: "Ville, État et nom du pays si la région est donnée.",
    }, "New England"),
    us_causes: accept([5], MIGRATIONS_CORRECTION.us_causes.answer, {
      exempleIncomplet: "Ils veulent une vie meilleure.",
      exempleErrone: "Ils fuient la conscription canadienne de 1917.",
      facultatif: "Autres causes, date ou nom d’usine.",
    }, "Les dettes des familles", "Les mauvaises récoltes", "L’éloignement des marchés", "La perte des terres"),
    colonization: accept([7], MIGRATIONS_CORRECTION.colonization.criteria, {
      exempleIncomplet: "Le curé Labelle.",
      exempleErrone: "On distribue des terres au Manitoba pour que les familles restent au Québec.",
      facultatif: "Nom du promoteur ou d’une région si la mesure au Québec est claire.",
    }, "Offrir des terres dans les Laurentides", "Ouvrir des chemins de colonisation au Québec"),
    transatlantic: accept([4], MIGRATIONS_CORRECTION.transatlantic.criteria, {
      exempleIncomplet: "L’Europe.",
      exempleErrone: "La Nouvelle-Angleterre est un pays européen.",
      facultatif: "Date précise, nombre de migrants et cause de départ.",
    }, "Les Irlandais", "L’Angleterre", "L’Écosse", "Le Royaume-Uni"),
    famine: accept([4], MIGRATIONS_CORRECTION.famine.criteria, {
      exempleIncomplet: "La pauvreté.",
      exempleErrone: "Ils fuient la Première Guerre mondiale dans les années 1840.",
      facultatif: "Date et cause du fléau si l’événement pertinent est nommé.",
    }, "La famine de la pomme de terre", "Le mildiou détruit les récoltes irlandaises"),
    quarantine: accept([9], MIGRATIONS_CORRECTION.quarantine.criteria, {
      exempleIncomplet: "Ils arrivent à Grosse-Île.",
      exempleErrone: "Tous les passagers malades et en santé circulent librement ensemble.",
      facultatif: "Durée exacte, lieu précis ou seconde mesure.",
    }, "Séparer les malades des passagers en santé", "Hospitaliser les malades", "Restreindre les déplacements entre les sections de l’île"),
  },
  "eglise-catholique": {
    object: accept([1, 4, 10], "L’institution catholique, même sous son nom usuel. Une personne seule est insuffisante.", {
      exempleIncomplet: "Les religieuses.",
      exempleErrone: "Le gouvernement fédéral.",
      facultatif: "Nom d’un évêque ou d’une communauté.",
    }, "L’Église catholique romaine", "L’Église du Québec", "Le clergé catholique", "Clergé catholique"),
    ultramontanism: accept([1], "Identifier l’ultramontanisme ou décrire correctement la primauté religieuse sans exiger le terme savant.", {
      exempleIncomplet: "L’Église a une grande influence.",
      exempleErrone: "Selon ce courant, l’État dirige l’Église et commande au pape.",
      facultatif: "Nom du courant si la primauté est décrite, citation.",
    }, "L’autorité du pape prime sur celle de l’État en matière de religion et de morale"),
    anticlericalism: accept([8], "Expliquer une contestation du pouvoir du clergé. Éviter de confondre avec le rejet de toute religion.", {
      exempleIncomplet: "Certains libéraux sont mécontents.",
      exempleErrone: "Ces libéraux exigent que les prêtres choisissent les candidats à leur place.",
      facultatif: "Terme anticléricalisme si la contestation est expliquée et nom de l’auteur.",
    }, "Des libéraux refusent que les prêtres dictent le vote", "Ils défendent la liberté de conscience contre les pressions du clergé"),
    survival_nationalism: accept([3], "Une identité nationale fondée sur la foi ou une mission catholique suffit. La langue et les traditions peuvent compléter cette idée.", {
      exempleIncomplet: "Préserver la langue française.",
      exempleErrone: "L’Église encourage les Canadiens français à abandonner leur foi.",
      facultatif: "Nom du courant, langue ou coutumes si la dimension catholique est exprimée.",
    }, "La nation canadienne-française doit préserver sa foi catholique", "Sa mission est de répandre le catholicisme"),
    confessional_dualism: accept([4], "Séparation selon la confession, avec les deux confessions ou un exemple clair. Ne pas confondre religion et langue.", {
      exempleIncomplet: "Il existe deux comités.",
      exempleErrone: "Les institutions se divisent uniquement selon la langue.",
      facultatif: "Nom du conseil ou des deux confessions si la séparation religieuse est claire.",
    }, "Chaque confession a ses propres écoles", "Les écoles sont séparées selon la religion"),
    education: accept([10], "Une responsabilité concrète dans l’enseignement ou l’encadrement des écoles. Donner des cours suffit. Si le mot « enseignement » seul peut désigner le domaine ou l’action, demander une précision sans décompter un essai.", {
      exempleIncomplet: "Elle est présente dans les écoles.",
      exempleErrone: "L’Église interdit l’enseignement religieux dans les écoles catholiques.",
      facultatif: "Noms d’établissements et autres responsabilités.",
    }, "L’Église supervise le contenu religieux des programmes", "Le curé guide les maîtres dans la formation morale", "Les communautés enseignent le catéchisme"),
    social_works: accept([6], "Une action précise de soin ou d’assistance. Ne pas imposer deux exemples.", {
      exempleIncomplet: "Les hôpitaux.",
      exempleErrone: "Les communautés religieuses refusent de s’occuper des malades.",
      facultatif: "Nom d’un hôpital, d’une congrégation ou autre exemple.",
    }, "Des religieuses soignent les malades", "Elles dirigent des orphelinats", "Elles viennent en aide aux pauvres"),
  },
  boers: {
    object: accept([3, 6, 10], "Identifier la guerre de 1899-1902. Un lieu ou les seuls adversaires sont incomplets.", {
      exempleIncomplet: "Un conflit en Afrique du Sud.",
      exempleErrone: "La Première Guerre mondiale.",
      facultatif: "Dates, numéro du conflit ou nom des républiques.",
    }, "La seconde guerre des Boers", "La guerre sud-africaine", "La guerre anglo-boer"),
    decision: accept([3, 4, 10], "Envoi de troupes ou de volontaires au combat. Accepter le soutien militaire concret sans exiger ici le recrutement ni les frais.", {
      exempleIncomplet: "Le Canada décide d’aider le Royaume-Uni.",
      exempleErrone: "Ottawa refuse d’envoyer le moindre soldat.",
      facultatif: "Mode de recrutement, effectif et frais.",
    }, "Ottawa dépêche des militaires", "Le Canada envoie des volontaires aider les Britanniques"),
    recruitment: accept([4], "Un choix individuel de s’engager. Refuser l’obligation de servir.", {
      exempleIncomplet: "On recrute des soldats.",
      exempleErrone: "Les volontaires sont obligés de partir par la loi.",
      facultatif: "Terme volontariat si le libre choix est clair, nombre de soldats.",
    }, "De leur plein gré", "Ils choisissent de s’enrôler", "Personne n’est forcé de partir"),
    expenses: accept([4], "Une dépense canadienne précise. Le texte mentionne le transport. L’équipement relève aussi des connaissances.", {
      exempleIncomplet: "Ottawa paie une partie des frais.",
      exempleErrone: "Le Canada paie la totalité des dépenses de toutes les armées.",
      facultatif: "Montant, autre dépense et nom du premier ministre.",
    }, "Les frais de déplacement", "La traversée des soldats", "Les uniformes"),
    ideologies: accept([1, 8], "Les deux courants sont nécessaires. Si un seul est nommé, conserver ce bon élément. Les langues ou deux noms propres seuls ne désignent pas les courants.", {
      exempleIncomplet: "L’impérialisme.",
      exempleErrone: "Le fascisme et le communisme.",
      facultatif: "Noms des porte-parole et explication des deux positions.",
    }, "Les impérialistes et les nationalistes", "Nationalisme canadien et impérialisme britannique"),
    imperialists: accept([1], "Un motif de solidarité impériale ou de soutien militaire suffit.", {
      exempleIncomplet: "Ils veulent envoyer des soldats.",
      exempleErrone: "Ils veulent aider les Boers à vaincre le Royaume-Uni.",
      facultatif: "Nom de Denison et autre motif.",
    }, "Soutenir les Britanniques", "Défendre les intérêts de l’Empire", "Rendre au Royaume-Uni l’aide qu’il apporte au Canada"),
    nationalists: accept([8], "Un motif canadien d’opposition. Ne pas prêter à Bourassa le refus de toute défense militaire.", {
      exempleIncomplet: "Ils sont opposés à la guerre.",
      exempleErrone: "Bourassa refuse toute défense militaire du territoire canadien.",
      facultatif: "Nom de Bourassa, citation et autres motifs.",
    }, "Cette guerre ne concerne pas le Canada", "Le pays ne contrôle ni la guerre ni la paix", "Réserver l’armée à la défense du territoire canadien"),
  },
  "premiere-guerre-mondiale": {
    object: accept([1, 2, 5], "Identifier le conflit. Les dates ne sont pas exigées.", {
      exempleIncomplet: "La guerre contre l’Allemagne.",
      exempleErrone: "La Seconde Guerre mondiale.",
      facultatif: "Dates, adversaires et circonstances de l’entrée en guerre.",
    }, "La guerre de 14-18", "La 1re Guerre mondiale"),
    recruitment: accept([2], "Nom de la mesure ou obligation explicite. Distinguer l’enrôlement libre.", {
      exempleIncomplet: "Le recrutement militaire.",
      exempleErrone: "Le gouvernement impose la conscription, mais les hommes visés restent libres de refuser de servir.",
      facultatif: "Titre de la loi, année et conditions d’exemption.",
    }, "La Loi du service militaire de 1917", "On oblige les hommes visés à s’enrôler"),
    reason: accept([2], "Besoin de renforts non comblé par les engagements, ou manque de soldats à remplacer. La guerre seule est trop vague.", {
      exempleIncomplet: "L’armée a besoin de soldats.",
      exempleErrone: "Il y a déjà trop de volontaires pour les renforts.",
      facultatif: "Nombre de pertes ou de recrues et date.",
    }, "Les volontaires ne suffisent plus", "Il faut remplacer les lourdes pertes au front"),
    tension: accept([4], "Division, tensions ou conflits ENTRE Canadiens français et Canadiens anglais. Accepter francophones et anglophones. Des morts, émeutes ou divisions sans les deux groupes sont partiels.", {
      exempleIncomplet: "Ça crée des conflits au Canada.",
      exempleErrone: "La conscription fait disparaître les tensions entre francophones et anglophones.",
      facultatif: "Manifestation, lieu, date, décès ou position détaillée de chaque groupe.",
    }, "La mesure divise les francophones et les anglophones du pays"),
    finance: accept([5, 9], "Un seul moyen. Accepter l’impôt fédéral sur le revenu même si le dossier illustre les emprunts. Si le geste associé est incompatible, conserver le moyen juste et reprendre le geste.", {
      exempleIncomplet: "Le gouvernement recueille de l’argent.",
      exempleErrone: "Le Canada finance la guerre en créant la TPS en 1917.",
      facultatif: "Somme, date et autre moyen de financement.",
    }, "Les certificats d’épargne de guerre", "L’emprunt auprès des citoyens", "L’impôt de guerre sur le revenu"),
    participation: accept([5, 9], "Pour les emprunts, un achat de titres ou un prêt, jamais un don. Pour l’impôt sur le revenu, son paiement. Si le moyen est absent ou erroné, évaluer le geste pertinent indépendamment.", {
      exempleIncomplet: "Les citoyens donnent un coup de main.",
      exempleErrone: "Les obligations de la Victoire sont des dons sans remboursement.",
      facultatif: "Montant, taux d’intérêt ou détails administratifs.",
    }, "Les familles prêtent leurs économies à Ottawa", "Les gens achètent des certificats d’épargne", "Les contribuables versent leur impôt sur le revenu"),
    fundingUse: accept([5, 7], "Une utilisation concrète pour soutenir les forces ou financer les opérations. Répéter seulement le moyen de financement ne suffit pas.", {
      exempleIncomplet: "Les fonds servent à aider le pays.",
      exempleErrone: "Les sommes recueillies servent à construire la voie maritime de 1959.",
      facultatif: "Montant et autres utilisations.",
    }, "Payer la solde des militaires", "Acheter des munitions", "Nourrir les troupes outre-mer"),
  },
  "revendications-femmes": {
    object: accept([1, 4, 8, 9], "Le mouvement général de défense des droits des femmes. La seule revendication électorale est partielle.", {
      exempleIncomplet: "Le droit de vote des femmes.",
      exempleErrone: "Le mouvement qui veut empêcher toute émancipation des femmes.",
      facultatif: "Nom d’une militante ou d’une association.",
    }, "Le féminisme", "Le mouvement pour l’égalité des droits des femmes"),
    politicalDemand: accept([9], "Un droit provincial, voter OU se présenter. Accepter sans répéter le palier déjà indiqué. Corriger un palier explicitement erroné.", {
      exempleIncomplet: "Des droits politiques.",
      exempleErrone: "Voter uniquement aux élections fédérales.",
      facultatif: "Autre droit, année et répétition du palier provincial déjà dans la question.",
    }, "Le suffrage féminin", "L’éligibilité des femmes au Québec"),
    action: accept([4, 8], "Une démarche concrète auprès des autorités, sans exiger de nom propre ni confondre le moyen et le droit revendiqué.", {
      exempleIncomplet: "Elles veulent se faire entendre.",
      exempleErrone: "Elles prennent le Parlement par les armes.",
      facultatif: "Nom de la militante, destinataire exact et date.",
    }, "Rencontrer des députés", "Envoyer une lettre au gouvernement", "Faire signer une pétition"),
    opposition: accept([6], "Un argument historique des opposantes. Ne pas exiger que l’élève le partage.", {
      exempleIncomplet: "Les opposantes ne veulent pas que les femmes votent.",
      exempleErrone: "Selon les opposantes, voter aiderait les mères à mieux élever les enfants.",
      facultatif: "Citation, jugement personnel et second argument.",
    }, "Elles pensent que la politique éloignerait les mères du foyer", "Les devoirs familiaux passeraient au second plan"),
    legalStatus: accept([1], "La perte d’autonomie civile liée au mariage. Une description suffit sans terme juridique.", {
      exempleIncomplet: "Les femmes mariées ont moins de droits.",
      exempleErrone: "Dès le mariage, elles obtiennent les pleins pouvoirs civils de leur mari.",
      facultatif: "Appellation juridique et exemple précis si la dépendance civile est exprimée.",
    }, "La femme mariée n’a pas la même capacité civile que son mari", "Elle dépend légalement de son époux pour certains actes"),
    restriction: accept([1], "Une limite civile précise avec le besoin de consentement ou l’impossibilité d’agir seule. Pas d’interdiction absolue de posséder des biens.", {
      exempleIncomplet: "Elles ont besoin de la permission de leur mari.",
      exempleErrone: "Une femme mariée ne peut jamais rien posséder.",
      facultatif: "Article de loi, second exemple et nom du régime matrimonial.",
    }, "Elle ne peut pas signer seule certains contrats", "L’accord du mari est nécessaire pour accepter une donation", "Elle doit obtenir son accord pour agir en justice"),
    civilGain: accept([3], "Pouvoir gérer ses gains personnels, ses économies ou les biens acquis avec ces revenus. Ne pas généraliser à tous les biens ni à la pleine capacité civile.", {
      exempleIncomplet: "La réforme leur donne plus de liberté.",
      exempleErrone: "La réforme leur donne le contrôle absolu de tous les biens du couple.",
      facultatif: "Date, termes juridiques et liste des usages des gains personnels.",
    }, "Elles disposent elles-mêmes de leur salaire", "Elles gèrent les économies provenant de leur travail"),
  },
  "deuxieme-industrialisation": {
    object: accept([1, 2, 4, 8], "Le libellé ne demande pas le numéro de la phase. Accepter industrialisation seule ou deuxième phase. Une première phase explicite est fausse.", {
      exempleIncomplet: "De nouvelles usines ouvrent.",
      exempleErrone: "La première phase d’industrialisation.",
      facultatif: "Numéro de la phase et dates.",
    }, "L’industrialisation", "La deuxième industrialisation"),
    energy: accept([1, 6], "Électricité produite grâce à la force de l’eau. L’eau seule est une ressource.", {
      exempleIncomplet: "L’eau des chutes.",
      exempleErrone: "L’énergie produite en brûlant du charbon.",
      facultatif: "Nom de l’entreprise et détails techniques.",
    }, "L’électricité hydraulique", "Le courant produit par les chutes"),
    turbines: accept([1, 6], "Relier la dénivellation ou la chute au mouvement des turbines ou des machines produisant l’électricité. Les mots génératrice et conduite sont facultatifs. Si un lien manque, guider seulement sur ce lien.", {
      exempleIncomplet: "Le terrain est en pente.",
      exempleErrone: "L’eau remonte la pente toute seule et produit le courant sans entraîner les machines.",
      facultatif: "Hauteur, vitesse, mots conduite et génératrice si le lien est clair.",
    }, "L’eau descend la pente et fait tourner les turbines", "La chute donne à l’eau la force d’entraîner les machines de la centrale"),
    metal: accept([8], "Le métal fini et non son oxyde ou un minerai.", {
      exempleIncomplet: "Un métal fabriqué dans les cuves.",
      exempleErrone: "L’or extrait de la mine Siscoe.",
      facultatif: "Formule chimique, nom de la compagnie ou procédé.",
    }, "Aluminium", "Al", "Aluminum"),
    sector: accept([2, 4, 9], "Secteur de la pâte à papier ou du papier. Le bois seul identifie la bonne ressource sans préciser le secteur (incomplet). Une scierie seule est incorrecte.", {
      exempleIncomplet: "L’industrie forestière.",
      exempleErrone: "La seule industrie visée est le sciage des planches.",
      facultatif: "Nom d’entreprise et énumération des produits.",
    }, "L’industrie papetière", "Les papetières", "La production de papier journal", "La fabrication de pâte à papier"),
    transport: accept([4], "Nom du procédé ou description du transport des billots par le courant. Une rivière seule est insuffisante.", {
      exempleIncomplet: "La rivière.",
      exempleErrone: "On achemine ces billots par avion à la Belgo.",
      facultatif: "Nom drave si le transport par le courant est décrit, nom du cours d’eau.",
    }, "La drave", "Le flottage du bois", "Les billots descendent la rivière jusqu’à l’usine"),
    market: accept([9], "Pays dont le tonnage est le plus élevé. Si seul le nombre est faux, conserve le pays juste et demande uniquement de relire la quantité en tonnes.", {
      exempleIncomplet: "L’Amérique du Nord.",
      exempleErrone: "Le Royaume-Uni.",
      facultatif: "Quantité, calcul du pourcentage ou rang des autres pays.",
    }, "Les États-Unis d’Amérique", "USA", "É.-U.", "United States"),
  },
};

export function sectionBCriterion(template: SectionBTemplate, id: string) {
  return (SECTION_B_RUBRICS[template] as Record<string, Criterion>)[id];
}
