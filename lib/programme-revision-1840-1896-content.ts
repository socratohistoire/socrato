// Original cloze revision, aligned with the PFEQ, printed pages 46-47 (PDF pages 50-51).
export type ProgrammeRevisionField = { id: string; answer: string; aliases: readonly string[]; explanation: string };
export type ProgrammeRevisionParagraph = { template: string; fields: readonly ProgrammeRevisionField[] };
export type ProgrammeRevisionSection = { title: string; precisionIds: readonly string[]; paragraphs: readonly ProgrammeRevisionParagraph[]; note?: string };
export type ProgrammeRevisionPage = { number: number; title: string; subtitle: string; notionIds: readonly string[]; sections: readonly ProgrammeRevisionSection[]; bank: readonly { id: string; label: string }[] };
export type ProgrammeRevisionNotion = { id: string; label: string; precisions: readonly string[] };
export const PROGRAMME_REVISION_SOURCE = { title: "Programme d’histoire du Québec et du Canada", url: "https://cdn-contenu.quebec.ca/cdn-contenu/education/pfeq/secondaire/programmes/PFEQ-histoire-quebec-canada-secondaire.pdf#page=50", locator: "Précision des connaissances, p. 46-47 du programme" };
export const PROGRAMME_REVISION_NOTIONS: readonly ProgrammeRevisionNotion[] = [
  {
    "id": "acte-union",
    "label": "Acte d’Union",
    "precisions": [
      "Contexte sociopolitique et économique",
      "Structure politique",
      "Dispositions administratives",
      "Territoire de la Province du Canada"
    ]
  },
  {
    "id": "economie-coloniale",
    "label": "Économie coloniale",
    "precisions": [
      "Adoption du libre-échange par le Royaume-Uni",
      "Traité de réciprocité avec les États-Unis"
    ]
  },
  {
    "id": "gouvernement-responsable",
    "label": "Gouvernement responsable",
    "precisions": [
      "Alliance des Réformistes",
      "Fonctionnement du gouvernement responsable",
      "Instabilité ministérielle"
    ]
  },
  {
    "id": "affaires-indiennes",
    "label": "Affaires indiennes",
    "precisions": [
      "Création des réserves indiennes au Bas-Canada",
      "Missions catholiques et protestantes",
      "Loi sur les Indiens"
    ]
  },
  {
    "id": "acte-amerique-nord-britannique",
    "label": "Acte de l’Amérique du Nord britannique",
    "precisions": [
      "Grande Coalition",
      "Conférences",
      "Structure du fédéralisme canadien",
      "Territoire du Dominion du Canada"
    ]
  },
  {
    "id": "relations-federales-provinciales",
    "label": "Relations fédérales-provinciales",
    "precisions": [
      "Champs de compétence",
      "Répartition des revenus",
      "Conférence interprovinciale",
      "Soulèvements des Métis",
      "Écoles catholiques hors Québec"
    ]
  },
  {
    "id": "politique-nationale",
    "label": "Politique nationale",
    "precisions": [
      "Crise économique de 1873",
      "Politique tarifaire",
      "Chemin de fer transcontinental du Canadien Pacifique",
      "Colonisation des terres de l’Ouest"
    ]
  },
  {
    "id": "migrations",
    "label": "Migrations",
    "precisions": [
      "Exode rural",
      "Émigration vers les États-Unis",
      "Ouverture de régions de colonisation",
      "Immigration transatlantique"
    ]
  },
  {
    "id": "role-des-femmes",
    "label": "Rôle des femmes",
    "precisions": [
      "Statuts juridique et politique",
      "Secteurs d’activité",
      "Communautés religieuses féminines",
      "Organisations féminines anglophones"
    ]
  },
  {
    "id": "presence-eglise-catholique",
    "label": "Présence de l’Église catholique",
    "precisions": [
      "Ultramontanisme",
      "Anticléricalisme",
      "Nationalisme de survivance",
      "Dualisme confessionnel des institutions sociales"
    ]
  },
  {
    "id": "manifestations-socioculturelles",
    "label": "Manifestations socioculturelles",
    "precisions": [
      "Œuvres patriotiques",
      "Émergence de la littérature féminine",
      "Enseignement supérieur"
    ]
  },
  {
    "id": "premiere-phase-industrialisation",
    "label": "Première phase d’industrialisation",
    "precisions": [
      "Capitalisme industriel",
      "Réseau de transport continental de l’est",
      "Secteurs de production",
      "Division du travail",
      "Conditions de vie et de travail des hommes, des femmes et des enfants",
      "Mouvement ouvrier",
      "Urbanisation"
    ]
  },
  {
    "id": "industrie-forestiere",
    "label": "Industrie forestière",
    "precisions": [
      "Régions d’exploitation",
      "Industrie du bois de sciage"
    ]
  },
  {
    "id": "exploitations-agricoles",
    "label": "Exploitations agricoles",
    "precisions": [
      "Production laitière",
      "Mécanisation",
      "Droits seigneuriaux"
    ]
  }
];

export const PROGRAMME_REVISION_PAGES: readonly ProgrammeRevisionPage[] = [
  {
    "number": 1,
    "title": "L’Acte d’Union : un nouveau cadre politique",
    "subtitle": "1840-1841 · Deux colonies réunies sous une même législature",
    "notionIds": [
      "acte-union"
    ],
    "sections": [
      {
        "title": "Un projet après les Rébellions",
        "precisionIds": [
          "acte-union:1"
        ],
        "paragraphs": [
          {
            "template": "Après les Rébellions, le [[p01-01]] recommande de réunir les deux colonies. Durham souhaite notamment l’[[p01-02]] des Canadiens français à la majorité anglophone.",
            "fields": [
              {
                "id": "p01-01",
                "answer": "rapport Durham",
                "aliases": [
                  "rapport de Durham"
                ],
                "explanation": "Le rapport de 1839 propose l’union politique et l’assimilation. Il recommande aussi le gouvernement responsable, qui n’est pas accordé immédiatement."
              },
              {
                "id": "p01-02",
                "answer": "assimilation",
                "aliases": [],
                "explanation": "Le rapport de 1839 propose l’union politique et l’assimilation. Il recommande aussi le gouvernement responsable, qui n’est pas accordé immédiatement."
              }
            ]
          },
          {
            "template": "La loi britannique de 1840, appelée [[p01-03]], entre en vigueur en 1841.",
            "fields": [
              {
                "id": "p01-03",
                "answer": "Acte d’Union",
                "aliases": [
                  "Acte d Union"
                ],
                "explanation": "L’Acte d’Union est adopté en 1840 et appliqué à partir de 1841."
              }
            ]
          }
        ]
      },
      {
        "title": "Un territoire et une représentation inégale",
        "precisionIds": [
          "acte-union:4",
          "acte-union:2"
        ],
        "paragraphs": [
          {
            "template": "Les anciennes colonies du [[p01-04]] et du [[p01-05]] sont réunies dans la [[p01-06]]. Elles deviennent couramment le Canada-Ouest et le Canada-Est.",
            "fields": [
              {
                "id": "p01-04",
                "answer": "Haut-Canada",
                "aliases": [],
                "explanation": "L’Union crée une colonie unique, mais les deux sections conservent notamment des traditions juridiques différentes."
              },
              {
                "id": "p01-05",
                "answer": "Bas-Canada",
                "aliases": [],
                "explanation": "L’Union crée une colonie unique, mais les deux sections conservent notamment des traditions juridiques différentes."
              },
              {
                "id": "p01-06",
                "answer": "Province du Canada",
                "aliases": [
                  "Canada-Uni",
                  "Canada Uni"
                ],
                "explanation": "L’Union crée une colonie unique, mais les deux sections conservent notamment des traditions juridiques différentes."
              }
            ]
          },
          {
            "template": "En 1841, chacune des deux sections élit [[p01-07]] à l’[[p01-08]], même si le Canada-Est est alors plus peuplé.",
            "fields": [
              {
                "id": "p01-07",
                "answer": "42 députés",
                "aliases": [
                  "42"
                ],
                "explanation": "L’égalité des sièges ne correspond pas à une représentation proportionnelle à la population."
              },
              {
                "id": "p01-08",
                "answer": "Assemblée législative",
                "aliases": [],
                "explanation": "L’égalité des sièges ne correspond pas à une représentation proportionnelle à la population."
              }
            ]
          }
        ]
      },
      {
        "title": "Des pouvoirs encore limités",
        "precisionIds": [
          "acte-union:2",
          "acte-union:3"
        ],
        "paragraphs": [
          {
            "template": "Le [[p01-09]] représente la Couronne. Le [[p01-10]] est nommé, alors que les députés de l’Assemblée sont élus par les électeurs admissibles.",
            "fields": [
              {
                "id": "p01-09",
                "answer": "gouverneur",
                "aliases": [],
                "explanation": "Avant 1848, le Conseil exécutif n’est pas tenu de conserver la confiance de l’Assemblée élue."
              },
              {
                "id": "p01-10",
                "answer": "Conseil législatif",
                "aliases": [],
                "explanation": "Avant 1848, le Conseil exécutif n’est pas tenu de conserver la confiance de l’Assemblée élue."
              }
            ]
          },
          {
            "template": "L’Union met en commun les [[p01-11]] des deux colonies. L’[[p01-12]] est imposé pour les documents parlementaires par la loi de 1840; cette restriction linguistique est levée en 1848.",
            "fields": [
              {
                "id": "p01-11",
                "answer": "dettes",
                "aliases": [],
                "explanation": "Le partage des dettes et les dispositions sur la langue suscitent des oppositions au Canada-Est."
              },
              {
                "id": "p01-12",
                "answer": "anglais",
                "aliases": [],
                "explanation": "Le partage des dettes et les dispositions sur la langue suscitent des oppositions au Canada-Est."
              }
            ]
          }
        ]
      }
    ],
    "bank": [
      {
        "id": "p01-07",
        "label": "42 députés"
      },
      {
        "id": "p01-03",
        "label": "Acte d’Union"
      },
      {
        "id": "p01-12",
        "label": "anglais"
      },
      {
        "id": "p01-08",
        "label": "Assemblée législative"
      },
      {
        "id": "p01-02",
        "label": "assimilation"
      },
      {
        "id": "p01-05",
        "label": "Bas-Canada"
      },
      {
        "id": "p01-10",
        "label": "Conseil législatif"
      },
      {
        "id": "p01-11",
        "label": "dettes"
      },
      {
        "id": "p01-09",
        "label": "gouverneur"
      },
      {
        "id": "p01-04",
        "label": "Haut-Canada"
      },
      {
        "id": "p01-06",
        "label": "Province du Canada"
      },
      {
        "id": "p01-01",
        "label": "rapport Durham"
      }
    ]
  },
  {
    "number": 2,
    "title": "L’économie coloniale et les marchés",
    "subtitle": "Des préférences britanniques à la recherche de nouveaux débouchés",
    "notionIds": [
      "economie-coloniale"
    ],
    "sections": [
      {
        "title": "Le changement de politique britannique",
        "precisionIds": [
          "economie-coloniale:1"
        ],
        "paragraphs": [
          {
            "template": "Le [[p02-01]] accorde d’abord des [[p02-02]] à certains produits de ses colonies : ceux-ci bénéficient d’un avantage sur les produits étrangers.",
            "fields": [
              {
                "id": "p02-01",
                "answer": "Royaume-Uni",
                "aliases": [
                  "Grande-Bretagne"
                ],
                "explanation": "Les préférences impériales favorisent notamment le commerce colonial du bois et des céréales."
              },
              {
                "id": "p02-02",
                "answer": "tarifs préférentiels",
                "aliases": [],
                "explanation": "Les préférences impériales favorisent notamment le commerce colonial du bois et des céréales."
              }
            ]
          },
          {
            "template": "Cette protection de certaines productions relève du [[p02-03]]. Au milieu du siècle, le Royaume-Uni s’oriente plutôt vers le [[p02-04]].",
            "fields": [
              {
                "id": "p02-03",
                "answer": "protectionnisme",
                "aliases": [],
                "explanation": "Le libre-échange réduit les obstacles au commerce. Le recul des préférences pousse les marchands coloniaux à chercher d’autres marchés."
              },
              {
                "id": "p02-04",
                "answer": "libre-échange",
                "aliases": [],
                "explanation": "Le libre-échange réduit les obstacles au commerce. Le recul des préférences pousse les marchands coloniaux à chercher d’autres marchés."
              }
            ]
          }
        ]
      },
      {
        "title": "Une entente commerciale en 1854",
        "precisionIds": [
          "economie-coloniale:2"
        ],
        "paragraphs": [
          {
            "template": "En 1854, le [[p02-05]] établit une entente entre les colonies britanniques d’Amérique du Nord et les [[p02-06]].",
            "fields": [
              {
                "id": "p02-05",
                "answer": "traité de réciprocité",
                "aliases": [
                  "traité de réciprocité de 1854"
                ],
                "explanation": "L’entente facilite les échanges entre les deux espaces économiques."
              },
              {
                "id": "p02-06",
                "answer": "États-Unis",
                "aliases": [
                  "Etats-Unis"
                ],
                "explanation": "L’entente facilite les échanges entre les deux espaces économiques."
              }
            ]
          },
          {
            "template": "Le traité concerne notamment les [[p02-07]], comme le bois, les céréales et le poisson. Il facilite l’accès au [[p02-08]].",
            "fields": [
              {
                "id": "p02-07",
                "answer": "produits naturels",
                "aliases": [],
                "explanation": "La réciprocité ne supprime pas tous les droits sur tous les produits, notamment les produits manufacturés."
              },
              {
                "id": "p02-08",
                "answer": "marché américain",
                "aliases": [],
                "explanation": "La réciprocité ne supprime pas tous les droits sur tous les produits, notamment les produits manufacturés."
              }
            ]
          }
        ]
      },
      {
        "title": "La fin de la réciprocité",
        "precisionIds": [
          "economie-coloniale:2"
        ],
        "paragraphs": [
          {
            "template": "Les États-Unis mettent fin au traité en 1866. Les colonies cherchent d’autres [[p02-09]] pour vendre leurs produits, et les partisans de l’union souhaitent renforcer les [[p02-10]].",
            "fields": [
              {
                "id": "p02-09",
                "answer": "débouchés",
                "aliases": [],
                "explanation": "La fin d’un avantage commercial ne met pas fin à tout commerce avec les États-Unis. Elle renforce cependant l’intérêt pour un marché entre les colonies."
              },
              {
                "id": "p02-10",
                "answer": "échanges intercoloniaux",
                "aliases": [],
                "explanation": "La fin d’un avantage commercial ne met pas fin à tout commerce avec les États-Unis. Elle renforce cependant l’intérêt pour un marché entre les colonies."
              }
            ]
          }
        ]
      }
    ],
    "bank": [
      {
        "id": "p02-09",
        "label": "débouchés"
      },
      {
        "id": "p02-04",
        "label": "libre-échange"
      },
      {
        "id": "p02-08",
        "label": "marché américain"
      },
      {
        "id": "p02-07",
        "label": "produits naturels"
      },
      {
        "id": "p02-03",
        "label": "protectionnisme"
      },
      {
        "id": "p02-01",
        "label": "Royaume-Uni"
      },
      {
        "id": "p02-02",
        "label": "tarifs préférentiels"
      },
      {
        "id": "p02-05",
        "label": "traité de réciprocité"
      },
      {
        "id": "p02-10",
        "label": "échanges intercoloniaux"
      },
      {
        "id": "p02-06",
        "label": "États-Unis"
      }
    ]
  },
  {
    "number": 3,
    "title": "Le gouvernement responsable",
    "subtitle": "1848 · L’exécutif doit conserver la confiance des élus",
    "notionIds": [
      "gouvernement-responsable"
    ],
    "sections": [
      {
        "title": "L’alliance des Réformistes",
        "precisionIds": [
          "gouvernement-responsable:1"
        ],
        "paragraphs": [
          {
            "template": "Louis-Hippolyte [[p03-01]] et Robert [[p03-02]] dirigent une alliance de [[p03-03]] du Canada-Est et du Canada-Ouest.",
            "fields": [
              {
                "id": "p03-01",
                "answer": "La Fontaine",
                "aliases": [
                  "Lafontaine"
                ],
                "explanation": "Ils collaborent pour obtenir un exécutif responsable devant la majorité des députés élus, malgré leurs différences linguistiques et culturelles."
              },
              {
                "id": "p03-02",
                "answer": "Baldwin",
                "aliases": [],
                "explanation": "Ils collaborent pour obtenir un exécutif responsable devant la majorité des députés élus, malgré leurs différences linguistiques et culturelles."
              },
              {
                "id": "p03-03",
                "answer": "réformistes",
                "aliases": [],
                "explanation": "Ils collaborent pour obtenir un exécutif responsable devant la majorité des députés élus, malgré leurs différences linguistiques et culturelles."
              }
            ]
          }
        ]
      },
      {
        "title": "Un changement dans l’exercice du pouvoir",
        "precisionIds": [
          "gouvernement-responsable:2"
        ],
        "paragraphs": [
          {
            "template": "En 1848, le principe de la [[p03-04]] est reconnu dans la Province du Canada. Les membres du [[p03-05]] doivent conserver l’appui de l’[[p03-06]].",
            "fields": [
              {
                "id": "p03-04",
                "answer": "responsabilité ministérielle",
                "aliases": [
                  "gouvernement responsable"
                ],
                "explanation": "Le Conseil exécutif correspond au gouvernement formé de ministres. Il doit pouvoir compter sur la majorité des élus."
              },
              {
                "id": "p03-05",
                "answer": "Conseil exécutif",
                "aliases": [],
                "explanation": "Le Conseil exécutif correspond au gouvernement formé de ministres. Il doit pouvoir compter sur la majorité des élus."
              },
              {
                "id": "p03-06",
                "answer": "Assemblée législative",
                "aliases": [],
                "explanation": "Le Conseil exécutif correspond au gouvernement formé de ministres. Il doit pouvoir compter sur la majorité des élus."
              }
            ]
          },
          {
            "template": "Cet appui est appelé la [[p03-07]]. Le [[p03-08]] conserve son rôle constitutionnel, mais choisit normalement des ministres capables d’obtenir l’appui de la majorité.",
            "fields": [
              {
                "id": "p03-07",
                "answer": "confiance",
                "aliases": [],
                "explanation": "Le gouvernement responsable n’instaure ni l’indépendance du Canada ni le suffrage universel."
              },
              {
                "id": "p03-08",
                "answer": "gouverneur",
                "aliases": [],
                "explanation": "Le gouvernement responsable n’instaure ni l’indépendance du Canada ni le suffrage universel."
              }
            ]
          }
        ]
      },
      {
        "title": "Des majorités fragiles",
        "precisionIds": [
          "gouvernement-responsable:3"
        ],
        "paragraphs": [
          {
            "template": "La recherche d’un appui dans les deux sections du Canada est associée à la pratique de la [[p03-09]]. Les divisions entre les [[p03-10]] compliquent la formation de coalitions durables.",
            "fields": [
              {
                "id": "p03-09",
                "answer": "double majorité",
                "aliases": [],
                "explanation": "La double majorité est une pratique politique, et non une obligation inscrite comme telle dans l’Acte d’Union."
              },
              {
                "id": "p03-10",
                "answer": "partis politiques",
                "aliases": [],
                "explanation": "La double majorité est une pratique politique, et non une obligation inscrite comme telle dans l’Acte d’Union."
              }
            ]
          },
          {
            "template": "La succession rapide de ministères constitue l’[[p03-11]]. En 1864, des adversaires s’unissent dans la [[p03-12]] pour rechercher une solution constitutionnelle.",
            "fields": [
              {
                "id": "p03-11",
                "answer": "instabilité ministérielle",
                "aliases": [],
                "explanation": "Un changement de ministère n’entraîne pas nécessairement une élection générale. La coalition de 1864 ouvre la voie aux négociations fédérales."
              },
              {
                "id": "p03-12",
                "answer": "Grande Coalition",
                "aliases": [],
                "explanation": "Un changement de ministère n’entraîne pas nécessairement une élection générale. La coalition de 1864 ouvre la voie aux négociations fédérales."
              }
            ]
          }
        ]
      }
    ],
    "bank": [
      {
        "id": "p03-06",
        "label": "Assemblée législative"
      },
      {
        "id": "p03-02",
        "label": "Baldwin"
      },
      {
        "id": "p03-07",
        "label": "confiance"
      },
      {
        "id": "p03-05",
        "label": "Conseil exécutif"
      },
      {
        "id": "p03-09",
        "label": "double majorité"
      },
      {
        "id": "p03-08",
        "label": "gouverneur"
      },
      {
        "id": "p03-12",
        "label": "Grande Coalition"
      },
      {
        "id": "p03-11",
        "label": "instabilité ministérielle"
      },
      {
        "id": "p03-01",
        "label": "La Fontaine"
      },
      {
        "id": "p03-10",
        "label": "partis politiques"
      },
      {
        "id": "p03-04",
        "label": "responsabilité ministérielle"
      },
      {
        "id": "p03-03",
        "label": "réformistes"
      }
    ]
  },
  {
    "number": 4,
    "title": "Les Premières Nations et les politiques coloniales",
    "subtitle": "Réserves, missions et contrôle du gouvernement",
    "notionIds": [
      "affaires-indiennes"
    ],
    "sections": [
      {
        "title": "Les terres et la création de réserves",
        "precisionIds": [
          "affaires-indiennes:1"
        ],
        "paragraphs": [
          {
            "template": "L’expansion coloniale transforme les [[p04-01]] des [[p04-02]]. Au Bas-Canada, une loi de 1851 permet de mettre des terres à part pour établir de nouvelles [[p04-03]].",
            "fields": [
              {
                "id": "p04-01",
                "answer": "territoires",
                "aliases": [],
                "explanation": "La loi de 1851 n’est pas à l’origine de toutes les réserves. Les communautés autochtones ne disparaissent pas et continuent de défendre leurs territoires et leurs droits."
              },
              {
                "id": "p04-02",
                "answer": "Premières Nations",
                "aliases": [],
                "explanation": "La loi de 1851 n’est pas à l’origine de toutes les réserves. Les communautés autochtones ne disparaissent pas et continuent de défendre leurs territoires et leurs droits."
              },
              {
                "id": "p04-03",
                "answer": "réserves",
                "aliases": [],
                "explanation": "La loi de 1851 n’est pas à l’origine de toutes les réserves. Les communautés autochtones ne disparaissent pas et continuent de défendre leurs territoires et leurs droits."
              }
            ]
          }
        ]
      },
      {
        "title": "La présence des missionnaires",
        "precisionIds": [
          "affaires-indiennes:2"
        ],
        "paragraphs": [
          {
            "template": "Les [[p04-04]] catholiques et protestantes cherchent à convertir les populations autochtones. Certaines encouragent la [[p04-05]], c’est-à-dire l’établissement durable dans un même lieu.",
            "fields": [
              {
                "id": "p04-04",
                "answer": "missions",
                "aliases": [],
                "explanation": "Les missions peuvent transformer l’éducation et les modes de vie. Les réponses autochtones sont diverses : adhésion, adaptation, négociation ou résistance."
              },
              {
                "id": "p04-05",
                "answer": "sédentarisation",
                "aliases": [],
                "explanation": "Les missions peuvent transformer l’éducation et les modes de vie. Les réponses autochtones sont diverses : adhésion, adaptation, négociation ou résistance."
              }
            ]
          },
          {
            "template": "Ces interventions participent à une politique d’[[p04-06]], qui vise à remplacer des pratiques et des institutions autochtones par celles de la société coloniale.",
            "fields": [
              {
                "id": "p04-06",
                "answer": "assimilation",
                "aliases": [],
                "explanation": "L’assimilation désigne ici un objectif des autorités coloniales, et non la disparition effective des cultures autochtones."
              }
            ]
          }
        ]
      },
      {
        "title": "Une loi fédérale en 1876",
        "precisionIds": [
          "affaires-indiennes:3"
        ],
        "paragraphs": [
          {
            "template": "La [[p04-07]] accroît le contrôle du [[p04-08]] sur plusieurs aspects de la vie des Premières Nations. Cette relation de dépendance légale est souvent décrite comme une [[p04-09]].",
            "fields": [
              {
                "id": "p04-07",
                "answer": "Loi sur les Indiens",
                "aliases": [
                  "Loi sur les Indiens de 1876"
                ],
                "explanation": "La loi de 1876 rassemble des dispositions antérieures. Elle donne notamment au gouvernement des pouvoirs sur les terres et l’administration des bandes."
              },
              {
                "id": "p04-08",
                "answer": "gouvernement fédéral",
                "aliases": [],
                "explanation": "La loi de 1876 rassemble des dispositions antérieures. Elle donne notamment au gouvernement des pouvoirs sur les terres et l’administration des bandes."
              },
              {
                "id": "p04-09",
                "answer": "tutelle",
                "aliases": [],
                "explanation": "La loi de 1876 rassemble des dispositions antérieures. Elle donne notamment au gouvernement des pouvoirs sur les terres et l’administration des bandes."
              }
            ]
          },
          {
            "template": "La loi définit le [[p04-10]] et encadre les [[p04-11]]. Le mécanisme légal d’[[p04-12]] entraîne la perte du statut pour la personne concernée.",
            "fields": [
              {
                "id": "p04-10",
                "answer": "statut d’Indien",
                "aliases": [
                  "statut indien"
                ],
                "explanation": "Le statut est une catégorie juridique coloniale. Il ne définit pas à lui seul l’identité d’une personne ou d’une nation autochtone."
              },
              {
                "id": "p04-11",
                "answer": "conseils de bande",
                "aliases": [],
                "explanation": "Le statut est une catégorie juridique coloniale. Il ne définit pas à lui seul l’identité d’une personne ou d’une nation autochtone."
              },
              {
                "id": "p04-12",
                "answer": "émancipation",
                "aliases": [],
                "explanation": "Le statut est une catégorie juridique coloniale. Il ne définit pas à lui seul l’identité d’une personne ou d’une nation autochtone."
              }
            ]
          }
        ],
        "note": "Le programme intitule cette rubrique « Affaires indiennes ». Le mot « Indien » est conservé ici lorsqu’il fait partie du nom historique de la loi ou du statut juridique."
      }
    ],
    "bank": [
      {
        "id": "p04-06",
        "label": "assimilation"
      },
      {
        "id": "p04-11",
        "label": "conseils de bande"
      },
      {
        "id": "p04-08",
        "label": "gouvernement fédéral"
      },
      {
        "id": "p04-07",
        "label": "Loi sur les Indiens"
      },
      {
        "id": "p04-04",
        "label": "missions"
      },
      {
        "id": "p04-02",
        "label": "Premières Nations"
      },
      {
        "id": "p04-03",
        "label": "réserves"
      },
      {
        "id": "p04-10",
        "label": "statut d’Indien"
      },
      {
        "id": "p04-05",
        "label": "sédentarisation"
      },
      {
        "id": "p04-01",
        "label": "territoires"
      },
      {
        "id": "p04-09",
        "label": "tutelle"
      },
      {
        "id": "p04-12",
        "label": "émancipation"
      }
    ]
  },
  {
    "number": 5,
    "title": "La création de la fédération canadienne",
    "subtitle": "1864-1867 · Des négociations à l’Acte de l’Amérique du Nord britannique",
    "notionIds": [
      "acte-amerique-nord-britannique"
    ],
    "sections": [
      {
        "title": "Une coalition pour sortir de l’impasse",
        "precisionIds": [
          "acte-amerique-nord-britannique:1"
        ],
        "paragraphs": [
          {
            "template": "En 1864, la [[p05-01]] réunit notamment John A. [[p05-02]], George-Étienne [[p05-03]] et George [[p05-04]]. Elle cherche une nouvelle organisation politique.",
            "fields": [
              {
                "id": "p05-01",
                "answer": "Grande Coalition",
                "aliases": [],
                "explanation": "La coalition rapproche des adversaires pour résoudre les difficultés politiques entre les deux sections du Canada."
              },
              {
                "id": "p05-02",
                "answer": "Macdonald",
                "aliases": [],
                "explanation": "La coalition rapproche des adversaires pour résoudre les difficultés politiques entre les deux sections du Canada."
              },
              {
                "id": "p05-03",
                "answer": "Cartier",
                "aliases": [],
                "explanation": "La coalition rapproche des adversaires pour résoudre les difficultés politiques entre les deux sections du Canada."
              },
              {
                "id": "p05-04",
                "answer": "Brown",
                "aliases": [],
                "explanation": "La coalition rapproche des adversaires pour résoudre les difficultés politiques entre les deux sections du Canada."
              }
            ]
          }
        ]
      },
      {
        "title": "Les conférences constitutionnelles",
        "precisionIds": [
          "acte-amerique-nord-britannique:2"
        ],
        "paragraphs": [
          {
            "template": "La conférence de [[p05-05]] en 1864 ouvre la discussion sur une union plus large. Celle de [[p05-06]] précise le projet dans les [[p05-07]].",
            "fields": [
              {
                "id": "p05-05",
                "answer": "Charlottetown",
                "aliases": [],
                "explanation": "Les conférences de Charlottetown et de Québec ont lieu en 1864. Elles ne créent pas encore un nouveau pays."
              },
              {
                "id": "p05-06",
                "answer": "Québec",
                "aliases": [],
                "explanation": "Les conférences de Charlottetown et de Québec ont lieu en 1864. Elles ne créent pas encore un nouveau pays."
              },
              {
                "id": "p05-07",
                "answer": "72 Résolutions",
                "aliases": [
                  "soixante-douze résolutions"
                ],
                "explanation": "Les conférences de Charlottetown et de Québec ont lieu en 1864. Elles ne créent pas encore un nouveau pays."
              }
            ]
          },
          {
            "template": "La conférence de [[p05-08]], en 1866-1867, prépare le texte qui devient l’[[p05-09]]. La loi entre en vigueur le 1er juillet 1867.",
            "fields": [
              {
                "id": "p05-08",
                "answer": "Londres",
                "aliases": [],
                "explanation": "Le Parlement britannique adopte la loi qui établit la fédération en 1867."
              },
              {
                "id": "p05-09",
                "answer": "Acte de l’Amérique du Nord britannique",
                "aliases": [
                  "AANB"
                ],
                "explanation": "Le Parlement britannique adopte la loi qui établit la fédération en 1867."
              }
            ]
          }
        ]
      },
      {
        "title": "Un régime fédéral et quatre provinces fondatrices",
        "precisionIds": [
          "acte-amerique-nord-britannique:3",
          "acte-amerique-nord-britannique:4"
        ],
        "paragraphs": [
          {
            "template": "Le [[p05-10]] répartit les compétences entre un gouvernement central et des gouvernements provinciaux. La nouvelle entité porte le nom de [[p05-11]].",
            "fields": [
              {
                "id": "p05-10",
                "answer": "fédéralisme",
                "aliases": [],
                "explanation": "Le régime maintient la monarchie constitutionnelle et le gouvernement responsable. Il ne rend pas le Canada entièrement indépendant de Londres."
              },
              {
                "id": "p05-11",
                "answer": "Dominion du Canada",
                "aliases": [
                  "Dominion"
                ],
                "explanation": "Le régime maintient la monarchie constitutionnelle et le gouvernement responsable. Il ne rend pas le Canada entièrement indépendant de Londres."
              }
            ]
          },
          {
            "template": "Le Parlement fédéral comprend notamment une [[p05-12]] élue et un [[p05-13]] nommé. Le [[p05-14]] représente la Couronne au palier fédéral; un [[p05-15]] la représente dans chaque province.",
            "fields": [
              {
                "id": "p05-12",
                "answer": "Chambre des communes",
                "aliases": [],
                "explanation": "La Couronne fait aussi partie du Parlement. Le Québec possède sa propre législature; le gouvernement responsable fonctionne aux deux paliers."
              },
              {
                "id": "p05-13",
                "answer": "Sénat",
                "aliases": [],
                "explanation": "La Couronne fait aussi partie du Parlement. Le Québec possède sa propre législature; le gouvernement responsable fonctionne aux deux paliers."
              },
              {
                "id": "p05-14",
                "answer": "gouverneur général",
                "aliases": [],
                "explanation": "La Couronne fait aussi partie du Parlement. Le Québec possède sa propre législature; le gouvernement responsable fonctionne aux deux paliers."
              },
              {
                "id": "p05-15",
                "answer": "lieutenant-gouverneur",
                "aliases": [],
                "explanation": "La Couronne fait aussi partie du Parlement. Le Québec possède sa propre législature; le gouvernement responsable fonctionne aux deux paliers."
              }
            ]
          },
          {
            "template": "En 1867, les provinces fondatrices sont le Québec, l’[[p05-16]], le [[p05-17]] et la [[p05-18]].",
            "fields": [
              {
                "id": "p05-16",
                "answer": "Ontario",
                "aliases": [],
                "explanation": "L’Île-du-Prince-Édouard et Terre-Neuve participent aux négociations, mais ne font pas partie des quatre provinces fondatrices."
              },
              {
                "id": "p05-17",
                "answer": "Nouveau-Brunswick",
                "aliases": [],
                "explanation": "L’Île-du-Prince-Édouard et Terre-Neuve participent aux négociations, mais ne font pas partie des quatre provinces fondatrices."
              },
              {
                "id": "p05-18",
                "answer": "Nouvelle-Écosse",
                "aliases": [],
                "explanation": "L’Île-du-Prince-Édouard et Terre-Neuve participent aux négociations, mais ne font pas partie des quatre provinces fondatrices."
              }
            ]
          }
        ]
      }
    ],
    "bank": [
      {
        "id": "p05-07",
        "label": "72 Résolutions"
      },
      {
        "id": "p05-09",
        "label": "Acte de l’Amérique du Nord britannique"
      },
      {
        "id": "p05-04",
        "label": "Brown"
      },
      {
        "id": "p05-03",
        "label": "Cartier"
      },
      {
        "id": "p05-12",
        "label": "Chambre des communes"
      },
      {
        "id": "p05-05",
        "label": "Charlottetown"
      },
      {
        "id": "p05-11",
        "label": "Dominion du Canada"
      },
      {
        "id": "p05-10",
        "label": "fédéralisme"
      },
      {
        "id": "p05-14",
        "label": "gouverneur général"
      },
      {
        "id": "p05-01",
        "label": "Grande Coalition"
      },
      {
        "id": "p05-15",
        "label": "lieutenant-gouverneur"
      },
      {
        "id": "p05-08",
        "label": "Londres"
      },
      {
        "id": "p05-02",
        "label": "Macdonald"
      },
      {
        "id": "p05-17",
        "label": "Nouveau-Brunswick"
      },
      {
        "id": "p05-18",
        "label": "Nouvelle-Écosse"
      },
      {
        "id": "p05-16",
        "label": "Ontario"
      },
      {
        "id": "p05-06",
        "label": "Québec"
      },
      {
        "id": "p05-13",
        "label": "Sénat"
      }
    ]
  },
  {
    "number": 6,
    "title": "Les relations fédérales-provinciales",
    "subtitle": "Pouvoirs, revenus, autonomie et conflits dans la fédération",
    "notionIds": [
      "relations-federales-provinciales"
    ],
    "sections": [
      {
        "title": "Partager les compétences et les revenus",
        "precisionIds": [
          "relations-federales-provinciales:1",
          "relations-federales-provinciales:2"
        ],
        "paragraphs": [
          {
            "template": "La Constitution répartit les [[p06-01]] entre les paliers de gouvernement. La défense et la monnaie relèvent du palier [[p06-02]]; l’éducation relève principalement du palier [[p06-03]].",
            "fields": [
              {
                "id": "p06-01",
                "answer": "champs de compétence",
                "aliases": [
                  "compétences"
                ],
                "explanation": "Certains domaines, notamment l’agriculture et l’immigration, sont des compétences concurrentes."
              },
              {
                "id": "p06-02",
                "answer": "fédéral",
                "aliases": [],
                "explanation": "Certains domaines, notamment l’agriculture et l’immigration, sont des compétences concurrentes."
              },
              {
                "id": "p06-03",
                "answer": "provincial",
                "aliases": [],
                "explanation": "Certains domaines, notamment l’agriculture et l’immigration, sont des compétences concurrentes."
              }
            ]
          },
          {
            "template": "Ottawa prélève notamment des [[p06-04]]. Les provinces peuvent recourir à la [[p06-05]] et reçoivent des [[p06-06]] fédérales prévues par la Constitution.",
            "fields": [
              {
                "id": "p06-04",
                "answer": "droits de douane",
                "aliases": [],
                "explanation": "Les sources de revenus ne se réduisent pas à ces exemples : les terres publiques et d’autres ressources comptent aussi pour les provinces."
              },
              {
                "id": "p06-05",
                "answer": "taxation directe",
                "aliases": [],
                "explanation": "Les sources de revenus ne se réduisent pas à ces exemples : les terres publiques et d’autres ressources comptent aussi pour les provinces."
              },
              {
                "id": "p06-06",
                "answer": "subventions",
                "aliases": [],
                "explanation": "Les sources de revenus ne se réduisent pas à ces exemples : les terres publiques et d’autres ressources comptent aussi pour les provinces."
              }
            ]
          }
        ]
      },
      {
        "title": "Défendre l’autonomie des provinces",
        "precisionIds": [
          "relations-federales-provinciales:3"
        ],
        "paragraphs": [
          {
            "template": "Le pouvoir de [[p06-07]] permet au gouvernement fédéral de faire annuler une loi provinciale selon le mécanisme prévu par la Constitution. Son utilisation peut provoquer des conflits entre Ottawa et les provinces.",
            "fields": [
              {
                "id": "p06-07",
                "answer": "désaveu",
                "aliases": [],
                "explanation": "Le désaveu contribue aux tensions entre une conception centralisatrice du régime et la défense de l’autonomie provinciale."
              }
            ]
          },
          {
            "template": "En 1887, [[p06-08]] réunit à Québec une [[p06-09]]. Les participants réclament notamment une meilleure répartition des revenus et davantage d’[[p06-10]].",
            "fields": [
              {
                "id": "p06-08",
                "answer": "Honoré Mercier",
                "aliases": [],
                "explanation": "Les provinces participantes cherchent à coordonner leurs revendications face au pouvoir fédéral. Ottawa ne participe pas à la conférence."
              },
              {
                "id": "p06-09",
                "answer": "conférence interprovinciale",
                "aliases": [],
                "explanation": "Les provinces participantes cherchent à coordonner leurs revendications face au pouvoir fédéral. Ottawa ne participe pas à la conférence."
              },
              {
                "id": "p06-10",
                "answer": "autonomie provinciale",
                "aliases": [],
                "explanation": "Les provinces participantes cherchent à coordonner leurs revendications face au pouvoir fédéral. Ottawa ne participe pas à la conférence."
              }
            ]
          }
        ]
      },
      {
        "title": "Les résistances dans l’Ouest",
        "precisionIds": [
          "relations-federales-provinciales:4"
        ],
        "paragraphs": [
          {
            "template": "Les [[p06-11]] défendent leurs terres et leur représentation politique. [[p06-12]] joue un rôle majeur dans la résistance de la [[p06-13]] en 1869-1870 et dans celle du [[p06-14]] en 1885.",
            "fields": [
              {
                "id": "p06-11",
                "answer": "Métis",
                "aliases": [],
                "explanation": "La première résistance contribue à la création du Manitoba en 1870. La seconde est réprimée et Riel est exécuté en 1885; les deux événements ne doivent pas être confondus."
              },
              {
                "id": "p06-12",
                "answer": "Louis Riel",
                "aliases": [],
                "explanation": "La première résistance contribue à la création du Manitoba en 1870. La seconde est réprimée et Riel est exécuté en 1885; les deux événements ne doivent pas être confondus."
              },
              {
                "id": "p06-13",
                "answer": "rivière Rouge",
                "aliases": [],
                "explanation": "La première résistance contribue à la création du Manitoba en 1870. La seconde est réprimée et Riel est exécuté en 1885; les deux événements ne doivent pas être confondus."
              },
              {
                "id": "p06-14",
                "answer": "Nord-Ouest",
                "aliases": [],
                "explanation": "La première résistance contribue à la création du Manitoba en 1870. La seconde est réprimée et Riel est exécuté en 1885; les deux événements ne doivent pas être confondus."
              }
            ]
          }
        ]
      },
      {
        "title": "Les droits scolaires des minorités",
        "precisionIds": [
          "relations-federales-provinciales:5"
        ],
        "paragraphs": [
          {
            "template": "Les débats sur les [[p06-15]] hors Québec opposent notamment les partisans d’un système commun aux défenseurs des écoles catholiques. La crise scolaire du [[p06-16]] commence avec les changements législatifs de 1890.",
            "fields": [
              {
                "id": "p06-15",
                "answer": "écoles confessionnelles",
                "aliases": [],
                "explanation": "Des conflits scolaires existent aussi au Nouveau-Brunswick après 1871. Les enjeux de religion, de langue et de compétences gouvernementales se croisent."
              },
              {
                "id": "p06-16",
                "answer": "Manitoba",
                "aliases": [],
                "explanation": "Des conflits scolaires existent aussi au Nouveau-Brunswick après 1871. Les enjeux de religion, de langue et de compétences gouvernementales se croisent."
              }
            ]
          }
        ]
      }
    ],
    "bank": [
      {
        "id": "p06-10",
        "label": "autonomie provinciale"
      },
      {
        "id": "p06-01",
        "label": "champs de compétence"
      },
      {
        "id": "p06-09",
        "label": "conférence interprovinciale"
      },
      {
        "id": "p06-04",
        "label": "droits de douane"
      },
      {
        "id": "p06-07",
        "label": "désaveu"
      },
      {
        "id": "p06-02",
        "label": "fédéral"
      },
      {
        "id": "p06-08",
        "label": "Honoré Mercier"
      },
      {
        "id": "p06-12",
        "label": "Louis Riel"
      },
      {
        "id": "p06-16",
        "label": "Manitoba"
      },
      {
        "id": "p06-11",
        "label": "Métis"
      },
      {
        "id": "p06-14",
        "label": "Nord-Ouest"
      },
      {
        "id": "p06-03",
        "label": "provincial"
      },
      {
        "id": "p06-13",
        "label": "rivière Rouge"
      },
      {
        "id": "p06-06",
        "label": "subventions"
      },
      {
        "id": "p06-05",
        "label": "taxation directe"
      },
      {
        "id": "p06-15",
        "label": "écoles confessionnelles"
      }
    ]
  },
  {
    "number": 7,
    "title": "La Politique nationale",
    "subtitle": "Crise, protection tarifaire, chemin de fer et colonisation",
    "notionIds": [
      "politique-nationale"
    ],
    "sections": [
      {
        "title": "Répondre aux difficultés économiques",
        "precisionIds": [
          "politique-nationale:1",
          "politique-nationale:2"
        ],
        "paragraphs": [
          {
            "template": "La [[p07-01]] ralentit les affaires et fait baisser les prix. En 1879, le gouvernement de Macdonald met en œuvre la [[p07-02]].",
            "fields": [
              {
                "id": "p07-01",
                "answer": "crise économique de 1873",
                "aliases": [],
                "explanation": "La politique est défendue pendant la campagne de 1878, puis mise en œuvre à partir de 1879."
              },
              {
                "id": "p07-02",
                "answer": "Politique nationale",
                "aliases": [],
                "explanation": "La politique est défendue pendant la campagne de 1878, puis mise en œuvre à partir de 1879."
              }
            ]
          },
          {
            "template": "La hausse des [[p07-03]] rend certains [[p07-04]] plus coûteux. Cette orientation relève du [[p07-05]].",
            "fields": [
              {
                "id": "p07-03",
                "answer": "tarifs douaniers",
                "aliases": [
                  "droits de douane"
                ],
                "explanation": "Une taxe sur les importations vise à protéger certaines productions canadiennes, mais peut augmenter les prix payés par les consommateurs."
              },
              {
                "id": "p07-04",
                "answer": "produits importés",
                "aliases": [],
                "explanation": "Une taxe sur les importations vise à protéger certaines productions canadiennes, mais peut augmenter les prix payés par les consommateurs."
              },
              {
                "id": "p07-05",
                "answer": "protectionnisme",
                "aliases": [],
                "explanation": "Une taxe sur les importations vise à protéger certaines productions canadiennes, mais peut augmenter les prix payés par les consommateurs."
              }
            ]
          }
        ]
      },
      {
        "title": "Relier les régions et développer un marché",
        "precisionIds": [
          "politique-nationale:3"
        ],
        "paragraphs": [
          {
            "template": "Le [[p07-06]] construit un [[p07-07]] dont la voie est achevée en 1885. Il relie l’Ouest aux régions industrielles de l’Est.",
            "fields": [
              {
                "id": "p07-06",
                "answer": "Canadien Pacifique",
                "aliases": [
                  "chemin de fer Canadien Pacifique"
                ],
                "explanation": "L’État soutient le projet par des fonds, des terres et des avantages. Le service régulier commence en 1886."
              },
              {
                "id": "p07-07",
                "answer": "chemin de fer transcontinental",
                "aliases": [],
                "explanation": "L’État soutient le projet par des fonds, des terres et des avantages. Le service régulier commence en 1886."
              }
            ]
          },
          {
            "template": "Les industriels de l’Est vendent des [[p07-08]] aux colons de l’Ouest. Les Prairies expédient notamment du [[p07-09]]. Ces échanges renforcent le [[p07-10]].",
            "fields": [
              {
                "id": "p07-08",
                "answer": "produits manufacturés",
                "aliases": [],
                "explanation": "Le chemin de fer rapproche les lieux de production et les marchés de consommation."
              },
              {
                "id": "p07-09",
                "answer": "blé",
                "aliases": [],
                "explanation": "Le chemin de fer rapproche les lieux de production et les marchés de consommation."
              },
              {
                "id": "p07-10",
                "answer": "marché intérieur",
                "aliases": [],
                "explanation": "Le chemin de fer rapproche les lieux de production et les marchés de consommation."
              }
            ]
          }
        ]
      },
      {
        "title": "Peupler l’Ouest et soutenir les échanges",
        "precisionIds": [
          "politique-nationale:4"
        ],
        "paragraphs": [
          {
            "template": "Le gouvernement encourage la [[p07-11]] des [[p07-12]] et l’[[p07-13]]. Des lots sont offerts à certaines conditions de résidence et de mise en culture.",
            "fields": [
              {
                "id": "p07-11",
                "answer": "colonisation",
                "aliases": [],
                "explanation": "Les concessions ne sont pas sans conditions. La colonisation exerce une pression sur les terres et les droits des Premières Nations et des Métis."
              },
              {
                "id": "p07-12",
                "answer": "terres de l’Ouest",
                "aliases": [],
                "explanation": "Les concessions ne sont pas sans conditions. La colonisation exerce une pression sur les terres et les droits des Premières Nations et des Métis."
              },
              {
                "id": "p07-13",
                "answer": "immigration",
                "aliases": [],
                "explanation": "Les concessions ne sont pas sans conditions. La colonisation exerce une pression sur les terres et les droits des Premières Nations et des Métis."
              }
            ]
          }
        ]
      }
    ],
    "bank": [
      {
        "id": "p07-09",
        "label": "blé"
      },
      {
        "id": "p07-06",
        "label": "Canadien Pacifique"
      },
      {
        "id": "p07-07",
        "label": "chemin de fer transcontinental"
      },
      {
        "id": "p07-11",
        "label": "colonisation"
      },
      {
        "id": "p07-01",
        "label": "crise économique de 1873"
      },
      {
        "id": "p07-13",
        "label": "immigration"
      },
      {
        "id": "p07-10",
        "label": "marché intérieur"
      },
      {
        "id": "p07-02",
        "label": "Politique nationale"
      },
      {
        "id": "p07-04",
        "label": "produits importés"
      },
      {
        "id": "p07-08",
        "label": "produits manufacturés"
      },
      {
        "id": "p07-05",
        "label": "protectionnisme"
      },
      {
        "id": "p07-03",
        "label": "tarifs douaniers"
      },
      {
        "id": "p07-12",
        "label": "terres de l’Ouest"
      }
    ]
  },
  {
    "number": 8,
    "title": "Les migrations et les déplacements de population",
    "subtitle": "Des campagnes aux villes, vers les États-Unis et depuis l’Europe",
    "notionIds": [
      "migrations"
    ],
    "sections": [
      {
        "title": "Quitter les campagnes",
        "precisionIds": [
          "migrations:1",
          "migrations:2"
        ],
        "paragraphs": [
          {
            "template": "Le départ des campagnes vers les villes d’un même territoire constitue l’[[p08-01]]. La [[p08-02]] et les difficultés agricoles peuvent contribuer à ces départs.",
            "fields": [
              {
                "id": "p08-01",
                "answer": "exode rural",
                "aliases": [],
                "explanation": "L’exode rural est un déplacement intérieur, à distinguer d’un départ vers un autre pays."
              },
              {
                "id": "p08-02",
                "answer": "rareté des terres cultivables",
                "aliases": [],
                "explanation": "L’exode rural est un déplacement intérieur, à distinguer d’un départ vers un autre pays."
              }
            ]
          },
          {
            "template": "Quitter son pays pour s’établir ailleurs est une [[p08-03]]. De nombreux Canadiens français vont en [[p08-04]], où les villes industrielles offrent des [[p08-05]].",
            "fields": [
              {
                "id": "p08-03",
                "answer": "émigration",
                "aliases": [],
                "explanation": "La Nouvelle-Angleterre est une région du nord-est des États-Unis. Elle n’est ni un pays ni une ville."
              },
              {
                "id": "p08-04",
                "answer": "Nouvelle-Angleterre",
                "aliases": [
                  "Nouvelle Angleterre"
                ],
                "explanation": "La Nouvelle-Angleterre est une région du nord-est des États-Unis. Elle n’est ni un pays ni une ville."
              },
              {
                "id": "p08-05",
                "answer": "emplois salariés",
                "aliases": [],
                "explanation": "La Nouvelle-Angleterre est une région du nord-est des États-Unis. Elle n’est ni un pays ni une ville."
              }
            ]
          }
        ]
      },
      {
        "title": "Ouvrir des régions de colonisation au Québec",
        "precisionIds": [
          "migrations:3"
        ],
        "paragraphs": [
          {
            "template": "Des autorités civiles et religieuses soutiennent la [[p08-06]] pour retenir des familles au Québec. Le [[p08-07]], les [[p08-08]] et l’[[p08-09]] font partie des régions touchées.",
            "fields": [
              {
                "id": "p08-06",
                "answer": "colonisation",
                "aliases": [],
                "explanation": "L’ouverture de routes, l’arpentage et les sociétés de colonisation soutiennent le peuplement. Ces régions sont déjà fréquentées ou habitées par des populations autochtones."
              },
              {
                "id": "p08-07",
                "answer": "Saguenay",
                "aliases": [],
                "explanation": "L’ouverture de routes, l’arpentage et les sociétés de colonisation soutiennent le peuplement. Ces régions sont déjà fréquentées ou habitées par des populations autochtones."
              },
              {
                "id": "p08-08",
                "answer": "Laurentides",
                "aliases": [],
                "explanation": "L’ouverture de routes, l’arpentage et les sociétés de colonisation soutiennent le peuplement. Ces régions sont déjà fréquentées ou habitées par des populations autochtones."
              },
              {
                "id": "p08-09",
                "answer": "Outaouais",
                "aliases": [],
                "explanation": "L’ouverture de routes, l’arpentage et les sociétés de colonisation soutiennent le peuplement. Ces régions sont déjà fréquentées ou habitées par des populations autochtones."
              }
            ]
          }
        ]
      },
      {
        "title": "Arriver au Québec depuis l’Europe",
        "precisionIds": [
          "migrations:4"
        ],
        "paragraphs": [
          {
            "template": "L’entrée dans un pays pour s’y établir constitue l’[[p08-10]]. Des personnes quittent notamment l’[[p08-11]], où la [[p08-12]] commence en 1845.",
            "fields": [
              {
                "id": "p08-10",
                "answer": "immigration",
                "aliases": [],
                "explanation": "Des immigrants viennent aussi d’Angleterre et d’Écosse. La famine irlandaise est un événement majeur, mais pas la seule cause de l’immigration transatlantique."
              },
              {
                "id": "p08-11",
                "answer": "Irlande",
                "aliases": [],
                "explanation": "Des immigrants viennent aussi d’Angleterre et d’Écosse. La famine irlandaise est un événement majeur, mais pas la seule cause de l’immigration transatlantique."
              },
              {
                "id": "p08-12",
                "answer": "Grande Famine",
                "aliases": [],
                "explanation": "Des immigrants viennent aussi d’Angleterre et d’Écosse. La famine irlandaise est un événement majeur, mais pas la seule cause de l’immigration transatlantique."
              }
            ]
          },
          {
            "template": "Pour limiter la propagation des maladies, une station de [[p08-13]] est établie à [[p08-14]] en 1832. Elle reçoit notamment de nombreux immigrants pendant la période étudiée.",
            "fields": [
              {
                "id": "p08-13",
                "answer": "quarantaine",
                "aliases": [],
                "explanation": "La quarantaine impose une surveillance ou un isolement sanitaire. Tous les immigrants ne sont pas malades et tous ne restent pas sur l’île."
              },
              {
                "id": "p08-14",
                "answer": "Grosse-Île",
                "aliases": [
                  "Grosse Île",
                  "Grosse Ile"
                ],
                "explanation": "La quarantaine impose une surveillance ou un isolement sanitaire. Tous les immigrants ne sont pas malades et tous ne restent pas sur l’île."
              }
            ]
          }
        ]
      }
    ],
    "bank": [
      {
        "id": "p08-06",
        "label": "colonisation"
      },
      {
        "id": "p08-05",
        "label": "emplois salariés"
      },
      {
        "id": "p08-01",
        "label": "exode rural"
      },
      {
        "id": "p08-12",
        "label": "Grande Famine"
      },
      {
        "id": "p08-14",
        "label": "Grosse-Île"
      },
      {
        "id": "p08-10",
        "label": "immigration"
      },
      {
        "id": "p08-11",
        "label": "Irlande"
      },
      {
        "id": "p08-08",
        "label": "Laurentides"
      },
      {
        "id": "p08-04",
        "label": "Nouvelle-Angleterre"
      },
      {
        "id": "p08-09",
        "label": "Outaouais"
      },
      {
        "id": "p08-13",
        "label": "quarantaine"
      },
      {
        "id": "p08-02",
        "label": "rareté des terres cultivables"
      },
      {
        "id": "p08-07",
        "label": "Saguenay"
      },
      {
        "id": "p08-03",
        "label": "émigration"
      }
    ]
  },
  {
    "number": 9,
    "title": "Le rôle des femmes",
    "subtitle": "Statuts, travail, communautés religieuses et action associative",
    "notionIds": [
      "role-des-femmes"
    ],
    "sections": [
      {
        "title": "Des droits limités selon le statut",
        "precisionIds": [
          "role-des-femmes:1"
        ],
        "paragraphs": [
          {
            "template": "Le [[p09-01]] maintient l’[[p09-02]] des [[p09-03]] pour de nombreux actes. Leur autorisation d’agir dépend souvent de leur mari.",
            "fields": [
              {
                "id": "p09-01",
                "answer": "Code civil de 1866",
                "aliases": [
                  "Code civil du Bas-Canada"
                ],
                "explanation": "La situation juridique varie selon l’état civil : les femmes mariées, célibataires et veuves n’ont pas exactement les mêmes droits."
              },
              {
                "id": "p09-02",
                "answer": "incapacité juridique",
                "aliases": [],
                "explanation": "La situation juridique varie selon l’état civil : les femmes mariées, célibataires et veuves n’ont pas exactement les mêmes droits."
              },
              {
                "id": "p09-03",
                "answer": "femmes mariées",
                "aliases": [],
                "explanation": "La situation juridique varie selon l’état civil : les femmes mariées, célibataires et veuves n’ont pas exactement les mêmes droits."
              }
            ]
          },
          {
            "template": "En 1849, une loi de la Province du Canada exclut explicitement les femmes du [[p09-04]].",
            "fields": [
              {
                "id": "p09-04",
                "answer": "droit de vote",
                "aliases": [],
                "explanation": "Certaines femmes propriétaires avaient pu voter auparavant dans des circonstances particulières. Cette exclusion touche leur statut politique."
              }
            ]
          }
        ]
      },
      {
        "title": "Un travail dans plusieurs milieux",
        "precisionIds": [
          "role-des-femmes:2"
        ],
        "paragraphs": [
          {
            "template": "Le [[p09-05]] et familial est essentiel, même lorsqu’il n’est pas payé. Le [[p09-06]] féminin se développe aussi dans le service domestique et les manufactures.",
            "fields": [
              {
                "id": "p09-05",
                "answer": "travail domestique",
                "aliases": [],
                "explanation": "Le travail non rémunéré demeure une activité économique et sociale importante."
              },
              {
                "id": "p09-06",
                "answer": "salariat",
                "aliases": [],
                "explanation": "Le travail non rémunéré demeure une activité économique et sociale importante."
              }
            ]
          },
          {
            "template": "Des femmes travaillent dans l’[[p09-07]], l’[[p09-08]] et les [[p09-09]], entre autres secteurs.",
            "fields": [
              {
                "id": "p09-07",
                "answer": "industrie textile",
                "aliases": [],
                "explanation": "Les emplois, les salaires et les conditions de travail diffèrent selon le milieu, l’âge et l’origine sociale."
              },
              {
                "id": "p09-08",
                "answer": "enseignement",
                "aliases": [],
                "explanation": "Les emplois, les salaires et les conditions de travail diffèrent selon le milieu, l’âge et l’origine sociale."
              },
              {
                "id": "p09-09",
                "answer": "soins infirmiers",
                "aliases": [],
                "explanation": "Les emplois, les salaires et les conditions de travail diffèrent selon le milieu, l’âge et l’origine sociale."
              }
            ]
          }
        ]
      },
      {
        "title": "Les œuvres religieuses et les associations",
        "precisionIds": [
          "role-des-femmes:3",
          "role-des-femmes:4"
        ],
        "paragraphs": [
          {
            "template": "Les [[p09-10]] dirigent des écoles, des hôpitaux et des œuvres d’assistance. Elles ouvrent à certaines femmes des responsabilités d’administration.",
            "fields": [
              {
                "id": "p09-10",
                "answer": "communautés religieuses féminines",
                "aliases": [],
                "explanation": "Cette capacité d’action s’exerce dans une Église dont la hiérarchie demeure masculine."
              }
            ]
          },
          {
            "template": "La [[p09-11]] vise à aider des personnes dans le besoin. Des [[p09-12]] soutiennent aussi l’éducation et des réformes sociales, comme la [[p09-13]].",
            "fields": [
              {
                "id": "p09-11",
                "answer": "philanthropie",
                "aliases": [],
                "explanation": "Les associations féminines ne défendent pas toutes les mêmes objectifs. La WCTU milite notamment pour la tempérance."
              },
              {
                "id": "p09-12",
                "answer": "organisations féminines anglophones",
                "aliases": [],
                "explanation": "Les associations féminines ne défendent pas toutes les mêmes objectifs. La WCTU milite notamment pour la tempérance."
              },
              {
                "id": "p09-13",
                "answer": "Woman’s Christian Temperance Union",
                "aliases": [
                  "Women’s Christian Temperance Union",
                  "WCTU"
                ],
                "explanation": "Les associations féminines ne défendent pas toutes les mêmes objectifs. La WCTU milite notamment pour la tempérance."
              }
            ]
          }
        ]
      }
    ],
    "bank": [
      {
        "id": "p09-01",
        "label": "Code civil de 1866"
      },
      {
        "id": "p09-10",
        "label": "communautés religieuses féminines"
      },
      {
        "id": "p09-04",
        "label": "droit de vote"
      },
      {
        "id": "p09-08",
        "label": "enseignement"
      },
      {
        "id": "p09-03",
        "label": "femmes mariées"
      },
      {
        "id": "p09-02",
        "label": "incapacité juridique"
      },
      {
        "id": "p09-07",
        "label": "industrie textile"
      },
      {
        "id": "p09-12",
        "label": "organisations féminines anglophones"
      },
      {
        "id": "p09-11",
        "label": "philanthropie"
      },
      {
        "id": "p09-06",
        "label": "salariat"
      },
      {
        "id": "p09-09",
        "label": "soins infirmiers"
      },
      {
        "id": "p09-05",
        "label": "travail domestique"
      },
      {
        "id": "p09-13",
        "label": "Woman’s Christian Temperance Union"
      }
    ]
  },
  {
    "number": 10,
    "title": "L’Église et les manifestations socioculturelles",
    "subtitle": "Idées, institutions, œuvres patriotiques et accès au savoir",
    "notionIds": [
      "presence-eglise-catholique",
      "manifestations-socioculturelles"
    ],
    "sections": [
      {
        "title": "L’influence de l’Église et ses opposants",
        "precisionIds": [
          "presence-eglise-catholique:1",
          "presence-eglise-catholique:2"
        ],
        "paragraphs": [
          {
            "template": "L’[[p10-01]] affirme notamment l’autorité du pape et une forte place de l’Église dans la société. L’[[p10-02]] conteste l’influence du clergé sur la vie publique.",
            "fields": [
              {
                "id": "p10-01",
                "answer": "ultramontanisme",
                "aliases": [],
                "explanation": "L’anticléricalisme ne signifie pas nécessairement un rejet de toute croyance religieuse."
              },
              {
                "id": "p10-02",
                "answer": "anticléricalisme",
                "aliases": [],
                "explanation": "L’anticléricalisme ne signifie pas nécessairement un rejet de toute croyance religieuse."
              }
            ]
          }
        ]
      },
      {
        "title": "Préserver une identité et organiser les services",
        "precisionIds": [
          "presence-eglise-catholique:3",
          "presence-eglise-catholique:4"
        ],
        "paragraphs": [
          {
            "template": "Le [[p10-03]] cherche à préserver notamment la [[p10-04]], la religion catholique et des traditions canadiennes-françaises.",
            "fields": [
              {
                "id": "p10-03",
                "answer": "nationalisme de survivance",
                "aliases": [],
                "explanation": "La survivance est une manière de concevoir la préservation de l’identité collective, et non une opinion partagée uniformément par toute la population."
              },
              {
                "id": "p10-04",
                "answer": "langue française",
                "aliases": [],
                "explanation": "La survivance est une manière de concevoir la préservation de l’identité collective, et non une opinion partagée uniformément par toute la population."
              }
            ]
          },
          {
            "template": "Le [[p10-05]] organise plusieurs institutions en réseaux [[p10-06]] et [[p10-07]]. L’éducation et l’assistance sont notamment marquées par cette séparation.",
            "fields": [
              {
                "id": "p10-05",
                "answer": "dualisme confessionnel",
                "aliases": [],
                "explanation": "La division confessionnelle se combine souvent à une division linguistique, sans correspondre parfaitement à celle-ci."
              },
              {
                "id": "p10-06",
                "answer": "catholiques",
                "aliases": [],
                "explanation": "La division confessionnelle se combine souvent à une division linguistique, sans correspondre parfaitement à celle-ci."
              },
              {
                "id": "p10-07",
                "answer": "protestants",
                "aliases": [],
                "explanation": "La division confessionnelle se combine souvent à une division linguistique, sans correspondre parfaitement à celle-ci."
              }
            ]
          }
        ]
      },
      {
        "title": "Les œuvres patriotiques",
        "precisionIds": [
          "manifestations-socioculturelles:1"
        ],
        "paragraphs": [
          {
            "template": "Les [[p10-08]] valorisent l’histoire et l’identité collective. L’historien [[p10-09]] publie une Histoire du Canada; le poète [[p10-10]] contribue aussi à cette affirmation culturelle.",
            "fields": [
              {
                "id": "p10-08",
                "answer": "œuvres patriotiques",
                "aliases": [],
                "explanation": "L’histoire, la poésie, les chants et les monuments peuvent devenir des supports de la mémoire collective."
              },
              {
                "id": "p10-09",
                "answer": "François-Xavier Garneau",
                "aliases": [
                  "Garneau"
                ],
                "explanation": "L’histoire, la poésie, les chants et les monuments peuvent devenir des supports de la mémoire collective."
              },
              {
                "id": "p10-10",
                "answer": "Octave Crémazie",
                "aliases": [
                  "Crémazie"
                ],
                "explanation": "L’histoire, la poésie, les chants et les monuments peuvent devenir des supports de la mémoire collective."
              }
            ]
          },
          {
            "template": "[[p10-11]] compose la musique d’Ô Canada, chant créé en 1880 avec des paroles d’Adolphe-Basile Routhier.",
            "fields": [
              {
                "id": "p10-11",
                "answer": "Calixa Lavallée",
                "aliases": [
                  "Lavallée"
                ],
                "explanation": "Ce chant appartient d’abord au contexte culturel canadien-français du 19e siècle."
              }
            ]
          }
        ]
      },
      {
        "title": "La littérature féminine et l’enseignement supérieur",
        "precisionIds": [
          "manifestations-socioculturelles:2",
          "manifestations-socioculturelles:3"
        ],
        "paragraphs": [
          {
            "template": "Félicité Angers écrit sous le nom de [[p10-12]]. Son roman [[p10-13]] illustre l’émergence de la littérature féminine.",
            "fields": [
              {
                "id": "p10-12",
                "answer": "Laure Conan",
                "aliases": [],
                "explanation": "Angéline de Montbrun paraît d’abord en revue en 1881-1882, puis en volume en 1884."
              },
              {
                "id": "p10-13",
                "answer": "Angéline de Montbrun",
                "aliases": [],
                "explanation": "Angéline de Montbrun paraît d’abord en revue en 1881-1882, puis en volume en 1884."
              }
            ]
          },
          {
            "template": "L’[[p10-14]] se développe notamment à l’[[p10-15]], fondée en 1852, et à l’[[p10-16]], dont la charte date de 1821. L’accès des femmes demeure limité et s’ouvre progressivement selon les établissements.",
            "fields": [
              {
                "id": "p10-14",
                "answer": "enseignement supérieur",
                "aliases": [],
                "explanation": "Les universités ne sont pas accessibles de manière égale à tous les groupes sociaux. Les ouvertures à l’éducation supérieure féminine sont graduelles."
              },
              {
                "id": "p10-15",
                "answer": "Université Laval",
                "aliases": [],
                "explanation": "Les universités ne sont pas accessibles de manière égale à tous les groupes sociaux. Les ouvertures à l’éducation supérieure féminine sont graduelles."
              },
              {
                "id": "p10-16",
                "answer": "Université McGill",
                "aliases": [],
                "explanation": "Les universités ne sont pas accessibles de manière égale à tous les groupes sociaux. Les ouvertures à l’éducation supérieure féminine sont graduelles."
              }
            ]
          }
        ]
      }
    ],
    "bank": [
      {
        "id": "p10-13",
        "label": "Angéline de Montbrun"
      },
      {
        "id": "p10-02",
        "label": "anticléricalisme"
      },
      {
        "id": "p10-11",
        "label": "Calixa Lavallée"
      },
      {
        "id": "p10-06",
        "label": "catholiques"
      },
      {
        "id": "p10-05",
        "label": "dualisme confessionnel"
      },
      {
        "id": "p10-14",
        "label": "enseignement supérieur"
      },
      {
        "id": "p10-09",
        "label": "François-Xavier Garneau"
      },
      {
        "id": "p10-04",
        "label": "langue française"
      },
      {
        "id": "p10-12",
        "label": "Laure Conan"
      },
      {
        "id": "p10-03",
        "label": "nationalisme de survivance"
      },
      {
        "id": "p10-10",
        "label": "Octave Crémazie"
      },
      {
        "id": "p10-07",
        "label": "protestants"
      },
      {
        "id": "p10-01",
        "label": "ultramontanisme"
      },
      {
        "id": "p10-15",
        "label": "Université Laval"
      },
      {
        "id": "p10-16",
        "label": "Université McGill"
      },
      {
        "id": "p10-08",
        "label": "œuvres patriotiques"
      }
    ]
  },
  {
    "number": 11,
    "title": "La première phase d’industrialisation",
    "subtitle": "Produire, transporter, travailler et vivre en ville",
    "notionIds": [
      "premiere-phase-industrialisation"
    ],
    "sections": [
      {
        "title": "L’investissement et les groupes sociaux",
        "precisionIds": [
          "premiere-phase-industrialisation:1"
        ],
        "paragraphs": [
          {
            "template": "Le [[p11-01]] repose notamment sur l’investissement de [[p11-02]] dans les entreprises. La [[p11-03]] possède des moyens de production, tandis que le [[p11-04]] vit principalement de son salaire.",
            "fields": [
              {
                "id": "p11-01",
                "answer": "capitalisme industriel",
                "aliases": [],
                "explanation": "Ces catégories aident à comprendre les rapports entre propriétaires et travailleurs. Les situations sociales restent diverses."
              },
              {
                "id": "p11-02",
                "answer": "capital",
                "aliases": [],
                "explanation": "Ces catégories aident à comprendre les rapports entre propriétaires et travailleurs. Les situations sociales restent diverses."
              },
              {
                "id": "p11-03",
                "answer": "bourgeoisie",
                "aliases": [],
                "explanation": "Ces catégories aident à comprendre les rapports entre propriétaires et travailleurs. Les situations sociales restent diverses."
              },
              {
                "id": "p11-04",
                "answer": "prolétariat",
                "aliases": [],
                "explanation": "Ces catégories aident à comprendre les rapports entre propriétaires et travailleurs. Les situations sociales restent diverses."
              }
            ]
          }
        ]
      },
      {
        "title": "L’organisation de la production",
        "precisionIds": [
          "premiere-phase-industrialisation:4"
        ],
        "paragraphs": [
          {
            "template": "La production se concentre dans les [[p11-05]]. La [[p11-06]] augmente l’usage des machines. La [[p11-07]] répartit la fabrication entre plusieurs tâches spécialisées.",
            "fields": [
              {
                "id": "p11-05",
                "answer": "manufactures",
                "aliases": [],
                "explanation": "La mécanisation concerne les outils et les machines; la division du travail concerne l’organisation des tâches."
              },
              {
                "id": "p11-06",
                "answer": "mécanisation",
                "aliases": [],
                "explanation": "La mécanisation concerne les outils et les machines; la division du travail concerne l’organisation des tâches."
              },
              {
                "id": "p11-07",
                "answer": "division du travail",
                "aliases": [],
                "explanation": "La mécanisation concerne les outils et les machines; la division du travail concerne l’organisation des tâches."
              }
            ]
          }
        ]
      },
      {
        "title": "L’énergie et les transports",
        "precisionIds": [
          "premiere-phase-industrialisation:2"
        ],
        "paragraphs": [
          {
            "template": "Le [[p11-08]] alimente des machines à [[p11-09]]. Le [[p11-10]] et le chemin de fer du [[p11-11]] facilitent le transport des matières premières et des marchandises dans l’est du continent.",
            "fields": [
              {
                "id": "p11-08",
                "answer": "charbon",
                "aliases": [],
                "explanation": "L’énergie hydraulique reste également importante. Le réseau associe canaux, navigation et chemins de fer."
              },
              {
                "id": "p11-09",
                "answer": "vapeur",
                "aliases": [],
                "explanation": "L’énergie hydraulique reste également importante. Le réseau associe canaux, navigation et chemins de fer."
              },
              {
                "id": "p11-10",
                "answer": "canal de Lachine",
                "aliases": [],
                "explanation": "L’énergie hydraulique reste également importante. Le réseau associe canaux, navigation et chemins de fer."
              },
              {
                "id": "p11-11",
                "answer": "Grand Tronc",
                "aliases": [],
                "explanation": "L’énergie hydraulique reste également importante. Le réseau associe canaux, navigation et chemins de fer."
              }
            ]
          }
        ]
      },
      {
        "title": "Les secteurs de production",
        "precisionIds": [
          "premiere-phase-industrialisation:3"
        ],
        "paragraphs": [
          {
            "template": "Le [[p11-12]] et la [[p11-13]] comptent parmi les secteurs en expansion. La transformation alimentaire, le bois et la métallurgie se développent aussi.",
            "fields": [
              {
                "id": "p11-12",
                "answer": "textile",
                "aliases": [],
                "explanation": "L’industrialisation concerne plusieurs productions. Son rythme et son organisation varient selon les secteurs."
              },
              {
                "id": "p11-13",
                "answer": "chaussure",
                "aliases": [],
                "explanation": "L’industrialisation concerne plusieurs productions. Son rythme et son organisation varient selon les secteurs."
              }
            ]
          }
        ]
      },
      {
        "title": "Les conditions de vie et de travail",
        "precisionIds": [
          "premiere-phase-industrialisation:5"
        ],
        "paragraphs": [
          {
            "template": "L’[[p11-14]] de certains logements et des installations sanitaires favorise les maladies. Le [[p11-15]] s’ajoute au travail des hommes et des femmes dans plusieurs établissements.",
            "fields": [
              {
                "id": "p11-14",
                "answer": "insalubrité",
                "aliases": [],
                "explanation": "Les journées sont souvent longues et les salaires inégaux. Les risques diffèrent selon l’emploi, l’âge et le sexe."
              },
              {
                "id": "p11-15",
                "answer": "travail des enfants",
                "aliases": [],
                "explanation": "Les journées sont souvent longues et les salaires inégaux. Les risques diffèrent selon l’emploi, l’âge et le sexe."
              }
            ]
          }
        ]
      },
      {
        "title": "L’action collective et les villes",
        "precisionIds": [
          "premiere-phase-industrialisation:6",
          "premiere-phase-industrialisation:7"
        ],
        "paragraphs": [
          {
            "template": "Les travailleurs se regroupent dans des [[p11-16]]. La [[p11-17]] est une forme d’action collective utilisée pour défendre leurs conditions de travail.",
            "fields": [
              {
                "id": "p11-16",
                "answer": "syndicats",
                "aliases": [],
                "explanation": "Un syndicat est une organisation; une grève est une action. Ces deux mots ne sont pas interchangeables."
              },
              {
                "id": "p11-17",
                "answer": "grève",
                "aliases": [],
                "explanation": "Un syndicat est une organisation; une grève est une action. Ces deux mots ne sont pas interchangeables."
              }
            ]
          },
          {
            "template": "L’[[p11-18]] désigne la croissance de la population urbaine et du poids des villes. Elle est notamment alimentée par l’exode rural et l’immigration.",
            "fields": [
              {
                "id": "p11-18",
                "answer": "urbanisation",
                "aliases": [],
                "explanation": "Au Québec, la population reste majoritairement rurale pendant la période 1840-1896, malgré la croissance des villes."
              }
            ]
          }
        ]
      }
    ],
    "bank": [
      {
        "id": "p11-03",
        "label": "bourgeoisie"
      },
      {
        "id": "p11-10",
        "label": "canal de Lachine"
      },
      {
        "id": "p11-02",
        "label": "capital"
      },
      {
        "id": "p11-01",
        "label": "capitalisme industriel"
      },
      {
        "id": "p11-08",
        "label": "charbon"
      },
      {
        "id": "p11-13",
        "label": "chaussure"
      },
      {
        "id": "p11-07",
        "label": "division du travail"
      },
      {
        "id": "p11-11",
        "label": "Grand Tronc"
      },
      {
        "id": "p11-17",
        "label": "grève"
      },
      {
        "id": "p11-14",
        "label": "insalubrité"
      },
      {
        "id": "p11-05",
        "label": "manufactures"
      },
      {
        "id": "p11-06",
        "label": "mécanisation"
      },
      {
        "id": "p11-04",
        "label": "prolétariat"
      },
      {
        "id": "p11-16",
        "label": "syndicats"
      },
      {
        "id": "p11-12",
        "label": "textile"
      },
      {
        "id": "p11-15",
        "label": "travail des enfants"
      },
      {
        "id": "p11-18",
        "label": "urbanisation"
      },
      {
        "id": "p11-09",
        "label": "vapeur"
      }
    ]
  },
  {
    "number": 12,
    "title": "La forêt et les exploitations agricoles",
    "subtitle": "Ressources, marchés et transformations du monde rural",
    "notionIds": [
      "industrie-forestiere",
      "exploitations-agricoles"
    ],
    "sections": [
      {
        "title": "Les régions forestières et la transformation du bois",
        "precisionIds": [
          "industrie-forestiere:1",
          "industrie-forestiere:2"
        ],
        "paragraphs": [
          {
            "template": "L’[[p12-01]] et le [[p12-02]] deviennent d’importantes régions d’exploitation forestière. L’essor de cette activité transforme l’occupation du territoire.",
            "fields": [
              {
                "id": "p12-01",
                "answer": "Outaouais",
                "aliases": [],
                "explanation": "L’exploitation et la colonisation touchent des territoires autochtones déjà occupés et utilisés."
              },
              {
                "id": "p12-02",
                "answer": "Saguenay",
                "aliases": [],
                "explanation": "L’exploitation et la colonisation touchent des territoires autochtones déjà occupés et utilisés."
              }
            ]
          },
          {
            "template": "Le [[p12-03]] est transformé en planches dans des [[p12-04]]. La [[p12-05]] consiste à faire flotter les billes sur les cours d’eau vers les lieux de transformation.",
            "fields": [
              {
                "id": "p12-03",
                "answer": "bois de sciage",
                "aliases": [],
                "explanation": "Le bois de sciage se distingue du bois équarri. Les cours d’eau jouent un rôle majeur dans le transport forestier."
              },
              {
                "id": "p12-04",
                "answer": "scieries",
                "aliases": [],
                "explanation": "Le bois de sciage se distingue du bois équarri. Les cours d’eau jouent un rôle majeur dans le transport forestier."
              },
              {
                "id": "p12-05",
                "answer": "drave",
                "aliases": [],
                "explanation": "Le bois de sciage se distingue du bois équarri. Les cours d’eau jouent un rôle majeur dans le transport forestier."
              }
            ]
          },
          {
            "template": "Les [[p12-06]] répondent notamment aux besoins des marchés britannique et américain.",
            "fields": [
              {
                "id": "p12-06",
                "answer": "exportations",
                "aliases": [],
                "explanation": "Les débouchés extérieurs contribuent à la croissance du secteur, avec des variations selon les périodes."
              }
            ]
          }
        ]
      },
      {
        "title": "Le développement de la production laitière",
        "precisionIds": [
          "exploitations-agricoles:1"
        ],
        "paragraphs": [
          {
            "template": "La [[p12-07]] prend de l’importance. Des fabriques transforment le lait en [[p12-08]] et en [[p12-09]], vendus sur les marchés locaux ou extérieurs.",
            "fields": [
              {
                "id": "p12-07",
                "answer": "production laitière",
                "aliases": [],
                "explanation": "La transformation laitière lie les fermes aux fabriques, aux moyens de transport et aux marchés."
              },
              {
                "id": "p12-08",
                "answer": "beurre",
                "aliases": [],
                "explanation": "La transformation laitière lie les fermes aux fabriques, aux moyens de transport et aux marchés."
              },
              {
                "id": "p12-09",
                "answer": "fromage",
                "aliases": [],
                "explanation": "La transformation laitière lie les fermes aux fabriques, aux moyens de transport et aux marchés."
              }
            ]
          }
        ]
      },
      {
        "title": "Les machines et les droits seigneuriaux",
        "precisionIds": [
          "exploitations-agricoles:2",
          "exploitations-agricoles:3"
        ],
        "paragraphs": [
          {
            "template": "La [[p12-10]] introduit des outils comme la faucheuse et la batteuse. Les moyens financiers des fermes influencent leur adoption.",
            "fields": [
              {
                "id": "p12-10",
                "answer": "mécanisation",
                "aliases": [],
                "explanation": "L’usage d’une machine ne signifie pas nécessairement l’usage d’un moteur : la traction animale demeure importante."
              }
            ]
          },
          {
            "template": "En 1854, une loi abolit les [[p12-11]]. Des [[p12-12]] continuent toutefois d’être payées jusqu’à leur rachat : tous les paiements ne disparaissent donc pas immédiatement.",
            "fields": [
              {
                "id": "p12-11",
                "answer": "droits seigneuriaux",
                "aliases": [],
                "explanation": "L’abolition du régime change le mode de tenure, mais laisse subsister des obligations financières pendant longtemps."
              },
              {
                "id": "p12-12",
                "answer": "rentes seigneuriales",
                "aliases": [
                  "rentes constituées"
                ],
                "explanation": "L’abolition du régime change le mode de tenure, mais laisse subsister des obligations financières pendant longtemps."
              }
            ]
          }
        ]
      }
    ],
    "bank": [
      {
        "id": "p12-08",
        "label": "beurre"
      },
      {
        "id": "p12-03",
        "label": "bois de sciage"
      },
      {
        "id": "p12-05",
        "label": "drave"
      },
      {
        "id": "p12-11",
        "label": "droits seigneuriaux"
      },
      {
        "id": "p12-06",
        "label": "exportations"
      },
      {
        "id": "p12-09",
        "label": "fromage"
      },
      {
        "id": "p12-10",
        "label": "mécanisation"
      },
      {
        "id": "p12-01",
        "label": "Outaouais"
      },
      {
        "id": "p12-07",
        "label": "production laitière"
      },
      {
        "id": "p12-12",
        "label": "rentes seigneuriales"
      },
      {
        "id": "p12-02",
        "label": "Saguenay"
      },
      {
        "id": "p12-04",
        "label": "scieries"
      }
    ]
  }
];
