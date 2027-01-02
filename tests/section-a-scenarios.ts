import { sectionAExamples } from "../lib/student-dashboard/section-a-examples.ts";

// Propositions fictives d’élèves, indépendantes de la grille de correction.
// L’amorce ne constitue pas toujours un acquis (notamment lorsqu’un nom suffit).
export const studentCases: Readonly<Record<string, readonly [start: string, finish: string, misreading: string]>> = {
  "question:politique-interieure-canadienne:reglement-17-positions": [
    "L’Ontario restreint l’enseignement en français.",
    "Ses défenseurs veulent garder le droit d’étudier en français.",
    "L’Ontario interdit même de parler français à la maison.",
  ],
  "question:politique-interieure-canadienne:election-laurier-1896": [
    "Il devient premier ministre.",
    "C’est le premier Canadien français à ce poste.",
    "C’est son élection qui crée le poste de premier ministre.",
  ],
  "question:politique-interieure-canadienne:financement-federal-guerre": [
    "Le fédéral taxe les revenus.",
    "Il garde les droits de douane.",
    "L’impôt sur le revenu remplace toutes les autres taxes.",
  ],
  "question:politique-interieure-canadienne:impot-revenu-cause-1917": [
    "Les dépenses augmentent.",
    "Ottawa doit payer les frais de la guerre.",
    "L’impôt doit payer la guerre des Boers.",
  ],
  "question:role-des-femmes:short-answer-001": [
    "Elle a besoin d’une autorisation.",
    "Son mari doit approuver certains contrats, elle ne peut donc pas les signer seule.",
    "Une femme mariée ne peut jamais signer aucun contrat.",
  ],
  "question:role-des-femmes:short-answer-002": [
    "Certaines femmes pouvaient voter.",
    "Elles perdent ce droit en 1849.",
    "Elles obtiennent le vote pour la première fois.",
  ],
  "question:role-des-femmes:short-answer-004": [
    "Des institutrices en éducation.",
    "Des ouvrières en manufacture.",
    "Toutes les femmes travaillent exclusivement à la maison.",
  ],
  "question:role-des-femmes:short-answer-007": [
    "Elles enseignent dans les écoles.",
    "Elles soignent les malades dans les hôpitaux.",
    "Les religieuses n’interviennent jamais en santé.",
  ],
  "question:role-des-femmes:short-answer-009": [
    "Faciliter l’accès à l’éducation.",
    "Aider les femmes à trouver du travail.",
    "Les associations ont obtenu le vote provincial en 1896.",
  ],
  "question:exploitations-agricoles:abolition-seigneuriale-changement-continuite": [
    "Fin des corvées.",
    "Une rente reste à payer tant qu’elle n’est pas rachetée.",
    "Tout paiement disparaît en 1854.",
  ],
  "question:exploitations-agricoles:transformation-lait-beurre-fromage": [
    "Les produits se gardent plus longtemps.",
    "Ça permet de les vendre sur des marchés plus éloignés.",
    "Le lait frais se garde plus longtemps que le fromage.",
  ],
  "question:exploitations-agricoles:machines-travail-cultivateurs": [
    "Le battage change.",
    "La machine accélère le travail, ils battent plus de grain en moins de temps.",
    "La photo prouve que les machines remplacent tous les cultivateurs.",
  ],
  "question:industrie-forestiere:villes-americaines-bois-sciage": [
    "Il faut plus de logements aux États-Unis.",
    "Ça augmente les commandes de planches aux scieries du Québec.",
    "Les villes américaines grandissent donc on n’utilise plus de planches.",
  ],
  "question:industrie-forestiere:scieries-villages-saguenay": [
    "Les emplois des scieries attirent des familles.",
    "Leurs maisons forment des villages près des moulins.",
    "La carte prouve que les villages se vident tous.",
  ],
  "question:industrie-forestiere:scieries-cours-eau": [
    "Les billots arrivent par flottage.",
    "Le courant fait tourner les scies.",
    "Les billots remontent la rivière tout seuls.",
  ],
  "question:industrie-forestiere:bois-equarri-bois-de-sciage": [
    "On vendait surtout du bois équarri.",
    "Le bois scié prend ensuite plus de place.",
    "La photo montre une cargaison de papier journal.",
  ],
  "question:industrie-forestiere:facteurs-regions-exploitation": [
    "Des glissoires facilitent le transport.",
    "Les Américains demandent plus de bois de construction.",
    "Les glissoires servent à produire du papier.",
  ],
  "question:acte-union:001": [
    "Londres refuse le contrôle des revenus aux élus.",
    "La voie parlementaire semble bloquée, certains choisissent la lutte armée.",
    "Londres accepte toutes les demandes des Patriotes.",
  ],
  "question:acte-union:short-answer-002": [
    "Le gouverneur nomme des ministres.",
    "Non, ils peuvent rester même sans l’appui des députés.",
    "Oui, car les conseillers sont tous élus.",
  ],
  "question:acte-union:short-answer-003": [
    "Le Bas-Canada est plus peuplé et moins endetté.",
    "Il aide donc à payer la grosse dette du Haut-Canada.",
    "Le Haut-Canada est à la fois le plus peuplé et le moins endetté.",
  ],
  "question:acte-union:short-answer-004": [
    "L’Union est imposée sans son consentement.",
    "Le Bas-Canada a trop peu de députés pour sa population.",
    "La Fontaine réclame moins de sièges pour le Bas-Canada.",
  ],
  "question:acte-union:document-interpretation-002": [
    "Il y avait deux législatures.",
    "Un seul parlement fait maintenant les lois.",
    "Chaque colonie conserve son parlement indépendant après l’Union.",
  ],
  "question:acte-union:document-interpretation-003": [
    "Russell est pour l’Union parce qu’elle pourrait régler les difficultés politiques.",
    "La Fontaine la refuse car elle est imposée sans l’accord des habitants.",
    "Les deux soutiennent l’Union sans réserve.",
  ],
  "question:acte-union:document-interpretation-004": [
    "Londres réunit les deux colonies sous un Parlement commun comme le souhaite Durham.",
    "La responsabilité des ministres devant les élus doit attendre, la reine peut encore nommer le Conseil exécutif.",
    "L’Union applique immédiatement le gouvernement responsable.",
  ],
  "question:acte-union:document-interpretation-006": [
    "Le Haut-Canada doit plus d’argent.",
    "Le Bas-Canada juge injuste de payer une part de cette grosse dette.",
    "La mise en commun efface la dette.",
  ],
  "question:acte-union:document-interpretation-008": [
    "Les ministres dépendraient des élus.",
    "Tenir compte de leur avis éviterait des conflits avec la Chambre.",
    "Durham demande de supprimer l’Assemblée élue.",
  ],
  "question:acte-union:document-interpretation-009": [
    "L’Union les rendrait minoritaires.",
    "L’immigration anglaise renforcerait la pression pour qu’ils adoptent la langue anglaise.",
    "Durham veut rendre les anglophones minoritaires.",
  ],
  "question:acte-union:document-interpretation-014": [
    "Les lois restent.",
    "Celles d’avant l’Union continuent à s’appliquer après tant qu’on ne les change pas.",
    "Toutes les lois anciennes sont abolies le premier jour.",
  ],
  "question:acte-union:document-interpretation-015": [
    "Un seul budget évite les disputes sur les revenus.",
    "Les deux colonies peuvent financer ensemble les grands travaux.",
    "L’Union bloque tout commerce entre les deux colonies.",
  ],
  "question:acte-union:document-interpretation-010": [
    "Les anciennes colonies sont réunies.",
    "Le Haut devient Canada-Ouest et le Bas Canada-Est dans la Province du Canada.",
    "La carte montre deux pays indépendants.",
  ],
  "question:acte-union:document-interpretation-011": [
    "La suspension de l’Assemblée écarte les élus.",
    "Des Patriotes exilés doivent quitter leur famille.",
    "Les Rébellions rendent le Bas-Canada indépendant.",
  ],
  "question:gouvernement-responsable:short-answer-001": [
    "Avec 42 sièges par section, aucun côté ne peut être majoritaire seul.",
    "Les réformistes des deux côtés s’allient pour avoir plus de la moitié des voix.",
    "Les 42 députés d’un côté sont déjà majoritaires sur 84.",
  ],
  "question:gouvernement-responsable:short-answer-008": [
    "Elgin suit les ministres qui ont la confiance des élus.",
    "Il accepte leur loi d’indemnisation malgré ses réticences.",
    "Elgin refuse de sanctionner la loi.",
  ],
  "question:gouvernement-responsable:short-answer-005": [
    "Les ministres qui perdent la confiance démissionnent, les gouvernements se succèdent.",
    "Pour dénouer cette impasse des adversaires forment la Grande Coalition.",
    "Les votes perdus par les ministres renforcent leur majorité.",
  ],
  "question:gouvernement-responsable:document-interpretation-001": [
    "Il prend une décision sur la loi.",
    "Il sanctionne la loi d’indemnisation.",
    "Il met son veto à l’indemnisation.",
  ],
  "question:gouvernement-responsable:document-interpretation-002": [
    "Des opposants manifestent à Montréal.",
    "Des émeutiers incendient le Parlement.",
    "La Fontaine a mis le feu lui-même, on le voit avec sa torche.",
  ],
  "question:acte-union:short-answer-007": [
    "Le statut du français change.",
    "Seul le texte anglais fait foi, pas sa traduction française.",
    "Il devient interdit de parler français partout.",
  ],
  "question:economie-coloniale:document-interpretation-001": [
    "La protection du blé canadien change.",
    "Londres abolit son avantage tarifaire et passe au libre-échange.",
    "Les Britanniques augmentent la préférence pour le blé canadien.",
  ],
  "question:economie-coloniale:document-interpretation-002": [
    "Le blé canadien perd son avantage en Grande-Bretagne.",
    "Les marchands cherchent alors des clients aux États-Unis.",
    "L’abolition des Corn Laws interdit de vendre aux États-Unis.",
  ],
  "question:economie-coloniale:document-interpretation-003": [
    "Les Américains reprochent à Londres son attitude envers le Sud.",
    "Le mécontentement les pousse à ne pas renouveler la réciprocité.",
    "Les Américains approuvent la position britannique et prolongent le traité.",
  ],
  "question:economie-coloniale:document-interpretation-004": [
    "En 1854 environ 2,08 millions de livres.",
    "En 1855 environ 4,17 millions, donc deux fois plus.",
    "Les exportations passent de 4,17 à 2,08 millions entre 1854 et 1855.",
  ],
  "question:economie-coloniale:document-interpretation-005": [
    "Cobden veut abolir les lois immédiatement.",
    "Le Bureau craint une perte de débouchés pour le blé canadien.",
    "Cobden réclame le maintien des Corn Laws.",
  ],
  "question:economie-coloniale:document-interpretation-006": [
    "Il y a un changement de droits de douane.",
    "Le blé entre maintenant aux États-Unis sans ces droits.",
    "Le traité supprime toutes les taxes sur tous les biens manufacturés.",
  ],
  "question:affaires-indiennes:document-interpretation-001": [
    "Bagot propose des écoles industrielles, Ryerson y ajoute l’agriculture.",
    "Bagot veut travailler avec les religieux, Ryerson leur confie la direction locale.",
    "Bagot s’oppose aux écoles industrielles.",
  ],
  "question:affaires-indiennes:document-interpretation-002": [
    "On lui a coupé les cheveux.",
    "On cherche à l’assimiler en lui imposant une nouvelle apparence.",
    "Les portraits prouvent qu’il voulait se faire couper les cheveux.",
  ],
  "question:affaires-indiennes:document-interpretation-003": [
    "Les enfants voient moins leurs parents.",
    "La clôture sépare les bâtiments du campement et limite les contacts quotidiens.",
    "Ils vivent en permanence avec leurs parents.",
  ],
  "question:affaires-indiennes:document-interpretation-004": [
    "À Fort George la croix de la religieuse montre qu’on impose la religion chrétienne.",
    "À Carcross les enfants prient au dortoir, ces pratiques visent à remplacer leurs traditions spirituelles.",
    "Ces écoles interdisent le christianisme.",
  ],
  "question:affaires-indiennes:document-interpretation-005": [
    "Le ministre gère leurs terres et leurs biens, ils perdent de l’autonomie.",
    "L’émancipation enlève le statut d’Indien.",
    "Les enfants deviennent propriétaires de toutes les réserves.",
  ],
  "question:affaires-indiennes:document-interpretation-006": [
    "Les commissaires prennent le contrôle des terres.",
    "Sur le plan on voit les limites fixées et les lots délimités.",
    "Le plan donne le droit de vendre les terres à tout le monde.",
  ],
  "question:affaires-indiennes:document-interpretation-007": [
    "En 1894 Ottawa peut obliger les jeunes à fréquenter l’école.",
    "Ça peut expliquer la hausse de 6 671 élèves en 1890 à 9 628 en 1897.",
    "Le tableau indique que les inscriptions diminuent.",
  ],
  "question:affaires-indiennes:document-interpretation-008": [
    "Le gouvernement les traite en enfants sous sa tutelle.",
    "Les chefs se disent des alliés et veulent garder leurs lois.",
    "Les chefs veulent devenir des sujets sans autonomie.",
  ],
  "question:affaires-indiennes:document-interpretation-009": [
    "On crée de nouvelles réserves.",
    "Le symbole de Maniwaki montre qu’elle a été créée sous cette loi.",
    "La loi supprime les réserves.",
  ],
  "question:acte-de-l-amerique-du-nord-britannique:document-interpretation-001": [
    "La Colombie-Britannique agrandit le Canada à l’ouest en 1871.",
    "L’Île-du-Prince-Édouard l’étend à l’est en 1873.",
    "Terre-Neuve entre au Canada en 1873.",
  ],
  "question:acte-de-l-amerique-du-nord-britannique:document-interpretation-002": [
    "Macdonald veut un centre puissant pour la défense.",
    "Cartier veut que les provinces contrôlent la religion et Dorion craint que la majorité centrale menace les institutions du Canada-Est.",
    "Dorion défend un pouvoir central absolu.",
  ],
  "question:acte-de-l-amerique-du-nord-britannique:document-interpretation-003": [
    "Ils veulent une liaison entre les colonies.",
    "Il s’agit du chemin de fer Intercolonial.",
    "Ils demandent un canal vers Vancouver.",
  ],
  "question:gouvernement-responsable:document-interpretation-005": [
    "Les ministères se succèdent sans régler les conflits.",
    "Les adversaires s’unissent pour sortir de cette impasse.",
    "Ils s’allient car tous les partis s’entendent déjà.",
  ],
  "question:acte-de-l-amerique-du-nord-britannique:document-interpretation-004": [
    "Face aux crises ministérielles des rivaux forment la Grande Coalition.",
    "Ensemble ils négocient une fédération avec les autres colonies et créent le Dominion.",
    "L’instabilité vient de la fondation du Dominion et provoque ensuite la Coalition.",
  ],
  "question:acte-de-l-amerique-du-nord-britannique:document-interpretation-005": [
    "L’AANB impose l’Intercolonial pour relier les provinces.",
    "Le fret augmente de 342 196 tonnes en 1875-1876 à 522 710 en 1877-1878.",
    "Les marchandises diminuent après l’ouverture.",
  ],
  "question:acte-de-l-amerique-du-nord-britannique:document-interpretation-006": [
    "Les députés craignent l’invasion américaine des colonies isolées.",
    "Ils proposent l’union pour organiser leur défense en commun.",
    "Ils demandent l’annexion aux États-Unis.",
  ],
  "question:acte-de-l-amerique-du-nord-britannique:document-interpretation-007": [
    "Ils ont peur d’une invasion.",
    "Le personnage américain armé domine les défenses des colonies.",
    "Le dessin représente une alliance militaire avec les États-Unis.",
  ],
  "question:acte-de-l-amerique-du-nord-britannique:short-answer-001": [
    "L’Île rejette les résolutions de Québec.",
    "Terre-Neuve ne les adopte pas non plus, participer ne veut pas dire approuver.",
    "Les deux deviennent provinces en 1867.",
  ],
  "question:relations-federales-provinciales:document-interpretation-001": [
    "Dans les deux cas les Métis défendent leurs terres sans avoir été consultés.",
    "En 1869 il y a le transfert de la Terre de Rupert et en 1885 leurs pétitions restent sans réponse.",
    "Les deux résistances ont lieu au même moment.",
  ],
  "question:relations-federales-provinciales:document-interpretation-002": [
    "Mercier s’oppose à l’exécution car il voit Riel en martyr.",
    "Dowd pense qu’il a mérité son sort et condamne les manifestations.",
    "Les deux trouvent l’exécution injuste.",
  ],
  "question:relations-federales-provinciales:document-interpretation-003": [
    "Le Canada gagne une province.",
    "C’est le Manitoba.",
    "La résistance crée l’Alberta.",
  ],
  "question:relations-federales-provinciales:document-interpretation-004": [
    "La fin du financement des écoles confessionnelles provoque la plainte des catholiques.",
    "Ils demandent à Ottawa de protéger leurs droits, ce qui l’oppose au Manitoba.",
    "Ottawa dirige toutes les écoles du pays.",
  ],
  "question:relations-federales-provinciales:document-interpretation-005": [
    "La province change les règles de financement.",
    "Seules les écoles non confessionnelles sont financées, les catholiques perdent les subventions.",
    "Le Nouveau-Brunswick paie toutes les écoles catholiques.",
  ],
  "question:relations-federales-provinciales:document-interpretation-006": [
    "On peut enseigner en français sous conditions.",
    "Le système public reste non confessionnel.",
    "Toutes les écoles redeviennent catholiques.",
  ],
  "question:relations-federales-provinciales:document-interpretation-007": [
    "Ottawa a les douanes, les provinces les terres.",
    "Les deux peuvent taxer directement.",
    "Les douanes rapportent uniquement aux provinces.",
  ],
  "question:relations-federales-provinciales:document-interpretation-008": [
    "On espère résoudre le conflit en négociant, comme le montrent les pelles du compromis.",
    "La tombe représente la fin espérée du conflit.",
    "La tombe annonce la mort de Laurier.",
  ],
  "question:relations-federales-provinciales:document-interpretation-010": [
    "Supprimer le désaveu.",
    "Augmenter les subventions aux provinces.",
    "Les provinces veulent abolir toutes leurs subventions.",
  ],
  "question:relations-federales-provinciales:document-interpretation-009": [
    "L’arpentage menace les terres des Métis.",
    "Leurs pétitions restent sans réponse.",
    "Les Métis se soulèvent pour faire enlever leurs droits territoriaux.",
  ],
  "question:relations-federales-provinciales:document-interpretation-011": [
    "Ottawa peut annuler une loi provinciale.",
    "Ça limite l’autonomie des provinces dans leurs propres compétences.",
    "Le désaveu permet aux provinces d’annuler les lois fédérales.",
  ],
  "question:relations-federales-provinciales:document-interpretation-012": [
    "En 1870 ils obtiennent une province, le Manitoba.",
    "En 1885 ils sont vaincus et Riel est exécuté.",
    "Les Métis fondent une province en 1885.",
  ],
  "question:relations-federales-provinciales:document-interpretation-013": [
    "Les provinces paient leurs services publics.",
    "Leurs taxes directes et leurs terres ne rapportent pas assez pour tout payer, elles demandent donc une aide supérieure.",
    "Les provinces ne financent aucun service.",
  ],
  "question:acte-de-l-amerique-du-nord-britannique:union-federation-change": [
    "Avant il y a un seul gouvernement pour la Province du Canada.",
    "Après, deux paliers, fédéral et provincial, avec le Québec et l’Ontario.",
    "Il n’y a plus de gouvernement provincial après 1867.",
  ],
  "question:acte-de-l-amerique-du-nord-britannique:confederation-factors": [
    "La menace américaine pousse les colonies à réunir leurs défenses.",
    "La fin de la réciprocité pousse à créer un marché entre colonies.",
    "La fédération doit intégrer le Canada aux États-Unis.",
  ],
  "question:relations-federales-provinciales:document-interpretation-019": [
    "Mercier veut défendre l’autonomie provinciale face à Ottawa.",
    "On réclame la fin du désaveu et plus de subventions.",
    "Mercier veut faire disparaître l’autonomie provinciale.",
  ],
  "question:relations-federales-provinciales:document-interpretation-020": [
    "Macdonald privilégie un fédéral puissant.",
    "Les délégués veulent plus d’autonomie et rejettent le désaveu.",
    "Les délégués réclament tous la centralisation.",
  ],
  "question:relations-federales-provinciales:document-interpretation-021": [
    "Ottawa touche les douanes et les provinces les taxes directes.",
    "Quand ça ne suffit pas, dépendre des subventions d’Ottawa limite leurs choix.",
    "Toutes les recettes douanières vont aux provinces.",
  ],
  "question:relations-federales-provinciales:document-interpretation-022": [
    "Les deux crises touchent le financement des écoles catholiques.",
    "Le Nouveau-Brunswick supprime les subventions en 1871 et au Manitoba la loi de 1870 permet un recours à Ottawa.",
    "Le problème ne touche jamais les écoles catholiques.",
  ],
  "question:relations-federales-provinciales:document-interpretation-015": [
    "En 1870 le Manitoba est créé et représenté à Ottawa.",
    "En 1885 les Métis sont vaincus et Riel est pendu.",
    "Ottawa accorde une nouvelle province les deux fois.",
  ],
  "question:relations-federales-provinciales:document-interpretation-017": [
    "Ottawa refuse d’intervenir au Nouveau-Brunswick.",
    "Au Manitoba il négocie un compromis.",
    "Il refuse de négocier dans les deux cas.",
  ],
  "question:relations-federales-provinciales:document-interpretation-018": [
    "Macdonald est déchiré sur le sort de Riel comme les chevaux qui tirent en sens opposé.",
    "Les inscriptions représentent les influences anglaise et française, il risque de déplaire à l’une des deux.",
    "Les chevaux tirent tous dans la même direction.",
  ],
  "question:politique-nationale:document-interpretation-001": [
    "Les fabricants protégés vendent plus de machines au Manitoba selon Tilley.",
    "Les cultivateurs doivent payer plus cher, le tribut dont parle Laurier.",
    "Les tarifs font baisser le prix des importations.",
  ],
  "question:politique-nationale:document-interpretation-002": [
    "Les bouvillons passent de 7,21 à 4,61 cents la livre de 1873 à 1879.",
    "Les faillites montent de 12 334 000 à 29 347 000 dollars pendant ces années.",
    "Les deux séries diminuent.",
  ],
  "question:politique-nationale:document-interpretation-003": [
    "Les tarifs protègent les fabricants qui vendent dans l’Ouest.",
    "L’aide publique finance le train, qui permet aux colons de s’installer et d’acheter ces produits.",
    "Les tarifs rendent les produits importés moins chers.",
  ],
  "question:politique-nationale:document-interpretation-004": [
    "Il y a des terres gratuites.",
    "Les 160 acres attirent des cultivateurs dans l’Ouest.",
    "On offre une usine à chaque arrivant.",
  ],
  "question:politique-nationale:document-interpretation-005": [
    "Protéger le marché canadien de la concurrence étrangère.",
    "Relancer les usines pour créer des emplois.",
    "Macdonald veut décourager la production canadienne.",
  ],
  "question:politique-nationale:document-interpretation-006": [
    "Le train amène des familles sur les terres de l’Ouest.",
    "Elles achètent les biens de l’Est et vendent leur blé grâce au train.",
    "Il empêche le commerce entre provinces.",
  ],
  "question:politique-nationale:document-interpretation-007": [
    "Il transporte le grain vers l’Est.",
    "Il rattache la Colombie-Britannique au reste du pays.",
    "Le train sert seulement au tourisme.",
  ],
  "question:politique-nationale:document-interpretation-008": [
    "La crise pousse Ottawa à protéger les usines par les droits de douane.",
    "Le train facilite la colonisation de l’Ouest qui fournit des clients à ces usines.",
    "La crise provoque la fermeture du Canadien Pacifique.",
  ],
  "question:politique-nationale:document-interpretation-009": [
    "Le mur représente la protection des fabricants face aux États-Unis.",
    "La locomotive entre les océans montre qu’on veut relier le territoire.",
    "Le mur sert à empêcher l’arrivée des colons.",
  ],
  "question:migrations:document-interpretation-001": [
    "Le Québec finance des chemins.",
    "Ceux de colonisation ouvrent de nouvelles régions aux familles pour les retenir au Québec.",
    "Le Québec paie les gens pour partir aux États-Unis.",
  ],
  "question:migrations:short-answer-001": [
    "Des gens quittent leur milieu.",
    "C’est l’exode rural, de la campagne vers la ville.",
    "La population passe des villes aux fermes.",
  ],
  "question:migrations:short-answer-002": [
    "Les mauvaises récoltes diminuent les revenus.",
    "Les dettes obligent des familles à chercher du travail aux États-Unis.",
    "Ils partent parce que les fermes rapportent toujours plus.",
  ],
  "question:migrations:short-answer-003": [
    "Les départs vers les États-Unis inquiètent Québec.",
    "Le gouvernement paie des chemins de colonisation pour offrir des terres accessibles et retenir les familles.",
    "Les chemins servent à accélérer les départs aux États-Unis.",
  ],
  "question:migrations:short-answer-004": [
    "La faim pousse les Irlandais à traverser vers le Québec en 1847.",
    "À Grosse-Île on inspecte les passagers et on isole les malades.",
    "Grosse-Île est le port de départ en Irlande.",
  ],
  "question:migrations:short-answer-005": [
    "Dans les deux cas les familles cherchent de meilleures conditions.",
    "Vers Montréal elles restent au Québec, vers la Nouvelle-Angleterre elles passent aux États-Unis.",
    "Les deux déplacements sont internationaux.",
  ],
  "question:migrations:short-answer-006": [
    "Les colons occupent les terres.",
    "Les Innus ont moins accès aux territoires de chasse et peinent à se nourrir.",
    "La colonisation agrandit tous leurs terrains de chasse.",
  ],
  "question:migrations:short-answer-007": [
    "Les emplois en filature attirent des familles vers la Nouvelle-Angleterre.",
    "Le train facilite leur départ de Montréal vers les États-Unis.",
    "Les voies ferrées empêchent de migrer.",
  ],
  "question:presence-de-l-eglise-catholique:short-answer-001": [
    "Bourget veut contrôler les lectures au nom de l’Église.",
    "Dessaulles défend la liberté de pensée.",
    "Bourget veut supprimer l’influence de l’Église.",
  ],
  "question:presence-de-l-eglise-catholique:short-answer-002": [
    "L’Église associe le catholicisme à l’identité canadienne-française.",
    "Le catéchisme transmet cette identité aux enfants.",
    "L’Église cherche à faire disparaître la religion.",
  ],
  "question:presence-de-l-eglise-catholique:short-answer-004": [
    "Deux réseaux existent, catholique et protestant.",
    "Ça reflète la majorité catholique et la minorité protestante.",
    "Toutes les écoles sont protestantes.",
  ],
  "question:presence-de-l-eglise-catholique:short-answer-005": [
    "Bourget insiste sur la formation de maîtres catholiques.",
    "Plus tard les règlements donnent encore la priorité à la religion, l’influence demeure.",
    "Le clergé abandonne toutes les écoles.",
  ],
  "question:manifestations-socioculturelles:short-answer-001": [
    "Après les Rébellions l’Union menace l’identité canadienne-française.",
    "Les auteurs la défendent en écrivant des œuvres patriotiques comme Un Canadien errant.",
    "L’Union interdit la création d’œuvres littéraires.",
  ],
  "question:manifestations-socioculturelles:short-answer-002": [
    "Les deux universités enseignent la médecine.",
    "Laval offre la théologie, McGill des sciences appliquées.",
    "McGill ne donne aucun cours de médecine.",
  ],
  "question:manifestations-socioculturelles:short-answer-003": [
    "Laure Conan publie sous un pseudonyme.",
    "Plus tard Marchand dirige même une revue, Le Coin du feu.",
    "Les femmes cessent d’écrire après 1880.",
  ],
  "question:premiere-phase-d-industrialisation:capitalisme-industriel": [
    "Les bourgeois paient machines et ouvriers.",
    "Ils vendent ce que les ouvriers fabriquent plus cher que les coûts et gardent la différence.",
    "Les ouvriers possèdent toutes les usines des bourgeois.",
  ],
  "question:premiere-phase-d-industrialisation:conditions-de-logement": [
    "Les bourgeois ont un salon pour recevoir.",
    "Les ouvriers partagent seulement quelques pièces à plusieurs.",
    "Les salons bourgeois sont des dortoirs ouvriers.",
  ],
  "question:premiere-phase-d-industrialisation:organisation-des-ouvriers": [
    "Ils veulent faire réduire la journée à huit heures.",
    "Ils veulent obtenir des protections pour éviter les accidents.",
    "Les syndicats demandent des journées plus longues.",
  ],
  "question:premiere-phase-d-industrialisation:canal-lachine-manufactures": [
    "Les matières premières arrivent par le canal.",
    "La force de l’eau aux écluses entraîne les machines.",
    "Le canal sert seulement aux bateaux de plaisance.",
  ],
  "question:deuxieme-phase-d-industrialisation:facteurs-naturels-hydroelectricite": [
    "Il y a beaucoup de rivières.",
    "Le relief crée des chutes.",
    "Il faut un terrain parfaitement plat sans courant.",
  ],
  "question:deuxieme-phase-d-industrialisation:hydroelectricite-implantation-industries": [
    "L’électricité devient abondante et peu coûteuse.",
    "Les alumineries s’installent ici pour réduire leurs coûts d’énergie.",
    "Les nouvelles usines recherchent l’électricité la plus chère.",
  ],
  "question:deuxieme-phase-d-industrialisation:changement-sources-energie": [
    "On utilise la vapeur dans la première phase.",
    "L’hydroélectricité prend de l’importance dans la deuxième.",
    "La vapeur remplace l’hydroélectricité pendant la deuxième phase.",
  ],
  "question:deuxieme-phase-d-industrialisation:localisation-industries": [
    "D’abord elles sont surtout dans les grandes villes.",
    "Elles s’installent aussi en région près des ressources pendant la deuxième phase.",
    "Les industries quittent toutes les régions pour Montréal.",
  ],
  "question:deuxieme-phase-d-industrialisation:monopoles-consommateurs": [
    "Le prix du courant varie.",
    "Chaque monopole local impose ses tarifs, elles ne peuvent pas magasiner ailleurs.",
    "Le monopole donne plus de fournisseurs au consommateur.",
  ],
  "question:milieux-urbains:causalite-goutte-de-lait": [
    "Comme le lait contaminé rend les bébés malades, les dispensaires offrent aux familles un lait de meilleure qualité.",
    "Les bébés ont donc moins de maladies graves et ils sont moins nombreux à mourir.",
    "Les dispensaires distribuent du lait contaminé, ce qui augmente la mortalité infantile.",
  ],
  "question:milieux-urbains:causalite-expansion": [
    "Les gens quittent les campagnes pour travailler dans les nouvelles usines en ville.",
    "Pour les loger, on construit de nouveaux quartiers qui agrandissent la ville.",
    "Les usines attirent des familles qui quittent les villes pour aller travailler à la ferme.",
  ],
  "question:milieux-urbains:aqueduc-egouts": [
    "L’aqueduc amène l’eau dans les maisons.",
    "Les égouts servent à faire partir l’eau qu’on a utilisée.",
    "L’aqueduc évacue l’eau sale et les égouts fournissent l’eau aux robinets.",
  ],
  "question:milieux-urbains:conditions-sanitaires": [
    "Dans le quartier ouvrier, beaucoup de familles utilisent des toilettes extérieures à fosse.",
    "Ce type de toilettes n’existe pas dans le secteur bourgeois.",
    "Le taux de mortalité est plus élevé chez les bourgeois que chez les ouvriers.",
  ],
  "question:milieux-urbains:consequence-egouts": [
    "Les égouts évacuent les eaux sales.",
    "Les rues sont donc plus propres pour les familles qui y circulent.",
    "Les égouts apportent de l’eau potable aux habitations.",
  ],
  "question:milieux-urbains:arvida-aluminerie": [
    "Des ouvriers arrivent pour travailler à l’aluminerie.",
    "C’est pour leur donner un endroit où habiter.",
    "Elle construit ce quartier pour produire l’électricité nécessaire à l’usine.",
  ],
  "question:milieux-urbains:filtration-atwater": [
    "Les soupçons se portent sur l’eau de l’aqueduc municipal.",
    "C’est pour éviter que les gens tombent malades en buvant cette eau.",
    "L’usine sert à évacuer les eaux usées des maisons.",
  ],
  "question:milieux-urbains:goutte-de-lait": [
    "On y donne du lait et des conseils aux mères.",
    "C’est pour que moins de bébés meurent.",
    "Les dispensaires veulent faire augmenter le nombre de naissances.",
  ],
  "question:milieux-urbains:mortalite-infantile": [
    "C’est lié au lait que les bébés buvaient.",
    "Le lait donné aux bébés était mal conservé pendant le transport.",
    "Tous les trains réfrigéraient le lait et les microbes se développaient à cause du froid.",
  ],
  "question:milieux-urbains:maladies-infectieuses": [
    "Les familles étaient nombreuses dans une seule pièce.",
    "Elles étaient donc très proches et un malade pouvait facilement contaminer les autres.",
    "On voit sur la photo que les familles n’ont pas de toilettes dans leur logement.",
  ],
  "question:milieux-urbains:croissance-villes": [
    "Les emplois attirent des familles de la campagne qui s’installent en ville.",
    "Des immigrants s’installent aussi en ville après les travaux sur les chemins de fer.",
    "Ce sont les départs des citadins vers la campagne qui font grossir les villes.",
  ],
  "question:milieux-urbains:objectif-commun": [
    "Les bains permettent aux gens de se laver et les dispensaires donnent du lait.",
    "Les deux cherchent donc à prévenir les maladies.",
    "Les deux cherchent à nourrir les bébés.",
  ],
  "question:milieux-urbains:causalite-transport": [
    "La ville grandit, alors il y a plus de gens qui doivent se déplacer pour travailler.",
    "Les compagnies prolongent les lignes de tramway pour transporter ces personnes.",
    "Comme la population augmente, moins de gens ont besoin de se déplacer et on supprime les lignes.",
  ],
  "question:milieux-urbains:construction-bains-publics": [
    "Les municipalités veulent aider les familles du quartier.",
    "Elles leur offrent un endroit où se laver parce que beaucoup n’ont pas de baignoire.",
    "Elles veulent organiser des compétitions internationales de natation.",
  ],
  "question:milieux-urbains:bains-publics": [
    "Au début, les gens y vont pour se laver.",
    "Dans les années 1930, on peut aussi y organiser des compétitions de natation.",
    "Dans les années 1930, on ferme tous les bains publics de Montréal.",
  ],
  "question:milieux-urbains:tramways-quebec": [
    "À la fin du XIXe siècle, des chevaux tiraient les tramways.",
    "Au début du XXe siècle, ils avancent grâce au courant.",
    "Les autobus à essence remplacent les tramways au début du XXe siècle.",
  ],
  "question:flux-migratoires:causalite-exclusion-1923": [
    "Des groupes veulent empêcher l’immigration chinoise. Sous leur pression, le Parlement adopte la loi de 1923.",
    "Elle réserve l’entrée à quelques catégories de personnes, donc le nombre d’immigrants chinois admis chute.",
    "Les opposants veulent attirer plus de travailleurs chinois. Le Parlement facilite leur arrivée et les admissions augmentent.",
  ],
  "question:flux-migratoires:causalite-peuplement-ouest": [
    "Pour peupler l’Ouest, le gouvernement canadien fait de la publicité en Europe.",
    "Les terres offertes attirent des familles qui s’installent dans les Prairies, ce qui augmente la population.",
    "Le gouvernement veut empêcher les immigrants de venir dans l’Ouest. Les campagnes font donc diminuer la population des Prairies.",
  ],
  "question:flux-migratoires:agents-organismes": [
    "Les agents vérifient si les personnes peuvent entrer au Canada.",
    "Les organismes aident les nouveaux arrivants à trouver un logement.",
    "Les agents trouvent un emploi aux immigrants et les organismes décident qui a le droit d’entrer au Canada.",
  ],
  "question:flux-migratoires:saint-louis-1939": [
    "Les signataires demandent au gouvernement de faire quelque chose pour les réfugiés.",
    "Le désaccord porte sur la décision de les accueillir ou non au Canada.",
    "Blair et les signataires veulent tous faire entrer le groupe au Canada.",
  ],
  "question:flux-migratoires:enfants-refugies-1938-1939": [
    "Le Royaume-Uni aide les enfants à venir étudier.",
    "Au Canada, ceux qui ont encore leur famille ne peuvent pas venir seuls.",
    "Le Canada accueille tous les enfants sans condition et le Royaume-Uni les refuse tous.",
  ],
  "question:flux-migratoires:antisemitisme-immigration-1939": [
    "Des gens signent une pétition contre l’immigration juive.",
    "Ces pressions contribuent à rendre l’entrée au Canada plus difficile pour les réfugiés juifs.",
    "La pétition devient une loi qui interdit à tous les réfugiés d’entrer au Canada.",
  ],
  "question:flux-migratoires:attitude-entre-deux-guerres": [
    "On les rejette. Dans le dessin, le grand personnage les chasse à coups de pied.",
    "O’Connell propose de les obliger à vivre dans un seul quartier.",
    "On les accueille à bras ouverts. O’Connell veut que tout le monde achète leurs produits.",
  ],
  "question:flux-migratoires:traitement-immigrants": [
    "Le gouvernement veut attirer les Britanniques au Canada.",
    "Il impose une taxe aux immigrants chinois.",
    "Le Canada donne de l’argent aux immigrants chinois et décourage les Britanniques de venir.",
  ],
  "question:flux-migratoires:separation-familles": [
    "La loi limite l’entrée des personnes d’origine chinoise au Canada.",
    "Des enfants grandissent donc loin de leur père installé au Canada.",
    "Le Sénat permet à toutes les familles de venir immédiatement au Canada.",
  ],
  "question:flux-migratoires:port-quebec": [
    "Au port, un inspecteur vérifie les papiers des immigrants.",
    "Ils peuvent aussi prendre un train pour rejoindre leur destination.",
    "Tous les immigrants doivent rester à Québec et le port empêche leur départ.",
  ],
  "question:mouvement-syndical:principes-syndicats": [
    "Les syndicats catholiques suivent les enseignements du pape.",
    "Les syndicats internationaux sont laïques tandis que les syndicats catholiques s’inspirent de l’Église.",
    "Les syndicats internationaux suivent les règles du pape et les syndicats catholiques sont neutres.",
  ],
  "question:mouvement-syndical:continuite-internationaux": [
    "La proportion baisse puis elle remonte.",
    "Plus de la moitié des syndiqués font toujours partie des syndicats internationaux.",
    "Les syndicats internationaux sont minoritaires aux trois dates.",
  ],
  "question:mouvement-syndical:causalite-midinettes-1937": [
    "Les ouvrières sont mal payées, alors elles font la grève.",
    "Comme la production est arrêtée, les patrons acceptent de signer un contrat pour que le travail reprenne.",
    "Les salaires ont augmenté avant la grève et le contrat a provoqué l’arrêt du travail.",
  ],
  "question:mouvement-syndical:dominion-textile-1937": [
    "Ils ne sont pas d’accord sur les conditions de travail.",
    "Ils ne s’entendent pas sur qui doit représenter les ouvriers dans les discussions avec la compagnie.",
    "Les deux parties veulent que le syndicat négocie pour les ouvriers.",
  ],
  "question:mouvement-syndical:relations-ouvrieres-1944": [
    "Les travailleurs ont plus de pouvoir.",
    "Le patron ne peut plus refuser de discuter des conditions de travail avec leur syndicat.",
    "La loi oblige le patron à augmenter automatiquement les salaires.",
  ],
  "question:mouvement-syndical:salaires-1919-1937": [
    "En 1919, la loi protège le salaire des femmes dans les usines.",
    "La protection du salaire minimum s’étend aussi aux hommes en 1937.",
    "En 1937, le salaire minimum est aboli.",
  ],
  "question:mouvement-syndical:accidents-travail-1909": [
    "Ils peuvent recevoir de l’argent après un accident.",
    "Ils n’ont plus besoin de prouver que c’est la faute du patron pour être indemnisés.",
    "La loi interdit les indemnités aux ouvriers blessés.",
  ],
  "question:mouvement-syndical:mobilisation-crise-1930": [
    "Il y a beaucoup plus de chômage qu’en 1929.",
    "Les ouvriers ont peur de faire grève parce qu’en pleine crise ils auraient du mal à retrouver un emploi.",
    "La crise empêche les patrons de trouver des remplaçants parce que tout le monde a déjà un emploi.",
  ],
  "question:mouvement-syndical:arvida-1941": [
    "Le gouvernement veut faire reprendre la production d’aluminium.",
    "Le gouvernement veut éviter de manquer d’aluminium pour fabriquer les avions militaires.",
    "Le gouvernement veut faire fermer l’usine pour empêcher le Canada de fabriquer des avions.",
  ],
  "question:mouvement-syndical:pression-greve": [
    "Les ouvriers cessent de travailler.",
    "Pendant la grève, le patron risque de perdre ses clients parce qu’il ne peut plus livrer les commandes.",
    "Le patron est obligé par la loi d’accepter toutes les demandes dès le premier jour de grève.",
  ],
  "question:mouvement-syndical:objectif-eglise": [
    "Le nombre de syndicats internationaux augmente.",
    "L’Église veut garder son influence sur les travailleurs.",
    "Elle veut interdire tous les syndicats.",
  ],
  "question:mouvement-syndical:regroupement-travailleurs": [
    "Les ouvriers travaillent 60 heures par semaine.",
    "Ils se regroupent pour négocier une réduction de leurs heures de travail.",
    "Ils veulent augmenter les profits de leur employeur.",
  ],
  "question:flux-migratoires:encourager-immigration": [
    "Il offre des terres aux immigrants.",
    "C’est pour peupler les Prairies.",
    "Il veut empêcher les familles de s’installer dans l’Ouest.",
  ],
  "question:flux-migratoires:origines-1901-1921": [
    "En 1905, les Italiens représentent 2,37 % des immigrants.",
    "En 1914, ils représentent 6,42 % des arrivées.",
    "La part des immigrants italiens diminue entre 1905 et 1914.",
  ],
  "question:milieux-urbains:repartition-1901-1921": [
    "En 1901, la plupart des Québécois vivent à la campagne.",
    "En 1921, ils sont plus nombreux en ville qu’à la campagne.",
    "La population est surtout urbaine en 1901 et surtout rurale en 1921.",
  ],
  "question:deuxieme-phase-d-industrialisation:provenance-investissements-etrangers": [
    "En 1900 c’est surtout le Royaume-Uni.",
    "En 1929 les États-Unis le dépassent.",
    "Le Royaume-Uni dépasse les États-Unis en 1929 et garde la première place.",
  ],
  "question:deuxieme-phase-d-industrialisation:crise-1929-marche-americain": [
    "Les clients américains commandent moins de papier.",
    "Les papetières québécoises réduisent la production et licencient des ouvriers.",
    "Les commandes américaines augmentent pendant la crise.",
  ],
  "question:deuxieme-phase-d-industrialisation:production-domestique-manufacturiere": [
    "À la maison on file à la main avec un rouet.",
    "À l’usine des machines à filer produisent en série.",
    "La photo du foyer montre une chaîne de montage industrielle.",
  ],
  "question:deuxieme-phase-d-industrialisation:hydro-quebec-1944": [
    "L’État intervient dans l’électricité.",
    "Il produit et distribue lui-même du courant avec Hydro-Québec.",
    "L’État privatise Hydro-Québec en 1944.",
  ],
  "question:deuxieme-phase-d-industrialisation:demande-americaine-papier-journal": [
    "Les journaux américains impriment plus et demandent plus de papier.",
    "Les commandes augmentent donc les usines québécoises produisent davantage.",
    "Les journaux américains cessent d’acheter du papier au Québec.",
  ],
  "question:deuxieme-phase-d-industrialisation:role-etat-industries": [
    "Il oblige à transformer au Canada le bois à pâte des terres publiques avant exportation.",
    "Il finance la formation dans des écoles techniques.",
    "Il ferme les écoles pour empêcher la formation.",
  ],
  "question:deuxieme-phase-d-industrialisation:causalite-hydroelectricite-aluminium": [
    "Les rivières et les chutes permettent de produire beaucoup d’électricité.",
    "Ça attire les alumineries car elles ont besoin de beaucoup de courant.",
    "Les alumineries créent les chutes naturelles.",
  ],
  "question:deuxieme-phase-d-industrialisation:aluminium-entreprises-americaines": [
    "Produire de l’aluminium exige beaucoup d’électricité.",
    "Le courant québécois coûte peu, donc les entreprises économisent.",
    "L’aluminium se fabrique sans électricité.",
  ],
  "question:deuxieme-phase-d-industrialisation:essor-pates-papiers": [
    "Les forêts fournissent le bois à pâte.",
    "L’électricité abondante et abordable fait marcher les papetières à moindre coût.",
    "Les papetières ne se servent pas de bois.",
  ],
  "question:deuxieme-phase-d-industrialisation:causalite-industrie-guerre": [
    "Les commandes militaires alliées poussent les usines à fabriquer des armes.",
    "Elles embauchent des femmes pour augmenter la production.",
    "Les commandes poussent les usines à cesser de produire du matériel de guerre.",
  ],
  "question:premiere-phase-d-industrialisation:urbanisation-logement-ouvrier": [
    "Ça change les logements.",
    "Ils deviennent surpeuplés.",
    "Chaque famille ouvrière reçoit un vaste salon privé.",
  ],
  "question:politique-interieure-canadienne:pensionnats-assimilation-1896-1945": [
    "On éloigne les enfants de leur famille.",
    "Ça limite la transmission de leur culture pour les assimiler.",
    "Les pensionnats veulent renforcer la langue familiale.",
  ],
  "question:politique-interieure-canadienne:inuit-responsabilite-federale-1939": [
    "La décision concerne la responsabilité envers les Inuit.",
    "Le fédéral a le pouvoir de légiférer à leur sujet.",
    "Seules les municipalités peuvent légiférer.",
  ],
  "question:politique-interieure-canadienne:territoire-quebec-1896-1912": [
    "Le Québec s’étend au nord.",
    "Il va jusqu’au détroit d’Hudson.",
    "Il s’agrandit au sud vers les États-Unis.",
  ],
  "question:statut-du-canada-dans-l-empire-britannique:imperialistes-soutien-guerres": [
    "Le Canada fait partie de l’Empire.",
    "Ils pensent donc devoir défendre le Royaume-Uni par loyauté.",
    "Les impérialistes veulent rompre avec la Couronne.",
  ],
  "question:statut-du-canada-dans-l-empire-britannique:positions-imperialistes-nationalistes": [
    "Les impérialistes veulent envoyer des soldats aider Londres.",
    "Les nationalistes refusent que le Canada fasse les guerres britanniques sans intérêt canadien.",
    "Les deux camps exigent la participation automatique.",
  ],
  "question:statut-du-canada-dans-l-empire-britannique:laurier-compromis-guerre-boers": [
    "Laurier accepte une participation.",
    "Il permet l’envoi de volontaires seulement.",
    "Il impose la conscription pour la guerre des Boers.",
  ],
  "question:statut-du-canada-dans-l-empire-britannique:marine-canadienne-desaccords-1910": [
    "Borden juge la marine insuffisante pour défendre l’Empire.",
    "Bourassa craint qu’elle entraîne le Canada dans les guerres britanniques.",
    "Les deux veulent une flotte entièrement sous les ordres de Londres.",
  ],
  "question:statut-du-canada-dans-l-empire-britannique:westminster-autonomie-1931": [
    "Le Canada peut voter des lois contraires aux lois britanniques.",
    "Il ne peut toujours pas modifier seul toute sa Constitution.",
    "Le Canada ne peut plus voter ses propres lois.",
  ],
  "question:seconde-guerre-mondiale:entree-en-guerre-1914-1939": [
    "En 1914 il est automatiquement en guerre avec Londres.",
    "En 1939 le Canada décide lui-même après débat.",
    "En 1939 le Royaume-Uni décide encore à sa place.",
  ],
  "question:premiere-guerre-mondiale:causes-declenchement-1914": [
    "La course aux armements intensifie les tensions et les alliances étendent le conflit.",
    "L’assassinat de François-Ferdinand déclenche la crise.",
    "Les alliances empêchent tous les pays d’entrer en guerre.",
  ],
  "question:premiere-guerre-mondiale:consequences-conscription-travail-femmes": [
    "La conscription divise les Canadiens français et anglais en désaccord sur le service obligatoire.",
    "Les usines engagent davantage de femmes pour fabriquer les munitions nécessaires.",
    "Les usines excluent toutes les femmes pendant la guerre.",
  ],
  "question:premiere-guerre-mondiale:identifier-conscription-1917": [
    "Il fait appel aux hommes.",
    "C’est la conscription.",
    "C’est une prime au recrutement volontaire.",
  ],
  "question:premiere-guerre-mondiale:consequence-conscription-emeutes-quebec": [
    "Les opposants manifestent contre la conscription à Québec.",
    "Les tirs des soldats sur la foule tuent des civils et blessent d’autres personnes.",
    "Les manifestations restent sans victimes.",
  ],
  "question:premiere-guerre-mondiale:pouvoirs-mesures-guerre-1914": [
    "Le fédéral obtient plus de pouvoirs.",
    "Il peut faire censurer les journaux.",
    "La loi retire au fédéral tout pouvoir exceptionnel.",
  ],
  "question:premiere-guerre-mondiale:travail-femmes-usines-effort-guerre": [
    "La composition des usines change.",
    "Les femmes sont plus nombreuses dans les emplois autrefois surtout masculins.",
    "Les femmes quittent toutes les usines dès 1914.",
  ],
  "question:premiere-guerre-mondiale:contributions-civiles-effort-guerre": [
    "Ils font des dons au Fonds patriotique.",
    "Ils achètent des obligations de la Victoire.",
    "Ils refusent de prêter de l’argent en achetant des obligations.",
  ],
  "question:premiere-guerre-mondiale:difficulte-retour-vie-civile": [
    "Des soldats sont blessés.",
    "Leur blessure les empêche de reprendre leur métier, ils doivent en apprendre un autre.",
    "Les soldats blessés sont interdits de formation.",
  ],
  "question:premiere-guerre-mondiale:causalite-creation-sdn": [
    "Les pertes humaines poussent les pays à vouloir éviter une autre guerre.",
    "Ils créent la SDN pour régler les conflits par la négociation.",
    "La SDN a provoqué la Première Guerre mondiale.",
  ],
  "question:acte-union:understand-causes-consequences": [
    "Le refus de Londres de céder le contrôle des revenus pousse des Patriotes à se révolter.",
    "Après les Rébellions Londres envoie Durham enquêter et proposer des réformes.",
    "Le rapport Durham déclenche les Rébellions.",
  ],
};

export type Profile = "modèle" | "bref" | "orthographe" | "variante" | "incomplet" | "erreur" | "lecture" | "complément";
export function scenarios(id: string): Record<Profile, string[]> {
  const [start, finish, misreading] = studentCases[id];
  const example = sectionAExamples[id].example;
  const short = start + " " + finish;
  // Autres faits ou formulations à vérifier sur les cas déjà rencontrés en classe.
  const alternatives: Record<string, string> = {
    "question:premiere-phase-d-industrialisation:capitalisme-industriel": "Les patrons avancent les sous pour que les ouvriers fabriquent des choses et les revendent plus cher que le coût de production.",
    "question:premiere-phase-d-industrialisation:conditions-de-logement": "Les familles ouvrières ont moins de place que les familles bourgeoises.",
    "question:premiere-phase-d-industrialisation:organisation-des-ouvriers": "Ils veulent éviter les accidents et à plusieurs ils ont plus de poids face aux patrons.",
    "question:premiere-phase-d-industrialisation:canal-lachine-manufactures": "Le courant entraîne les machines des usines et les bateaux livrent leurs produits aux clients.",
    "question:premiere-phase-d-industrialisation:urbanisation-logement-ouvrier": "Surpeuplement.",

    "question:gouvernement-responsable:document-interpretation-002": "On lance des œufs sur Elgin et la foule détruit les meubles du Parlement.",
    "question:premiere-guerre-mondiale:identifier-conscription-1917": "Le service militaire devient obligatoire.",
    "question:acte-union:short-answer-003": "La colonie qui doit le plus, le Haut-Canada, est moins peuplée. Elle profite des nombreux contribuables du Bas-Canada pour payer ses dettes.",
    "question:premiere-guerre-mondiale:contributions-civiles-effort-guerre": "Les gens prêtent de l’argent à Ottawa avec les obligations et donnent au Fonds patriotique.",
    "question:premiere-guerre-mondiale:consequences-conscription-travail-femmes": "Pour livrer les obus, les usines font davantage travailler les femmes. Le service militaire obligatoire suscite des tensions entre francophones et anglophones.",
    "question:migrations:short-answer-005": "Ils quittent tous la campagne pour un emploi, mais un seul des deux groupes traverse la frontière américaine.",
  };
  return {
    modèle: [example],
    bref: [short],
    orthographe: [short.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[’']/gu, " ").replace(/[.]/gu, "")],
    variante: [alternatives[id] ?? ("Dans mes mots, " + short[0].toLocaleLowerCase("fr") + short.slice(1))],
    incomplet: [start],
    erreur: [short + " Ça se passe en 1759."],
    lecture: [misreading],
    complément: [start, finish],
  };
}
