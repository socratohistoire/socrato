// Un repère sert à comparer deux moments sans attribuer une cause que les documents ne démontrent pas.
export type ChangeExample = {
  steps: [before: string, event: string, after: string];
  marker?: "Repère" | "Période" | "Projet" | "Continuité" | "Changement";
  afterLabel?: "Pendant la guerre";
};
export const changeExamples: Partial<Record<string, ChangeExample>> = {
  "question:mouvement-syndical:salaires-1919-1937": {
    steps: ["[Au départ], la loi de 1919 vise le salaire des femmes dans l’industrie.", "En 1937, le Québec adopte la Loi des salaires raisonnables.", "Dans de nombreux métiers, les hommes bénéficient [désormais] eux aussi d’une protection salariale."],
  },
  "question:mouvement-syndical:accidents-travail-1909": {
    steps: ["[Auparavant], un ouvrier devait généralement prouver qu’une faute de son employeur avait causé l’accident pour obtenir une indemnité.", "Le Québec adopte une loi sur les accidents du travail en 1909.", "Les ouvriers visés peuvent [désormais] être indemnisés sans avoir à prouver cette faute."],
  },
  "question:mouvement-syndical:continuite-internationaux": {
    marker: "Repère",
    steps: ["En 1911, 79 % des syndiqués québécois sont membres d’un syndicat international.", "En 1921, cette part descend à 56 %.", "En 1931, elle remonte à 76 %. Les syndicats internationaux regroupent [toujours] la majorité des syndiqués."],
  },
  "question:statut-du-canada-dans-l-empire-britannique:westminster-autonomie-1931": {
    steps: ["[Auparavant], une loi canadienne pouvait être invalidée si elle contredisait une loi britannique applicable au Canada.", "En 1931, le Statut de Westminster est adopté.", "Le Parlement canadien peut [désormais] adopter des lois contraires aux lois britanniques. [Cependant], Londres doit [encore] intervenir pour certaines modifications de la Constitution."],
  },
  "question:politique-interieure-canadienne:election-laurier-1896": {
    steps: ["Aucun Canadien français n’a dirigé le gouvernement fédéral.", "Laurier remporte les élections de 1896.", "Il devient [alors] le premier Canadien français à occuper ce poste."],
  },
  "question:politique-interieure-canadienne:financement-federal-guerre": {
    steps: ["Le gouvernement fédéral perçoit des droits de douane.", "En 1917, il instaure un impôt sur le revenu des particuliers.", "Il perçoit [désormais] cet impôt, [mais] il continue de percevoir des droits de douane."],
  },
  "question:role-des-femmes:short-answer-002": {
    steps: ["Certaines femmes propriétaires peuvent voter.", "En 1849, la loi électorale exclut les femmes.", "Elles perdent [donc] le droit de voter aux élections de la Province du Canada."],
  },
  "question:exploitations-agricoles:abolition-seigneuriale-changement-continuite": {
    steps: ["Les censitaires doivent des corvées et des rentes.", "Les droits seigneuriaux sont abolis en 1854.", "Les corvées cessent, [mais] la rente annuelle demeure tant qu’elle n’est pas rachetée."],
  },
  "question:industrie-forestiere:bois-equarri-bois-de-sciage": {
    marker:"Période", steps: ["Le bois équarri occupe une place importante.", "Entre 1840 et 1896, la production se transforme.", "[Plus tard], le bois de sciage, comme les planches, prend plus de place."],
  },
  "question:acte-union:document-interpretation-002": {
    steps: ["Le Haut-Canada et le Bas-Canada ont chacun leur propre législature.", "L’Acte d’Union entre en vigueur en 1841.", "Un seul Parlement légifère [désormais] pour les deux anciennes colonies."],
  },
  "question:acte-union:document-interpretation-014": {
    marker: "Projet",
    steps: ["Chaque colonie a ses propres lois.", "Durham propose de réunir les deux Canadas.", "Dans son projet, les lois existantes resteraient [néanmoins] en vigueur jusqu’à ce que le nouveau Parlement les modifie."],
  },
  "question:gouvernement-responsable:short-answer-004": {
    steps: ["En 1843, Metcalfe refuse l’avis de ses ministres, qui démissionnent.", "Le gouvernement responsable est obtenu en 1848.", "En 1849, Elgin sanctionne la loi d’indemnisation malgré l’opposition. Le gouverneur sanctionne [toujours] les lois, [mais] il respecte maintenant la volonté de la majorité élue."],
  },
  "question:economie-coloniale:document-interpretation-001": {
    steps: ["Le Royaume-Uni favorise le blé canadien.", "Il adopte le libre-échange.", "Le blé canadien et le blé étranger sont [désormais] soumis au même tarif."],
  },
  "question:economie-coloniale:document-interpretation-004": {
    marker:"Repère", steps: ["En 1854, la valeur des exportations est d’environ 2,08 millions de livres.", "Le traité de réciprocité entre en vigueur.", "[L’année suivante], en 1855, elle atteint environ 4,17 millions de livres, soit près du double."],
  },
  "question:economie-coloniale:document-interpretation-006": {
    steps: ["[Avant le traité], le blé canadien est taxé à la frontière américaine.", "Le traité de réciprocité entre en vigueur.", "Le blé canadien entre [désormais] aux États-Unis sans droits de douane."],
  },
  "question:affaires-indiennes:document-interpretation-002": {
    steps: ["Thomas Moore porte les cheveux longs.", "Il entre à l’école industrielle.", "On lui coupe [alors] les cheveux pour lui imposer les normes de la société dominante."],
  },
  "question:affaires-indiennes:document-interpretation-009": {
    steps: ["Certaines réserves existent déjà avant 1851.", "La loi de 1851 permet de mettre de nouvelles terres en réserve.", "Le réseau s’étend [alors]. Sur la carte, Maniwaki porte le symbole des réserves créées en vertu de cette loi."],
  },
  "question:acte-de-l-amerique-du-nord-britannique:document-interpretation-001": {
    steps: ["En 1867, le Dominion compte quatre provinces.", "La Colombie-Britannique y entre en 1871 et l’Île-du-Prince-Édouard en 1873.", "Le territoire s’étend [ainsi] à l’ouest et à l’est."],
  },
  "question:relations-federales-provinciales:document-interpretation-006": {
    steps: ["En 1890, le Manitoba instaure un réseau scolaire public non confessionnel.", "Laurier et Greenway négocient un compromis.", "Laurier souligne que l’enseignement en français est possible sous certaines conditions. [Cependant], comme le rappelle Greenway, le réseau public reste non confessionnel."],
  },
  "question:acte-de-l-amerique-du-nord-britannique:union-federation-change": {
    steps: ["La Province du Canada possède un seul Parlement.", "La fédération canadienne est créée en 1867.", "L’ancienne Province du Canada est divisée en deux provinces, le Québec et l’Ontario. Les pouvoirs sont [désormais] répartis entre le fédéral et les provinces."],
  },
  "question:presence-de-l-eglise-catholique:short-answer-005": {
    marker: "Continuité",
    steps: ["Au début de la période, Mgr Bourget veut former des maîtres catholiques.", "De 1840 à 1896, l’Église conserve son influence sur l’éducation.", "[En effet], à la fin de la période, les règlements scolaires accordent [encore] la priorité à la religion."],
  },
  "question:manifestations-socioculturelles:short-answer-003": {
    marker: "Changement",
    steps: ["Au début des années 1880, Félicité Angers écrit sous le nom de Laure Conan dans une revue existante.", "Entre 1880 et 1896, le rôle des femmes dans la presse littéraire s’élargit.", "[Ainsi], dans les années 1890, Joséphine Marchand crée et dirige sa propre revue, Le Coin du feu."],
  },
  "question:deuxieme-phase-d-industrialisation:changement-sources-energie": {
    marker:"Repère", steps: ["Durant la première phase d’industrialisation, des usines utilisent la vapeur.", "La deuxième phase d’industrialisation débute.", "L’hydroélectricité occupe [alors] une place croissante dans les usines."],
  },
  "question:deuxieme-phase-d-industrialisation:localisation-industries": {
    marker:"Repère", steps: ["Durant la première phase d’industrialisation, les manufactures se concentrent dans les grandes villes.", "La deuxième phase d’industrialisation débute.", "Des centres industriels se développent [aussi] en région, notamment en Mauricie."],
  },
  "question:milieux-urbains:bains-publics": {
    marker: "Période",
    steps: ["Au début du siècle, on va aux bains publics pour se laver.", "En 1931, la piscine du bain Hogan est assez longue pour accueillir des concours de natation.", "Les bains publics servent [aussi] à pratiquer une activité sportive."],
  },
  "question:milieux-urbains:tramways-quebec": {
    marker: "Repère",
    steps: ["Des chevaux tirent les tramways de Québec.", "Le réseau change en 1897.", "Les tramways fonctionnent [désormais] à l’électricité."],
  },
  "question:flux-migratoires:origines-1901-1921": {
    marker: "Changement",
    steps: ["En 1905, les Italiens représentent 2,37 % des arrivées au Canada.", "On compare leur part dans les arrivées aux deux dates.", "En 1914, cette part a [augmenté] et atteint 6,42 %."],
  },
  "question:milieux-urbains:repartition-1901-1921": {
    marker: "Période",
    steps: ["En 1901, la plupart des Québécois vivent à la campagne.", "On compare les recensements de 1901 et de 1921.", "En 1921, la majorité vit [désormais] en ville."],
  },
  "question:deuxieme-phase-d-industrialisation:provenance-investissements-etrangers": {
    marker: "Changement",
    steps: ["En 1900, le Royaume-Uni est le premier investisseur étranger au Canada.", "Entre 1900 et 1929, le principal pays investisseur change.", "En 1929, ce sont [désormais] les États-Unis qui arrivent en tête."],
  },
  "question:deuxieme-phase-d-industrialisation:hydro-quebec-1944": {
    steps: ["Des entreprises privées produisent et distribuent de l’électricité.", "Québec crée Hydro-Québec en 1944.", "L’État prend [désormais] en charge une partie de la production et de la distribution."],
  },
  "question:politique-interieure-canadienne:territoire-quebec-1896-1912": {
    marker:"Période", steps: ["En 1896, le Québec ne s’étend pas jusqu’au détroit d’Hudson.", "Les frontières sont agrandies vers le nord.", "En 1912, le territoire s’étend [désormais] jusqu’au détroit d’Hudson."],
  },
  "question:premiere-guerre-mondiale:pouvoirs-mesures-guerre-1914": {
    steps: ["Les pouvoirs du gouvernement fédéral sont plus limités.", "La Loi sur les mesures de guerre est adoptée en 1914.", "Le gouvernement obtient [alors] des pouvoirs exceptionnels, dont celui de censurer les communications."],
  },
  "question:premiere-guerre-mondiale:travail-femmes-usines-effort-guerre": {
    afterLabel: "Pendant la guerre",
    steps: ["Avant 1914, certaines usines emploient presque uniquement des hommes.", "La Première Guerre mondiale éclate en 1914.", "[Pendant] la guerre, ces usines embauchent davantage de femmes, notamment pour fabriquer des munitions."],
  },
};
