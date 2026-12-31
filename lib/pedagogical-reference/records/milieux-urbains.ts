import type { HistoricalClaim, HistoricalManualSection, HistoricalRecord, ReferenceSource } from "../types.ts";

const NOTION = "milieux-urbains";
const PREFIX = "mono:" + NOTION;

function source(key: string, kind: ReferenceSource["kind"], title: string, publisher: string, url: string, locator: string): ReferenceSource {
  return { id: PREFIX + ":source:" + key, kind, title, publisher, url, locator, verificationStatus: "verified" };
}

const sources = {
  programme: source("programme", "official-program", "Histoire du Québec et du Canada, deuxième cycle du secondaire", "Gouvernement du Québec",
    "https://cdn-contenu.quebec.ca/cdn-contenu/education/pfeq/secondaire/programmes/PFEQ-histoire-quebec-canada-secondaire.pdf#page=56",
    "4e secondaire, p. 49 pour le portrait de l’urbanisation et p. 52 pour les trois précisions de la rubrique Milieux urbains."),
  quebec: source("quebec", "government", "Une ère de transformation (1867-1945)", "Ville de Québec",
    "https://www.ville.quebec.qc.ca/apropos/portrait/histoire/1867-1945.aspx",
    "Passages sur les manufactures, les travaux de la crise, les annexions, Limoilou, le parc Victoria, la grippe de 1918 et la force électrique."),
  demographie: source("demographie", "government", "Glossaire démographique", "Statistique Canada",
    "https://www150.statcan.gc.ca/n1/pub/91-209-x/2014001/gloss-fra.htm",
    "Entrée « Mortalité infantile ». Définition uniquement."),
  lait: source("lait", "government", "Mieux vivre avec notre enfant de la grossesse à deux ans, 2020", "Institut national de santé publique du Québec",
    "https://cdn-contenu.quebec.ca/cdn-contenu/services_quebec/MV_FR_2020.pdf#page=415",
    "Rubrique sur le lait pasteurisé, pour la définition du procédé uniquement."),
  sante: source("sante", "museum-or-archive", "Danger! La santé des Montréalais est menacée", "Encyclopédie du MEM, Montréal",
    "https://ville.montreal.qc.ca/memoiresdesmontrealais/danger-la-sante-des-montrealais-est-menacee?page=1",
    "Rubriques sur les logements insalubres, la qualité du lait et les bains publics. Données sur les dispensaires en 1913."),
  bains: source("bains", "museum-or-archive", "Prendre un bain aux bains", "Encyclopédie du MEM, Montréal",
    "https://ville.montreal.qc.ca/memoiresdesmontrealais/prendre-un-bain-aux-bains",
    "Équipement des logements vers 1900, premiers bains couverts et cours de natation au bain Maisonneuve en 1931."),
  hogan: source("hogan", "museum-or-archive", "Le bain Hogan va être sous peu inauguré", "La Presse, BAnQ numérique",
    "https://numerique.banq.qc.ca/patrimoine/details/52327/2958817",
    "27 novembre 1931, p. 2, description de la piscine sous la rubrique « Aménagement moderne »."),
  atwater: source("atwater", "government", "Usine Atwater, avis A15-SO-01", "Conseil du patrimoine de Montréal",
    "https://ville.montreal.qc.ca/pls/portal/docs/PAGE/CONSEIL_PATRIMOINE_MTL_FR/MEDIA/DOCUMENTS/A15-SO-01%20USINE%20ATWATER.PDF",
    "P. 1-2, historique de l’aqueduc, décision de 1910 et construction de l’usine de filtration de 1912 à 1918."),
  mauricie: { ...source("mauricie", "academic", "L’hygiène publique au Québec de 1887 à 1939, centralisation, normalisation et médicalisation", "Recherches sociographiques, vol. 37, no 2, 1996",
    "https://www.erudit.org/fr/revues/rs/1996-v37-n2-rs1597/057034ar.pdf#page=9",
    "Passage sur la surveillance provinciale de l’eau à Shawinigan en 1911, appel de note 14."), creator: "François Guérard" },
  tramway: source("tramway", "museum-or-archive", "Tramways", "Archives de la Ville de Québec",
    "https://www.ville.quebec.qc.ca/citoyens/patrimoine/archives/pages_histoire/tramways.aspx",
    "Électrification en 1897, viaduc de la côte du Palais, prolongements vers Sillery et Beauport et transition vers l’autobus."),
  arvida: source("arvida", "government", "Lieu historique national du Canada d’Arvida", "Parcs Canada",
    "https://www.pc.gc.ca/apps/dfhd/page_nhs_fra.aspx?i=89526&id=13336",
    "Plaques et valeur patrimoniale. Fondation en 1926, plan des rues, espaces verts et logement des travailleurs."),
  guerre: source("guerre", "government", "Découvrir Québec — Arrondissement de La Cité-Limoilou", "Ville de Québec",
    "https://www.ville.quebec.qc.ca/publications/patrimoine/docs/D%C3%A9couvrir%20Qu%C3%A9bec%20-%20Arrondissement%20de%20La%20Cit%C3%A9-Limoilou.pdf#page=85",
    "Rubrique « Économie maximale et espace minimal » sur les maisons de guerre près du pont Scott et de Saint-Malo en 1942."),
};

type SourceKey = keyof typeof sources;
function statement(key: string, text: string, ...refs: SourceKey[]) {
  return { id: PREFIX + ":" + key, text, sourceIds: refs.map(ref => sources[ref].id) };
}

function claim(key: string, claimKind: HistoricalClaim["claimKind"], text: string, ...refs: SourceKey[]): HistoricalClaim {
  return { ...statement(key, text, ...refs), claimKind };
}

function row(key: string, cells: [string, string, string], ...refs: SourceKey[]) {
  return { ...statement("tableau:" + key, cells.join(" — "), ...refs), cells };
}

const sections: HistoricalManualSection[] = [
  {
    id: PREFIX + ":urbanisation",
    title: "Quand la majorité des Québécois vit en ville",
    purpose: "Situer la croissance urbaine et les besoins qu’elle entraîne.",
    paragraphs: [
      claim("urbanisation:majorite", "fact", "Au Québec, la population urbaine devient majoritaire au cours des années 1910. Le recensement de 1921 confirme ce changement. Cela signifie que plus de la moitié de la population de la province vit en milieu urbain. Montréal attire de nombreux nouveaux résidents, tout comme Québec, Hull et Sherbrooke.", "programme"),
      claim("urbanisation:emplois", "interpretation", "Pourquoi quitter la campagne pour la ville? À Québec, les manufactures de chaussures, de meubles et de vêtements offrent des emplois. Le commerce attire aussi une clientèle de toute la région. Les familles qui s’installent en ville cherchent un logement, doivent se déplacer et ont besoin d’eau potable. La croissance des emplois transforme ainsi les besoins des quartiers.", "quebec", "programme"),
      claim("urbanisation:limites", "nuance", "La population de la ville de Québec passe d’environ 69 000 habitants en 1900 à 150 000 en 1931. Une partie de la hausse vient des arrivées de la campagne. Une autre tient à l’annexion de municipalités voisines, dont Limoilou en 1909. Une famille de Limoilou peut donc entrer dans les statistiques de Québec sans avoir déménagé.", "quebec"),
    ],
  },
  {
    id: PREFIX + ":habitat",
    title: "Du logement ouvrier au quartier planifié",
    purpose: "Comparer des conditions de logement et des façons d’aménager la ville.",
    paragraphs: [
      claim("habitat:montreal", "fact", "Dans les quartiers ouvriers de Montréal, les revenus modestes des familles limitent le loyer qu’elles peuvent payer. Pour répondre à la demande, des propriétaires font construire rapidement des logements à faible coût. Certains sont sombres, mal aérés et surpeuplés. Des médecins du Bureau de santé dénoncent ces conditions.", "sante"),
      claim("habitat:risques", "interpretation", "Lorsque plusieurs personnes se partagent un espace exigu et mal ventilé, une infection qui se transmet d’une personne à l’autre peut circuler plus facilement. Dans les rues et les cours, l’accumulation des déchets et la mauvaise évacuation des eaux usées posent d’autres problèmes de salubrité. Les gestes d’une seule famille ont peu d’effet sur l’état de tout le quartier.", "sante"),
      claim("habitat:arvida", "fact", "Au Saguenay, l’Aluminum Company of America fait planifier Arvida en 1926 pour loger les travailleurs de son complexe d’aluminium. Les plans prévoient des rues bordées d’arbres, des espaces verts et plusieurs modèles de maisons. L’entreprise intervient à la fois dans l’organisation du travail et dans celle du milieu de vie.", "arvida"),
      claim("habitat:guerre", "nuance", "À Québec, en 1942, la société fédérale Wartime Housing construit rapidement une centaine de petites maisons de bois près du pont Scott pour loger des travailleurs de l’industrie de guerre. Comme à Arvida, l’emploi industriel explique le choix du site. Ici, c’est une société publique qui répond à un besoin urgent de logements près des usines.", "guerre", "arvida"),
    ],
  },
  {
    id: PREFIX + ":sante",
    title: "Prévenir les maladies et protéger les nourrissons",
    purpose: "Relier chaque risque sanitaire à une mesure de prévention et à son effet recherché.",
    paragraphs: [
      claim("sante:risque", "fact", "À Montréal, les médecins du Bureau de santé enquêtent sur les causes de la mortalité infantile, c’est-à-dire les décès d’enfants avant leur premier anniversaire. Ils s’inquiètent notamment de la mauvaise qualité du lait donné aux nourrissons. Un lait contaminé peut provoquer des diarrhées graves chez les bébés.", "sante", "demographie"),
      claim("sante:lait", "fact", "Des initiatives privées donnent naissance à des dispensaires appelés Gouttes de lait. En 1913, Montréal en compte 26. On y distribue du lait pasteurisé et on conseille les mères sur l’alimentation des nourrissons. La pasteurisation consiste à chauffer le lait pour détruire des microbes qui peuvent causer des maladies.", "sante", "lait"),
      claim("sante:grippe", "fact", "À Québec, quand la grippe espagnole se répand à l’automne 1918, le Bureau de santé ordonne la fermeture des écoles, des théâtres et des églises. Il limite aussi les heures d’ouverture des magasins. En réduisant les rassemblements, les autorités cherchent à ralentir la transmission de la maladie.", "quebec"),
      claim("sante:portee", "nuance", "La distribution d’un lait plus sûr et la fermeture de lieux de rassemblement relèvent toutes deux de la santé publique. La première vise surtout les nourrissons et agit sur leur alimentation. La seconde touche une large partie de la population et agit sur les contacts. Pour mesurer le résultat d’une intervention, il faudrait aussi connaître l’évolution des maladies ou des décès dans la population visée.", "sante", "quebec"),
    ],
  },
  {
    id: PREFIX + ":eau",
    title: "De l’eau au robinet, mais de quelle qualité?",
    purpose: "Distinguer la distribution de l’eau, son traitement et l’évacuation des eaux usées.",
    paragraphs: [
      claim("eau:reseaux", "fact", "Dans un logement raccordé aux deux réseaux, l’aqueduc apporte l’eau jusqu’au robinet et les égouts emportent les eaux usées. Un réservoir permet de garder une réserve d’eau. Une usine de filtration intervient sur sa qualité avant la distribution. L’existence de conduites ne garantit donc pas, à elle seule, que l’eau est potable.", "atwater", "bains", "quebec"),
      claim("eau:atwater", "fact", "En 1910, une épidémie de fièvre typhoïde pousse les autorités de Montréal à décider de filtrer et de chlorer l’eau de l’aqueduc. La Ville entreprend la construction de l’usine de filtration Atwater en 1912 et l’achève en 1918. Le traitement de l’eau vise à limiter la transmission de maladies par l’eau de consommation.", "atwater"),
      claim("eau:shawinigan", "nuance", "À Shawinigan en 1911, le Conseil d’hygiène de la province de Québec réclame des échantillons d’eau et exige l’installation d’un appareil de chloration lors d’une épidémie. L’appareil est installé, mais on néglige de l’approvisionner en produits chimiques. Cet exemple montre pourquoi l’entretien et la surveillance du réseau comptent autant que sa construction.", "mauricie"),
      claim("eau:travaux", "interpretation", "Pendant la crise des années 1930, la Ville de Québec entreprend des travaux pour venir en aide aux chômeurs. Elle fait notamment aménager un réservoir d’eau potable sous les plaines d’Abraham et construire un égout collecteur. Ces chantiers ont un double effet. Ils procurent du travail et équipent durablement la ville.", "quebec"),
    ],
  },
  {
    id: PREFIX + ":mobilite",
    title: "Comment le tramway rapproche les quartiers",
    purpose: "Montrer comment les réseaux de transport modifient les déplacements et le paysage urbain.",
    paragraphs: [
      claim("mobilite:electrification", "fact", "À Québec, l’électricité sert déjà à éclairer des rues et des places publiques à la fin du XIXe siècle. En 1897, les tramways électriques remplacent les voitures tirées par des chevaux et relient notamment la basse-ville à la haute-ville. Pour leur permettre de gravir la côte du Palais, on aménage un viaduc. Le relief de la ville influence donc le tracé du réseau.", "quebec", "tramway"),
      claim("mobilite:extension", "interpretation", "Au début des années 1910, le réseau de tramway s’étend vers Sillery et la côte de Beauport. Les personnes qui vivent près des lignes peuvent plus facilement rejoindre d’autres quartiers pour travailler, faire leurs achats ou se divertir. Habiter plus loin de sa destination quotidienne devient alors plus pratique.", "tramway", "quebec", "programme"),
      claim("mobilite:autobus", "nuance", "Le réseau de transport en commun change par étapes. À partir de 1937, à Québec, la Quebec Power Company remplace progressivement les tramways par des autobus. Ces deux moyens de transport coexistent encore en 1945. Le service de transport collectif se poursuit alors que les véhicules et les équipements utilisés changent.", "tramway"),
    ],
  },
  {
    id: PREFIX + ":services",
    title: "Se laver, faire ses courses et se divertir",
    purpose: "Reconnaître les services urbains et expliquer les différences d’accès.",
    paragraphs: [
      claim("services:bains", "fact", "Vers 1900, à Montréal, de nombreux ménages ont l’eau courante, mais peu ont une baignoire ou de l’eau chaude. Les bains publics offrent donc aux habitants des quartiers ouvriers un endroit où se laver. En 1908, un établissement chauffé permet de le faire toute l’année.", "bains", "sante"),
      claim("services:loisirs", "fact", "Un même équipement peut remplir plusieurs fonctions. En 1931, le bain Maisonneuve, à Montréal, offre des cours de natation. La même année, avant l’ouverture du bain Hogan, La Presse décrit une piscine assez longue pour accueillir des compétitions. À Québec, le parc Victoria, inauguré en 1897 comme lieu de détente, accueille des balançoires et des piscines en 1928. Ces aménagements donnent aux familles de nouvelles possibilités de loisirs en ville.", "bains", "hogan", "quebec"),
      claim("services:commerce", "fact", "Dans le quartier Saint-Roch de Québec, les boutiques, les hôtels et les lieux de divertissement se côtoient rue Saint-Joseph. Les commerces de Québec attirent aussi les habitants de la région. Les transports et les communications facilitent les échanges avec la campagne, même si les services restent plus concentrés en ville.", "quebec", "programme"),
      claim("services:acteurs", "nuance", "Qui fournit ces services? Une municipalité peut construire un bain public, une compagnie exploiter une ligne de tramway et une association ouvrir un dispensaire. Le mot « service » désigne ce que les habitants peuvent faire ou obtenir. Pour savoir s’ils en bénéficient vraiment, il faut aussi regarder le quartier desservi, la période d’ouverture et les personnes admises.", "bains", "sante", "tramway"),
    ],
    tables: [{
      id: PREFIX + ":tableau",
      title: "De l’équipement au service rendu",
      introduction: "Pour interpréter une photographie ou un plan, partir de ce qui est visible et expliquer à quel besoin cela répond.",
      columns: ["Équipement", "Service rendu", "Ce que l’exemple permet de comprendre"],
      rows: [
        row("eau", ["Usine Atwater, Montréal", "Traiter l’eau avant sa distribution", "Une ville peut déjà avoir un aqueduc et devoir améliorer la qualité de l’eau."], "atwater"),
        row("viaduc", ["Rails et viaduc de la côte du Palais, Québec", "Transporter les voyageurs entre la basse-ville et la haute-ville", "Une pente oblige à adapter le parcours du tramway."], "tramway"),
        row("bain", ["Bain public chauffé, Montréal", "Permettre de se laver en toute saison", "L’eau courante au logement ne garantit pas l’accès à une baignoire."], "bains"),
        row("parc", ["Piscines du parc Victoria, Québec", "Offrir des loisirs de plein air", "Un espace de promenade peut aussi devenir un lieu d’activité physique."], "quebec"),
      ],
    }],
  },
];

const precisions = [
  { label: "Santé publique", chapters: ["habitat", "sante", "eau"],
    summary: "Conditions sanitaires des logements, prévention des maladies, protection des nourrissons et contrôle de la qualité de l’eau." },
  { label: "Infrastructures", chapters: ["urbanisation", "habitat", "eau", "mobilite"],
    summary: "Expansion des villes, aménagement des quartiers, aqueducs, égouts, filtration, éclairage et réseaux de transport." },
  { label: "Services", chapters: ["sante", "mobilite", "services"],
    summary: "Dispensaires, transport collectif, bains publics, commerces et loisirs. Rôle des municipalités, des compagnies et des associations." },
];

export const URBAN_AREAS_HISTORICAL_RECORD: HistoricalRecord = {
  schemaVersion: 1,
  id: "historical-record:" + NOTION,
  knowledgeHeadingId: NOTION,
  status: "ready-for-review",
  title: "Dossier historique — Milieux urbains",
  scope: "Le Québec de 1896 à 1945, durant la période « Les nationalismes et l’autonomie du Canada ».",
  manual: {
    title: "Les milieux urbains au Québec de 1896 à 1945",
    purpose: "Comment la croissance des villes transforme-t-elle la vie quotidienne? Le dossier relie les besoins des habitants, les aménagements réalisés et les services auxquels les familles ont accès.",
    audience: "internal-pedagogical-reference",
    editorialMethod: "Synthèse originale. Les exemples sont situés dans une ville et une période précises. Les sources contemporaines de démographie et de santé servent uniquement à définir les termes. Les liens de cause à effet proposés précisent ce que les exemples permettent de conclure.",
    scopeBoundary: "Les loisirs sont abordés sous l’angle des lieux et des services accessibles en ville. La diffusion des divertissements par la presse, la radio et le cinéma relève de la notion « Culture de masse ». L’urbanisation commence avant 1896. Les industries, les migrations, la crise et les guerres interviennent ici pour leurs effets sur la vie en ville. Les grands ensembles de banlieue de l’après-guerre et le métro de Montréal sont hors période. Les exemples locaux ne constituent pas une liste de faits à exiger de l’élève.",
    sections,
  },
  knowledgePrecisions: precisions.map(({ label, chapters, summary }, index) => {
    const linked = sections.filter(section => chapters.some(key => section.id === PREFIX + ":" + key))
      .flatMap(section => [...section.paragraphs, ...(section.tables ?? []).flatMap(table => table.rows)]);
    return {
      id: PREFIX + ":precision:" + (index + 1), officialOrder: index + 1, officialLabel: label,
      text: summary, coverageStatus: "complete", linkedStatementIds: linked.map(item => item.id),
      sourceIds: [...new Set([sources.programme.id, ...linked.flatMap(item => item.sourceIds)])],
    };
  }),
  narrative: [
    claim("synthese:croissance", "fact", "Le Québec devient majoritairement urbain dans les années 1910. Dans les villes, la croissance de la population accroît la demande de logements et de services.", "programme", "sante"),
    claim("synthese:prevention", "interpretation", "Traiter l’eau et offrir du lait pasteurisé aux familles permettent d’agir à la source de certains risques sanitaires.", "atwater", "sante", "lait"),
    claim("synthese:acces", "nuance", "Le développement des réseaux améliore les possibilités de déplacement et d’hygiène. Les avantages varient selon les équipements du logement et la proximité des services.", "bains", "tramway"),
  ],
  chronologicalMarkers: [
    { dateLabel: "1897", sortYear: 1897, ...statement("date:tramway", "Le tramway électrique entre en service à Québec.", "tramway") },
    { dateLabel: "1910", sortYear: 1910, ...statement("date:typhoide", "Après une épidémie de typhoïde, Montréal décide de filtrer et de chlorer son eau.", "atwater") },
    { dateLabel: "1913", sortYear: 1913, ...statement("date:lait", "Montréal compte 26 dispensaires Gouttes de lait.", "sante") },
    { dateLabel: "1918", sortYear: 1918, ...statement("date:grippe", "La grippe espagnole entraîne des fermetures de lieux publics à Québec.", "quebec") },
    { dateLabel: "1921", sortYear: 1921, ...statement("date:recensement", "Le recensement confirme que la population du Québec est majoritairement urbaine.", "programme") },
    { dateLabel: "1926", sortYear: 1926, ...statement("date:arvida", "Fondation d’Arvida au Saguenay.", "arvida") },
    { dateLabel: "Années 1930", sortYear: 1930, ...statement("date:travaux", "Québec mène des travaux d’aqueduc et d’égout pour aider les chômeurs.", "quebec") },
    { dateLabel: "1942", sortYear: 1942, ...statement("date:guerre", "Des maisons sont construites à Québec pour loger des travailleurs de l’industrie de guerre.", "guerre") },
  ],
  actors: [
    { name: "Familles ouvrières", actorType: "group", ...statement("acteur:familles", "Le revenu familial limite le choix du logement et des équipements disponibles à domicile.", "sante", "bains") },
    { name: "Municipalités", actorType: "institution", ...statement("acteur:villes", "Les villes aménagent des infrastructures et offrent des services de proximité.", "quebec", "atwater", "bains") },
    { name: "Bureaux de santé municipaux", actorType: "institution", ...statement("acteur:bureaux", "Ils repèrent les risques sanitaires et interviennent pour prévenir la propagation des maladies.", "sante", "quebec") },
    { name: "Conseil d’hygiène de la province de Québec", actorType: "institution", ...statement("acteur:conseil", "Il intervient auprès des municipalités pour faire surveiller et traiter l’eau.", "mauricie") },
    { name: "Entreprises privées", actorType: "group", ...statement("acteur:compagnies", "Certaines exploitent les transports collectifs ou font aménager une ville pour leurs travailleurs.", "tramway", "arvida") },
  ],
  territories: [
    statement("lieu:montreal", "Montréal offre des exemples de prévention sanitaire dans les quartiers ouvriers et de traitement de l’eau à l’échelle municipale.", "sante", "atwater"),
    statement("lieu:quebec", "À Québec, les côtes, les quartiers annexés et les pôles commerciaux permettent d’étudier les déplacements et l’expansion de la ville.", "tramway", "quebec"),
    statement("lieu:regions", "En Mauricie, Shawinigan illustre les difficultés du contrôle de l’eau. Au Saguenay, Arvida illustre la planification d’une ville industrielle.", "mauricie", "arvida"),
  ],
  relationships: [
    { relationshipType: "cause", relatedKnowledgeHeadingIds: ["flux-migratoires"], ...statement("lien:arrivees", "Les arrivées de nouveaux résidents accroissent les besoins en logements dans les villes.", "programme", "sante") },
    { relationshipType: "consequence", relatedKnowledgeHeadingIds: ["deuxieme-phase-d-industrialisation"], ...statement("lien:industrie", "Le complexe d’aluminium suscite l’aménagement d’une ville pour ses travailleurs à Arvida.", "arvida") },
    { relationshipType: "connection", relatedKnowledgeHeadingIds: ["grande-depression"], ...statement("lien:crise", "À Québec, les travaux municipaux répondent à la fois au chômage et aux besoins en infrastructures.", "quebec") },
    { relationshipType: "connection", relatedKnowledgeHeadingIds: ["seconde-guerre-mondiale"], ...statement("lien:guerre", "La production de guerre entraîne un besoin de logements à proximité des emplois à Québec.", "guerre") },
  ],
  vocabulary: [
    { term: "Urbanisation", ...statement("mot:urbanisation", "Augmentation de la part de la population qui vit en ville, souvent accompagnée d’une extension du territoire bâti.", "programme") },
    { term: "Annexion", ...statement("mot:annexion", "Intégration d’un territoire voisin à celui d’une municipalité.", "quebec") },
    { term: "Insalubrité", ...statement("mot:insalubrite", "État d’un milieu qui présente des risques pour la santé, par exemple à cause de l’accumulation des déchets.", "sante") },
    { term: "Santé publique", ...statement("mot:sante", "Ensemble des actions collectives qui protègent la santé d’une population et préviennent les maladies.", "sante", "quebec") },
    { term: "Mortalité infantile", ...statement("mot:mortalite", "Décès des enfants de moins d’un an.", "demographie") },
    { term: "Dispensaire", ...statement("mot:dispensaire", "Lieu où l’on reçoit des soins ou des conseils de santé sans être hospitalisé.", "sante") },
    { term: "Infrastructure", ...statement("mot:infrastructure", "Installation matérielle qui permet d’assurer une activité ou un service, par exemple les rails du tramway.", "tramway") },
    { term: "Service urbain", ...statement("mot:service", "Prestation offerte aux habitants d’une ville, comme le transport en commun.", "programme", "tramway") },
  ],
  misconceptions: [
    { misconception: "Tout le Québec devient urbain en 1921.", ...statement("erreur:majorite", "Le recensement confirme une majorité urbaine acquise durant la décennie précédente. Une partie importante de la population habite toujours la campagne.", "programme") },
    { misconception: "Les habitants d’une ville ont tous les mêmes conditions de logement.", ...statement("erreur:logement", "Le revenu, la qualité des habitations et l’équipement des logements varient. Même avec l’eau courante, beaucoup de familles montréalaises n’ont pas de baignoire vers 1900.", "bains", "sante") },
    { misconception: "Les égouts apportent de l’eau potable aux maisons.", ...statement("erreur:eau", "L’aqueduc distribue l’eau. Les égouts évacuent les eaux usées. Le traitement de l’eau destinée à la consommation remplit une autre fonction.", "atwater", "bains", "quebec") },
    { misconception: "Les Gouttes de lait sont des usines de transformation du lait.", ...statement("erreur:lait", "Les dispensaires étudiés offrent aux familles du lait pasteurisé et des conseils sur l’alimentation des nourrissons.", "sante") },
    { misconception: "Tout service offert en ville est géré par la municipalité.", ...statement("erreur:gestion", "À Québec, des compagnies exploitent le tramway. À Montréal, des initiatives privées sont à l’origine des Gouttes de lait.", "tramway", "sante") },
  ],
  expectedLearning: [
    { origin: "socrato-editorial-derivation", programBasis: "Milieux urbains, a. Santé publique, p. 52", knowledgeFocus: ["Santé publique"],
      operationIds: ["causes_and_consequences", "causal_connections"],
      ...statement("objectif:sante", "Expliquer comment une mesure de prévention agit sur un risque précis en reliant le problème, l’intervention et l’effet recherché.", "programme", "sante", "atwater") },
    { origin: "socrato-editorial-derivation", programBasis: "Milieux urbains, b. Infrastructures, p. 52", knowledgeFocus: ["Infrastructures"],
      operationIds: ["time_and_space", "changes_and_continuities", "relationships_between_facts"],
      ...statement("objectif:reseaux", "Situer un aménagement dans une ville et montrer ce qu’il change pour ses habitants à partir d’un indice du document.", "programme", "tramway", "quebec") },
    { origin: "socrato-editorial-derivation", programBasis: "Milieux urbains, c. Services, p. 52", knowledgeFocus: ["Services"],
      operationIds: ["establish_facts", "differences_and_similarities", "relationships_between_facts"],
      ...statement("objectif:services", "Distinguer l’installation du service rendu et comparer l’accès de deux groupes ou de deux quartiers lorsque les documents le permettent.", "programme", "bains", "sante") },
  ],
  sourceCatalog: Object.values(sources),
  editorialNotes: "Adapter les exigences au verbe de la question. Accepter un exemple local pertinent et une reformulation fidèle. Si l’élève nomme seulement un équipement alors qu’une explication est demandée, reconnaître ce qui est juste puis demander ce que cet équipement change pour les habitants. Ne pas exiger les dates ou les noms propres absents de la consigne.",
  version: null,
  approvedAt: null,
};
