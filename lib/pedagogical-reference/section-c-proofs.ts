// Exemples internes par document, jamais une liste fermée de formulations.
type Axis = { topic: string; hint: string; facts: Record<string, string>; reasonHints?: Record<string, string> };
export type WritingGuide = { criteria?: string[]; precisions: number[]; sections: string[]; axes: [Axis, Axis] };
export const writingGuides: Partial<Record<string, WritingGuide>> = {
  "question:acte-union:development-001": {
    precisions: [1,2], sections: ["mono-secondary-three-bridge","mono-durham","mono-structure"],
    axes: [
      { topic: "les causes de l’Union", hint: "Que recommande Durham après les soulèvements et que décide Londres ensuite ?", facts: {
        "AU-D-002": "Rébellions, enquête de Durham, recommandation de 1839, loi de 1840 appliquée en 1841. Distinguer adoption et entrée en vigueur.",
      } },
      { topic: "les effets de l’Union sur les réformistes", hint: "Pourquoi les réformistes des deux sections ont-ils intérêt à travailler ensemble après l’Union ?", facts: {
        "AU-D-002": "En 1841-1842, La Fontaine et Baldwin s’allient pour former une majorité dans l’Assemblée commune. Les événements de 1848 sont un prolongement facultatif.",
      } },
    ],
  },
  "question:acte-union:development-002": {
    precisions: [1], sections: ["mono-secondary-three-bridge","mono-before-union"],
    axes: [
      { topic: "les causes politiques des Rébellions", hint: "Quelle demande des élus se heurte au refus de Londres et comment ce refus nourrit-il la révolte ?", facts: {
        "PAT-T-002": "Les élus réclament un conseil législatif électif ou une influence sur l’exécutif.",
        "PAT-T-003": "Les résolutions Russell refusent ces demandes. Relier cette impasse au recours aux armes.",
      } },
      { topic: "les conséquences des Rébellions", hint: "Que change la mesure que tu as choisie pour les personnes concernées ?", facts: {
        "AU-T-006": "Option politique. La suspension du régime représentatif prive les habitants de leur représentation par des élus. Le gouverneur et le Conseil spécial gouvernent.",
        "AU-T-009": "Option humaine. Des Patriotes sont emprisonnés à Montréal et privés de liberté. Le chiffre de 512 est facultatif. Une seule des deux options suffit.",
      } },
    ],
  },
  "question:acte-union:development-003": {
    precisions: [1,2], sections: ["mono-durham","mono-adoption","mono-structure"],
    axes: [
      { topic: "ce qui change après l’Union", hint: "Comment se fait le vote des lois avant et après l’Union ?", facts: {
        "historical-presentation:acte-union:durham-union-legislative": "Durham propose un Parlement commun. Distinguer cette proposition de sa mise en œuvre par la loi.",
        "AU-T-001": "La loi réunit les colonies pour faire les lois ensemble, alors qu’elles légiféraient séparément.",
      } },
      { topic: "ce qui demeure après l’Union", hint: "Quels pouvoirs exercés avant l’Union retrouve-t-on dans le dernier document ?", facts: {
        "historical-presentation:acte-union:durham-responsabilite": "Durham souhaite la responsabilité des ministres devant le Parlement. La proposition seule ne prouve pas une continuité.",
        "AU-T-013": "Le gouverneur de la province conserve les pouvoirs des anciens gouverneurs. La reine peut nommer le Conseil exécutif. L’exécutif ne dépend pas de la confiance des élus. Distinguer le pouvoir du gouverneur de la nomination attribuée à la reine par le texte. Ne pas anticiper 1848.",
      } },
    ],
  },
  "question:acte-union:development-004": {
    precisions: [1,2,3], sections: ["mono-administration","mono-representation","mono-reactions"],
    axes: [
      { topic: "les motifs politiques de l’opposition à l’Union", hint: "Comment le nombre de sièges se compare-t-il au nombre d’habitants ?", facts: {
        "AU-D-001": "Chaque section élit 42 députés.",
        "AU-G-002": "650 000 habitants contre 450 000, donc sous-représentation de la plus peuplée.",
      } },
      { topic: "les motifs économiques de l’opposition à l’Union", hint: "Quelle colonie doit assumer une dette qu’elle a peu contribué à créer ?", facts: {
        "AU-G-001": "Dette du Bas-Canada d’environ 133 000 £ contre 1 540 000 £ au Haut-Canada. La charge commune suscite l’opposition.",
        "AU-G-002": "Poids de la population du Bas-Canada dans le partage.",
      } },
    ],
  },
  "question:acte-union:development-005": {
    precisions: [1,2,3], sections: ["mono-durham","mono-reactions","mono-language-territory","mono-structure"],
    axes: [
      { topic: "l’objectif de Durham", hint: "Comment le projet de Durham modifierait-il le poids des francophones ?", facts: {
        "historical-presentation:acte-union:durham-anglicisation": "Diffusion souhaitée des habitudes et de la langue anglaises.",
        "historical-presentation:acte-union:durham-union-legislative": "L’union doit placer les francophones en minorité. Ne pas confondre visée et résultat.",
        "AU-T-001": "Un parlement commun est un moyen, pas une preuve d’assimilation réussie.",
      } },
      { topic: "l’opposition de La Fontaine", hint: "Quelle condition de l’Union La Fontaine dénonce-t-il et pourquoi ?", facts: {
        "AU-T-001": "Confronter le texte de la loi au reproche de La Fontaine.",
        "historical-document:acte-union:lafontaine-terrebonne-1840": "La Fontaine dénonce une représentation insuffisante, une union imposée, la langue ou les dettes. Une objection expliquée suffit. Connaissance exacte pour A ou R : autant de sièges malgré une population plus nombreuse au Bas-Canada. Pour P, accepter la dénonciation du nombre insuffisant de députés dans l’adresse, sans exiger de chiffres.",
      } },
    ],
  },
  "question:gouvernement-responsable:development-001": {
    precisions: [1,2,3], sections: ["gr-mono-alliance","gr-mono-1848","gr-mono-instability"],
    axes: [
      { topic: "l’obtention du gouvernement responsable", hint: "Comment les réformistes utilisent-ils la nouvelle Assemblée pour former le gouvernement ?", facts: {
        "GR-D-001": "A : l’alliance des réformistes permet d’obtenir le gouvernement responsable. R : réunis dans la même Assemblée après l’Union de 1841, ils peuvent former une majorité. P : ministère responsable en 1848. Si seule la date de cet exemple est fausse, corriger P sans pénaliser la thèse juste ailleurs.",
      } },
      { topic: "la formation de la Grande Coalition", hint: "Pourquoi les changements de ministère amènent-ils des adversaires à s’unir ?", facts: {
        "GR-D-001": "A : l’instabilité pousse à la Grande Coalition. R : sanction de la loi en 1849 et contestation, puis gouvernements fragiles en 1854-1864. P : des adversaires forment la coalition en 1864. Une attribution ou une date fausse dans cet exemple vise P, pas une thèse énoncée correctement ailleurs. Ne pas attribuer toutes les crises à l’incendie.",
      } },
    ],
  },
  "question:acte-de-l-amerique-du-nord-britannique:causes-politiques-economiques-development": {
    precisions: [1,2,3], sections: ["aanb-mono-context","aanb-mono-coalition","aanb-mono-conferences"],
    axes: [
      { topic: "les causes politiques de la fédération", hint: "Quel fait du dossier montre la difficulté politique que l’union pourrait résoudre ?", facts: {
        "AANB-S-002": "Deux ministères formés les 2 et 6 août 1858 ou succession rapide illustrée par le tableau. Le ministère Brown-Dorion est remplacé quatre jours plus tard par celui de Cartier et Macdonald. Accepter cette durée calculée. Une répétition de « instabilité » ne suffit pas.",
        "AANB-T-002": "Cartier veut protéger les intérêts locaux, les droits civils et religieux par les pouvoirs provinciaux.",
        "AANB-I-002": "La rencontre de Charlottetown montre la recherche d’une union, pas à elle seule sa cause.",
        "AANB-T-012": "La menace américaine encourage une défense commune.",
      } },
      { topic: "les causes économiques de la fédération", hint: "Quel obstacle aux échanges l’union aiderait-elle à surmonter ?", facts: {
        "AANB-T-015": "Brown envisage la fin de la réciprocité et de nouveaux débouchés entre colonies. Pas une interdiction totale du commerce.",
        "AANB-T-016": "L’étude d’une liaison ferroviaire intercoloniale illustre un besoin de transport pour les échanges, pas son achèvement.",
      } },
    ],
  },
  "question:premiere-phase-d-industrialisation:developpement-economie": {
    precisions: [3,4,5,7], sections: ["ind-production","ind-division","ind-city"],
    axes: [
      { topic: "la production des biens", hint: "Comment la fabrication d’une chaussure est-elle répartie entre les machines et les travailleurs ?", facts: {
        "IND-ECO-MACHINES": "Machines à vapeur distinctes pour coudre et découper les semelles.",
        "IND-ECO-CENSUS": "171 établissements de chaussures à Montréal. Une donnée seule ne démontre pas la mécanisation.",
      } },
      { topic: "les emplois en manufacture", hint: "Comment les besoins des manufactures changent-ils le travail des familles ?", facts: {
        "IND-ECO-CENSUS": "5 439 personnes employées et salaires versés. Indiquer la croissance du travail salarié en manufacture suffit en A. La comparaison avec les champs ou le besoin de main-d’œuvre peut expliquer ce changement en R. Corriger une explication erronée dans R sans exiger la comparaison à nouveau dans A.",
        "MIG-T-004": "Les familles quittent les champs à la recherche de revenus.",
        "IND-ECO-MAGOG": "À Magog, recrutement au-delà du village. Le travail salarié se développe.",
      } },
    ],
  },
  "question:milieux-urbains:developpement-services": {
    precisions: [1, 2, 3], sections: ["mono:milieux-urbains:eau", "mono:milieux-urbains:mobilite", "mono:milieux-urbains:urbanisation"],
    criteria: [
      "A = la transformation seule. Si l’élève indique que la Ville désinfecte désormais l’eau ou que le tramway dessert des quartiers plus éloignés, cette idée est complète (present, explicite). R = comment cette transformation améliore le quotidien. Si cet effet manque, relancer uniquement en R, sans pénaliser A ni y demander l’effet. P = un fait pertinent du dossier par volet, sans chiffre ni date obligatoires.",
      "Accepter notamment la désinfection ou la filtration pour le volet sanitaire, le prolongement des lignes ou le recours accru au tramway pour desservir les quartiers éloignés. Accepter le lien entre tramway et possibilité de se loger à moindre coût loin du centre. Un fait pertinent du document 3 suffit sans exiger de citer le 5, et inversement. La hausse des loyers seule est une cause du déménagement et non un avantage du transport.",
      "Le recensement situe la croissance de Montréal. Cette croissance seule ne démontre aucune amélioration des conditions de vie.",
    ],
    axes: [
      { topic: "les infrastructures sanitaires", hint: "Quel effet le traitement de l’eau peut-il avoir sur les familles qui la boivent ?", facts: {
        "MU-C-CANAL": "En 1915–1917, on élargit le canal qui achemine l’eau du Saint-Laurent vers les installations municipales. La photographie ne montre pas les filtres.",
        "MU-C-TYPHOIDE": "Toute l’eau de l’aqueduc est désinfectée depuis 1910. 225 cas de typhoïde en octobre 1909, 68 en octobre 1910. Ce sont des cas, pas des décès. La filtration à Atwater est postérieure. Ces chiffres ne prouvent pas que la désinfection explique à elle seule toute la baisse.",
        "MU-C-FILTRES": "En 1928, des ouvriers équipent les tuyaux du système de filtration à Atwater. En 1920, environ les trois quarts de l’eau traversent un préfiltre puis du sable avant le réservoir. Distinguer la date de la photo de celle du rapport sans exiger ces dates.",
      } },
      { topic: "le transport en commun", hint: "Comment ce changement facilite-t-il les déplacements quotidiens des Montréalais ?",
        reasonHints: {
          "MU-C-PAYETTE": "Quel avantage le tramway offre-t-il aux familles qui trouvent les loyers du centre-ville trop chers ?",
        },
        facts: {
          "MU-C-PAYETTE": "En janvier 1922, A. Payette rapporte que des gens s’installent à Saint-Henri à cause des loyers élevés du centre et prennent le tramway plus souvent. Accepter une reformulation de ce fait. Le témoignage permet de déduire qu’on peut chercher un logement moins cher plus loin et continuer ses déplacements quotidiens. Il ne dit ni que les loyers ont baissé ni que les tramways passent plus souvent. Les deux lignes du document 5 ne sont pas identifiées comme celles de Saint-Henri.",
          "MU-C-LIGNES": "Deux lignes prolongées en 1921 avec 2,62 milles (environ 4,2 km) de voie simple. Les 13,38 milles (environ 21,5 km) de voies remises en état peuvent appuyer une explication de la fiabilité du service, mais ne sont pas des voies nouvelles. Les prolongements de 1922 sont des projets.",
      } },
    ],
  },
  "question:deuxieme-phase-d-industrialisation:developpement-consequences": {
    precisions: [1,2], sections: ["mono:deuxieme-phase-d-industrialisation:ressources","mono:deuxieme-phase-d-industrialisation:production"],
    axes: [
      { topic: "la production industrielle", hint: "Quel exemple permet de relier les moyens de fabrication aux quantités ou aux types de biens produits ?", facts: {
        "IND2-C-PAPETERIE": "Défibreurs de la papetière de Shawinigan, sans quantité déductible de la photo.",
        "IND2-C-PATE": "Pâte de bois de 1 170 314 à 2 174 805 tonnes courtes de 1924 à 1929.",
        "IND2-C-COURANT": "Courant des génératrices exploité par les usines, dont l’aluminerie.",
      } },
      { topic: "la croissance des villes", hint: "Quelle trace permet de relier l’installation des usines à la croissance d’une ville ?", facts: {
        "IND2-C-POPULATION": "Shawinigan Falls passe de 4 265 habitants en 1911 à 10 625 en 1921. La hausse ne prouve pas seule la cause.",
        "IND2-C-HABITATIONS": "La compagnie réserve des terrains aux usines et organise les environs.",
        "IND2-C-ARVIDA": "Maisons en chantier à Arvida au moment de l’implantation industrielle.",
        },
      },
    ],
  },
  "question:migrations:developpement-causes-migrations": {
    precisions: [2,4], sections: ["mig-mono-immigration","mig-mono-emigration"],
    axes: [
      { topic: "le départ des familles irlandaises", hint: "Quel événement en Irlande explique le départ, avant même la traversée ?", facts: {
        "MIG-I-001": "Funérailles à Skibbereen pendant la Grande Famine en 1847. Relier la crise alimentaire au départ.",
        "MIG-T-VOYAGE-1847": "La quarantaine et les malades à Grosse-Île montrent le voyage et ses conséquences, pas à eux seuls la cause en Irlande.",
      } },
      { topic: "le départ des familles canadiennes-françaises", hint: "Quel travail attire ces familles et comment ce revenu améliore-t-il leur situation ?", facts: {
        "MIG-T-003": "Endettement, mauvaises récoltes et vente des terres éclairent la recherche de revenu. La recherche d’un emploi salarié en Nouvelle-Angleterre est une cause recevable en A. Le type de travail peut être précisé dans le fait en P. Lire ensemble les trois passages sans exiger le secteur deux fois.",
        "MIG-T-LEMAY": "Les salaires des filatures attirent les familles en Nouvelle-Angleterre.",
      } },
    ],
  },
  "question:politique-nationale:developpement-manufactures-peuplement": {
    precisions: [2,3,4], sections: ["pn-mono-tariff","pn-mono-railway","pn-mono-settlement"],
    axes: [
      { topic: "le développement des manufactures", hint: "Comment la mesure change-t-elle la concurrence entre produits canadiens et importés ?", facts: {
        "PN-T-001": "Compétition des wagons américains, marché des machines agricoles dans l’Ouest.",
        "PN-T-002": "Le fardeau dénoncé par Laurier pour les acheteurs éclaire la protection des fabricants.",
      } },
      { topic: "le peuplement de l’Ouest", hint: "Comment la mesure liée au transport facilite-t-elle l’installation des familles dans l’Ouest ?", facts: {
        "PN-T-003": "Subvention de 25 millions pour le chemin de fer, qui facilite l’accès.",
        "PN-T-004": "Offre de 160 acres aux colons.",
        "PN-I-001": "Publicité pour les terres gratuites. Une offre ne prouve pas le nombre de familles établies.",
      } },
    ],
  },
  "question:premiere-guerre-mondiale:developpement-consequences": {
    precisions: [5,6], sections: ["mono:premiere-guerre-mondiale:retablissement","mono:premiere-guerre-mondiale:sdn"],
    axes: [
      { topic: "le retour des soldats à la vie civile", hint: "Quel obstacle au retour au travail explique le service offert aux anciens soldats ?", facts: {
        "PGM-C-RETOUR-1920": "Retrouver un emploi après les soins.",
        "PGM-C-FORMATION-1918": "Apprentissage en atelier pour se reconvertir. Ne pas déduire une blessure précise de la photo.",
        "PGM-C-SERVICES-1918": "Ministère du Rétablissement civil en 1918, soins ou formation.",
      } },
      { topic: "le rôle international du Canada", hint: "Quelle action montre le rôle que le Canada exerce désormais à l’étranger ?", facts: {
        "PGM-C-BORDEN-1919": "Borden défend la place des dominions à la Conférence de la paix.",
        "PGM-C-ORPEN-1919": "Participation canadienne à la signature à Versailles. Le tableau seul ne prouve pas la pleine indépendance.",
        "PGM-C-SDN-1919": "Canada membre d’origine de la SDN et voix à l’Assemblée.",
      } },
    ],
  },
};
