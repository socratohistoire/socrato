import type { HistoricalClaim, HistoricalRecord, ReferenceSource } from "../types.ts";

const NOTION = "deuxieme-phase-d-industrialisation";
const PREFIX = `mono:${NOTION}`;
const SOURCES = {
  "bauxite": {
    id: "mono-industrialisation-2:source:bauxite", kind: "government",
    title: "Groupe des substances contenant de l’aluminium — Sources anthropiques",
    publisher: "Environnement et Changement climatique Canada; Santé Canada",
    url: "https://www.canada.ca/fr/environnement-changement-climatique/services/evaluation-substances-existantes/ebauche-evaluation-groupe-substances-contenant-aluminium.html",
    locator: "Section 4.2.1 : absence de production canadienne de bauxite et transformation en alumine puis en aluminium. Source technique moderne utilisée uniquement pour distinguer la matière première du métal; ses données de production contemporaines ne sont pas appliquées à 1896-1945.",
    verificationStatus: "verified",
  },
  "programme": {
    "id": "mono-industrialisation-2:source:programme",
    "kind": "official-program",
    "title": "Histoire du Québec et du Canada — Programme de formation",
    "publisher": "Ministère de l’Éducation du Québec",
    "url": "https://cdn-contenu.quebec.ca/cdn-contenu/education/pfeq/secondaire/programmes/PFEQ-histoire-quebec-canada-secondaire.pdf",
    "locator": "p. 48-49 et 52 imprimées (PDF p. 51-52 et 55) : contexte de 1896-1945 et sept précisions de la deuxième phase d’industrialisation.",
    "verificationStatus": "verified",
    "publicationYear": 2017
  },
  "hydroelectricite": {
    "id": "mono-industrialisation-2:source:hydroelectricite",
    "kind": "government",
    "title": "1898-1929 — La consolidation des grandes entreprises et le début des projets d’envergure",
    "publisher": "Hydro-Québec",
    "url": "https://www.hydroquebec.com/histoire-electricite-au-quebec/chronologie/consolidation-grandes-entreprises.html",
    "locator": "Introduction et entrées de 1898 et 1901 : Shawinigan Water and Power, implantation des industries énergivores, concentration et monopoles régionaux.",
    "verificationStatus": "verified"
  },
  "aluminium": {
    "id": "mono-industrialisation-2:source:aluminium",
    "kind": "government",
    "title": "Ancienne aluminerie de Shawinigan",
    "publisher": "Ministère de la Culture et des Communications du Québec, Répertoire du patrimoine culturel",
    "url": "https://www.patrimoine-culturel.gouv.qc.ca/rpcq/detail.do?id=98843&methode=consulter&type=bien",
    "locator": "Notice historique : constitution de la SWPC en 1898, contrat avec Pittsburgh Reduction Company en 1899, production d’aluminium commencée en 1901; matières premières et alimentation électrique.",
    "verificationStatus": "verified"
  },
  "arvida": {
    "id": "mono-industrialisation-2:source:arvida",
    "kind": "government",
    "title": "Lieu historique national du Canada d’Arvida",
    "publisher": "Parcs Canada",
    "url": "https://www.pc.gc.ca/apps/dfhd/page_nhs_fra.aspx?i=89526&id=13336",
    "locator": "Rubriques Plaques, Description du lieu et Valeur patrimoniale : fondation en 1926 par Alcoa, ville mono-industrielle planifiée et complexe aluminier. Ne pas confondre le premier complexe intégré et la première aluminerie, à Shawinigan.",
    "verificationStatus": "verified"
  },
  "mines": {
    "id": "mono-industrialisation-2:source:mines",
    "kind": "government",
    "title": "Fonderie Horne",
    "publisher": "Ministère de la Culture et des Communications du Québec, Répertoire du patrimoine culturel",
    "url": "https://www.patrimoine-culturel.gouv.qc.ca/detail.do?id=190939&methode=consulter&type=bien",
    "locator": "Description et historique : Noranda Mines (1922), voie ferrée à Rouyn en 1926, première coulée de cuivre le 17 décembre 1927, articulation mine-concentration-fonderie.",
    "verificationStatus": "verified"
  },
  "papier": {
    "id": "mono-industrialisation-2:source:papier",
    "kind": "academic",
    "title": "PRICE, sir WILLIAM",
    "publisher": "Dictionnaire biographique du Canada, Université Laval et Université de Toronto",
    "url": "https://www.biographi.ca/fr/bio/price_william_15F.html",
    "locator": "Passages sur la conversion vers les pâtes et papiers, les établissements de Jonquière et Kénogami, les capitaux et les projets hydroélectriques; distinguer sir William Price (1867-1924) de son grand-père.",
    "verificationStatus": "verified"
  },
  "manufactures": {
    "id": "mono-industrialisation-2:source:manufactures",
    "kind": "government",
    "title": "Au fil des événements — Canal de Lachine",
    "publisher": "Parcs Canada",
    "url": "https://parcs.canada.ca/lhn-nhs/qc/canallachine/culture/histoire-history/histoire-history",
    "locator": "Période de plein essor industriel, 1880-1940; diversité des manufactures, infrastructures et circulation maritime avant 1929.",
    "verificationStatus": "verified"
  },
  "textiles": {
    "id": "mono-industrialisation-2:source:textiles",
    "kind": "museum-or-archive",
    "title": "La production textile domestique au Québec, 1827-1941 : une approche quantitative et régionale",
    "publisher": "Musée national des sciences et de la technologie du Canada",
    "url": "https://www.publications.gc.ca/site/fra/9.860369/publication.html",
    "locator": "Résumé p. v et tableau 24 « Tendances générales de la production de textiles domestiques, XIXe-XXe siècles », p. 70 (PDF p. 79) : maintien régional, opérations confiées à l’extérieur, autoconsommation et débouchés.",
    "verificationStatus": "verified",
    "creator": "Sophie-Laurence Lamontagne et Fernand Harvey",
    "publicationYear": 1997
  },
  "confection": {
    "id": "mono-industrialisation-2:source:confection",
    "kind": "other",
    "title": "La place des femmes sur le marché du travail — Le travail féminin",
    "publisher": "Document de formation conservé par le Centre de documentation sur l’éducation des adultes et la condition féminine",
    "url": "https://bv.cdeacf.ca/EA_HTML/2004_11_0500.htm",
    "locator": "Section 2.1, « Le travail féminin » : sous-traitance et travail à domicile dans la confection montréalaise au début du XXe siècle; synthèse s’appuyant sur les travaux de Marie Lavigne et Jennifer Stoddart. À utiliser pour le mécanisme, sans généraliser ses proportions à toute l’industrie.",
    "verificationStatus": "verified"
  },
  "guerre1914": {
    "id": "mono-industrialisation-2:source:guerre1914",
    "kind": "museum-or-archive",
    "title": "Finance and War Production",
    "publisher": "Musée canadien de la guerre",
    "url": "https://www.warmuseum.ca/firstworldwar/history/life-at-home-during-the-war/the-war-economy/finance-and-war-production/",
    "locator": "Sections Evolution of a War Economy, Imperial Munitions Board et Taxing Income and Profits : récession initiale, commandes militaires, Commission impériale des munitions en 1915, travail des femmes et fiscalité de 1916-1917.",
    "verificationStatus": "verified"
  },
  "guerre1939": {
    "id": "mono-industrialisation-2:source:guerre1939",
    "kind": "museum-or-archive",
    "title": "The War Economy and Controls",
    "publisher": "Musée canadien de la guerre",
    "url": "https://www.warmuseum.ca/cwm/exhibitions/newspapers/canadawar/economy_e.html",
    "locator": "Présentation de l’économie de guerre : ministère des Munitions et des Approvisionnements en 1940, contrôles des prix et salaires en 1941, restrictions, financement et livraisons alliées.",
    "verificationStatus": "verified"
  },
  "materiel": {
    "id": "mono-industrialisation-2:source:materiel",
    "kind": "museum-or-archive",
    "title": "War Work — Supply Line",
    "publisher": "Musée canadien de la guerre",
    "url": "https://www.warmuseum.ca/wp-content/uploads/2023/08/T5.1-Eng-WarWork.pdf",
    "locator": "Fiche War Work : essor de la fabrication de matériel, aéronautique et emploi industriel pendant la Seconde Guerre mondiale; ne pas appliquer ces données à 1914-1918.",
    "verificationStatus": "verified"
  },
  "investissements": {
    "id": "mono-industrialisation-2:source:investissements",
    "kind": "government",
    "title": "Statistiques historiques du Canada — Section G",
    "publisher": "Statistique Canada",
    "url": "https://www150.statcan.gc.ca/n1/pub/11-516-x/sectiong/4147439-fra.htm",
    "locator": "Introduction au bilan des investissements internationaux et séries G152-340 : poids britannique initial, progression des investissements directs américains, dépassement des investissements britanniques à partir de 1922; distinction investissements et commerce.",
    "verificationStatus": "verified"
  },
  "commerce": {
    "id": "mono-industrialisation-2:source:commerce",
    "kind": "government",
    "title": "Ressources naturelles, termes de l’échange et croissance du revenu réel au Canada : 1870 à 2010",
    "publisher": "Statistique Canada",
    "url": "https://www150.statcan.gc.ca/n1/pub/11f0027m/2012079/part-partie1-fra.htm",
    "locator": "Sections 4, 6.2 et 7 : transformations des produits exportés, pâtes et papiers, métaux, contraction des années 1930 et reprise liée à la guerre. N’utiliser que les développements antérieurs à 1946.",
    "verificationStatus": "verified",
    "publicationYear": 2012
  },
  "partenaires": {
    "id": "mono-industrialisation-2:source:partenaires",
    "kind": "government",
    "title": "Statistiques historiques du Canada — Exportations selon la destination",
    "publisher": "Statistique Canada",
    "url": "https://www150.statcan.gc.ca/n1/pub/11-516-x/pdf/5226638-fra.pdf",
    "locator": "Séries G389-395, tableau des exportations de 1886 à 1946, p. 80 du PDF : États-Unis, Royaume-Uni et autres destinations. Répartition canadienne, non série propre au Québec.",
    "verificationStatus": "verified"
  },
  "gouin": {
    "id": "mono-industrialisation-2:source:gouin",
    "kind": "academic",
    "title": "GOUIN, sir LOMER",
    "publisher": "Dictionnaire biographique du Canada, Université Laval et Université de Toronto",
    "url": "https://www.biographi.ca/fr/bio/gouin_lomer_15F.html",
    "locator": "Action gouvernementale : exportation du bois à pâte issu des terres de la Couronne, droits de coupe, baux des chutes d’eau et soutien à la formation. L’embargo ne porte pas sur toutes les exportations de bois ou de papier.",
    "verificationStatus": "verified"
  },
  "hydro1944": {
    "id": "mono-industrialisation-2:source:hydro1944",
    "kind": "government",
    "title": "1944 — Le début d’une aventure",
    "publisher": "Hydro-Québec",
    "url": "https://www.hydroquebec.com/histoire-electricite-au-quebec/grandes-periodes/1944-les-debuts-dune-aventure.html",
    "locator": "Loi 17, gouvernement Godbout, création de la Commission hydroélectrique de Québec le 14 avril 1944 et expropriation de Montreal Light, Heat and Power; nationalisation limitée, distincte de 1963.",
    "verificationStatus": "verified"
  },
  "opitciwan": {
    "id": "mono-industrialisation-2:source:opitciwan",
    "kind": "government",
    "title": "Atikamekw d’Opitciwan c. Sa Majesté la Reine — Décision sur l’inondation",
    "publisher": "Tribunal des revendications particulières du Canada",
    "url": "https://decisions.sct-trp.ca/sct/rod/en/181877/1/document.do",
    "locator": "Décision relative à la mise en eau du réservoir Gouin en 1918; contexte historique du barrage, inondation du village et effets sur les territoires utilisés par les Atikamekw. Texte en traduction anglaise officielle.",
    "verificationStatus": "verified"
  }
} as const satisfies Record<string, ReferenceSource>;

type SourceKey = keyof typeof SOURCES;
const CHAPTERS = [
  {
    "key": "reperes",
    "title": "1. Situer la deuxième phase d’industrialisation",
    "purpose": "Définir les transformations et leurs limites chronologiques.",
    "paragraphs": [
      {
        "text": "Dans le programme, la deuxième phase d’industrialisation appartient à la période 1896-1945. Ce cadre permet d’étudier l’essor d’industries fondées sur les ressources naturelles, la concentration des entreprises et l’évolution du financement. Il comprend aussi deux guerres mondiales et une grave dépression : l’économie ne connaît donc pas une croissance continue.",
        "sources": [
          "programme",
          "commerce"
        ],
        "kind": "fact"
      },
      {
        "text": "L’année 1896 sert de repère pédagogique, et non de date à laquelle toutes les techniques changent. Des manufactures, des banques et des réseaux de transport existent déjà. La nouvelle phase transforme et élargit cet ensemble; les industries du textile, de l’alimentation ou de la métallurgie continuent d’occuper des travailleurs.",
        "sources": [
          "programme",
          "manufactures"
        ],
        "kind": "nuance"
      },
      {
        "text": "Pour expliquer cette industrialisation, il faut relier plusieurs conditions : des ressources accessibles, une source d’énergie, des équipements, du capital, des travailleurs et des débouchés. La présence d’une forêt ou d’une rivière ne suffit pas, à elle seule, à expliquer l’installation d’une usine. Le complexe de Shawinigan montre concrètement leur combinaison.",
        "sources": [
          "aluminium",
          "hydroelectricite"
        ],
        "kind": "interpretation"
      }
    ]
  },
  {
    "key": "ressources",
    "title": "2. Les ressources naturelles et les régions industrielles",
    "purpose": "Relier les ressources, l’énergie et l’implantation régionale des activités.",
    "paragraphs": [
      {
        "text": "Les cours d’eau québécois permettent de produire de l’hydroélectricité. Cette énergie alimente des activités qui en consomment beaucoup, notamment les pâtes et papiers, l’aluminium et les produits chimiques. La Shawinigan Water and Power Company, créée en 1898 avec des promoteurs américains, cherche à attirer ces industries en Mauricie.",
        "sources": [
          "hydroelectricite"
        ],
        "kind": "fact"
      },
      {
        "text": "L’aluminerie de Shawinigan commence à produire en 1901. Son implantation répond à la disponibilité d’électricité, et non à la découverte de bauxite au Québec. La fabrication de l’aluminium transforme une matière première acheminée de l’extérieur : il faut distinguer l’endroit où le minerai est extrait et celui où le métal est produit.",
        "sources": [
          "aluminium",
          "bauxite"
        ],
        "kind": "fact"
      },
      {
        "text": "Au Saguenay–Lac-Saint-Jean, l’implantation d’Arvida en 1926 accompagne un vaste complexe de production d’aluminium. Alcoa fait aménager une ville destinée aux travailleurs. Cet exemple montre que l’investissement industriel transforme aussi l’habitat et l’organisation du territoire, en créant une ville fortement liée à une entreprise et à un secteur.",
        "sources": [
          "arvida"
        ],
        "kind": "fact"
      },
      {
        "text": "L’exploitation forestière fournit du bois aux usines de pâte et de papier. Au début du XXe siècle, sir William Price développe cette production dans la région du Saguenay, notamment à Kénogami. La fabrication de papier donne une nouvelle orientation à une industrie auparavant fortement associée au bois d’œuvre; le sciage ne disparaît cependant pas.",
        "sources": [
          "papier"
        ],
        "kind": "fact"
      },
      {
        "text": "L’exploitation minière se développe notamment en Abitibi. À Noranda, l’extraction du minerai, sa concentration et la fonderie sont réunies dans un ensemble industriel. L’arrivée du chemin de fer à Rouyn en 1926 facilite les travaux; la première coulée de cuivre à la fonderie Horne a lieu le 17 décembre 1927.",
        "sources": [
          "mines"
        ],
        "kind": "fact"
      },
      {
        "text": "L’aménagement industriel n’apporte pas les mêmes effets à tous. En 1918, la mise en eau du réservoir Gouin inonde le village d’Opitciwan et affecte des espaces utilisés par les Atikamekw. Un réservoir qui régularise les débits pour les installations en aval peut donc aussi entraîner des pertes territoriales et perturber des modes de vie.",
        "sources": [
          "opitciwan"
        ],
        "kind": "nuance"
      }
    ]
  },
  {
    "key": "production",
    "title": "3. La production manufacturière et domestique",
    "purpose": "Distinguer les lieux, les finalités et la coexistence des formes de production.",
    "paragraphs": [
      {
        "text": "La production manufacturière transforme des matières en biens dans des établissements où sont réunis travailleurs et équipements. Montréal demeure un centre industriel diversifié. Le corridor du canal de Lachine rassemble, durant son plein essor de 1880 à 1940, des entreprises de différents secteurs qui utilisent les infrastructures de transport pour recevoir et expédier des marchandises.",
        "sources": [
          "manufactures"
        ],
        "kind": "fact"
      },
      {
        "text": "Une industrie nouvelle ne remplace pas instantanément les anciennes. L’étude d’un secteur moderne comme l’aluminium ne permet pas de conclure que toutes les usines québécoises fabriquent des produits semblables, emploient les mêmes procédés ou disposent des mêmes moyens financiers. La diversité des établissements montréalais et des complexes régionaux doit rester visible.",
        "sources": [
          "manufactures",
          "aluminium"
        ],
        "kind": "nuance"
      },
      {
        "text": "La production domestique désigne ici des biens fabriqués dans le cadre du ménage, notamment des textiles. Elle peut répondre aux besoins de la famille et, selon les situations, fournir des produits vendus ou échangés. L’étude de Lamontagne et Harvey montre qu’elle persiste au Québec pendant les premières décennies du XXe siècle, avec de fortes différences régionales.",
        "sources": [
          "textiles"
        ],
        "kind": "fact"
      },
      {
        "text": "Le développement industriel modifie les tâches domestiques sans toutes les supprimer. Un ménage peut acheter du tissu ou faire exécuter une opération à l’extérieur tout en continuant à coudre, tricoter ou tisser. Production domestique et achat de biens manufacturés peuvent ainsi coexister; il serait inexact d’opposer deux mondes entièrement séparés.",
        "sources": [
          "textiles"
        ],
        "kind": "nuance"
      },
      {
        "text": "Il existe également un travail rémunéré à domicile dans la confection. Des donneurs d’ouvrage confient certaines opérations à des sous-traitants ou à des couturières payées à la pièce. Travailler chez soi ne signifie donc pas nécessairement produire pour sa propre consommation : ce travail peut appartenir à une chaîne commerciale organisée par une entreprise.",
        "sources": [
          "confection"
        ],
        "kind": "fact"
      }
    ]
  },
  {
    "key": "guerre",
    "title": "4. L’industrie de guerre",
    "purpose": "Expliquer comment les commandes militaires transforment la production et sa coordination.",
    "paragraphs": [
      {
        "text": "La guerre de 1914 ne provoque pas immédiatement la prospérité : son déclenchement aggrave d’abord les difficultés de certaines entreprises. Les commandes d’obus, d’équipement et de fournitures finissent toutefois par soutenir l’expansion de la production et de l’emploi. Le lien causal passe par la demande militaire et les contrats qui permettent d’y répondre.",
        "sources": [
          "guerre1914"
        ],
        "kind": "fact"
      },
      {
        "text": "En 1915, la Commission impériale des munitions remplace le comité chargé des obus. Dirigée par Joseph Flavelle, elle relève du gouvernement britannique et coordonne une production effectuée au Canada. Cette distinction évite de présenter l’ensemble comme un ministère canadien ou de confondre la situation de 1915 avec celle de 1940.",
        "sources": [
          "guerre1914"
        ],
        "kind": "fact"
      },
      {
        "text": "Pendant la Seconde Guerre mondiale, le Canada développe de nouveau la fabrication d’armements, de véhicules, d’avions et d’autres fournitures. Les commandes alliées favorisent l’agrandissement des installations et la mobilisation de travailleurs. Des femmes entrent dans des emplois industriels indispensables à cette production; cela ne signifie pas qu’elles n’exerçaient aucun travail rémunéré avant le conflit.",
        "sources": [
          "materiel",
          "confection"
        ],
        "kind": "fact"
      },
      {
        "text": "Le ministère des Munitions et des Approvisionnements est créé en 1940 sous la direction de C. D. Howe. Le gouvernement encadre la production et, à partir de 1941, impose des contrôles importants sur les prix et les salaires. La priorité donnée aux besoins militaires s’accompagne de restrictions et de pénuries pour les consommateurs.",
        "sources": [
          "guerre1939"
        ],
        "kind": "fact"
      },
      {
        "text": "L’industrie de guerre concerne la fabrication et l’approvisionnement, tandis que la conscription concerne le recrutement militaire. Les impôts et les emprunts contribuent au financement public, mais acheter une obligation ne revient pas à fabriquer des munitions. Ces actions peuvent participer au même effort sans être des activités identiques.",
        "sources": [
          "guerre1914",
          "guerre1939"
        ],
        "kind": "nuance"
      }
    ]
  },
  {
    "key": "monopole",
    "title": "5. Le capitalisme de monopole",
    "purpose": "Définir la concentration et distinguer monopole, oligopole et intégration.",
    "paragraphs": [
      {
        "text": "La concentration des entreprises se produit lorsque des sociétés grossissent, fusionnent ou achètent des concurrents. Dans l’électricité, plusieurs entreprises québécoises finissent par former de puissants ensembles régionaux. La Montreal Light, Heat and Power impose sa domination dans la région montréalaise; la Shawinigan Water and Power élargit ses activités en Mauricie.",
        "sources": [
          "hydroelectricite"
        ],
        "kind": "fact"
      },
      {
        "text": "Un monopole correspond à la domination d’un marché par une seule entreprise; un oligopole, à sa domination par un petit nombre. Le capitalisme de monopole désigne ici une tendance à la concentration du pouvoir économique. Cela ne signifie pas qu’une entreprise possède toute l’économie québécoise ou qu’il ne reste plus de petits producteurs.",
        "sources": [
          "hydroelectricite",
          "manufactures"
        ],
        "kind": "interpretation"
      },
      {
        "text": "L’intégration verticale réunit des étapes complémentaires, par exemple l’extraction d’un minerai, sa concentration et sa transformation en métal, comme à Noranda. L’intégration horizontale rapproche des entreprises d’une même activité. Ces notions aident à expliquer l’organisation des groupes; l’intégration ne constitue pas, à elle seule, la preuve d’un monopole.",
        "sources": [
          "mines",
          "hydroelectricite"
        ],
        "kind": "interpretation"
      },
      {
        "text": "Une entreprise peut être importante dans une région sans être l’unique productrice de son secteur au Canada. Une ville mono-industrielle comme Arvida se définit surtout par sa dépendance envers une activité dominante. Il faut donc préciser le territoire et le marché concernés avant d’affirmer qu’il existe un monopole.",
        "sources": [
          "arvida",
          "hydroelectricite"
        ],
        "kind": "nuance"
      }
    ]
  },
  {
    "key": "investissements",
    "title": "6. Les investissements étrangers",
    "purpose": "Expliquer l’origine des capitaux et la distinguer des marchés de vente.",
    "paragraphs": [
      {
        "text": "Construire des usines et des infrastructures exige des capitaux. Au début du XXe siècle, le Royaume-Uni est encore le principal fournisseur de capitaux étrangers au Canada, surtout sous forme d’obligations. Les investissements américains progressent et prennent davantage la forme d’investissements directs dans des entreprises.",
        "sources": [
          "investissements"
        ],
        "kind": "fact"
      },
      {
        "text": "Selon les séries historiques de Statistique Canada, le total des investissements américains dépasse celui des investissements britanniques à partir de 1922. Ce repère concerne l’ensemble du Canada. Il ne mesure ni la nationalité de chaque propriétaire québécois ni la destination de toutes les marchandises produites au Québec.",
        "sources": [
          "investissements"
        ],
        "kind": "fact"
      },
      {
        "text": "Une obligation représente une somme prêtée avec un engagement de remboursement; une participation en actions peut donner un pouvoir dans l’entreprise. L’investissement direct se distingue ainsi d’un simple prêt financier. Recevoir des capitaux, vendre un produit à l’étranger et importer une machine sont trois opérations différentes, même si elles peuvent être liées.",
        "sources": [
          "investissements"
        ],
        "kind": "interpretation"
      },
      {
        "text": "Le financement extérieur peut fournir des équipements et accélérer des projets, tout en plaçant une partie des décisions et des profits sous le contrôle d’intérêts extérieurs. Arvida, fondée par Alcoa, permet d’étudier cette présence concrètement. Il faut cependant vérifier chaque entreprise : tous les grands établissements ne sont pas automatiquement américains.",
        "sources": [
          "arvida",
          "investissements"
        ],
        "kind": "nuance"
      }
    ]
  },
  {
    "key": "etat",
    "title": "7. Le rôle de l’État",
    "purpose": "Montrer comment les pouvoirs publics orientent l’activité privée et élargissent leur intervention.",
    "paragraphs": [
      {
        "text": "L’État ne se limite pas à regarder agir les entreprises. Il encadre l’accès aux ressources publiques et peut choisir les conditions auxquelles elles sont exploitées. Sous Lomer Gouin, le gouvernement québécois agit notamment sur les droits de coupe et les modalités d’utilisation des chutes d’eau, tout en favorisant le développement économique.",
        "sources": [
          "gouin"
        ],
        "kind": "fact"
      },
      {
        "text": "En 1910, Québec interdit l’exportation du bois à pâte non transformé provenant des terres de la Couronne afin de favoriser sa transformation au pays. La mesure vise une ressource et une provenance précises. Elle ne correspond ni à une interdiction de tout commerce du bois ni à une nationalisation des papetières.",
        "sources": [
          "gouin"
        ],
        "kind": "fact"
      },
      {
        "text": "Les guerres accentuent l’intervention du gouvernement fédéral par les commandes, la coordination des fabrications et le financement. L’initiative privée conserve une place, mais les priorités militaires orientent davantage l’emploi des ressources. Décrire le libéralisme économique de la période ne revient donc pas à affirmer que l’État n’intervient jamais.",
        "sources": [
          "guerre1914",
          "guerre1939"
        ],
        "kind": "interpretation"
      },
      {
        "text": "Le 14 avril 1944, le gouvernement québécois d’Adélard Godbout crée la Commission hydroélectrique de Québec, appelée Hydro-Québec, et exproprie Montreal Light, Heat and Power. Une entreprise publique reprend les activités visées. Cette première nationalisation ne place pas encore sous contrôle public l’ensemble des compagnies d’électricité de la province.",
        "sources": [
          "hydro1944"
        ],
        "kind": "fact"
      },
      {
        "text": "Il faut distinguer le gouvernement fédéral, qui organise notamment la production de guerre, et le gouvernement québécois, qui intervient dans les ressources et l’électricité. Il faut aussi distinguer une réglementation, une commande publique et la propriété publique : ce sont des moyens d’action différents, à identifier à partir du document étudié.",
        "sources": [
          "gouin",
          "guerre1939",
          "hydro1944"
        ],
        "kind": "nuance"
      }
    ]
  },
  {
    "key": "echanges",
    "title": "8. Les échanges commerciaux et la vulnérabilité aux marchés",
    "purpose": "Relier les débouchés, les exportations et les fluctuations de l’activité.",
    "paragraphs": [
      {
        "text": "Les usines produisent pour des acheteurs situés au Canada et à l’étranger. Le transport relie les établissements, les fournisseurs et les marchés. Montréal conserve un rôle majeur dans ces circulations; les installations du canal de Lachine permettent de recevoir des matières et d’expédier des produits pendant la période étudiée.",
        "sources": [
          "manufactures"
        ],
        "kind": "fact"
      },
      {
        "text": "Les États-Unis et le Royaume-Uni sont deux partenaires importants du commerce canadien. Leur poids varie selon les années et les produits. Les tableaux de destination des exportations ne doivent pas être confondus avec les tableaux d’origine des capitaux : un investisseur américain n’implique pas que chaque produit de son entreprise est vendu aux États-Unis.",
        "sources": [
          "partenaires",
          "investissements"
        ],
        "kind": "fact"
      },
      {
        "text": "Les pâtes et papiers, les métaux et d’autres ressources transformées prennent une place importante dans les exportations canadiennes, aux côtés de produits agricoles comme le blé. L’industrie québécoise participe à cette évolution, notamment par le papier et l’aluminium. L’extraction d’une ressource et sa transformation industrielle constituent cependant des étapes distinctes.",
        "sources": [
          "commerce",
          "papier",
          "aluminium"
        ],
        "kind": "fact"
      },
      {
        "text": "Les débouchés extérieurs soutiennent l’expansion, mais rendent aussi des entreprises sensibles à une baisse des commandes. Au début des années 1930, les prix et les échanges reculent fortement; la production de pâte et de papier diminue avant de reprendre. Les commandes de guerre favorisent ensuite d’autres expansions. La crise n’abolit donc pas l’industrie et la reprise n’est pas uniforme.",
        "sources": [
          "commerce",
          "guerre1939"
        ],
        "kind": "interpretation"
      },
      {
        "text": "Pour expliquer une implantation industrielle ou une variation de production, une réponse doit établir un mécanisme : une demande entraîne des commandes, un investissement finance des équipements, ou une énergie disponible rend une production possible. La simple présence de deux faits dans la même période ne suffit pas à démontrer qu’ils ont un lien causal.",
        "sources": [
          "aluminium",
          "commerce"
        ],
        "kind": "nuance"
      }
    ]
  }
] as const;

const sections = CHAPTERS.map(chapter => ({
  id: `${PREFIX}:${chapter.key}`, title: chapter.title, purpose: chapter.purpose,
  paragraphs: chapter.paragraphs.map((paragraph, index): HistoricalClaim => ({
    id: `${PREFIX}:${chapter.key}:${index + 1}`, text: paragraph.text,
    claimKind: paragraph.kind, sourceIds: paragraph.sources.map(key => SOURCES[key].id),
  })),
}));
const sourceIds = (...keys: SourceKey[]) => keys.map(key => SOURCES[key].id);
const precisions = [
  {
    "label": "Ressources naturelles",
    "chapters": [
      "reperes",
      "ressources"
    ]
  },
  {
    "label": "Production manufacturière et domestique",
    "chapters": [
      "production"
    ]
  },
  {
    "label": "Industrie de guerre",
    "chapters": [
      "guerre"
    ]
  },
  {
    "label": "Capitalisme de monopole",
    "chapters": [
      "monopole"
    ]
  },
  {
    "label": "Investissements étrangers",
    "chapters": [
      "investissements"
    ]
  },
  {
    "label": "Rôle de l’État",
    "chapters": [
      "etat"
    ]
  },
  {
    "label": "Échanges commerciaux",
    "chapters": [
      "echanges"
    ]
  }
] as const;

export const SECOND_INDUSTRIALIZATION_HISTORICAL_RECORD: HistoricalRecord = {
  schemaVersion: 1, id: `historical-record:${NOTION}`, knowledgeHeadingId: NOTION,
  status: "ready-for-review",
  title: "Dossier historique — Deuxième phase d’industrialisation",
  scope: "Le Québec dans l’économie canadienne et nord-atlantique, 1896-1945; les sept précisions du programme.",
  manual: {
    title: "La deuxième phase d’industrialisation au Québec, 1896-1945",
    audience: "internal-pedagogical-reference",
    purpose: "Fournir une synthèse originale et sourcée aux enseignants et à l’accompagnement de Socrato : relier les ressources, la production, les capitaux, l’État et les marchés sans ajouter d’exigence étrangère à la question.",
    editorialMethod: "Synthèse originale du programme et de sources gouvernementales, muséales et universitaires, sans reprise des documents du RÉCIT. Chaque paragraphe est référencé. Les faits, interprétations et nuances sont distingués; les données canadiennes ne sont pas présentées comme des statistiques exclusivement québécoises.",
    scopeBoundary: "Le cadre du programme est 1896-1945 : l’essor s’amorce avant 1896 et se poursuit au-delà de 1945, sans rupture technique instantanée. La première industrialisation sert seulement de comparaison. Les conflits militaires, les conditions urbaines, les migrations, le syndicalisme et les luttes des femmes conservent leurs monographies propres. La dépression est traitée pour ses effets sur la production et les échanges. La nationalisation générale de 1963 et les grands projets hydroélectriques d’après-guerre sont hors période.",
    sections,
  },
  knowledgePrecisions: precisions.map((precision, index) => {
    const linked = sections.filter(section => precision.chapters.some(key => section.id === `${PREFIX}:${key}`));
    return { id: `${PREFIX}:precision:${index + 1}`, officialOrder: index + 1, officialLabel: precision.label,
      text: linked.map(section => section.purpose).join(" "), coverageStatus: "complete",
      linkedStatementIds: linked.flatMap(section => section.paragraphs.map(p => p.id)),
      sourceIds: [...new Set([SOURCES.programme.id, ...linked.flatMap(section => section.paragraphs.flatMap(p => p.sourceIds))])],
    };
  }),
  narrative: [
    { id: `${PREFIX}:synthese:1`, text: "L’électricité, la forêt et les ressources minières soutiennent le développement de complexes régionaux, dont Shawinigan, Arvida et Noranda.", claimKind: "fact", sourceIds: sourceIds("hydroelectricite", "arvida", "mines") },
    { id: `${PREFIX}:synthese:2`, text: "L’essor manufacturier et la concentration des capitaux coexistent avec de petits établissements et une production domestique persistante.", claimKind: "nuance", sourceIds: sourceIds("manufactures", "textiles", "hydroelectricite") },
    { id: `${PREFIX}:synthese:3`, text: "Les guerres, les investissements et les marchés modifient les débouchés et l’intervention publique; la trajectoire de 1896-1945 n’est pas une croissance ininterrompue.", claimKind: "interpretation", sourceIds: sourceIds("guerre1914", "guerre1939", "commerce", "investissements") },
  ],
  chronologicalMarkers: [
  {
    "id": "mono:deuxieme-phase-d-industrialisation:date:1",
    "dateLabel": "1898",
    "sortYear": 1898,
    "text": "Création de Shawinigan Water and Power.",
    "sourceIds": [
      "mono-industrialisation-2:source:hydroelectricite"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:date:2",
    "dateLabel": "1901",
    "sortYear": 1901,
    "text": "Début de la production d’aluminium à Shawinigan.",
    "sourceIds": [
      "mono-industrialisation-2:source:aluminium"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:date:3",
    "dateLabel": "1910",
    "sortYear": 1910,
    "text": "Embargo québécois sur le bois à pâte non transformé provenant des terres de la Couronne.",
    "sourceIds": [
      "mono-industrialisation-2:source:gouin"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:date:4",
    "dateLabel": "1915",
    "sortYear": 1915,
    "text": "La Commission impériale des munitions coordonne les fabrications au Canada.",
    "sourceIds": [
      "mono-industrialisation-2:source:guerre1914"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:date:5",
    "dateLabel": "1918",
    "sortYear": 1918,
    "text": "Mise en eau du réservoir Gouin et inondation d’Opitciwan.",
    "sourceIds": [
      "mono-industrialisation-2:source:opitciwan"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:date:6",
    "dateLabel": "1922",
    "sortYear": 1922,
    "text": "Les investissements américains totaux dépassent les investissements britanniques au Canada.",
    "sourceIds": [
      "mono-industrialisation-2:source:investissements"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:date:7",
    "dateLabel": "1926",
    "sortYear": 1926,
    "text": "Fondation de la ville industrielle d’Arvida.",
    "sourceIds": [
      "mono-industrialisation-2:source:arvida"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:date:8",
    "dateLabel": "17 décembre 1927",
    "sortYear": 1927,
    "text": "Première coulée de cuivre à la fonderie Horne.",
    "sourceIds": [
      "mono-industrialisation-2:source:mines"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:date:9",
    "dateLabel": "1929-années 1930",
    "sortYear": 1929,
    "text": "La dépression entraîne une contraction des prix et des échanges.",
    "sourceIds": [
      "mono-industrialisation-2:source:commerce"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:date:10",
    "dateLabel": "1940",
    "sortYear": 1940,
    "text": "Création du ministère des Munitions et des Approvisionnements.",
    "sourceIds": [
      "mono-industrialisation-2:source:guerre1939"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:date:11",
    "dateLabel": "14 avril 1944",
    "sortYear": 1944,
    "text": "Création d’Hydro-Québec et expropriation de Montreal Light, Heat and Power.",
    "sourceIds": [
      "mono-industrialisation-2:source:hydro1944"
    ]
  }
],
  actors: [
  {
    "id": "mono:deuxieme-phase-d-industrialisation:acteur:1",
    "name": "Shawinigan Water and Power",
    "actorType": "institution",
    "text": "Entreprise privée qui combine production d’électricité et attraction d’industries énergivores.",
    "sourceIds": [
      "mono-industrialisation-2:source:hydroelectricite"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:acteur:2",
    "name": "Alcoa",
    "actorType": "institution",
    "text": "Entreprise américaine à l’origine du projet industriel et urbain d’Arvida.",
    "sourceIds": [
      "mono-industrialisation-2:source:arvida"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:acteur:3",
    "name": "Sir William Price",
    "actorType": "person",
    "text": "Industriel actif dans les pâtes et papiers au Saguenay, distinct de son grand-père du même nom.",
    "sourceIds": [
      "mono-industrialisation-2:source:papier"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:acteur:4",
    "name": "Noranda Mines",
    "actorType": "institution",
    "text": "Société qui développe le complexe minier et métallurgique de Noranda.",
    "sourceIds": [
      "mono-industrialisation-2:source:mines"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:acteur:5",
    "name": "Travailleurs et travailleuses",
    "actorType": "group",
    "text": "Main-d’œuvre des usines, des ateliers et de la production à domicile; les situations varient selon les secteurs.",
    "sourceIds": [
      "mono-industrialisation-2:source:confection"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:acteur:6",
    "name": "Atikamekw d’Opitciwan",
    "actorType": "group",
    "text": "Communauté touchée par l’inondation liée au réservoir Gouin en 1918.",
    "sourceIds": [
      "mono-industrialisation-2:source:opitciwan"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:acteur:7",
    "name": "Lomer Gouin",
    "actorType": "person",
    "text": "Premier ministre québécois qui encadre la mise en valeur des ressources.",
    "sourceIds": [
      "mono-industrialisation-2:source:gouin"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:acteur:8",
    "name": "Adélard Godbout",
    "actorType": "person",
    "text": "Premier ministre québécois lors de la création d’Hydro-Québec en 1944.",
    "sourceIds": [
      "mono-industrialisation-2:source:hydro1944"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:acteur:9",
    "name": "C. D. Howe",
    "actorType": "person",
    "text": "Ministre fédéral chargé des Munitions et des Approvisionnements à partir de 1940.",
    "sourceIds": [
      "mono-industrialisation-2:source:guerre1939"
    ]
  }
],
  territories: [
  {
    "id": "mono:deuxieme-phase-d-industrialisation:territoire:1",
    "text": "Montréal et le canal de Lachine : centre manufacturier et corridor de transport.",
    "sourceIds": [
      "mono-industrialisation-2:source:manufactures"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:territoire:2",
    "text": "Mauricie : hydroélectricité, industries énergivores et aménagement du Saint-Maurice.",
    "sourceIds": [
      "mono-industrialisation-2:source:hydroelectricite"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:territoire:3",
    "text": "Saguenay–Lac-Saint-Jean : pâtes et papiers et complexe aluminier d’Arvida.",
    "sourceIds": [
      "mono-industrialisation-2:source:arvida"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:territoire:4",
    "text": "Abitibi : extraction et transformation de minerais, notamment à Noranda.",
    "sourceIds": [
      "mono-industrialisation-2:source:mines"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:territoire:5",
    "text": "Canada, Royaume-Uni et États-Unis : échanges et mouvements de capitaux à distinguer.",
    "sourceIds": [
      "mono-industrialisation-2:source:investissements"
    ]
  }
],
  relationships: [
  {
    "id": "mono:deuxieme-phase-d-industrialisation:lien:1",
    "relationshipType": "cause",
    "text": "Une alimentation électrique disponible favorise l’implantation d’une industrie énergivore.",
    "sourceIds": [
      "mono-industrialisation-2:source:aluminium"
    ],
    "relatedKnowledgeHeadingIds": [
      "premiere-phase-d-industrialisation"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:lien:2",
    "relationshipType": "consequence",
    "text": "Une usine peut entraîner la construction d’une ville liée à son activité.",
    "sourceIds": [
      "mono-industrialisation-2:source:arvida"
    ],
    "relatedKnowledgeHeadingIds": [
      "milieux-urbains"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:lien:3",
    "relationshipType": "continuity",
    "text": "La production domestique persiste malgré l’expansion des biens manufacturés.",
    "sourceIds": [
      "mono-industrialisation-2:source:textiles"
    ],
    "relatedKnowledgeHeadingIds": [
      "role-des-femmes"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:lien:4",
    "relationshipType": "change",
    "text": "Les commandes de guerre renforcent la coordination publique de la production.",
    "sourceIds": [
      "mono-industrialisation-2:source:guerre1914",
      "mono-industrialisation-2:source:guerre1939"
    ],
    "relatedKnowledgeHeadingIds": [
      "premiere-guerre-mondiale",
      "seconde-guerre-mondiale"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:lien:5",
    "relationshipType": "connection",
    "text": "Une contraction des débouchés extérieurs peut freiner une industrie exportatrice.",
    "sourceIds": [
      "mono-industrialisation-2:source:commerce"
    ],
    "relatedKnowledgeHeadingIds": [
      "grande-depression"
    ]
  }
],
  vocabulary: [
  {
    "id": "mono:deuxieme-phase-d-industrialisation:mot:1",
    "term": "Hydroélectricité",
    "text": "Électricité obtenue en utilisant l’énergie de l’eau.",
    "sourceIds": [
      "mono-industrialisation-2:source:hydroelectricite"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:mot:2",
    "term": "Manufacture",
    "text": "Établissement où des travailleurs et des équipements transforment des matières en biens.",
    "sourceIds": [
      "mono-industrialisation-2:source:manufactures"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:mot:3",
    "term": "Production domestique",
    "text": "Fabrication dans le cadre du ménage, pour ses besoins ou pour certains débouchés.",
    "sourceIds": [
      "mono-industrialisation-2:source:textiles"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:mot:4",
    "term": "Sous-traitance",
    "text": "Opérations confiées par une entreprise à un autre producteur, parfois à domicile.",
    "sourceIds": [
      "mono-industrialisation-2:source:confection"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:mot:5",
    "term": "Monopole",
    "text": "Domination d’un marché défini par une seule entreprise.",
    "sourceIds": [
      "mono-industrialisation-2:source:hydroelectricite"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:mot:6",
    "term": "Oligopole",
    "text": "Domination d’un marché défini par un petit nombre d’entreprises.",
    "sourceIds": [
      "mono-industrialisation-2:source:hydroelectricite"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:mot:7",
    "term": "Intégration verticale",
    "text": "Regroupement d’étapes successives d’une production.",
    "sourceIds": [
      "mono-industrialisation-2:source:mines"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:mot:8",
    "term": "Investissement direct",
    "text": "Placement donnant un intérêt durable dans une entreprise et un pouvoir sur son activité.",
    "sourceIds": [
      "mono-industrialisation-2:source:investissements"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:mot:9",
    "term": "Obligation",
    "text": "Titre correspondant à un prêt assorti d’un engagement de remboursement.",
    "sourceIds": [
      "mono-industrialisation-2:source:investissements"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:mot:10",
    "term": "Exportation",
    "text": "Vente à l’étranger d’un bien produit dans le pays.",
    "sourceIds": [
      "mono-industrialisation-2:source:partenaires"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:mot:11",
    "term": "Nationalisation",
    "text": "Transfert d’une entreprise ou d’activités privées à la propriété publique.",
    "sourceIds": [
      "mono-industrialisation-2:source:hydro1944"
    ]
  }
],
  misconceptions: [
  {
    "id": "mono:deuxieme-phase-d-industrialisation:confusion:1",
    "misconception": "Tout commence en 1896.",
    "text": "1896 est un repère de programme; des industries et des techniques existent auparavant.",
    "sourceIds": [
      "mono-industrialisation-2:source:manufactures"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:confusion:2",
    "misconception": "Le Québec possède la bauxite nécessaire à ses alumineries.",
    "text": "La disponibilité d’électricité explique leur implantation; la matière première est acheminée de l’extérieur.",
    "sourceIds": [
      "mono-industrialisation-2:source:aluminium",
      "mono-industrialisation-2:source:bauxite"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:confusion:3",
    "misconception": "Toutes les entreprises deviennent américaines.",
    "text": "L’origine des capitaux doit être vérifiée pour l’entreprise et l’année concernées.",
    "sourceIds": [
      "mono-industrialisation-2:source:investissements"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:confusion:4",
    "misconception": "La production domestique est la domesticité.",
    "text": "La fabrication de biens dans le ménage se distingue d’un emploi de service domestique.",
    "sourceIds": [
      "mono-industrialisation-2:source:textiles"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:confusion:5",
    "misconception": "L’État n’intervient pas dans une économie libérale.",
    "text": "L’action publique existe avant les guerres et s’élargit selon les circonstances.",
    "sourceIds": [
      "mono-industrialisation-2:source:gouin"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:confusion:6",
    "misconception": "1944 correspond à la nationalisation de toutes les compagnies d’électricité.",
    "text": "L’expropriation vise Montreal Light, Heat and Power; l’ensemble du secteur ne devient pas public en 1944.",
    "sourceIds": [
      "mono-industrialisation-2:source:hydro1944"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:confusion:7",
    "misconception": "Une obligation est un don au gouvernement.",
    "text": "Une obligation est un prêt; son achat se distingue d’un don sans remboursement.",
    "sourceIds": [
      "mono-industrialisation-2:source:guerre1914"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:confusion:8",
    "misconception": "Toutes les régions et tous les groupes profitent également des barrages.",
    "text": "L’inondation d’Opitciwan rappelle les pertes territoriales subies par les Atikamekw.",
    "sourceIds": [
      "mono-industrialisation-2:source:opitciwan"
    ]
  }
],
  expectedLearning: [
  {
    "id": "mono:deuxieme-phase-d-industrialisation:objectif:1",
    "text": "Relier une ressource et une source d’énergie à l’implantation d’une industrie dans une région.",
    "sourceIds": [
      "mono-industrialisation-2:source:programme"
    ],
    "origin": "socrato-editorial-derivation",
    "programBasis": "Précision du programme : Ressources naturelles; période 1896-1945.",
    "knowledgeFocus": [
      "Ressources naturelles"
    ],
    "operationIds": [
      "establish_facts",
      "relationships_between_facts",
      "causes_and_consequences"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:objectif:2",
    "text": "Distinguer la production manufacturière, la production domestique et la sous-traitance à domicile.",
    "sourceIds": [
      "mono-industrialisation-2:source:programme"
    ],
    "origin": "socrato-editorial-derivation",
    "programBasis": "Précision du programme : Production manufacturière et domestique; période 1896-1945.",
    "knowledgeFocus": [
      "Production manufacturière et domestique"
    ],
    "operationIds": [
      "establish_facts",
      "relationships_between_facts",
      "causes_and_consequences"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:objectif:3",
    "text": "Expliquer comment les commandes militaires modifient les fabrications et leur coordination.",
    "sourceIds": [
      "mono-industrialisation-2:source:programme"
    ],
    "origin": "socrato-editorial-derivation",
    "programBasis": "Précision du programme : Industrie de guerre; période 1896-1945.",
    "knowledgeFocus": [
      "Industrie de guerre"
    ],
    "operationIds": [
      "establish_facts",
      "relationships_between_facts",
      "causes_and_consequences"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:objectif:4",
    "text": "Décrire une concentration d’entreprises en précisant le marché et le territoire concernés.",
    "sourceIds": [
      "mono-industrialisation-2:source:programme"
    ],
    "origin": "socrato-editorial-derivation",
    "programBasis": "Précision du programme : Capitalisme de monopole; période 1896-1945.",
    "knowledgeFocus": [
      "Capitalisme de monopole"
    ],
    "operationIds": [
      "establish_facts",
      "relationships_between_facts",
      "causes_and_consequences"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:objectif:5",
    "text": "Distinguer capitaux étrangers, investissements directs, prêts et destinations des exportations.",
    "sourceIds": [
      "mono-industrialisation-2:source:programme"
    ],
    "origin": "socrato-editorial-derivation",
    "programBasis": "Précision du programme : Investissements étrangers; période 1896-1945.",
    "knowledgeFocus": [
      "Investissements étrangers"
    ],
    "operationIds": [
      "establish_facts",
      "relationships_between_facts",
      "causes_and_consequences"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:objectif:6",
    "text": "Identifier un moyen d’intervention de l’État et en expliquer l’objectif dans son contexte.",
    "sourceIds": [
      "mono-industrialisation-2:source:programme"
    ],
    "origin": "socrato-editorial-derivation",
    "programBasis": "Précision du programme : Rôle de l’État; période 1896-1945.",
    "knowledgeFocus": [
      "Rôle de l’État"
    ],
    "operationIds": [
      "establish_facts",
      "relationships_between_facts",
      "causes_and_consequences"
    ]
  },
  {
    "id": "mono:deuxieme-phase-d-industrialisation:objectif:7",
    "text": "Établir un lien entre les débouchés commerciaux et une variation de l’activité industrielle.",
    "sourceIds": [
      "mono-industrialisation-2:source:programme"
    ],
    "origin": "socrato-editorial-derivation",
    "programBasis": "Précision du programme : Échanges commerciaux; période 1896-1945.",
    "knowledgeFocus": [
      "Échanges commerciaux"
    ],
    "operationIds": [
      "establish_facts",
      "relationships_between_facts",
      "causes_and_consequences"
    ]
  }
],
  sourceCatalog: Object.values(SOURCES),
  editorialNotes: "Rédaction originale du 8 décembre 2026. Les sept précisions officielles sont couvertes et liées aux paragraphes. Sources consultées et localisées; aucune approbation historique ou pédagogique humaine n’est présumée. Les définitions et objectifs pédagogiques sont des dérivations de Socrato, non des formulations obligatoires du Ministère. Aucun nouveau document d’évaluation ni aucune nouvelle question n’est ajouté par cette monographie.",
  version: null, approvedAt: null,
};
