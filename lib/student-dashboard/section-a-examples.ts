// Textes destinés à l’élève uniquement. Ne jamais afficher les consignes de correction.
// Les pistes suivent l’ordre des éléments du guide. Une piste unique vaut pour toute la question.
export const sectionAExamples: Readonly<Record<string, { example: string; strength?: string; parts?: readonly string[]; focus?: readonly string[] }>> = {
  "question:acte-union:understand-causes-consequences": {
    example: "Le refus des revendications des élus par Londres renforce le mécontentement qui mène aux Rébellions. Après les soulèvements, Londres envoie Durham enquêter sur la situation.",
    focus: ["Distingue ce qui amène les Patriotes à se mobiliser de ce qui survient après les troubles."],
  },
  "question:politique-interieure-canadienne:reglement-17-positions": {
    example: "Le gouvernement ontarien limite l’usage du français comme langue d’enseignement, alors que ses défenseurs veulent conserver le droit d’étudier en français.",
    focus: ["Distingue ce que le gouvernement impose de ce que les défenseurs du français revendiquent."],
  },
  "question:politique-interieure-canadienne:election-laurier-1896": {
    example: "Wilfrid Laurier est le premier Canadien français à devenir premier ministre du Canada.",
    focus: ["Précise en quoi l’identité de Laurier marque une première au Canada."],
  },
  "question:politique-interieure-canadienne:financement-federal-guerre": {
    example: "En 1917, Ottawa instaure un impôt sur le revenu des particuliers et continue notamment à percevoir les droits de douane.",
    focus: ["Nomme la nouvelle source de revenus.", "Indique quel revenu le gouvernement continue de percevoir."],
  },
  "question:politique-interieure-canadienne:impot-revenu-cause-1917": {
    example: "La Première Guerre mondiale coûte de plus en plus cher au Canada. Le gouvernement fédéral instaure l’impôt sur le revenu pour obtenir des revenus supplémentaires et payer une partie des dépenses de guerre.",
    focus: ["Relie les dépenses de guerre au besoin de trouver de nouveaux revenus."],
  },
  "question:role-des-femmes:short-answer-001": {
    example: "Une femme mariée doit généralement obtenir l’autorisation de son mari pour signer certains contrats. Elle ne peut donc pas décider seule.",
    focus: ["Montre comment une règle du Code civil limite une décision de la femme mariée."],
  },
  "question:role-des-femmes:short-answer-002": {
    strength: "En 1849, les femmes propriétaires qui pouvaient voter perdent ce droit aux élections de l’Assemblée.",
    example: "Avant 1849, certaines femmes propriétaires qui remplissent les conditions électorales peuvent voter. La loi de 1849 les exclut du vote aux élections de l’Assemblée législative de la Province du Canada : elles perdent donc ce droit.",
    focus: ["Compare les conditions de vote des femmes avant et après 1849."],
  },
  "question:role-des-femmes:short-answer-004": {
    example: "Dans les manufactures, des femmes travaillent comme ouvrières. Dans l’éducation, elles travaillent comme enseignantes.",
    focus: ["Associe chaque métier à son secteur d’activité.", "Ajoute un métier dans un deuxième secteur d’activité."],
  },
  "question:role-des-femmes:short-answer-007": {
    example: "Les religieuses enseignent aux filles dans les écoles et soignent les malades dans les hôpitaux.",
    focus: ["Donne un service rendu par les religieuses dans chacun des deux domaines."],
  },
  "question:role-des-femmes:short-answer-009": {
    example: "Ces organisations offrent des cours pour favoriser l’accès à l’éducation. Elles facilitent aussi l’accès à l’emploi grâce à des formations professionnelles.",
    focus: ["Relie chaque objectif des organisations à une action concrète."],
  },
  "question:exploitations-agricoles:abolition-seigneuriale-changement-continuite": {
    example: "Les anciens censitaires ne doivent plus de corvées, mais ils continuent à payer une rente annuelle tant qu’ils ne la rachètent pas.",
    focus: ["Précise quelle obligation disparaît.", "Nomme le paiement qui demeure après l’abolition."],
  },
  "question:exploitations-agricoles:transformation-lait-beurre-fromage": {
    example: "Le beurre et le fromage se conservent mieux que le lait frais. Ils peuvent aussi être transportés plus loin, ce qui donne accès à de nouveaux marchés.",
    focus: ["Explique en quoi transformer le lait facilite sa conservation.", "Relie le transport des produits laitiers à l’accès à de nouveaux marchés."],
  },
  "question:exploitations-agricoles:machines-travail-cultivateurs": {
    strength: "La mécanisation permet aux cultivateurs de traiter plus de céréales dans le même temps.",
    example: "L’utilisation de machines agricoles permet aux cultivateurs d’effectuer certaines tâches plus rapidement. Par exemple, une batteuse actionnée par une machine à vapeur sépare les grains des épis plus rapidement que le battage manuel au fléau. Les cultivateurs peuvent donc traiter davantage de céréales dans un même temps.",
    focus: ["Montre ce que la machine change dans le travail quotidien du cultivateur."],
  },
  "question:industrie-forestiere:association-bois-marches": {
    example: "Bois équarri → Royaume-Uni, construction navale. Bois de sciage → États-Unis, construction d’habitations stimulée par l’urbanisation. Ces associations portent sur les débouchés caractéristiques de la période.",
  },
  "question:industrie-forestiere:villes-americaines-bois-sciage": {
    example: "La croissance des villes américaines entraîne la construction de logements. Les commandes de planches et de madriers augmentent, ce qui stimule la production des scieries du Québec.",
    focus: ["Indique ce que la construction de logements exige.", "Relie la demande américaine de bois à la production des scieries du Québec."],
  },
  "question:industrie-forestiere:scieries-villages-saguenay": {
    example: "Les scieries attirent des travailleurs qui s’installent avec leurs familles. La construction de maisons près des scieries fait grandir les villages du Saguenay–Lac-Saint-Jean.",
    focus: ["Nomme une activité liée à la forêt.", "Explique ce qui attire les familles.", "Relie leur installation à la croissance des villages."],
  },
  "question:industrie-forestiere:scieries-cours-eau": {
    example: "Les billots flottent jusqu’aux scieries et la force de l’eau actionne les scies.",
    focus: ["Décris comment les billots arrivent aux scieries.", "Explique comment le courant fait fonctionner les scies."],
  },
  "question:industrie-forestiere:bois-equarri-bois-de-sciage": {
    example: "Au début, le bois équarri occupe une place importante. Plus tard, la production de bois de sciage, comme les planches et les madriers, se développe davantage.",
    focus: ["Compare les produits du bois qui dominent à chaque époque."],
  },
  "question:industrie-forestiere:facteurs-regions-exploitation": {
    example: "Les glissoires facilitent le transport des billots sur les cours d’eau. De plus, les États-Unis ont besoin de bois de construction. Les marchands ouvrent donc de nouveaux chantiers forestiers au Québec.",
    focus: ["Relie un aménagement du cours d’eau au transport du bois.", "Explique le rôle des acheteurs à l’étranger."],
  },
  "question:acte-union:001": {
    strength: "Le refus des revendications des élus par Londres pousse des Patriotes à résister.",
    example: "Les Patriotes demandent le contrôle des revenus publics. Les résolutions Russell permettent au gouverneur d’utiliser certains revenus sans l’accord des élus. Ce refus pousse des Patriotes à se radicaliser et à résister.",
    focus: ["Nomme une demande des Patriotes.", "Indique comment Londres répond à cette demande.", "Montre pourquoi ce refus incite des Patriotes à se radicaliser."],
  },
  "question:acte-union:timeline-001": {
    strength: "Tu as situé les Rébellions, le rapport Durham et l’Acte d’Union avant l’obtention du gouvernement responsable.",
    example: "1837-1838 — Rébellions des Patriotes. 1839 — Publication du rapport Durham. 1840 — Adoption de l’Acte d’Union. 1841 — Naissance de la Province du Canada. 1841-1842 — Alliance La Fontaine–Baldwin. 1848 — Avènement du gouvernement responsable.",
  },
  "question:acte-union:short-answer-001": {
    example: "La Province du Canada, aussi appelée le Canada-Uni.",
    focus: ["Donne le nom du territoire formé par l’Union."],
  },
  "question:acte-union:short-answer-002": {
    example: "Non, les ministres ne sont pas encore tenus de conserver la confiance des élus. Le gouvernement responsable arrive en 1848.",
    focus: ["Précise de qui dépend le maintien des ministres au pouvoir."],
  },
  "question:acte-union:short-answer-003": {
    strength: "La mise en commun des dettes avantage le Haut-Canada, beaucoup plus endetté que le Bas-Canada.",
    example: "Le Bas-Canada est plus peuplé (environ 650 000 habitants contre 450 000), mais moins endetté (environ 133 000 £ contre 1 540 000 £). La mise en commun fait contribuer les habitants du Bas-Canada au paiement de la dette beaucoup plus élevée du Haut-Canada, ce qui avantage ce dernier.",
    focus: ["Compare les populations à l’aide des chiffres.", "Compare les dettes à l’aide des chiffres.", "Explique qui profite de la mise en commun des dettes et pourquoi."],
  },
  "question:acte-union:short-answer-004": {
    example: "La Fontaine dénonce le manque de représentants du Bas-Canada et le fait que l’Union lui est imposée sans son consentement.",
    focus: ["Distingue deux motifs d’opposition exprimés par La Fontaine."],
  },
  "question:acte-union:short-answer-005": {
    example: "L’Acte d’Union est adopté en 1840 et entre en vigueur en 1841.",
    focus: ["Distingue l’adoption de la loi de son entrée en vigueur."],
  },
  "question:acte-union:document-interpretation-002": {
    example: "Avant l’Union, chaque colonie avait sa propre législature. Désormais, un seul Parlement fait les lois pour les deux Canadas.",
    focus: ["Compare le nombre d’assemblées avant et après l’Union."],
  },
  "question:acte-union:document-interpretation-003": {
    example: "Russell appuie l’Union parce qu’un Parlement commun pourrait résoudre les difficultés politiques. La Fontaine s’y oppose car le Bas-Canada n’a pas donné son consentement.",
    focus: ["Justifie la position de Russell.", "Explique en quoi La Fontaine s’oppose à Russell."],
  },
  "question:acte-union:document-interpretation-004": {
    strength: "L’Acte d’Union réunit les deux Canadas sans instaurer immédiatement le gouvernement responsable.",
    example: "L’Acte d’Union applique la recommandation de réunir le Haut-Canada et le Bas-Canada sous une seule législature. Cependant, la loi n’instaure pas immédiatement le gouvernement responsable recommandé par Durham. Le gouverneur conserve le contrôle de l’exécutif, qui n’est pas encore obligé d’obtenir la confiance de l’Assemblée élue.",
    focus: ["Relève une recommandation appliquée dès l’Union.", "Montre quelle recommandation devra attendre."],
  },
  "question:acte-union:document-interpretation-005": {
    strength: "Les deux sections ont le même nombre de députés, mais elles doivent rembourser ensemble des dettes très inégales.",
    example: "Le Canada-Est et le Canada-Ouest ont chacun 42 députés. Pourtant, le Haut-Canada doit environ 1 540 000 £, contre 133 000 £ pour le Bas-Canada. Les deux sections ont donc le même poids à l’Assemblée, mais partagent le remboursement de dettes très inégales.",
    focus: ["Appuie la comparaison du nombre de députés sur un chiffre.", "Compare les dettes malgré l’égalité des sièges."],
  },
  "question:acte-union:document-interpretation-006": {
    strength: "Au Canada-Est, certains s’opposent à l’Union parce qu’ils doivent contribuer au remboursement de la dette plus élevée du Haut-Canada.",
    example: "Le graphique montre que le Haut-Canada possède une dette beaucoup plus élevée que celle du Bas-Canada, même si le tableau montre que le Bas-Canada est alors plus peuplé. Avec la mise en commun des dettes, les habitants du Canada-Est doivent participer au paiement d’obligations surtout contractées par l’ancien Haut-Canada. Cette situation peut être perçue comme injuste et susciter de l’opposition au Canada-Est.",
    focus: ["Chiffre l’écart entre les deux dettes.", "Chiffre l’écart entre les deux populations.", "Explique pourquoi le partage des dettes peut sembler injuste."],
  },
  "question:acte-union:document-interpretation-007": {
    example: "Durham voit dans l’Union un moyen de rétablir le calme. La Fontaine la juge injuste parce qu’elle est imposée sans le consentement du Bas-Canada.",
    focus: ["Explique le problème que l’Union doit résoudre.", "Explique pourquoi l’Union paraît injuste à ses opposants."],
  },
  "question:acte-union:document-interpretation-008": {
    strength: "Selon Durham, des ministres qui dépendent de l’appui des élus seraient plus attentifs à leurs demandes.",
    example: "Selon Durham, les ministres auraient besoin de l’appui du Parlement. Ils devraient donc tenir davantage compte des élus dans leurs décisions, ce qui pourrait réduire les conflits entre le gouvernement et les représentants de la population.",
    focus: ["Relie la confiance de l’Assemblée à la réduction des conflits politiques."],
  },
  "question:acte-union:document-interpretation-009": {
    strength: "Durham compte sur l’Union et l’immigration britannique pour rendre les Canadiens français minoritaires et favoriser leur assimilation.",
    example: "Durham souhaite réunir les deux Canadas pour que les Canadiens français deviennent minoritaires et, selon lui, renoncent peu à peu à leur identité nationale. Il compte aussi sur l’immigration anglaise pour renforcer cette majorité anglophone et accroître la pression en faveur de l’usage de l’anglais.",
    focus: ["Relie chacun des deux moyens à l’objectif d’assimilation."],
  },
  "question:acte-union:document-interpretation-014": {
    example: "Chaque colonie a ses propres lois. Durham propose de réunir les deux Canadas. Dans son projet, les lois existantes resteraient néanmoins en vigueur jusqu’à ce que le nouveau Parlement les modifie.",
    focus: ["Nomme un aspect qui demeure et justifie-le à partir du texte."],
  },
  "question:acte-union:document-interpretation-015": {
    strength: "Selon Durham, l’Union réglerait les disputes sur les revenus et aiderait le Haut-Canada à payer les intérêts de sa dette.",
    example: "Selon Durham, l’Union mettrait fin aux disputes entre les deux colonies sur le partage des revenus. Elle permettrait aussi d’utiliser l’argent qui reste au Bas-Canada pour aider le Haut-Canada à payer les intérêts de sa dette.",
    focus: ["Distingue deux avantages économiques de l’Union."],
  },
  "question:acte-union:document-interpretation-010": {
    example: "Le Haut-Canada et le Bas-Canada sont réunis dans la Province du Canada. Ils deviennent respectivement le Canada-Ouest et le Canada-Est.",
    focus: ["Indique ce que deviennent les deux colonies réunies."],
  },
  "question:acte-union:document-interpretation-011": {
    example: "La suspension de l’Assemblée prive la population de représentants élus. Certains patriotes sont exilés aux Bermudes, loin de leurs familles.",
    focus: ["Appuie chaque conséquence de la répression sur un fait différent."],
  },
  "question:gouvernement-responsable:short-answer-001": {
    strength: "L’alliance des réformistes des deux sections leur permet de réunir une majorité à l’Assemblée.",
    example: "Dans une Assemblée commune où chaque section détient initialement 42 sièges, les réformistes cherchent à réunir des appuis du Canada-Est et du Canada-Ouest pour constituer une majorité et faire avancer leurs réformes. La Fontaine réclame l’unité d’action et Baldwin souhaite renforcer l’union des réformistes.",
    focus: ["Indique ce qu’il faut obtenir pour gouverner.", "Explique comment l’alliance aide à obtenir cet appui."],
  },
  "question:gouvernement-responsable:timeline-001": {
    strength: "Tu as situé l’alliance de La Fontaine et de Baldwin avant le gouvernement responsable et la sanction de la loi d’indemnisation.",
    example: "1841 — entrée en vigueur de l’Acte d’Union. 1841-1842 — développement de l’alliance La Fontaine–Baldwin. 1848 — obtention du gouvernement responsable avec Elgin. 1849 — sanction de la loi d’indemnisation et mise à l’épreuve du nouveau principe. 1854-1864 — instabilité ministérielle. 1864 — Grande Coalition pour sortir de l’impasse.",
  },
  "question:gouvernement-responsable:short-answer-007": {
    strength: "Tu as situé la crise de 1849 et l’instabilité ministérielle qui précède la Grande Coalition.",
    example: "1848 : gouvernement responsable. 1849 : loi d’indemnisation. 1849 : émeutes et incendie du Parlement. 1854-1864 : instabilité ministérielle. Cause : coalitions fragiles et difficulté de conserver la double majorité. 1864 : Grande Coalition.",
    focus: ["Pour chaque case, utilise la date et l’indice pour identifier le fait précis demandé."],
  },
  "question:gouvernement-responsable:short-answer-003": {
    strength: "Avec le gouvernement responsable, les ministres doivent conserver la confiance de la majorité des élus.",
    example: "Le parti majoritaire à l’Assemblée forme le gouvernement. Son chef choisit les ministres du Conseil exécutif et le gouverneur les nomme officiellement. Le Conseil exécutif administre et applique les lois, tout en devant conserver la confiance de la majorité des élus.",
    focus: ["Identifie le rôle de la majorité.", "Précise la fonction du Conseil exécutif.", "Explique de qui dépend le maintien du gouvernement.", "Précise le rôle du gouverneur."],
  },
  "question:gouvernement-responsable:document-interpretation-003": {
    example: "Le ministère doit avoir la confiance de l’Assemblée, mais le suffrage reste limité. Les femmes sont exclues du vote et ne peuvent donc pas choisir les députés.",
    focus: ["Donne un exemple de personne encore exclue du vote et explique pourquoi."],
  },
  "question:gouvernement-responsable:short-answer-008": {
    example: "En 1849, Elgin laisse ses ministres présenter le projet de loi d’indemnisation malgré ses réserves, car ils ont l’appui de la majorité des députés.",
    focus: ["Explique comment l’appui des élus influence le choix du gouverneur.", "Illustre ton explication par une décision précise d’Elgin tirée de l’un des documents."],
  },
  "question:gouvernement-responsable:document-interpretation-004": {
    example: "Elgin appelle La Fontaine et Baldwin à former une administration ayant la confiance du Parlement et leur promet son soutien constitutionnel.",
    focus: ["Indique sur quel appui doit pouvoir compter le ministère choisi."],
  },
  "question:gouvernement-responsable:short-answer-004": {
    strength: "Le gouverneur conserve ses fonctions officielles, mais Elgin respecte la volonté de la majorité en sanctionnant la loi de 1849.",
    example: "La différence est que Metcalfe refuse l’avis de ses ministres en 1843, ce qui entraîne leur démission, tandis qu’Elgin laisse la majorité gouverner et sanctionne sa loi en 1849 malgré l’opposition. La continuité est le maintien de la fonction de gouverneur et de ses pouvoirs officiels, par exemple son rôle de représentant de la Couronne ou sa participation à la sanction des lois.",
    focus: ["Compare les décisions des deux gouverneurs.", "Indique quel pouvoir les deux gouverneurs conservent."],
  },
  "question:gouvernement-responsable:short-answer-005": {
    strength: "Les chutes répétées de gouvernements incitent des adversaires politiques à former la Grande Coalition en 1864.",
    example: "Quand des ministères perdent l’appui de députés lors de votes importants, ils démissionnent et les gouvernements se succèdent rapidement. Comme ces changements ne règlent pas les désaccords, des adversaires s’allient en 1864 pour sortir de l’impasse en formant la Grande Coalition.",
    focus: ["Précise la difficulté à l’Assemblée.", "Relie cette difficulté à la durée des gouvernements.", "Explique la décision des adversaires en 1864."],
  },
  "question:gouvernement-responsable:document-interpretation-001": {
    example: "Lord Elgin approuve la loi d’indemnisation des victimes des rébellions de 1837 et 1838.",
    focus: ["Repère ce que les témoins annoncent à la foule, puis déduis la décision du gouverneur."],
  },
  "question:gouvernement-responsable:short-answer-006": {
    strength: "L’opposition à la loi d’indemnisation mène à une émeute et à l’incendie du Parlement à Montréal.",
    example: "Les Tories voient la loi d’indemnisation comme une récompense accordée aux rebelles et s’y opposent. Leurs partisans se mobilisent. La protestation dégénère en émeute et des émeutiers envahissent et incendient le Parlement.",
    focus: ["Nomme un effet concret de la décision."],
  },
  "question:gouvernement-responsable:document-interpretation-002": {
    example: "Des opposants à la loi manifestent à Montréal. Des émeutiers mettent ensuite le feu au Parlement.",
    focus: ["Repère une réaction à la loi.", "Cherche une deuxième conséquence distincte."],
  },
  "question:acte-union:interactive-association-001": {
    strength: "Tu as distingué les institutions nommées par la Couronne ou le gouverneur de l’Assemblée élue.",
    example: "La Couronne nomme le gouverneur, qui la représente, nomme les conseils et participe à la sanction des lois. Le Conseil exécutif conseille le gouverneur et administre la colonie sans dépendre initialement de la confiance des élus. Le Conseil législatif est une chambre nommée qui examine les projets de loi. À l’Assemblée législative, en revanche, les députés sont élus. Ils débattent des projets de loi et votent les fonds publics.",
  },
  "question:acte-union:short-answer-007": {
    example: "Seul le compte rendu anglais a une valeur officielle. On peut consulter sa traduction française, mais elle ne fait pas foi.",
    focus: ["Compare la valeur officielle des deux versions."],
  },
  "question:economie-coloniale:document-interpretation-001": {
    example: "Le Royaume-Uni passe du protectionnisme au libre-échange. Il cesse de favoriser le blé canadien en imposant le même droit de douane au blé canadien et au blé étranger.",
    focus: ["Compare les tarifs imposés au blé canadien et au blé étranger pour montrer ce qui change."],
  },
  "question:economie-coloniale:interactive-association-001": {
    strength: "Tu as distingué les mesures qui protègent les producteurs de celles qui facilitent le libre-échange.",
    example: "A. Le protectionnisme protège les producteurs locaux, notamment par des droits de douane. B. Le traité de réciprocité supprime les droits sur certains produits échangés entre les colonies britanniques et les États-Unis. C. Le libre-échange consiste à réduire ou à supprimer les obstacles au commerce. D. Les Corn Laws imposent des droits sur les céréales importées au Royaume-Uni.",
  },
  "question:economie-coloniale:document-interpretation-002": {
    strength: "La perte d’une partie de la protection britannique pousse les exportateurs canadiens à chercher des débouchés aux États-Unis.",
    example: "L’abolition des Corn Laws réduit l’avantage tarifaire des produits canadiens sur le marché britannique et provoque des difficultés pour les entreprises qui y exportent. Elles doivent affronter davantage de concurrence et cherchent d’autres débouchés. Les démarches auprès des États-Unis visent alors l’accès sans droits à un marché voisin.",
    focus: ["Compare les conditions d’accès au marché britannique.", "Dégage l’effet pour les exportateurs.", "Relie cette difficulté à la recherche d’un marché."],
  },
  "question:economie-coloniale:document-interpretation-003": {
    strength: "Les tensions entre la Grande-Bretagne et les États-Unis contribuent à la fin du traité de réciprocité.",
    example: "Selon la dépêche américaine, la reconnaissance des Confédérés comme partie au conflit par la Grande-Bretagne nuit aux relations avec les États-Unis. Ces tensions rendent le gouvernement américain moins disposé à maintenir la réciprocité dans sa forme existante et contribuent donc à sa fin.",
    focus: ["Précise la décision britannique.", "Explique la réaction américaine.", "Relie cette réaction à l’avenir du traité."],
  },
  "question:economie-coloniale:document-interpretation-004": {
    example: "La valeur des exportations augmente fortement après l’entrée en vigueur du traité. Par exemple, elle passe d’environ 2,08 millions de livres en 1854 à 4,17 millions en 1855, soit environ le double.",
    focus: ["Donne la valeur des échanges avant le traité.", "Compare-la à celle observée après le traité et indique la tendance."],
  },
  "question:economie-coloniale:document-interpretation-005": {
    strength: "Cobden veut abolir les Corn Laws, tandis que le Bureau de commerce de Québec craint la perte de la protection britannique.",
    example: "Cobden appuie l’abolition des Corn Laws et souhaite qu’elle soit immédiate. Le Bureau de commerce de Québec accueille cette mesure avec inquiétude parce que les produits canadiens perdraient une grande partie de leur protection sur le marché britannique.",
    focus: ["Précise la conséquence commerciale que le Bureau de commerce de Québec redoute pour la colonie.", "Indique quand Cobden souhaite voir les lois abolies."],
  },
  "question:economie-coloniale:document-interpretation-006": {
    example: "Avant le traité, le blé canadien était soumis à des droits de douane à la frontière américaine. Avec le traité, il peut entrer aux États-Unis sans droits de douane.",
    focus: ["Pour les produits visés, comme le blé, les droits de douane disparaissent complètement. Cette règle ne s’applique pas à toutes les marchandises."],
  },
  "question:affaires-indiennes:document-interpretation-001": {
    example: "Bagot propose des écoles industrielles où Ryerson prévoit un apprentissage agricole. Bagot veut aussi une collaboration religieuse et Ryerson propose de confier la direction locale à des groupes religieux.",
    focus: ["Relie chaque recommandation à une pratique scolaire concrète."],
  },
  "question:affaires-indiennes:document-interpretation-002": {
    example: "Les cheveux longs de Thomas Moore sont coupés pour lui imposer les normes de la société dominante et favoriser son assimilation.",
    focus: ["Compare un détail visible sur les deux photographies.", "Explique l’objectif culturel de ce changement."],
  },
  "question:affaires-indiennes:document-interpretation-003": {
    strength: "Les pensionnats éloignent les enfants autochtones de leur famille et limitent les contacts avec leurs proches.",
    example: "Le système éloigne les enfants de leur milieu familial et limite les contacts quotidiens avec leurs proches. La séparation entre les bâtiments scolaires et le campement à l’extérieur de la clôture fournit un appui à cette explication.",
    focus: ["Précise comment le pensionnat modifie les contacts avec la famille.", "Appuie ton idée sur un détail de la photo ou de la légende."],
  },
  "question:affaires-indiennes:document-interpretation-004": {
    strength: "Les pratiques chrétiennes imposées dans les pensionnats nuisent à la transmission des spiritualités autochtones.",
    example: "À Fort George, une religieuse porte une croix en classe. À Carcross, la prière fait aussi partie de la routine du dortoir. Ces pratiques chrétiennes imposées dans les pensionnats peuvent ainsi nuire à la transmission des spiritualités autochtones.",
    focus: ["Relève un indice religieux dans la classe.", "Relève un indice religieux dans le dortoir.", "Relie ces pratiques à leur effet sur la culture des enfants."],
  },
  "question:affaires-indiennes:document-interpretation-005": {
    strength: "La Loi sur les Indiens de 1876 renforce le contrôle fédéral et réduit l’autonomie des Premières Nations.",
    example: "En 1876, la Loi sur les Indiens renforce le contrôle fédéral sur les Premières Nations. Le ministre contrôle notamment les terres et les biens des réserves, ce qui réduit l’autonomie des communautés. De plus, une personne déclarée « émancipée » perd son statut d’« Indien » au sens de la loi.",
    focus: ["Explique qui prend désormais les décisions sur les terres.", "Précise le statut juridique de la personne après l’émancipation."],
  },
  "question:affaires-indiennes:document-interpretation-006": {
    example: "L’État encadre davantage la gestion des terres et confie celle-ci à des commissaires. Le tracé des limites de la réserve et la division en lots sur le plan illustrent cette organisation.",
    focus: ["Explique le rôle de l’État dans la gestion des terres.", "Appuie ton idée sur un détail du plan.", "Ajoute un autre indice visible sur le plan."],
  },
  "question:affaires-indiennes:document-interpretation-007": {
    example: "La loi de 1894 permet de rendre la fréquentation scolaire obligatoire, ce qui réduit le choix des familles et peut contribuer à la hausse des inscriptions. On passe de 6 671 élèves en 1890 à 9 628 en 1897.",
    focus: ["Relie la mesure de 1894 aux choix des familles.", "Donne un chiffre avec son année.", "Compare les inscriptions à deux dates."],
  },
  "question:affaires-indiennes:document-interpretation-008": {
    example: "Le gouvernement considère les Premières Nations comme des « pupilles » à placer sous sa tutelle. Au contraire, les chefs onondagas se disent alliés de la Couronne et veulent conserver leurs propres lois.",
    focus: ["Justifie la position du gouvernement fédéral.", "Montre en quoi les Onondagas s’opposent à cette position."],
  },
  "question:affaires-indiennes:document-interpretation-009": {
    strength: "La loi de 1851 étend le réseau des réserves en permettant d’y ajouter de nouvelles terres.",
    example: "Certaines réserves existent déjà avant 1851. La loi de 1851 permet de mettre de nouvelles terres en réserve. Le réseau s’étend alors. Sur la carte, Maniwaki porte le symbole des réserves créées en vertu de cette loi.",
    focus: ["Explique ce que la loi permet de créer.", "Donne un lieu et relie-le au symbole de la légende."],
  },
  "question:acte-de-l-amerique-du-nord-britannique:document-interpretation-001": {
    example: "Le Dominion s’étend vers l’ouest avec la Colombie-Britannique en 1871 et vers l’est avec l’Île-du-Prince-Édouard en 1873.",
    focus: ["Identifie deux ajouts au territoire et situe-les."],
  },
  "question:acte-de-l-amerique-du-nord-britannique:document-interpretation-002": {
    strength: "Macdonald insiste sur la force du pouvoir central et Cartier sur l’autonomie des provinces dans les affaires locales.",
    example: "Macdonald favorise un centre fort pour les questions communes, comme la défense. Cartier favorise la fédération en insistant sur la maîtrise provinciale des affaires locales, des institutions ou de la religion. Dorion s’oppose au projet proposé, craignant une majorité centrale qui ne protège pas les institutions du Canada-Est.",
    focus: ["Justifie la priorité de Macdonald.", "Explique ce que Cartier souhaite protéger.", "Précise ce que Dorion craint."],
  },
  "question:acte-de-l-amerique-du-nord-britannique:document-interpretation-003": {
    example: "La construction du chemin de fer Intercolonial pour relier les colonies.",
    focus: ["Nomme le projet de transport commun aux colonies."],
  },
  "question:gouvernement-responsable:document-interpretation-005": {
    strength: "L’instabilité des gouvernements de la Province du Canada pousse des adversaires politiques à s’allier en 1864.",
    example: "Les changements de ministères et les élections n’arrivent pas à régler les désaccords entre les deux sections. D’anciens adversaires s’allient dans la Grande Coalition pour sortir de cette impasse et gouverner plus efficacement.",
    focus: ["Explique le problème politique que la coalition veut résoudre."],
  },
  "question:acte-de-l-amerique-du-nord-britannique:document-interpretation-004": {
    strength: "Tu as relié les difficultés de la Province du Canada au projet d’union des colonies britanniques.",
    example: "Belleau décrit les crises ministérielles qui rendent la Province du Canada difficile à gouverner. Comme le raconte Brown, des adversaires s’allient donc en 1864 pour former la Grande Coalition. Cette alliance permet les négociations entre colonies décrites par Monck. Le projet de fédération aboutit ainsi en 1867.",
    focus: ["Décris un signe d’instabilité politique.", "Explique pourquoi des adversaires s’allient.", "Relie la coalition au nouveau régime politique."],
  },
  "question:acte-de-l-amerique-du-nord-britannique:document-interpretation-005": {
    strength: "L’Intercolonial relie les provinces et facilite le transport des marchandises.",
    example: "L’AANB prévoit une liaison ferroviaire pour mieux relier les provinces du centre aux Maritimes. Le chemin de fer Intercolonial est achevé en 1876. Après son achèvement, le trafic de marchandises augmente. Il passe de 342 196 tonnes en 1875-1876 à 522 710 tonnes en 1877-1878.",
    focus: ["Explique pourquoi les provinces veulent être reliées.", "Compare deux tonnages pour dégager une conséquence économique."],
  },
  "question:acte-de-l-amerique-du-nord-britannique:document-interpretation-006": {
    strength: "La crainte d’une attaque américaine encourage les colonies britanniques à s’unir pour mieux se défendre.",
    example: "Les députés craignent une invasion, une annexion ou une menace militaire américaine et proposent d’unir les colonies pour coordonner leur défense et réunir leurs forces avec l’appui britannique. Cauchon présente aussi l’Intercolonial comme un moyen de déplacer les troupes.",
    focus: ["Appuie la menace sur un indice.", "Montre comment la solution proposée répond à cette menace."],
  },
  "question:acte-de-l-amerique-du-nord-britannique:document-interpretation-007": {
    example: "Les colonies craignent une invasion des États-Unis. Dans la caricature, le personnage américain armé domine les défenses coloniales.",
    focus: ["Précise la menace pour les colonies.", "Interprète un détail de la caricature."],
  },
  "question:acte-de-l-amerique-du-nord-britannique:interactive-association-001": {
    example: "Carte A — 1873. Carte B — 1849. Carte C — 1949. Carte D — 1867.",
  },
  "question:acte-de-l-amerique-du-nord-britannique:interactive-association-002": {
    strength: "Tu as distingué les quatre provinces fondatrices de celles qui entrent plus tard dans la fédération.",
    example: "1867 — Ontario, Québec, Nouveau-Brunswick et Nouvelle-Écosse. 1870 — Manitoba. 1871 — Colombie-Britannique. 1873 — Île-du-Prince-Édouard. 1905 — Alberta et Saskatchewan. 1949 — Terre-Neuve (aujourd’hui Terre-Neuve-et-Labrador).",
  },
  "question:acte-de-l-amerique-du-nord-britannique:interactive-association-004": {
    strength: "Tu as situé les principales étapes de l’expansion territoriale du Canada depuis 1867.",
    example: "1867 — Ontario, Québec, Nouveau-Brunswick et Nouvelle-Écosse. 1870 — Manitoba et Territoires du Nord-Ouest. 1871 — Colombie-Britannique. 1873 — Île-du-Prince-Édouard. 1898 — Yukon. 1905 — Alberta et Saskatchewan. 1949 — Terre-Neuve (aujourd’hui Terre-Neuve-et-Labrador). 1999 — Nunavut.",
  },
  "question:acte-de-l-amerique-du-nord-britannique:interactive-association-003": {
    strength: "Tu as distingué le rôle des conférences de Charlottetown, de Québec et de Londres dans la création de la fédération.",
    example: "Charlottetown — élargir le projet initial d’union des Maritimes et obtenir un accord de principe sur une union fédérale. Québec — préciser le fonctionnement de la fédération et produire les 72 Résolutions. Londres — transformer les arrangements en projet de loi britannique menant à l’AANB.",
  },
  "question:acte-de-l-amerique-du-nord-britannique:interactive-association-005": {
    strength: "Tu as distingué les responsabilités fédérales, comme la défense, des responsabilités provinciales.",
    example: "Fédéral — défense. Monnaie et banques. Service postal. Droit criminel. Affaires indiennes. Provincial — municipalités. Hôpitaux. Propriété et droits civils. Éducation. Fédéral et provincial — agriculture. Immigration.",
  },
  "question:acte-de-l-amerique-du-nord-britannique:short-answer-001": {
    strength: "Certaines colonies participent aux conférences sans entrer dans la fédération en 1867.",
    example: "Participer aux conférences ne signifie pas accepter le projet : l’Île-du-Prince-Édouard rejette les Résolutions de Québec et Terre-Neuve ne les fait pas approuver par sa législature. Elles n’adhèrent donc pas au Dominion en 1867.",
    focus: ["Distingue la participation aux conférences de la décision d’adhérer à la fédération."],
  },
  "question:relations-federales-provinciales:document-interpretation-001": {
    strength: "Tu as reconnu ce qui rapproche les deux résistances métisses face aux décisions du gouvernement fédéral.",
    example: "Les deux résistances contestent des décisions du gouvernement canadien prises sans participation suffisante des populations locales et défendent leurs droits politiques. En 1869-1870, la déclaration refuse un gouvernement imposé sans consentement lors du transfert du territoire au Canada. En 1885, Riel dénonce la privation de gouvernement responsable ou de libertés et évoque les pétitions adressées au gouvernement canadien.",
    focus: ["Dégage un motif commun aux deux résistances.", "Appuie la comparaison sur un fait de 1869-1870.", "Ajoute un fait de 1885."],
  },
  "question:relations-federales-provinciales:interactive-association-001": {
    strength: "Tu as distingué les pouvoirs d’Ottawa, comme la défense, de ceux des provinces, comme les affaires municipales.",
    example: "Fédéral — commerce et échanges. Défense et milice. Monnaie et banques. Provincial — municipalités. Hôpitaux. Éducation. Fédéral et provincial — agriculture et immigration.",
  },
  "question:relations-federales-provinciales:document-interpretation-002": {
    strength: "Honoré Mercier condamne l’exécution de Louis Riel, tandis que le père Dowd la juge justifiée.",
    example: "Honoré Mercier condamne l’exécution : il présente Riel comme une victime du fanatisme, de la trahison ou comme un martyr. Le propos du père Dowd rapporté dans le deuxième extrait la justifie, puisqu’il estime que Riel a mérité son sort et condamne les manifestations en sa faveur.",
    focus: ["Explique le jugement de Mercier sur l’exécution.", "Justifie le point de vue opposé."],
  },
  "question:relations-federales-provinciales:document-interpretation-003": {
    example: "Le Manitoba devient une province canadienne en 1870.",
    focus: ["Indique quelle province s’ajoute au Canada."],
  },
  "question:relations-federales-provinciales:document-interpretation-004": {
    strength: "Au Manitoba, la demande de protection fédérale des écoles catholiques se heurte à l’autonomie de la province en éducation.",
    example: "La réforme manitobaine retire le soutien public du réseau confessionnel, ce qui suscite une plainte catholique : Taché refuse de devoir financer des écoles publiques qu’il juge protestantes. La minorité réclame la protection des autorités fédérales prévue par la Loi sur le Manitoba, alors que l’éducation relève de la province. L’intervention réclamée entre donc en tension avec l’autonomie scolaire provinciale.",
    focus: ["Précise l’objection de la minorité.", "Explique son recours à Ottawa.", "Relie ce recours aux pouvoirs de la province."],
  },
  "question:relations-federales-provinciales:document-interpretation-005": {
    example: "Le Nouveau-Brunswick réserve le financement public aux écoles non confessionnelles. Les écoles catholiques perdent donc ce financement.",
    focus: ["Précise comment le financement des écoles change."],
  },
  "question:relations-federales-provinciales:document-interpretation-006": {
    example: "Selon Laurier, l’enseignement en français devient possible sous certaines conditions. Comme l’explique Greenway, le réseau public demeure non confessionnel.",
    focus: ["Relève une concession de l’entente.", "Indique ce qui reste en place malgré le compromis."],
  },
  "question:relations-federales-provinciales:document-interpretation-007": {
    example: "Le gouvernement fédéral perçoit les droits de douane, tandis que les provinces tirent des revenus de leurs terres. Les deux paliers peuvent prélever des taxes directes.",
    focus: ["Donne une source de revenus différente pour chaque palier.", "Relève une ressource commune aux deux paliers."],
  },
  "question:relations-federales-provinciales:document-interpretation-008": {
    strength: "Tu as relié les symboles de la caricature à l’espoir de régler la question scolaire par la négociation.",
    example: "Le dessin peut évoquer l’espoir de régler le conflit par la négociation : les pelles Conciliation et Compromis figurent les moyens employés, tandis que la tombe ou l’épitaphe symbolisent la fin espérée de la question scolaire.",
    focus: ["Explique le message du dessin sur la négociation.", "Interprète un symbole du dessin.", "Interprète un second symbole."],
  },
  "question:relations-federales-provinciales:document-interpretation-010": {
    example: "Les provinces demandent l’abolition du désaveu fédéral et une hausse des subventions fédérales.",
    focus: ["Distingue la revendication politique de la revendication financière."],
  },
  "question:relations-federales-provinciales:document-interpretation-009": {
    example: "L’arpentage menace les terres des Métis et le gouvernement laisse leurs pétitions sans réponse satisfaisante.",
    focus: ["Explique pourquoi les terres sont menacées.", "Précise ce que deviennent les demandes des Métis."],
  },
  "question:relations-federales-provinciales:document-interpretation-011": {
    example: "Le désaveu permet à Ottawa d’annuler une loi provinciale même dans un domaine réservé aux provinces. Les dirigeants provinciaux y voient donc une atteinte à leur autonomie.",
    focus: ["Relie le pouvoir de désaveu à l’autonomie des provinces."],
  },
  "question:relations-federales-provinciales:document-interpretation-012": {
    strength: "La première résistance mène à la création du Manitoba, tandis qu’après la seconde, l’exécution de Riel suscite des protestations.",
    example: "En 1869-1870, la résistance et les négociations conduisent à la création du Manitoba avec des institutions provinciales ou une représentation au Parlement canadien. Après 1885, l’exécution de Riel alimente au contraire une opposition ou une mobilisation politique contre le gouvernement fédéral chez une partie des Canadiens français : Mercier accuse Macdonald de fanatisme ou dénonce une trahison.",
    focus: ["Décris le résultat politique de 1870.", "Compare-le aux suites politiques de 1885."],
  },
  "question:relations-federales-provinciales:document-interpretation-013": {
    strength: "Les provinces demandent plus d’argent à Ottawa parce qu’elles jugent leurs revenus insuffisants pour assumer leurs responsabilités.",
    example: "Les provinces doivent financer leurs gouvernements et leurs responsabilités à partir notamment de la taxation directe, des terres et forêts publiques, des licences et des subventions fédérales prévues en 1867. Elles jugent ces ressources insuffisantes pour couvrir leurs dépenses et demandent donc plus d’argent à Ottawa.",
    focus: ["Indique les dépenses à assumer.", "Compare les ressources à ces dépenses.", "Relie cet écart à la demande des provinces."],
  },
  "question:transversal:chronology-1867": {
    strength: "Tu as situé les événements par rapport à la création de la fédération canadienne en 1867.",
    example: "Avant 1867 : adoption de l’Acte d’Union (1840) et formation de la Grande Coalition (1864). Après 1867 : adoption de la Loi sur les Indiens (1876) et résistance métisse du Nord-Ouest (1885). L’Acte d’Union est adopté en 1840 et entre en vigueur en 1841.",
  },
  "question:acte-de-l-amerique-du-nord-britannique:union-federation-change": {
    example: "La Province du Canada est divisée en deux provinces, le Québec et l’Ontario. Le pouvoir se partage maintenant entre les gouvernements provinciaux et le gouvernement fédéral.",
    focus: ["Nomme les paliers de gouvernement issus de la fédération."],
  },
  "question:acte-de-l-amerique-du-nord-britannique:confederation-factors": {
    strength: "Tu as expliqué comment la menace américaine et les difficultés commerciales favorisent l’union des colonies.",
    example: "La menace d’une invasion américaine pousse les colonies à envisager une défense commune. De plus, la fin du traité de réciprocité en 1866 les incite à développer un marché entre elles. Ces intérêts politiques et économiques favorisent donc la création du Dominion du Canada en 1867.",
    focus: ["Explique l’avantage politique de l’union.", "Explique l’intérêt économique de l’union."],
  },
  "question:relations-federales-provinciales:document-interpretation-019": {
    strength: "Tu as expliqué pourquoi Mercier cherche à réunir les provinces pour défendre leurs intérêts face à Ottawa.",
    example: "Mercier convoque principalement la conférence pour que les provinces défendent ensemble leur autonomie face aux interventions du gouvernement fédéral, notamment son pouvoir de désavouer les lois provinciales. Deux revendications clairement appuyées par les documents sont de supprimer ce pouvoir de désaveu et d’augmenter les subventions annuelles versées aux provinces.",
    focus: ["Explique le but de la conférence de Mercier.", "Nomme une demande des provinces.", "Ajoute une seconde demande distincte."],
  },
  "question:relations-federales-provinciales:document-interpretation-020": {
    example: "Macdonald privilégie un gouvernement central fort, alors que les délégués réclament plus d’autonomie en refusant le désaveu fédéral.",
    focus: ["Précise le rôle que Macdonald veut donner à Ottawa.", "Oppose la position des délégués à celle de Macdonald."],
  },
  "question:relations-federales-provinciales:document-interpretation-021": {
    example: "Ottawa perçoit les droits de douane. Les provinces tirent des revenus de la taxation directe, mais si ceux-ci ne suffisent pas, elles dépendent des subventions fédérales.",
    focus: ["Nomme une recette fédérale.", "Indique une source de revenus provinciale.", "Explique comment le financement peut limiter l’autonomie."],
  },
  "question:relations-federales-provinciales:document-interpretation-022": {
    strength: "Le financement des écoles catholiques suscite des conflits au Manitoba et au Nouveau-Brunswick.",
    example: "Le financement des écoles catholiques pose problème dans les deux provinces. Le Nouveau-Brunswick retire ses subventions en 1871 alors que la loi de 1870 au Manitoba prévoit un recours fédéral sous certaines conditions.",
    focus: ["Identifie l’enjeu scolaire commun.", "Compare les solutions dans les deux provinces."],
  },
  "question:relations-federales-provinciales:document-interpretation-015": {
    example: "En 1870, la loi crée le Manitoba et lui accorde une représentation au Parlement canadien. En 1885, la résistance se termine par la défaite des Métis et l’exécution de Riel.",
    focus: ["Distingue l’issue de la première résistance de celle de la seconde."],
  },
  "question:relations-federales-provinciales:document-interpretation-017": {
    example: "Au Nouveau-Brunswick, le gouvernement fédéral refuse d’intervenir au nom de la compétence provinciale. Au Manitoba, il participe plutôt à la négociation d’un compromis avec la province.",
    focus: ["Décris la réaction fédérale au Nouveau-Brunswick.", "Compare-la à l’intervention fédérale au Manitoba."],
  },
  "question:relations-federales-provinciales:document-interpretation-018": {
    example: "Macdonald doit décider du sort de Riel. Les chevaux qui le tirent dans des directions opposées montrent son dilemme. Les inscriptions désignent les deux camps, les influences anglaise et française.",
    focus: ["Explique pourquoi Macdonald hésite.", "Interprète un détail de la caricature.", "Ajoute un deuxième indice révélant le dilemme."],
  },
  "question:politique-nationale:document-interpretation-001": {
    example: "Selon Tilley, les droits de douane favorisent les ventes des fabricants de l’Est, notamment celles de machines agricoles au Manitoba. En revanche, selon Laurier, les agriculteurs de l’Ouest doivent payer plus cher les produits qu’ils achètent.",
    focus: ["Explique l’effet du tarif sur les ventes du fabricant.", "Précise ce que le tarif change pour l’agriculteur."],
  },
  "question:politique-nationale:document-interpretation-002": {
    example: "De 1873 à 1879, le prix des bouvillons passe de 7,21 à 4,61 cents la livre. Durant la même période, le montant des faillites grimpe de 12 334 000 $ à 29 347 000 $.",
    focus: ["Compare deux prix à des dates différentes.", "Compare le montant des faillites à deux dates."],
  },
  "question:politique-nationale:document-interpretation-003": {
    example: "Le rail facilite l’accès aux terres de l’Ouest et encourage les familles à s’y établir. En achetant des machines agricoles, elles élargissent le marché des fabricants canadiens protégés par le tarif.",
    focus: ["Décris le rôle du rail.", "Relie l’accès aux terres à l’installation des familles.", "Explique l’effet pour les fabricants canadiens."],
  },
  "question:politique-nationale:document-interpretation-004": {
    example: "L’affiche offre 160 acres de terres pour attirer des familles et peupler l’Ouest.",
    focus: ["Explique comment l’offre de terres attire de nouvelles familles."],
  },
  "question:politique-nationale:document-interpretation-005": {
    example: "Le gouvernement veut protéger le marché des fabricants canadiens et relancer les industries en difficulté pour créer des emplois.",
    focus: ["Distingue deux raisons de protéger le marché canadien."],
  },
  "question:politique-nationale:document-interpretation-006": {
    example: "Le Canadien Pacifique facilite l’accès aux terres de l’Ouest. Les familles peuvent ainsi s’y établir et expédier leurs récoltes. Leurs échanges avec l’Est élargissent donc le marché intérieur.",
    focus: ["Précise le service offert par le rail.", "Relie ce service à la colonisation agricole.", "Explique un échange entre les régions."],
  },
  "question:politique-nationale:document-interpretation-007": {
    example: "Le chemin de fer joue un rôle économique en transportant le grain vers l’Est. Il joue aussi un rôle territorial en reliant la Colombie-Britannique aux autres provinces.",
    focus: ["Décris le rôle du train dans les échanges.", "Distingue le rôle territorial du rôle économique du train."],
  },
  "question:politique-nationale:document-interpretation-008": {
    strength: "La Politique nationale combine tarifs protecteurs, chemin de fer et peuplement de l’Ouest pour développer le marché canadien.",
    example: "La crise incite le gouvernement à protéger les fabricants par des tarifs douaniers. Il soutient aussi le Canadien Pacifique, qui facilite l’installation de colons dans l’Ouest. Leurs achats élargissent le marché intérieur.",
    focus: ["Relie la crise à la hausse des tarifs.", "Explique le soutien au chemin de fer.", "Relie l’installation de colons au développement du marché."],
  },
  "question:politique-nationale:document-interpretation-009": {
    example: "Le mur « National Policy » protège les fabricants canadiens de la concurrence américaine. La locomotive « Ocean to Ocean » représente le projet de relier les deux côtes.",
    focus: ["Appuie l’objectif économique sur un indice du dessin.", "Relève un autre indice lié au territoire ou au peuplement."],
  },
  "question:politique-nationale:interactive-association-001": {
    strength: "Tu as relié les mesures de la Politique nationale aux régions qu’elles touchent.",
    example: "Les tarifs douaniers protègent les manufactures concentrées au Québec et en Ontario. Les colons reçoivent pour leur part des terres dans les Prairies, notamment au Manitoba. Enfin, le tracé du chemin de fer transcontinental relie le centre du Canada à la Colombie-Britannique en passant par les Prairies.",
  },
  "question:migrations:document-interpretation-001": {
    strength: "Le Québec finance des chemins de colonisation pour encourager les familles à s’établir au Québec et freiner les départs vers les États-Unis.",
    example: "À la fin du XIXᵉ siècle, le gouvernement du Québec veut freiner l’émigration vers les États-Unis. Il finance donc des chemins de colonisation. Par exemple, le chemin Kenogami facilite l’installation de familles au Lac-Saint-Jean.",
    focus: ["Explique comment la mesure vise à limiter les départs."],
  },
  "question:migrations:interactive-association-001": {
    strength: "Tu as distingué les déplacements à l’intérieur du Québec des arrivées et des départs vers l’étranger.",
    example: "La famine pousse des Irlandais à traverser l’Atlantique vers le Canada (doc. 3). L’offre de terres attire des immigrants dans l’Ouest canadien (doc. 2). De leur côté, des familles du Québec partent aux États-Unis à cause de leurs dettes (doc. 1). Au Québec, les privations poussent des familles de la campagne vers la ville (doc. 5), tandis que le chemin Kenogami facilite la colonisation du Lac-Saint-Jean (doc. 4).",
  },
  "question:migrations:short-answer-001": {
    example: "L’exode rural : des habitants quittent les campagnes pour s’établir dans les villes du Québec.",
    focus: ["Nomme le mouvement migratoire.", "Précise le point de départ et la destination."],
  },
  "question:migrations:short-answer-002": {
    strength: "Les mauvaises récoltes et l’endettement poussent des familles rurales à quitter le Québec pour les États-Unis.",
    example: "De mauvaises récoltes privent des familles d’une partie de leurs revenus. De plus, les dettes obligent certaines familles à vendre leurs biens. Ces difficultés poussent donc des familles rurales du Québec à partir pour les États-Unis.",
    focus: ["Relie deux difficultés distinctes de la vie rurale au départ vers les États-Unis."],
  },
  "question:migrations:short-answer-003": {
    strength: "Les chemins de colonisation facilitent l’installation des familles dans de nouvelles régions du Québec.",
    example: "Les départs vers les États-Unis incitent à chercher des moyens de garder des familles au Québec. Le gouvernement finance des chemins de colonisation pour rendre des terres de nouvelles régions plus accessibles et y faciliter l’établissement. Ils offrent ainsi une destination au Québec, comme le Lac-Saint-Jean dans le texte sur le chemin Kenogami, plutôt que les États-Unis.",
    focus: ["Indique la destination des familles.", "Explique l’objectif de l’intervention.", "Relie l’aménagement des chemins au choix d’une destination."],
  },
  "question:migrations:short-answer-004": {
    strength: "La famine pousse des familles irlandaises à émigrer et la station de Grosse-Île accueille et isole les malades à leur arrivée.",
    example: "La famine et le manque de nourriture poussent des familles à quitter l’Irlande et à traverser l’Atlantique vers le Québec en 1847. Grosse-Île intervient à l’arrivée pour inspecter les navires ou passagers, isoler les personnes exposées ou soigner les malades.",
    focus: ["Décris la situation en Irlande.", "Relie-la au départ des familles.", "Explique une intervention à l’arrivée."],
  },
  "question:migrations:short-answer-005": {
    example: "Des familles rurales cherchent de meilleures conditions de vie dans les deux cas. Certaines quittent la campagne pour Montréal sans quitter le Québec, d’autres traversent la frontière vers la Nouvelle-Angleterre.",
    focus: ["Appuie la ressemblance sur un fait.", "Compare les destinations à l’aide des documents."],
  },
  "question:migrations:short-answer-006": {
    example: "L’occupation des terres réduit l’accès aux territoires de chasse et menace la subsistance des Innus, qui protestent en 1851.",
    focus: ["Relie un fait du dossier à ses conséquences sur la vie des Innus."],
  },
  "question:migrations:short-answer-007": {
    strength: "Les emplois dans les filatures et le transport ferroviaire favorisent les départs vers la Nouvelle-Angleterre.",
    example: "Les filatures de la Nouvelle-Angleterre offrent des emplois salariés. De plus, le train entre Montréal et Portland facilite le voyage. Des familles canadiennes-françaises quittent donc le Québec pour travailler aux États-Unis.",
    focus: ["Explique ce qui attire les familles vers les filatures.", "Montre ce qui facilite le trajet."],
  },
  "question:migrations:interactive-association-002": {
    strength: "Tu as situé dans le temps les principaux mouvements de population du Québec au XIXᵉ siècle.",
    example: "Vers 1847 — arrivée massive d’immigrants irlandais au Canada. Des années 1850 aux années 1870 — émigration canadienne-française vers la Nouvelle-Angleterre. Des années 1880 aux années 1890 — intensification de la colonisation de nouvelles régions du Québec.",
  },
  "question:presence-de-l-eglise-catholique:short-answer-001": {
    example: "Bourget défend la position ultramontaine. Il veut que l’Église contrôle les lectures. À l’inverse, l’anticlérical Dessaulles défend la liberté de pensée et refuse ce contrôle.",
    focus: ["Justifie la position de Bourget.", "Explique en quoi l’autre auteur défend une position contraire."],
  },
  "question:presence-de-l-eglise-catholique:short-answer-002": {
    example: "L’Église associe la foi catholique à l’identité canadienne-française. Elle transmet ces valeurs aux enfants en leur enseignant le catéchisme.",
    focus: ["Relie l’action de l’Église à l’identité canadienne-française.", "Illustre cette influence dans l’enseignement."],
  },
  "question:presence-de-l-eglise-catholique:interactive-association-003": {
    strength: "Tu as distingué les courants qui défendent l’influence de l’Église de ceux qui la contestent.",
    example: "Document 1 — Dessaulles critique le contrôle de la vie civile par l’Église. C’est l’anticléricalisme. Document 2 — Les écoles se répartissent en deux réseaux, catholique et protestant. C’est le dualisme confessionnel. Document 3 — Bourget soumet les lectures à l’autorité de l’Église. Il défend ainsi l’ultramontanisme. Document 4 — Laflèche associe la survie de la nation canadienne-française à la foi catholique. C’est le nationalisme de survivance.",
  },
  "question:presence-de-l-eglise-catholique:short-answer-004": {
    example: "Le système scolaire comporte deux secteurs confessionnels parallèles, catholique et protestant, qui correspondent à une population majoritairement catholique et à la présence d’une minorité protestante.",
    focus: ["Repère les groupes présents dans la population.", "Associe-les aux divisions de la structure scolaire."],
  },
  "question:presence-de-l-eglise-catholique:short-answer-005": {
    example: "L’Église conserve son influence en éducation. Bourget veut former des maîtres catholiques et, plus tard, les règlements scolaires accordent encore la priorité à la religion.",
    focus: ["Donne un fait du début de la période.", "Compare-le à un fait plus tardif sur le même aspect."],
  },
  "question:manifestations-socioculturelles:short-answer-001": {
    example: "Selon Garneau, l’Union menace l’identité canadienne-française, ce qui pousse des auteurs à la défendre. Après les Rébellions, Un Canadien errant entretient le souvenir du pays à travers l’expérience de l’exil.",
    focus: ["Décris le contexte politique après les Rébellions.", "Relie une œuvre patriotique à ce contexte."],
  },
  "question:manifestations-socioculturelles:short-answer-002": {
    example: "Les universités Laval et McGill offrent toutes deux la médecine. Laval enseigne la théologie alors que le tableau de McGill mentionne les sciences appliquées.",
    focus: ["Nomme un point commun entre les universités.", "Relève une différence autre que la langue."],
  },
  "question:manifestations-socioculturelles:short-answer-003": {
    strength: "À la fin du XIXᵉ siècle, des femmes écrivent dans des revues et certaines en fondent et en dirigent.",
    example: "Au début des années 1880, Félicité Angers écrit sous le nom de Laure Conan dans une revue existante. Entre 1880 et 1896, le rôle des femmes dans la presse littéraire s’élargit. Ainsi, dans les années 1890, Joséphine Marchand crée et dirige sa propre revue, Le Coin du feu.",
    focus: ["Décris le rôle des femmes au début de la période.", "Indique quelle nouvelle fonction elles exercent."],
  },
  "question:transversal:affaires-indiennes-aanb-relations-federales:timeline-001": {
    strength: "Tu as situé les politiques fédérales envers les peuples autochtones et les résistances métisses par rapport à la fédération de 1867.",
    example: "1844 — Rapport de la commission Bagot. 1864 — Formation de la Grande Coalition. 1867 — Entrée en vigueur de l’Acte de l’Amérique du Nord britannique. 1869-1870 — Premier soulèvement des Métis. 1876 — Adoption de la Loi sur les Indiens. 1885 — Exécution de Louis Riel.",
  },
  "question:premiere-phase-d-industrialisation:capitalisme-industriel": {
    strength: "Tu as relié l’investissement des propriétaires de manufactures au travail salarié des ouvriers.",
    example: "Les bourgeois investissent leur capital dans les manufactures, les équipements et les salaires des ouvriers. Les ouvriers fabriquent des biens que l’entreprise vend. Si les recettes dépassent l’ensemble des coûts, elle réalise un profit dont les propriétaires ou actionnaires peuvent recevoir une part.",
    focus: ["Explique comment les bourgeois utilisent leur capital.", "Décris le rôle des ouvriers.", "Explique comment l’entreprise dégage un profit."],
  },
  "question:premiere-phase-d-industrialisation:conditions-de-logement": {
    example: "Les bourgeois disposent d’un salon réservé à la réception des visiteurs, tandis que certaines familles ouvrières vivent dans seulement deux ou trois pièces.",
    focus: ["Décris un aspect du logement bourgeois.", "Compare le même aspect dans le logement ouvrier."],
  },
  "question:premiere-phase-d-industrialisation:organisation-des-ouvriers": {
    example: "Les ouvriers se regroupent pour réduire les longues journées de travail à huit heures et obtenir des mesures de sécurité contre les accidents.",
    focus: ["Explique ce que les travailleurs veulent améliorer.", "Explique un autre objectif ou l’avantage d’agir ensemble."],
  },
  "question:premiere-phase-d-industrialisation:canal-lachine-manufactures": {
    strength: "Le canal de Lachine attire des manufactures en facilitant le transport et en fournissant de l’énergie hydraulique.",
    example: "Entre 1850 et 1896, le canal de Lachine attire des manufactures à Montréal. D’une part, les bateaux apportent les matières premières aux quais et en repartent avec les produits fabriqués. D’autre part, la force de l’eau fait tourner des roues qui actionnent les machines des usines voisines.",
    focus: ["Relie le transport par le canal aux besoins des usines.", "Explique comment l’eau actionne les machines."],
  },
  "question:premiere-phase-d-industrialisation:reseaux-ferroviaires-1900": {
    strength: "Tu as repéré sur la carte les villes reliées par les grands réseaux ferroviaires.",
    example: "Rouge — Canadien Pacifique, qui relie Montréal à Vancouver en passant par Winnipeg et Calgary. Bleu — Grand Tronc, dont les voies relient notamment Montréal, Toronto et Windsor. Vert — Intercolonial, qui dessert Québec par Lévis et les Maritimes jusqu’à Halifax.",
  },
  "question:deuxieme-phase-d-industrialisation:facteurs-naturels-hydroelectricite": {
    example: "Le Québec compte de nombreuses rivières bien alimentées en eau. Le relief crée des différences de hauteur qui forment des chutes ou des rapides.",
    focus: ["Décris les cours d’eau du Québec.", "Explique le rôle du relief dans la formation des chutes."],
  },
  "question:deuxieme-phase-d-industrialisation:hydroelectricite-implantation-industries": {
    strength: "L’électricité abondante et peu coûteuse attire des industries près des centrales.",
    example: "Les centrales fournissent beaucoup d’électricité à faible coût. Les entreprises qui ont besoin de grandes quantités d’énergie, par exemple pour alimenter leurs fours, choisissent de s’installer dans les régions desservies par ces centrales pour réduire leurs coûts de production.",
    focus: ["Précise l’avantage énergétique du Québec.", "Explique pourquoi cet avantage attire des usines."],
  },
  "question:deuxieme-phase-d-industrialisation:changement-sources-energie": {
    strength: "Tu as expliqué comment l’hydroélectricité prend une place croissante dans l’industrie québécoise.",
    example: "Durant la première phase, les usines utilisent notamment la vapeur pour faire fonctionner leurs machines. Durant la deuxième, l’électricité produite grâce à la force de l’eau prend une place croissante dans l’industrie.",
    focus: ["Identifie la source d’énergie de la première phase.", "Indique quelle énergie prend de l’importance ensuite."],
  },
  "question:deuxieme-phase-d-industrialisation:localisation-industries": {
    strength: "Les industries qui dépendent des ressources naturelles s’implantent aussi dans des régions éloignées des grands centres.",
    example: "Durant la première phase, les industries se concentrent surtout dans les grands centres urbains, notamment à Montréal. Durant la deuxième phase, de nouveaux centres industriels se développent aussi en région, par exemple en Mauricie, au Saguenay ou en Abitibi.",
    focus: ["Situe les industries de la première phase.", "Précise où de nouveaux centres industriels se développent."],
  },
  "question:deuxieme-phase-d-industrialisation:monopoles-consommateurs": {
    example: "Quand une seule entreprise distribue l’électricité dans leur ville, les consommateurs ne peuvent pas changer de fournisseur pour obtenir un meilleur prix. Ils risquent donc de payer plus cher.",
    focus: ["Relie le prix payé par les familles à la présence d’un seul fournisseur."],
  },
  "question:milieux-urbains:aqueduc-egouts": {
    parts: ["L’aqueduc distribue l’eau aux habitants.", "Les égouts évacuent les eaux usées."],
    example: "L’aqueduc amène l’eau jusqu’aux robinets, tandis que les égouts emportent l’eau après son utilisation.",
    focus: ["Compare le trajet de l’eau dans les deux réseaux en prenant la maison comme point de repère."],
  },
  "question:milieux-urbains:conditions-sanitaires": {
    parts: ["Tu as décrit un aspect des conditions sanitaires des quartiers ouvriers de Montréal.", "Tu as décrit un aspect des conditions sanitaires des quartiers bourgeois de Montréal."],
    strength: "Les conditions sanitaires sont généralement moins favorables dans les quartiers ouvriers que dans les quartiers bourgeois étudiés à Montréal.",
    example: "Les toilettes extérieures à fosse sont fréquentes en milieu ouvrier, tandis qu’elles sont absentes du secteur bourgeois étudié.",
    focus: ["Compare les deux milieux sur un même aspect."],
  },
  "question:milieux-urbains:consequence-egouts": {
    example: "Grâce aux égouts, les eaux usées ne se répandent plus dans les rues. Les passants risquent donc moins d’entrer en contact avec de l’eau contaminée.",
    focus: ["Pars du rôle des égouts et explique un changement dans la vie quotidienne des familles."],
  },
  "question:milieux-urbains:arvida-aluminerie": {
    strength: "À Arvida, l’entreprise fait construire un quartier pour loger les ouvriers et leurs familles près de l’aluminerie.",
    example: "L’entreprise veut permettre aux ouvriers et à leurs familles de se loger près de l’aluminerie.",
    focus: ["Explique le but de la décision en t’aidant des indices du texte et de la photo."],
  },
  "question:milieux-urbains:filtration-atwater": {
    example: "Montréal décide de filtrer l’eau de l’aqueduc parce que cette eau peut transmettre des maladies comme la fièvre typhoïde.",
    focus: ["Relie les soupçons du journal au risque que la Ville veut réduire."],
  },
  "question:milieux-urbains:goutte-de-lait": {
    strength: "Les dispensaires de la Goutte de lait cherchent à réduire la mortalité infantile à Montréal.",
    example: "On crée ces dispensaires pour réduire la mortalité infantile.",
    focus: ["Distingue le service offert du résultat qu’on espère obtenir."],
  },
  "question:milieux-urbains:mortalite-infantile": {
    strength: "À Montréal, du lait mal conservé peut transmettre des maladies aux nourrissons et contribuer à la mortalité infantile.",
    example: "Le lait donné aux bébés est parfois mal conservé pendant le transport.",
    focus: ["Nomme un facteur qui met la santé des nourrissons en danger."],
  },
  "question:milieux-urbains:maladies-infectieuses": {
    strength: "Dans les logements ouvriers surpeuplés, les contacts fréquents facilitent la transmission des maladies.",
    example: "Quand toute une famille vit dans une seule pièce, les contacts sont fréquents et une personne malade risque de contaminer ses proches.",
    focus: ["Choisis une condition de logement et explique comment elle facilite la transmission de la maladie."],
  },
  "question:milieux-urbains:carte-villes": {
    strength: "Tu as situé Hull, Montréal, Québec et Sherbrooke sur la carte du Québec.",
    example: "A — Hull, en Outaouais. B — Montréal, sur une île du Saint-Laurent. C — Québec, au nord-est de Montréal. D — Sherbrooke, en Estrie.",
    focus: ["Repère d’abord le fleuve et la frontière avec l’Ontario."],
  },
  "question:milieux-urbains:causalite-goutte-de-lait": {
    parts: ["Le lait contaminé peut rendre les nourrissons malades.", "Tu as expliqué comment les dispensaires de la Goutte de lait aident à protéger les bébés.", "Tu as relié l’intervention des dispensaires à la baisse de la mortalité infantile."],
    example: "Comme le lait contaminé rend des bébés malades, les dispensaires offrent aux familles un lait plus sûr. Cela prévient des maladies graves et contribue à réduire le nombre de décès chez les nourrissons.",
    focus: ["Précise le risque lié au lait.", "Relie ce risque à une intervention du dispensaire.", "Explique l’effet de cette intervention sur la mortalité infantile."],
  },
  "question:milieux-urbains:causalite-expansion": {
    parts: ["Les nouvelles usines créent des emplois en ville.", "Tu as expliqué pourquoi les emplois industriels attirent des familles en ville.", "Tu as relié les besoins de logement des nouveaux arrivants à l’expansion des quartiers."],
    example: "Les usines offrent des emplois qui attirent des travailleurs en ville. Pour loger ces nouveaux habitants, on construit des maisons dans de nouveaux quartiers, ce qui agrandit la ville.",
    focus: ["Précise ce que les usines offrent.", "Explique pourquoi des familles se déplacent.", "Relie leur installation à l’extension de l’espace bâti."],
  },
  "question:milieux-urbains:croissance-villes": {
    parts: ["Tu as expliqué comment l’arrivée de nouveaux habitants fait grandir les villes du Québec.", "Tu as expliqué une cause de la croissance de la population urbaine au Québec."],
    strength: "Les villes du Québec grandissent en accueillant des familles venues des campagnes et des immigrants venus de l’étranger.",
    example: "Les emplois en usine attirent des gens de la campagne qui s’installent en ville. Des immigrants venus travailler à la construction des chemins de fer s’établissent aussi en ville à la fin des travaux. Ces deux groupes font augmenter la population urbaine.",
    focus: ["Explique comment une première cause fait augmenter le nombre d’habitants en ville.", "Explique l’effet d’une deuxième cause distincte."],
  },
  "question:milieux-urbains:objectif-commun": {
    strength: "Les bains publics et les dispensaires de la Goutte de lait visent tous deux à prévenir les maladies.",
    example: "Les deux services visent à protéger la santé de la population en prévenant les maladies.",
    focus: ["Distingue les moyens utilisés du résultat recherché par les deux services."],
  },
  "question:milieux-urbains:services-urbains": {
    strength: "Tu as reconnu les services de transport, de collecte des déchets, de lutte contre les incendies et de santé préventive.",
    example: "Les contenants sur le trottoir évoquent la collecte des déchets, les bouteilles de lait les soins préventifs, la voiture sur rails le transport en commun et les lances la protection contre les incendies.",
    focus: ["Relie un objet visible sur chaque photo à l’usage qu’on en fait."],
  },
  "question:milieux-urbains:causalite-transport": {
    parts: ["La population des villes augmente au début du XXᵉ siècle.", "Tu as relié la croissance des villes à l’augmentation des besoins de déplacement.", "Tu as expliqué comment les besoins de déplacement favorisent le développement du transport en commun."],
    strength: "En grandissant, les villes attirent de nouveaux habitants qui ont besoin de se déplacer, ce qui favorise le prolongement des lignes de tramway.",
    example: "Avec la croissance des villes, davantage de personnes doivent se déplacer pour aller au travail. Pour transporter ces voyageurs, les compagnies prolongent les lignes de tramway vers de nouveaux quartiers.",
    focus: ["Précise ce qui change en ville.", "Explique l’effet de ce changement sur les trajets.", "Montre comment le réseau s’adapte."],
  },
  "question:milieux-urbains:construction-bains-publics": {
    example: "Les municipalités offrent aux familles ouvrières un endroit où se laver parce que beaucoup de logements n’ont pas de baignoire.",
    focus: ["Relie la situation décrite dans le journal à la décision des municipalités."],
  },
  "question:milieux-urbains:bains-publics": {
    parts: ["Au début du XXᵉ siècle, les bains publics permettent aux habitants de se laver.", "Dans les années 1930, les bains publics offrent aussi des activités récréatives ou sportives."],
    example: "Au début du XXᵉ siècle, on va surtout aux bains publics pour se laver. Dans les années 1930, on peut aussi y pratiquer la natation en compétition.",
    focus: ["Compare ce que les gens viennent faire aux bains publics à chaque époque."],
  },
  "question:milieux-urbains:tramways-quebec": {
    parts: ["À Québec, les premiers tramways sont tirés par des chevaux.", "Au début du XXᵉ siècle, les tramways de Québec fonctionnent à l’électricité."],
    example: "À Québec, les tramways électriques remplacent les tramways tirés par des chevaux.",
    focus: ["Compare ce qui fait avancer le véhicule à chacune des deux périodes."],
  },
  "question:flux-migratoires:causalite-exclusion-1923": {
    parts: ["Des groupes font pression pour limiter l’immigration chinoise.", "Tu as expliqué comment les pressions favorisent l’adoption de la loi de 1923.", "Tu as relié les restrictions de 1923 à la chute des admissions d’immigrants chinois."],
    strength: "Les pressions en faveur de l’exclusion contribuent à l’adoption de la loi de 1923, qui réduit fortement les admissions d’immigrants chinois.",
    example: "Des groupes demandent de limiter l’immigration chinoise. Leurs pressions contribuent à l’adoption de la loi de 1923. Comme seules quelques catégories de personnes peuvent encore entrer au Canada, le nombre d’immigrants chinois admis chute.",
    focus: ["Précise ce que demandent les opposants.", "Explique comment la loi répond à leurs demandes.", "Relie les conditions d’entrée à l’évolution des admissions."],
  },
  "question:flux-migratoires:causalite-peuplement-ouest": {
    parts: ["Le gouvernement veut attirer des habitants dans l’Ouest canadien.", "Tu as relié les campagnes de recrutement à la volonté de peupler l’Ouest.", "Tu as expliqué comment le recrutement attire des familles et fait grandir la population des Prairies."],
    strength: "Les campagnes de recrutement du Canada attirent des immigrants et contribuent à la croissance de la population des Prairies.",
    example: "Pour peupler l’Ouest, le gouvernement canadien fait de la publicité à l’étranger. L’offre de terres agricoles attire des familles qui s’installent dans les Prairies et contribuent ainsi à la croissance de la population.",
    focus: ["Précise le but du gouvernement.", "Relie ce but au choix du public visé par la campagne.", "Explique comment la décision des familles se reflète dans le tableau."],
  },
  "question:flux-migratoires:agents-organismes": {
    parts: ["Les agents vérifient si les immigrants remplissent les conditions d’admission.", "Les organismes d’entraide facilitent l’installation des nouveaux arrivants."],
    example: "Les agents vérifient si les immigrants peuvent entrer au Canada, tandis que les organismes les aident à s’installer en leur trouvant un logement.",
    focus: ["Précise ce que chaque groupe fait pour les mêmes personnes, les nouveaux arrivants."],
  },
  "question:flux-migratoires:saint-louis-1939": {
    strength: "En 1939, le désaccord porte sur la décision du Canada d’accueillir ou non les réfugiés juifs du navire Saint Louis.",
    example: "Les auteurs ne sont pas d’accord sur la décision d’accueillir ou non les passagers du Saint Louis au Canada.",
    focus: ["Repère la décision sur laquelle portent les deux avis."],
  },
  "question:flux-migratoires:enfants-refugies-1938-1939": {
    parts: ["Tu as repéré une mesure britannique facilitant l’accueil des enfants juifs réfugiés.", "Tu as identifié une condition imposée par le Canada pour l’entrée des enfants réfugiés."],
    example: "Le Royaume-Uni permet à des enfants juifs de venir étudier sans leurs parents, alors que le Canada exige que les enfants non orphelins viennent avec leur famille.",
    focus: ["Précise ce que permet le Royaume-Uni.", "Compare avec les conditions que le Canada impose aux mêmes enfants."],
  },
  "question:flux-migratoires:antisemitisme-immigration-1939": {
    strength: "Dans les années 1930, la xénophobie contribue au maintien de restrictions qui compliquent l’entrée des réfugiés juifs au Canada.",
    example: "L’hostilité envers les étrangers contribue à maintenir des règles qui rendent l’entrée au Canada plus difficile pour les réfugiés juifs.",
    focus: ["Explique ce que cette attitude change pour les personnes qui veulent immigrer."],
  },
  "question:flux-migratoires:attitude-entre-deux-guerres": {
    parts: ["Tu as reconnu l’attitude de rejet envers les immigrants d’origine asiatique.", "Tu as relevé dans la caricature un geste révélateur de l’attitude envers les immigrants.", "Tu as repéré dans l’article une proposition concernant l’admission des immigrants."],
    strength: "Les deux documents témoignent d’une attitude de rejet envers des immigrants d’origine asiatique pendant l’entre-deux-guerres.",
    example: "Les deux documents montrent une attitude de rejet envers les immigrants d’origine asiatique. Dans le dessin, le personnage qui représente la Colombie-Britannique les repousse d’un coup de pied. Dans l’article, O’Connell propose de les obliger à vivre dans un seul quartier.",
    focus: ["Nomme l’attitude commune.", "Relève un détail de la caricature qui l’illustre.", "Trouve dans l’article une proposition qui illustre la même attitude."],
  },
  "question:flux-migratoires:traitement-immigrants": {
    parts: ["Le Canada facilite la venue des immigrants britanniques.", "Le Canada impose des obstacles particuliers aux immigrants chinois."],
    example: "Le gouvernement fait de la publicité pour attirer les Britanniques, tandis qu’il impose une taxe d’entrée aux immigrants chinois.",
    focus: ["Compare l’effet de chaque mesure sur la possibilité de venir au Canada."],
  },
  "question:flux-migratoires:separation-familles": {
    strength: "La loi de 1923 prolonge la séparation de familles chinoises en empêchant de nombreux proches de rejoindre ceux qui vivent au Canada.",
    example: "Des enfants ne peuvent plus rejoindre leur père installé au Canada.",
    focus: ["Indique ce qui change pour les membres d’une famille."],
  },
  "question:flux-migratoires:port-quebec": {
    parts: ["Tu as identifié un contrôle effectué à l’arrivée des immigrants au port de Québec.", "Tu as expliqué comment les immigrants poursuivent leur voyage depuis le port de Québec."],
    example: "Au port de Québec, on vérifie l’état de santé des immigrants. On les aide ensuite à prendre le train vers leur destination.",
    focus: ["Précise ce qui se passe à l’arrivée.", "Explique comment le port facilite la suite du trajet."],
  },
  "question:mouvement-syndical:principes-syndicats": {
    parts: ["Les syndicats internationaux sont généralement laïques.", "Les syndicats catholiques s’inspirent des enseignements de l’Église."],
    example: "Les syndicats internationaux sont généralement laïques, alors que les syndicats catholiques suivent les enseignements de l’Église.",
    focus: ["Compare les règles des deux organisations sur le même aspect."],
  },
  "question:mouvement-syndical:continuite-internationaux": {
    strength: "En 1911, en 1921 et en 1931, les syndicats internationaux regroupent toujours plus de la moitié des syndiqués du Québec.",
    example: "Aux trois dates, plus de la moitié des syndiqués du Québec font partie des syndicats internationaux.",
    focus: ["Compare les trois proportions et précise ce qui reste vrai malgré leurs variations."],
  },
  "question:mouvement-syndical:causalite-midinettes-1937": {
    parts: ["Tu as repéré une condition de travail difficile pour les midinettes.", "Tu as relié les revendications des midinettes à leur décision de faire grève.", "Tu as expliqué comment la grève a amené des employeurs à signer un contrat."],
    example: "Les longues semaines de travail poussent les midinettes à faire grève. Pour que la production reprenne, certains employeurs acceptent de signer un contrat qui réduit les heures de travail.",
    focus: ["Précise une condition de travail avant le conflit.", "Explique ce qui motive la grève.", "Montre comment la grève amène des employeurs à s’entendre avec le syndicat."],
  },
  "question:mouvement-syndical:dominion-textile-1937": {
    strength: "À la Dominion Textile, le désaccord porte sur la reconnaissance du syndicat comme porte-parole des ouvriers dans les négociations.",
    example: "Le désaccord porte sur la place du syndicat dans la négociation des conditions de travail au nom des ouvriers.",
    focus: ["Compare ce que demande une partie à ce que l’autre refuse, puis nomme l’enjeu commun."],
  },
  "question:mouvement-syndical:relations-ouvrieres-1944": {
    strength: "Tu as compris que la loi de 1944 oblige l’employeur à négocier avec le syndicat reconnu.",
    example: "Le patron ne peut plus refuser de négocier avec le syndicat reconnu. Les ouvriers ont donc plus de poids pour défendre ensemble leurs conditions de travail.",
    focus: ["Relie l’obligation du patron à ce qu’elle permet aux travailleurs de faire ensemble."],
  },
  "question:mouvement-syndical:salaires-1919-1937": {
    strength: "La protection du salaire minimum, d’abord réservée aux travailleuses visées en 1919, s’étend aussi à de nombreux travailleurs en 1937.",
    example: "D’abord réservée aux travailleuses de l’industrie, la protection du salaire minimum s’étend aussi aux hommes dans de nombreux métiers.",
    focus: ["Compare les personnes dont le salaire est protégé par chacune des lois."],
  },
  "question:mouvement-syndical:accidents-travail-1909": {
    strength: "La loi de 1909 permet aux travailleurs visés d’être indemnisés après un accident sans prouver la faute de l’employeur.",
    example: "Les ouvriers visés peuvent désormais être indemnisés sans prouver que leur patron est responsable de l’accident.",
    focus: ["Compare ce qu’il fallait démontrer pour recevoir une indemnité avant et après la réforme."],
  },
  "question:mouvement-syndical:mobilisation-crise-1930": {
    example: "Comme beaucoup de gens cherchent un emploi, un patron peut facilement remplacer les grévistes. La peur de perdre leur place fait hésiter les travailleurs à se mobiliser.",
    focus: ["Explique ce qui pourrait faire hésiter un travailleur à se joindre aux autres pendant la crise."],
  },
  "question:mouvement-syndical:arvida-1941": {
    strength: "À Arvida en 1941, Ottawa intervient pour éviter que la grève ne prive les usines de matériel militaire d’aluminium.",
    example: "Ottawa veut éviter qu’une pénurie d’aluminium ralentisse la construction d’avions de chasse en pleine guerre.",
    focus: ["Relie ce qui s’arrête à Arvida à ce qui risque de manquer ailleurs en 1941."],
  },
  "question:mouvement-syndical:pression-greve": {
    strength: "Tu as expliqué comment l’arrêt de la production peut causer des pertes et pousser l’employeur à négocier.",
    example: "Quand les ouvriers arrêtent de travailler, le patron risque de perdre des clients faute de livrer à temps. Il a donc intérêt à négocier pour que le travail reprenne.",
    focus: ["Relie l’arrêt du travail à une difficulté pour l’employeur qui pourrait l’amener à négocier."],
  },
  "question:mouvement-syndical:objectif-eglise": {
    example: "L’Église souhaite que les travailleurs continuent de s’inspirer de ses enseignements dans leur vie syndicale.",
    focus: ["Distingue ce que recherche l’Église de ce que réclament les travailleurs."],
  },
  "question:mouvement-syndical:regroupement-travailleurs": {
    example: "Les travailleurs se regroupent pour avoir plus de poids lorsqu’ils négocient avec leur employeur.",
    focus: ["Distingue le problème vécu par les travailleurs du changement qu’ils recherchent."],
  },
  "question:flux-migratoires:encourager-immigration": {
    example: "Le gouvernement canadien encourage l’immigration pour peupler les Prairies.",
    focus: ["Distingue ce que le gouvernement propose aux immigrants de ce qu’il souhaite obtenir."],
  },
  "question:flux-migratoires:origines-1901-1921": {
    example: "Les origines des immigrants se diversifient. Les Italiens et les Polonais représentent une plus grande part des arrivées en 1914 qu’en 1905.",
    focus: ["Compare la part d’un même groupe dans les arrivées au début et à la fin de la période."],
  },
  "question:milieux-urbains:repartition-1901-1921": {
    example: "La population du Québec passe d’une majorité rurale en 1901 à une majorité urbaine en 1921.",
    focus: ["Compare le milieu où vit la majorité des Québécois au début et à la fin de la période."],
  },
  "question:deuxieme-phase-d-industrialisation:provenance-investissements-etrangers": {
    example: "En 1900, les investissements étrangers au Canada proviennent surtout du Royaume-Uni. En 1929, ils proviennent surtout des États-Unis.",
    focus: ["Identifie la provenance dominante des capitaux en 1900.", "Indique quel pays passe au premier rang en 1929."],
  },
  "question:deuxieme-phase-d-industrialisation:crise-1929-marche-americain": {
    strength: "La baisse des commandes américaines pendant la crise touche la production et l’emploi au Québec.",
    example: "Quand les commandes américaines diminuent, les papetières québécoises qui vendent surtout aux États-Unis ont moins de papier à fabriquer. Certaines mettent alors des ouvriers à pied, ce qui fait augmenter le chômage au Québec.",
    focus: ["Relie la demande américaine aux commandes reçues au Québec.", "Explique une conséquence concrète au Québec."],
  },
  "question:deuxieme-phase-d-industrialisation:production-domestique-manufacturiere": {
    example: "Dans les foyers, on file à la main à l’aide d’un rouet, tandis que dans les manufactures, on utilise des machines à filer qui permettent de produire davantage de fil.",
    focus: ["Décris l’outil utilisé à la maison.", "Compare-le aux moyens de production en manufacture."],
  },
  "question:deuxieme-phase-d-industrialisation:hydro-quebec-1944": {
    example: "Grâce à Hydro-Québec, l’État québécois devient lui-même producteur et distributeur d’électricité. Il prend ainsi en charge une partie des activités qu’assuraient auparavant des entreprises privées.",
    focus: ["Distingue le rôle de l’État de celui des entreprises privées avant et après 1944."],
  },
  "question:deuxieme-phase-d-industrialisation:demande-americaine-papier-journal": {
    strength: "La forte demande des journaux américains stimule la production de papier journal au Québec.",
    example: "Les journaux américains ont besoin de plus de papier pour imprimer leurs annonces. Ils passent donc plus de commandes aux papetières québécoises. Pour répondre à cette demande, les papetières augmentent leur production et agrandissent leurs installations.",
    focus: ["Explique pourquoi les journaux ont besoin de papier.", "Relie les commandes américaines à la production québécoise."],
  },
  "question:deuxieme-phase-d-industrialisation:role-etat-industries": {
    example: "Le Québec oblige les entreprises à transformer au Canada le bois à pâte des terres publiques avant de l’exporter. Il finance aussi des écoles techniques qui préparent les élèves à travailler dans les usines.",
    focus: ["Décris la mesure concernant le bois.", "Précise comment le Québec forme la main-d’œuvre."],
  },
  "question:deuxieme-phase-d-industrialisation:causalite-hydroelectricite-aluminium": {
    strength: "La force des cours d’eau permet de produire beaucoup d’électricité, ce qui favorise l’installation d’alumineries.",
    example: "Au Québec, les nombreuses rivières et leurs chutes permettent aux centrales de produire beaucoup d’électricité grâce à la force de l’eau. Comme la fabrication de l’aluminium exige beaucoup de courant, cette électricité abondante favorise l’installation et le développement d’alumineries, notamment à Shawinigan.",
    focus: ["Décris la ressource naturelle.", "Explique comment elle permet de produire de l’électricité.", "Relie cette électricité aux besoins de l’aluminerie."],
  },
  "question:transversal:industrialisation:comparaison-deux-phases": {
    strength: "Tu as distingué les deux phases d’industrialisation à partir des sources d’énergie et des activités des usines.",
    example: "Première phase : documents 2 et 3. Deuxième phase : documents 1 et 4. La scierie à vapeur et la fonderie des débuts de la Confédération illustrent la première phase.",
  },
  "question:deuxieme-phase-d-industrialisation:carte-regions-industrielles": {
    strength: "Tu as associé les régions industrielles aux ressources qu’on y exploite.",
    example: "En Abitibi, la mine Horne fournit du cuivre et de l’or. Au Saguenay–Lac-Saint-Jean, Arvida produit pour sa part de l’aluminium. En Mauricie, les usines de Trois-Rivières fabriquent de la pâte et du papier. Enfin, dans la région de Thetford Mines, on extrait de l’amiante.",
  },
  "question:deuxieme-phase-d-industrialisation:aluminium-entreprises-americaines": {
    example: "La production d’aluminium exige beaucoup d’électricité. Au Québec, l’hydroélectricité coûte peu cher. Des entreprises américaines y installent donc des alumineries pour réduire leurs coûts de production.",
    focus: ["Explique comment un avantage du site facilite la production d’aluminium."],
  },
  "question:deuxieme-phase-d-industrialisation:essor-pates-papiers": {
    strength: "Tu as relié l’essor des usines de pâtes et papiers aux ressources dont elles ont besoin pour produire.",
    example: "Les forêts abondantes fournissent aux usines le bois nécessaire à la fabrication de la pâte et du papier. L’accès à de grandes quantités d’hydroélectricité permet aux papeteries de faire fonctionner leurs machines et de produire de la vapeur.",
    focus: ["Explique comment deux caractéristiques des régions favorisent les papetières."],
  },
  "question:deuxieme-phase-d-industrialisation:causalite-industrie-guerre": {
    strength: "Les commandes militaires stimulent la production des usines et les besoins de main-d’œuvre pendant la guerre.",
    example: "Durant la Deuxième Guerre mondiale, les Alliés commandent de grandes quantités de matériel militaire. Les usines canadiennes augmentent donc leur production de munitions. Il faut plus de main-d’œuvre. C’est pourquoi ces usines embauchent davantage de femmes.",
    focus: ["Précise les besoins des Alliés.", "Décris comment les usines adaptent leur production.", "Relie cette transformation à l’embauche des femmes."],
  },
  "question:premiere-phase-d-industrialisation:urbanisation-logement-ouvrier": {
    example: "Les logements ouvriers deviennent surpeuplés.",
    focus: ["Donne une conséquence concrète sur les logements."],
  },
  "question:politique-interieure-canadienne:carte-ordre-provinces-territoire": {
    strength: "Tu as situé la création du Manitoba et du Yukon avant celle de l’Alberta et de la Saskatchewan.",
    example: "1870 — Manitoba : création de la province en 1870. 1898 — Territoire du Yukon : création en 1898 à partir des Territoires du Nord-Ouest. 1905 — Alberta et Saskatchewan : création simultanée des deux provinces en 1905.",
  },
  "question:transversal:chronology-first-world-war": {
    strength: "Tu as situé les événements avant ou après la Première Guerre mondiale.",
    example: "Avant la Première Guerre mondiale (1914–1918) : guerre des Boers (1899–1902) et adoption du Règlement 17 (1912). Après : adoption du Statut de Westminster (1931) et obtention du droit de vote des femmes aux élections provinciales du Québec (1940). Le droit de vote provincial au Québec ne doit pas être confondu avec le droit de vote fédéral accordé à de nombreuses femmes en 1918.",
  },
  "question:politique-interieure-canadienne:pensionnats-assimilation-1896-1945": {
    example: "Les autorités cherchent à assimiler les enfants des Premières Nations. Par exemple, elles les éloignent de leur famille pour affaiblir la transmission des traditions.",
    focus: ["Relie une pratique du pensionnat à l’objectif culturel visé."],
  },
  "question:politique-interieure-canadienne:inuit-responsabilite-federale-1939": {
    example: "La Cour suprême confirme que le Parlement fédéral a le pouvoir de faire des lois concernant les Inuit.",
    focus: ["Nomme le palier de gouvernement dont le pouvoir est confirmé en 1939."],
  },
  "question:politique-interieure-canadienne:territoire-quebec-1896-1912": {
    example: "Le Québec s’agrandit vers le nord jusqu’au détroit d’Hudson.",
    focus: ["Indique dans quelle direction le Québec s’agrandit.", "Donne un repère géographique précis."],
  },
  "question:statut-du-canada-dans-l-empire-britannique:imperialistes-soutien-guerres": {
    strength: "Pour les impérialistes, le Canada doit contribuer à défendre l’Empire par loyauté envers le Royaume-Uni.",
    example: "Les impérialistes considèrent le Canada comme un membre de la famille britannique : par loyauté envers le Royaume-Uni et la Couronne, ils estiment qu’il doit aider à défendre l’Empire dont il fait partie. Ils veulent préserver l’unité, la puissance et les intérêts communs de l’Empire. Le discours de Chamberlain invoque des liens d’histoire, de langue, de religion et de parenté entre la métropole et les colonies autonomes. La carte montre que le Canada appartient à un ensemble mondial de dominions et de territoires.",
    focus: ["Explique pourquoi les impérialistes souhaitent que le Canada soutienne le Royaume-Uni."],
  },
  "question:statut-du-canada-dans-l-empire-britannique:positions-imperialistes-nationalistes": {
    strength: "Les impérialistes veulent défendre l’Empire, tandis que Bourassa privilégie les intérêts du Canada.",
    example: "Pour l’impérialiste Denison, le Canada bénéficie de la protection britannique et doit aider à défendre l’Empire. En revanche, le nationaliste Bourassa refuse les sacrifices exigés par des guerres qui ne servent pas les intérêts du Canada.",
    focus: ["Justifie la position impérialiste.", "Montre en quoi les nationalistes s’y opposent."],
  },
  "question:statut-du-canada-dans-l-empire-britannique:laurier-compromis-guerre-boers": {
    example: "Laurier autorise l’envoi de volontaires en Afrique du Sud pour aider les Britanniques, sans obliger les Canadiens à partir.",
    focus: ["Distingue ce que Laurier accepte de ce qu’il refuse."],
  },
  "question:statut-du-canada-dans-l-empire-britannique:marine-canadienne-desaccords-1910": {
    example: "Borden juge que le projet n’aide pas assez la Grande-Bretagne à défendre l’Empire, tandis que Bourassa craint que le Canada soit entraîné dans les guerres britanniques.",
    focus: ["Précise ce que Borden reproche au projet.", "Explique ce que Bourassa craint pour le Canada."],
  },
  "question:statut-du-canada-dans-l-empire-britannique:westminster-autonomie-1931": {
    example: "Le Parlement canadien peut désormais adopter des lois qui restent valides même si elles contredisent une loi britannique. Il ne peut toujours pas modifier seul l’ensemble de la Constitution canadienne.",
    focus: ["Précise le nouveau pouvoir du Parlement canadien.", "Nomme la limite constitutionnelle qui demeure."],
  },
  "question:seconde-guerre-mondiale:entree-en-guerre-1914-1939": {
    example: "En 1914, le Canada entre automatiquement en guerre quand le Royaume-Uni la déclare. En 1939, il décide lui-même d’entrer en guerre après avoir consulté son Parlement.",
    focus: ["Explique qui décide de l’entrée en guerre en 1914.", "Montre qui prend la décision en 1939."],
  },
  "question:premiere-guerre-mondiale:causes-declenchement-1914": {
    strength: "La course aux armements accentue les tensions et, après l’attentat de Sarajevo, les alliances étendent le conflit.",
    example: "La course aux armements accentue les tensions entre les puissances européennes. En 1914, l’assassinat de François-Ferdinand à Sarajevo déclenche la crise. Le conflit s’étend parce que les alliances militaires engagent des pays à soutenir leurs alliés.",
    focus: ["Relie la course aux armements aux tensions.", "Explique comment les alliances étendent le conflit.", "Nomme l’événement qui déclenche la crise."],
  },
  "question:premiere-guerre-mondiale:consequences-conscription-travail-femmes": {
    example: "En 1917, le désaccord sur la conscription accentue les tensions entre de nombreux Canadiens français et anglais. La demande de munitions pousse aussi les usines à embaucher davantage de femmes.",
    focus: ["Explique comment la guerre change la vie d’un groupe au Canada.", "Ajoute un deuxième effet social en précisant son lien avec la guerre."],
  },
  "question:premiere-guerre-mondiale:identifier-conscription-1917": {
    example: "La conscription, c’est-à-dire le service militaire obligatoire instauré au Canada en 1917.",
    focus: ["La loi prévoit une sanction si un homme appelé ne se présente pas sans excuse valable. Le recrutement ne repose donc plus seulement sur le volontariat."],
  },
  "question:premiere-guerre-mondiale:consequence-conscription-emeutes-quebec": {
    strength: "L’opposition à la conscription entraîne des manifestations à Québec au printemps 1918.",
    example: "Au printemps 1918, des habitants de Québec manifestent contre la conscription. Les manifestations dégénèrent en affrontements. Le 1ᵉʳ avril, des soldats tirent sur la foule. Les tirs font alors quatre morts parmi les civils et blessent d’autres personnes.",
    focus: ["Relie les manifestations à un premier effet sur les habitants.", "Explique un deuxième effet distinct pour la population."],
  },
  "question:premiere-guerre-mondiale:pouvoirs-mesures-guerre-1914": {
    strength: "La Loi sur les mesures de guerre élargit les pouvoirs du gouvernement fédéral, qui peut notamment censurer les journaux.",
    example: "La loi élargit les pouvoirs du gouvernement fédéral : l’exécutif obtient des pouvoirs exceptionnels pour adopter des ordres et règlements en temps de guerre sans faire adopter une nouvelle loi par le Parlement pour chaque mesure. Il peut notamment censurer les publications et les communications, arrêter, détenir, exclure ou expulser des personnes. La photographie du camp de Castle Mountain en 1915 illustre l’internement.",
    focus: ["Décris le changement dans les pouvoirs fédéraux.", "Illustre ce pouvoir par une mesure concrète."],
  },
  "question:premiere-guerre-mondiale:travail-femmes-usines-effort-guerre": {
    example: "Des usines qui employaient presque uniquement des hommes avant la guerre embauchent davantage de femmes pendant le conflit, notamment dans la fabrication de munitions.",
    focus: ["Compare la main-d’œuvre des usines avant et pendant la guerre."],
  },
  "question:premiere-guerre-mondiale:contributions-civiles-effort-guerre": {
    example: "Les civils font des dons au Fonds patriotique et achètent des obligations de la Victoire pour financer l’effort de guerre.",
    focus: ["Donne une action de la population civile.", "Ajoute une deuxième contribution différente du service militaire."],
  },
  "question:premiere-guerre-mondiale:difficulte-retour-vie-civile": {
    example: "Certains soldats reviennent de la guerre avec des blessures qui les empêchent de reprendre leur ancien métier. Ils doivent donc apprendre un métier adapté à leurs capacités.",
    focus: ["Précise la difficulté que vivent certains soldats.", "Explique en quoi cette difficulté les empêche de reprendre leur métier."],
  },
  "question:premiere-guerre-mondiale:causalite-creation-sdn": {
    strength: "Les pertes de la Première Guerre mondiale incitent des États à créer la Société des Nations pour prévenir de nouveaux conflits.",
    example: "La Première Guerre mondiale provoque de nombreuses pertes humaines. Devant ces morts et ces souffrances, des États veulent éviter qu’une telle catastrophe se reproduise. Ils créent donc la Société des Nations pour préserver la paix par la coopération et le règlement pacifique des différends.",
    focus: ["Décris le bilan humain de la guerre.", "Relie les pertes au désir de paix.", "Explique comment la Société des Nations doit préserver la paix."],
  },
};
