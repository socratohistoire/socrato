import { CLERICAL_NATIONALISM, MASS_CULTURE, WOMENS_STRUGGLES, LABOUR_MOVEMENT, CATHOLIC_CHURCH } from "./canada-1896-society.ts";
import { EDUCATION, MIGRATION_FLOWS, DEPRESSION, CAPITALISM_DEBATES, SECOND_WORLD_WAR } from "./canada-1896-transitions.ts";
import { SECOND_INDUSTRIALIZATION_HISTORICAL_RECORD } from "./second-industrialization.ts";
import { URBAN_AREAS_HISTORICAL_RECORD } from "./milieux-urbains.ts";
import type { HistoricalRecord, ReferenceSource } from "../types.ts";

// Original syntheses. Source locators and official precision-to-paragraph links are retained.
const SOURCES = {
  "poincare-paix": {"id": "mono-1896:poincare-paix", "kind": "government", "title": "Discours d’ouverture de la Conférence de la paix, 18 janvier 1919", "publisher": "Raymond Poincaré; Office of the Historian, U.S. Department of State", "url": "https://history.state.gov/historicaldocuments/frus1919Parisv03/d3", "locator": "FRUS, Paris Peace Conference, 1919, vol. III, document 3, p. 159 et 164 : pertes et provinces dévastées; association internationale pour prévenir le renouvellement des guerres.", "verificationStatus": "verified"},
  "vote": { id: "mono-1896:vote", kind: "government", title: "Histoire du droit de vote et d’éligibilité des femmes au Québec", publisher: "Élections Québec", url: "https://www.electionsquebec.qc.ca/comprendre/comprendre-le-vote/histoire-du-droit-de-vote-et-deligibilite-des-femmes-au-Quebec/", locator: "Adoption le 18 avril et sanction le 25 avril 1940; droit de vote provincial et d’éligibilité.", verificationStatus: "verified" },
  "program": {
    "id": "mono-1896:program",
    "kind": "official-program",
    "title": "Histoire du Québec et du Canada — Programme de formation",
    "publisher": "Ministère de l’Éducation du Québec",
    "url": "https://cdn-contenu.quebec.ca/cdn-contenu/education/pfeq/secondaire/programmes/PFEQ-histoire-quebec-canada-secondaire.pdf",
    "locator": "Période 1896-1945, p. 48-53 imprimées; précisions p. 52-53 (PDF p. 55-56).",
    "verificationStatus": "verified"
  },
  "laurier": {
    "id": "mono-1896:laurier",
    "kind": "academic",
    "title": "LAURIER, sir WILFRID",
    "publisher": "Dictionnaire biographique du Canada, Université Laval et Université de Toronto",
    "url": "https://www.biographi.ca/fr/bio/laurier_wilfrid_14E.html",
    "locator": "Mandat de 1896-1911; compromis scolaire Laurier-Greenway, politique de développement et défaite de 1911.",
    "verificationStatus": "verified"
  },
  "tax": {
    "id": "mono-1896:tax",
    "kind": "government",
    "title": "Purpose of taxes — History of taxes in Canada",
    "publisher": "Agence du revenu du Canada",
    "url": "https://www.canada.ca/en/revenue-agency/services/tax/individuals/educational-programs/purpose-taxes.html",
    "locator": "Section sur la Première Guerre mondiale : droits de douane, taxes et Income War Tax Act de 1917.",
    "verificationStatus": "verified"
  },
  "finance": {
    "id": "mono-1896:finance",
    "kind": "museum-or-archive",
    "title": "Finance and War Production",
    "publisher": "Musée canadien de la guerre",
    "url": "https://www.warmuseum.ca/firstworldwar/history/life-at-home-during-the-war/the-war-economy/",
    "locator": "Traditional Finance, Untraditional War; Borrowing from Canadians; production de guerre.",
    "verificationStatus": "verified"
  },
  "r17": {
    "id": "mono-1896:r17",
    "kind": "museum-or-archive",
    "title": "Bilingualism — discours du 28 mars 1916",
    "publisher": "Napoléon-Antoine Belcourt; The Telegraph Printing Co.; Project Gutenberg",
    "url": "https://www.gutenberg.org/files/25040/25040-h/25040-h.htm",
    "locator": "p. 3-10 : restrictions ontariennes, défense des droits linguistiques. Point de vue de Belcourt, distingué du contenu réglementaire.",
    "verificationStatus": "verified"
  },
  "r17law": {
    "id": "mono-1896:r17law",
    "kind": "government",
    "title": "Débats de la Chambre des communes, 10 mai 1916",
    "publisher": "Parlement du Canada; transcription LiPaD",
    "url": "https://www.lipad.ca/full/1916/05/10/5/",
    "locator": "Reproduction du Règlement 17 (1912), article 3(1), The use of French for Instruction and Communication.",
    "verificationStatus": "verified"
  },
  "schools": {
    "id": "mono-1896:schools",
    "kind": "government",
    "title": "Remédier aux séquelles laissées par les pensionnats indiens",
    "publisher": "Bibliothèque du Parlement",
    "url": "https://publications.gc.ca/collections/collection_2011/bdp-lop/bp/2011-76-fra.pdf",
    "locator": "Historique du système, objectifs assimilateurs, administration et conséquences; p. 1-5.",
    "verificationStatus": "verified"
  },
  "inuit": {
    "id": "mono-1896:inuit",
    "kind": "government",
    "title": "Reference re Eskimos, [1939] R.C.S. 104",
    "publisher": "Cour suprême du Canada; copie conservée par le Centre for Indigenous Accountability",
    "url": "https://caid.ca/EskDec1939.pdf",
    "locator": "5 avril 1939; p. 104-105 et 119 : réponse affirmative sur la portée du paragraphe 91(24).",
    "verificationStatus": "verified"
  },
  "borders": {
    "id": "mono-1896:borders",
    "kind": "government",
    "title": "Frontières historiques du Canada",
    "publisher": "Patrimoine canadien",
    "url": "https://www.canada.ca/fr/patrimoine-canadien/services/frontieres-historiques-canada.html",
    "locator": "Cartes et entrées de 1898, 1905, 1912, 1927 et 1949.",
    "verificationStatus": "verified"
  },
  "provinces": {
    "id": "mono-1896:provinces",
    "kind": "government",
    "title": "Provinces et territoires",
    "publisher": "Affaires intergouvernementales, Gouvernement du Canada",
    "url": "https://www.canada.ca/fr/affaires-intergouvernementales/services/provinces-territoires.html",
    "locator": "Lois de 1898 sur le Yukon, de 1905 sur l’Alberta et la Saskatchewan; distinction territoire/province.",
    "verificationStatus": "verified"
  },
  "boers": {
    "id": "mono-1896:boers",
    "kind": "museum-or-archive",
    "title": "Canadians and the South African War, 1899-1902",
    "publisher": "Musée canadien de la guerre",
    "url": "https://www.warmuseum.ca/articles/for-queen-and-country-canadians-and-the-south-african-war-1899-1902",
    "locator": "Débats, premier contingent volontaire et partage des frais.",
    "verificationStatus": "verified"
  },
  "navy": {
    "id": "mono-1896:navy",
    "kind": "government",
    "title": "Toward a Canadian Naval Service (1867-1914)",
    "publisher": "Marine royale canadienne",
    "url": "https://www.canada.ca/en/navy/services/history/naval-service-1910-2010/toward.html",
    "locator": "Débats sur l’aide navale, loi du 4 mai 1910, positions de Laurier, Borden et Bourassa.",
    "verificationStatus": "verified"
  },
  "bourassa": {
    "id": "mono-1896:bourassa",
    "kind": "museum-or-archive",
    "title": "Le projet de loi navale : sa nature, ses conséquences",
    "publisher": "Henri Bourassa; bureaux du Devoir; exemplaire Queen’s University",
    "url": "https://archive.org/details/leprojetdeloinav00bour",
    "locator": "Discours du 20 janvier 1910, p. 8-9 : défense du Canada et crainte de participation aux guerres britanniques.",
    "verificationStatus": "verified"
  },
  "westminster": {
    "id": "mono-1896:westminster",
    "kind": "government",
    "title": "Statute of Westminster 1931",
    "publisher": "Parlement britannique; The National Archives",
    "url": "https://www.legislation.gov.uk/ukpga/Geo5/22-23/4/enacted",
    "locator": "Préambule et articles 2, 4 et 7 : autonomie législative, demande et consentement, exception constitutionnelle canadienne.",
    "verificationStatus": "verified"
  },
  "autonomy": {
    "id": "mono-1896:autonomy",
    "kind": "government",
    "title": "Le Canada et le Statut de Westminster",
    "publisher": "Affaires intergouvernementales, Gouvernement du Canada",
    "url": "https://www.canada.ca/fr/affaires-intergouvernementales/services/federation/statut-westminster.html",
    "locator": "Conférences impériales de 1926 et 1930; égalité des dominions et réserve constitutionnelle de 1931.",
    "verificationStatus": "verified"
  },
  "recognition": {
    "id": "mono-1896:recognition",
    "kind": "government",
    "title": "L’anniversaire du Statut de Westminster",
    "publisher": "Patrimoine canadien",
    "url": "https://www.canada.ca/fr/patrimoine-canadien/services/journees-importantes-commemoratives/anniversaire-statut-westminster.html",
    "locator": "Reconnaissance internationale après la guerre et le traité de Versailles; statut législatif égal en 1931.",
    "verificationStatus": "verified"
  },
  "entry": {
    "id": "mono-1896:entry",
    "kind": "museum-or-archive",
    "title": "Canada at War",
    "publisher": "Musée canadien de la guerre",
    "url": "https://www.warmuseum.ca/firstworldwar/history/going-to-war/canada-enters-the-war/canada-at-war/",
    "locator": "Britain’s War; Canada’s War : entrée automatique le 4 août 1914, mais choix canadien de l’ampleur de l’effort.",
    "verificationStatus": "verified"
  },
  "origins": {
    "id": "mono-1896:origins",
    "kind": "government",
    "title": "Origins of the war",
    "publisher": "Ministry for Culture and Heritage, Nouvelle-Zélande",
    "url": "https://nzhistory.govt.nz/war/first-world-war-overview/origins",
    "locator": "Nationalism; Imperialism; The European alliances; crise de Sarajevo et décision britannique.",
    "verificationStatus": "verified"
  },
  "measures": {
    "id": "mono-1896:measures",
    "kind": "museum-or-archive",
    "title": "War Measures Act, 1914",
    "publisher": "Musée canadien de l’histoire",
    "url": "https://www.historymuseum.ca/teachers-zone/lost-liberties/first-world-war/war-measures-act/",
    "locator": "Pouvoirs du gouverneur en conseil, contrôle de l’information, arrestation et internement.",
    "verificationStatus": "verified"
  },
  "conscription": {
    "id": "mono-1896:conscription",
    "kind": "museum-or-archive",
    "title": "Conscription, 1917",
    "publisher": "Musée canadien de la guerre",
    "url": "https://www.warmuseum.ca/firstworldwar/history/life-at-home-during-the-war/recruitment-and-conscription/conscription-1917/",
    "locator": "Débat; Loi du service militaire; élection de 1917; changements électoraux; émeute de Québec en 1918.",
    "verificationStatus": "verified"
  },
  "recruitment": {
    "id": "mono-1896:recruitment",
    "kind": "museum-or-archive",
    "title": "French Canada and recruitment during the First World War",
    "publisher": "Musée canadien de la guerre",
    "url": "https://www.warmuseum.ca/articles/french-canada-and-recruitment-during-the-first-world-war",
    "locator": "Recrutement, obstacles linguistiques, refus de la conscription et diversité des motivations.",
    "verificationStatus": "verified"
  },
  "women": {
    "id": "mono-1896:women",
    "kind": "museum-or-archive",
    "title": "Women Making 18-pounder Shells",
    "publisher": "Musée canadien de la guerre",
    "url": "https://www.warmuseum.ca/firstworldwar/objects-and-photos/archival-documents/documents-created-by-organizations/women-making-18-pounder-shells/",
    "locator": "Photographies de la publication Women in the Production of Munitions in Canada.",
    "verificationStatus": "verified"
  },
  "return": {
    "id": "mono-1896:return",
    "kind": "museum-or-archive",
    "title": "Repatriation and Demobilization",
    "publisher": "Musée canadien de la guerre",
    "url": "https://www.warmuseum.ca/firstworldwar/history/after-the-war/veterans/",
    "locator": "Attente, transport transatlantique et programmes de formation, 1918-1919.",
    "verificationStatus": "verified"
  },
  "benefits": {
    "id": "mono-1896:benefits",
    "kind": "museum-or-archive",
    "title": "Benefits and Land for Veterans",
    "publisher": "Musée canadien de la guerre",
    "url": "https://www.warmuseum.ca/firstworldwar/history/after-the-war/veterans/benefits-and-land-for-veterans/",
    "locator": "Pensions, réadaptation et établissement agricole des anciens combattants.",
    "verificationStatus": "verified"
  },
  "reintegration": {
    "id": "mono-1896:reintegration",
    "kind": "museum-or-archive",
    "title": "Civilian Reintegration",
    "publisher": "Musée canadien de la guerre",
    "url": "https://www.warmuseum.ca/firstworldwar/history/after-the-war/veterans/civilian-reintegration/",
    "locator": "Emploi, blessures, traumatisme et difficultés du retour.",
    "verificationStatus": "verified"
  },
  "league": {
    "id": "mono-1896:league",
    "kind": "government",
    "title": "Historical Background — League of Nations",
    "publisher": "Office des Nations Unies à Genève",
    "url": "https://www.ungeneva.org/en/about/league-of-nations/background",
    "locator": "Création à la conférence de la paix en 1919; début des activités le 10 janvier 1920; sécurité collective et limites.",
    "verificationStatus": "verified"
  }
} as const satisfies Record<string, ReferenceSource>;
type SectionInput = { key: string; title: string; sources: (keyof typeof SOURCES)[]; paragraphs: string[] };
function buildRecord(notion: string, title: string, scopeBoundary: string, sections: SectionInput[], precisions: {label: string; sections: string[]}[]): HistoricalRecord {
  const prefix = `mono:${notion}`;
  const manualSections = sections.map((section) => ({
    id: `${prefix}:${section.key}`, title: section.title, purpose: `Expliquer ${section.title.toLocaleLowerCase("fr-CA")}.`,
    paragraphs: section.paragraphs.map((text, index) => ({ id: `${prefix}:${section.key}:${index + 1}`, text, claimKind: "fact" as const, sourceIds: section.sources.map((key) => SOURCES[key].id) })),
  }));
  const narrative = manualSections.map(({paragraphs}) => ({...paragraphs[0], id: `${paragraphs[0].id}:synthesis`}));
  const used = new Set([SOURCES.program.id as string, ...manualSections.flatMap(({paragraphs}) => paragraphs.flatMap(({sourceIds}) => sourceIds))]);
  return {
    schemaVersion: 1, id: `historical-record:${notion}`, knowledgeHeadingId: notion,
    status: "ready-for-review", title: `Dossier historique — ${title}`, scope: title,
    knowledgePrecisions: precisions.map(({label, sections: keys}, index) => ({
      id: `${prefix}:precision:${index+1}`, officialOrder: index+1, officialLabel: label,
      text: manualSections.filter(({id}) => keys.some((key) => id === `${prefix}:${key}`)).map(({paragraphs}) => paragraphs[0].text).join(" "),
      coverageStatus: "complete", sourceIds: [...new Set([SOURCES.program.id, ...manualSections.filter(({id}) => keys.some((key) => id === `${prefix}:${key}`)).flatMap(({paragraphs}) => paragraphs.flatMap(({sourceIds}) => sourceIds))])],
      linkedStatementIds: manualSections.filter(({id}) => keys.some((key) => id === `${prefix}:${key}`)).flatMap(({paragraphs}) => paragraphs.map(({id}) => id)),
    })),
    manual: { title, purpose: "Fournir à Socrato une référence originale, sourcée et structurée selon les précisions du programme, pour évaluer les réponses sans ajouter d’exigences à la consigne.", audience: "internal-pedagogical-reference", editorialMethod: "Synthèse originale de sources primaires, gouvernementales, universitaires et muséales. Aucune adaptation du RÉCIT. Les points de vue, les dispositions juridiques et leurs conséquences sont distingués. Chaque paragraphe possède des sources et chaque précision renvoie aux paragraphes correspondants.", scopeBoundary, sections: manualSections },
    narrative, chronologicalMarkers: [], actors: [], territories: [], relationships: [], vocabulary: [], misconceptions: [],
    expectedLearning: precisions.map(({label}, index) => ({id: `${prefix}:objective:${index+1}`, text: `Expliquer ${label.toLocaleLowerCase("fr-CA")} avec des faits situés dans le temps et en distinguant les points de vue et les changements.`, sourceIds: [SOURCES.program.id], origin: "socrato-editorial-derivation", programBasis: `Précision officielle : ${label}; période 1896-1945.`, knowledgeFocus: [label], operationIds: ["establish_facts", "relationships_between_facts", "changes_and_continuities"]})),
    sourceCatalog: Object.values(SOURCES).filter(({id}) => used.has(id)),
    editorialNotes: "Rédaction complète des précisions officielles; vérification des liens et du contexte API. À soumettre à la validation éditoriale historique et pédagogique; aucune approbation humaine implicite.", version: null, approvedAt: null,
  };
}

export const DOMESTIC_POLICY_HISTORICAL_RECORD = buildRecord("politique-interieure-canadienne",
"La politique intérieure canadienne, 1896-1945",
"Le dossier étudie les choix politiques intérieurs. Les guerres sont traitées pour leurs effets fiscaux; les opérations militaires, l’économie détaillée et les luttes des femmes appartiennent à leurs notions. Terre-Neuve en 1949 constitue seulement un repère hors période.",
[
  {
    "key": "ere",
    "title": "1896-1911 — L’ère libérale",
    "sources": [
      "laurier"
    ],
    "paragraphs": [
      "L’élection fédérale de 1896 porte les libéraux de Wilfrid Laurier au pouvoir après une longue domination conservatrice. Laurier devient le premier Canadien français à diriger le gouvernement du Canada. Le changement concerne donc à la fois le parti au pouvoir et l’origine du chef du gouvernement; il ne crée ni un nouveau régime politique ni une indépendance à l’égard du Royaume-Uni.",
      "Laurier cherche à concilier les intérêts de groupes linguistiques, religieux et régionaux différents. Ses compromis ne satisfont pas tout le monde : une concession acceptable pour un groupe peut sembler insuffisante ou excessive à un autre. Son gouvernement reste en fonction jusqu’à la victoire conservatrice de Robert Borden en 1911.",
      "Le développement économique, l’immigration et la mise en valeur de l’Ouest occupent une place importante dans son action. L’initiative privée conserve un rôle central, tandis que le gouvernement soutient les conditions du développement. L’étude de cette orientation politique n’exige pas de reprendre toute la deuxième industrialisation ou l’ensemble des migrations."
    ]
  },
  {
    "key": "fiscal",
    "title": "Les pouvoirs fiscaux et le financement de la guerre",
    "sources": [
      "tax",
      "finance"
    ],
    "paragraphs": [
      "Un pouvoir fiscal est la capacité d’un gouvernement de percevoir des revenus, notamment par des taxes et des impôts. Avant 1914, Ottawa tire une part importante de ses recettes des droits de douane et de taxes indirectes. La guerre multiplie ses dépenses : équiper, transporter et entretenir des soldats nécessite des ressources beaucoup plus grandes.",
      "L’impôt fédéral sur le revenu des particuliers est instauré en 1917 pour aider à financer l’effort de guerre. Le gouvernement ajoute ainsi une source de revenus directs aux prélèvements déjà existants. Ce changement ne signifie pas que tous les impôts apparaissent en 1917 ou que chaque personne paie alors le même montant.",
      "Les emprunts constituent aussi un moyen essentiel de financement. En achetant des obligations de guerre, des particuliers prêtent de l’argent à l’État, qui doit le rembourser selon les conditions prévues. Il faut donc distinguer un impôt, qui est un prélèvement obligatoire, d’une obligation, qui représente un prêt. Les deux contribuent au financement sans fonctionner de la même manière."
    ]
  },
  {
    "key": "minorite",
    "title": "La minorité franco-catholique et les conflits scolaires",
    "sources": [
      "laurier",
      "r17",
      "r17law"
    ],
    "paragraphs": [
      "Les francophones catholiques vivant hors du Québec doivent défendre leurs institutions scolaires dans des provinces où ils sont minoritaires. La langue d’enseignement et la confession religieuse sont liées, mais elles ne désignent pas le même droit. Les conflits scolaires mettent en jeu l’autorité provinciale sur l’éducation et la capacité d’intervention du gouvernement fédéral.",
      "Le compromis Laurier-Greenway de 1896 permet certains enseignements religieux et certains usages d’autres langues lorsque les conditions prévues sont remplies, sans rétablir l’ancien système d’écoles confessionnelles du Manitoba. Il illustre une solution partielle : Laurier cherche l’apaisement, tandis que des défenseurs des écoles catholiques jugent les garanties insuffisantes.",
      "En Ontario, le Règlement 17 de 1912 restreint fortement l’enseignement en français, particulièrement au-delà des premières années du primaire. Ses défenseurs privilégient l’anglais; des opposants comme Napoléon-Antoine Belcourt défendent la transmission du français et les droits de la minorité. Dans une comparaison, il faut attribuer chaque argument à son auteur plutôt que présenter l’interprétation de Belcourt comme une déclaration du gouvernement."
    ]
  },
  {
    "key": "gouverne",
    "title": "La gouverne des Premières Nations et de la nation inuite",
    "sources": [
      "schools",
      "inuit"
    ],
    "paragraphs": [
      "La politique fédérale envers les Premières Nations s’inscrit dans une relation coloniale. Les autorités imposent des cadres administratifs et poursuivent des objectifs d’assimilation, notamment par le système des pensionnats. Il faut distinguer ces politiques imposées des choix et des aspirations des peuples concernés, qui conservent leurs cultures et leurs capacités de résistance.",
      "Les pensionnats visent à remplacer les langues, les croyances et les apprentissages familiaux par une éducation conforme aux normes eurocanadiennes et chrétiennes. L’éloignement des familles et l’organisation de la vie scolaire fragilisent la transmission culturelle. Une photographie de classe montre des pratiques visibles; elle ne suffit pas, à elle seule, à établir l’expérience de chaque enfant.",
      "Le 5 avril 1939, la Cour suprême conclut que les Inuit relèvent de la catégorie constitutionnelle historique du paragraphe 91(24). Le Parlement fédéral possède donc compétence à leur égard. Cette décision clarifie une responsabilité fédérale contestée; elle ne transforme pas l’identité des Inuit en celle des Premières Nations et ne leur applique pas automatiquement toutes les dispositions de la Loi sur les Indiens."
    ]
  },
  {
    "key": "territoire",
    "title": "Un territoire canadien et québécois en transformation",
    "sources": [
      "borders",
      "provinces"
    ],
    "paragraphs": [
      "Le Yukon devient un territoire distinct en 1898. L’Alberta et la Saskatchewan deviennent des provinces en 1905, à partir de territoires déjà compris dans le Canada. Une province possède un statut constitutionnel différent de celui d’un territoire. Ces changements ne correspondent donc pas tous à l’acquisition de terres jusque-là étrangères au pays.",
      "Le Québec s’agrandit vers le nord en 1898 et en 1912 par le transfert de parties des Territoires du Nord-Ouest. Son territoire provincial augmente, mais le territoire total du Canada ne grandit pas du seul fait de ces transferts internes. Ces espaces sont déjà habités par des peuples autochtones : une frontière administrative ne marque pas le début de leur histoire.",
      "La délimitation du Labrador par le Conseil privé en 1927 doit être située dans son propre contexte; Terre-Neuve est alors extérieure à la fédération canadienne. Son entrée dans le Canada date de 1949, après la période étudiée. Une carte actuelle ne peut donc pas servir sans adaptation à représenter les frontières de 1900 ou de 1912."
    ]
  }
],
[
  {
    "label": "Ère libérale",
    "sections": [
      "ere"
    ]
  },
  {
    "label": "Pouvoirs fiscaux",
    "sections": [
      "fiscal"
    ]
  },
  {
    "label": "Minorité franco-catholique",
    "sections": [
      "minorite"
    ]
  },
  {
    "label": "Gouverne des populations des Premières Nations et de la nation inuite",
    "sections": [
      "gouverne"
    ]
  },
  {
    "label": "Territoire canadien",
    "sections": [
      "territoire"
    ]
  }
]);

export const BRITISH_EMPIRE_STATUS_HISTORICAL_RECORD = buildRecord("statut-du-canada-dans-l-empire-britannique",
"Le statut du Canada dans l’Empire britannique, 1896-1945",
"La monographie explique les liens impériaux et l’autonomie. Elle situe la Première Guerre mondiale et l’entrée en guerre de 1939 sans remplacer les dossiers consacrés à ces conflits. Le rapatriement constitutionnel de 1982 est seulement une limite comparative.",
[
  {
    "key": "imperialisme",
    "title": "L’impérialisme et l’appartenance à l’Empire",
    "sources": [
      "boers",
      "navy"
    ],
    "paragraphs": [
      "À la fin du XIXe siècle, le Canada est un dominion : il possède un gouvernement responsable pour ses affaires intérieures, tout en appartenant à l’Empire britannique. Cette autonomie ne correspond pas encore à une pleine maîtrise de sa politique extérieure. Il faut éviter de décrire le pays comme entièrement indépendant ou comme dépourvu de tout pouvoir.",
      "Les impérialistes souhaitent renforcer les liens politiques et militaires avec le Royaume-Uni. Ils considèrent notamment que le Canada bénéficie de la protection britannique et doit contribuer à la défense commune. Le soutien aux guerres britanniques peut ainsi être présenté comme un devoir de solidarité et comme un moyen de préserver l’Empire.",
      "L’Empire réunit des territoires de statuts différents : dominions, colonies et autres dépendances. Une carte de son étendue illustre sa puissance mondiale, mais ne prouve pas que tous ses habitants participent librement aux décisions. La couleur commune d’une légende ne signifie ni égalité des droits ni uniformité des institutions."
    ]
  },
  {
    "key": "nationalisme",
    "title": "Le nationalisme canadien-français et l’autonomie",
    "sources": [
      "bourassa",
      "boers"
    ],
    "paragraphs": [
      "Des nationalistes canadiens-français, dont Henri Bourassa, refusent que l’appartenance impériale entraîne une participation systématique aux guerres britanniques. Ils soutiennent que les décisions doivent répondre aux intérêts du Canada et être prises par ses institutions. La défense du territoire canadien se distingue ainsi du soutien à des opérations impériales outre-mer.",
      "Bourassa critique les contributions à des conflits dont le Canada ne contrôle ni les origines ni le règlement. Son opposition ne signifie pas le refus de toute défense militaire. Pour comparer les positions, l’élève peut opposer le devoir d’aider l’Empire à la volonté de conserver la liberté de décision et de limiter les engagements extérieurs.",
      "Ces positions ne se confondent pas avec deux populations entièrement homogènes. Tous les anglophones ne sont pas impérialistes et tous les francophones n’adoptent pas les arguments de Bourassa. Un document exprime le point de vue d’un acteur situé dans un débat, non celui de tous les membres de son groupe linguistique."
    ]
  },
  {
    "key": "boers",
    "title": "1899 — Un soutien militaire limité à la guerre des Boers",
    "sources": [
      "boers"
    ],
    "paragraphs": [
      "La guerre des Boers oppose le Royaume-Uni aux républiques boers du Transvaal et de l’État libre d’Orange en Afrique australe, de 1899 à 1902. Le conflit provoque au Canada un débat sur l’aide à fournir à Londres. Les partisans d’un engagement invoquent la solidarité impériale; des opposants contestent l’intérêt canadien de cette guerre.",
      "Laurier adopte un compromis en autorisant l’envoi d’un contingent de volontaires. Le Canada prend en charge l’équipement et le transport initiaux, tandis que les autorités britanniques assument ensuite l’entretien selon l’entente. La participation volontaire des soldats doit être distinguée d’une conscription imposée à la population.",
      "Le compromis permet d’aider le Royaume-Uni sans accepter un engagement illimité ou automatique pour les guerres futures. Il suscite néanmoins des critiques des deux côtés : certains souhaitent une contribution plus forte, d’autres craignent le précédent politique. Une réponse satisfaisante peut expliquer simplement le caractère limité et volontaire de la participation."
    ]
  },
  {
    "key": "marine",
    "title": "1910 — La création d’une marine canadienne",
    "sources": [
      "navy",
      "bourassa"
    ],
    "paragraphs": [
      "La concurrence navale entre puissances européennes renforce les demandes d’aide britannique. La Loi du service naval de 1910 crée une marine canadienne sous autorité canadienne. Laurier propose de disposer d’un instrument national de défense, susceptible aussi de soutenir le Royaume-Uni lorsque le gouvernement canadien le décide.",
      "Des impérialistes jugent cette aide trop faible ou trop lente et préfèrent une contribution directe à la flotte britannique. Des nationalistes canadiens-français craignent au contraire que la marine canadienne facilite l’entraînement du pays dans les guerres de l’Empire. La même mesure peut donc être critiquée pour deux motifs opposés.",
      "La crainte exprimée par Bourassa dans son discours ne doit pas être transformée en disposition juridique : la loi ne force pas automatiquement le transfert de la marine à Londres à chaque guerre. Il faut aussi distinguer les propositions navales de 1910 des projets de contribution de Borden en 1912."
    ]
  },
  {
    "key": "guerre",
    "title": "1914-1919 — La guerre et l’affirmation internationale",
    "sources": [
      "entry",
      "recognition"
    ],
    "paragraphs": [
      "Le 4 août 1914, l’entrée en guerre du Royaume-Uni place juridiquement le Canada en guerre contre l’Allemagne. Ottawa choisit toutefois la nature et l’ampleur de son effort militaire. L’entrée automatique dans l’état de guerre ne signifie donc pas que Londres décide de toutes les mesures canadiennes de recrutement et de financement.",
      "L’importance de la contribution canadienne nourrit la revendication d’une voix propre dans les affaires internationales. Après la guerre, la participation du Canada au règlement de paix et à la Société des Nations constitue une étape de sa reconnaissance. Cette évolution ne doit pas être réduite à une bataille qui aurait, à elle seule, créé juridiquement le pays.",
      "L’autonomie se construit par étapes diplomatiques et constitutionnelles. Elle se mesure à la capacité d’agir et de décider, pas seulement à un changement de nom ou de drapeau. La continuité du lien avec la Couronne peut coexister avec une autonomie croissante du gouvernement canadien."
    ]
  },
  {
    "key": "westminster",
    "title": "1926-1931 — De l’égalité des dominions à l’autonomie législative",
    "sources": [
      "autonomy",
      "westminster"
    ],
    "paragraphs": [
      "La déclaration de Balfour issue de la Conférence impériale de 1926 reconnaît l’égalité de statut entre le Royaume-Uni et les dominions, unis par une même allégeance à la Couronne. Le Statut de Westminster du 11 décembre 1931 donne une portée législative à cette évolution. Il ne marque donc pas une indépendance apparue sans étapes antérieures.",
      "Les lois du Parlement canadien ne peuvent plus être invalidées simplement parce qu’elles contredisent une loi britannique. Une nouvelle loi britannique ne s’applique au Canada qu’à sa demande et avec son consentement. Le changement essentiel est l’autonomie législative; le Canada peut également conduire sa politique extérieure en son propre nom.",
      "L’article 7 conserve toutefois une exception pour la modification des Lois de l’Amérique du Nord britannique. Le Canada ne devient pas une république et ne reçoit pas dès 1931 une procédure complète de modification de sa constitution. En 1939, sa décision distincte d’entrer en guerre illustre l’autonomie acquise, sans être le contenu de la loi de 1931 elle-même."
    ]
  }
],
[
  {
    "label": "Impérialisme",
    "sections": [
      "imperialisme"
    ]
  },
  {
    "label": "Nationalisme canadien-français",
    "sections": [
      "nationalisme"
    ]
  },
  {
    "label": "Soutien militaire canadien",
    "sections": [
      "boers",
      "marine",
      "guerre"
    ]
  },
  {
    "label": "Statut de Westminster",
    "sections": [
      "westminster"
    ]
  }
]);

export const FIRST_WORLD_WAR_HISTORICAL_RECORD = buildRecord("premiere-guerre-mondiale",
"La Première Guerre mondiale et le Canada, 1914-1920",
"Le dossier situe les causes avant 1914 et les conséquences après 1918. Le statut impérial et les pouvoirs fiscaux sont rappelés pour comprendre la guerre, sans remplacer leurs monographies. La conscription de 1944 appartient à la Seconde Guerre mondiale.",
[
  {
    "key": "interets",
    "title": "Les intérêts nationaux européens et le déclenchement",
    "sources": [
      "origins", "boers", "r17law", "westminster", "vote"
    ],
    "paragraphs": [
      "Au début du XXe siècle, les puissances européennes défendent des intérêts territoriaux, coloniaux, économiques et militaires concurrents. Les nationalismes, les rivalités impériales et la course aux armements aggravent les tensions. Les alliances organisent des rapprochements entre États, mais les décisions de leurs gouvernements demeurent nécessaires : la guerre n’est pas un mécanisme sans acteurs.",
      "L’assassinat de l’archiduc François-Ferdinand à Sarajevo, le 28 juin 1914, déclenche une crise entre l’Autriche-Hongrie et la Serbie. La mobilisation et les décisions successives des grandes puissances élargissent le conflit. Cet attentat est un événement déclencheur; il ne constitue pas à lui seul l’explication de toutes les rivalités européennes.",
      "Le Royaume-Uni entre en guerre contre l’Allemagne le 4 août 1914, notamment après l’invasion de la Belgique. La protection d’un État et l’équilibre des puissances en Europe entrent alors en jeu. Pour expliquer une cause, il faut montrer comment un intérêt ou une tension conduit à une décision, plutôt que seulement énumérer des pays.",
      "Pour se situer par rapport à la Première Guerre mondiale (1914-1918), la guerre des Boers (1899-1902) et le Règlement 17 (1912) se placent avant le conflit. Le Statut de Westminster (1931) et l’obtention du droit de vote provincial des femmes au Québec (1940) se placent après. Ce repère transversal sert à ordonner les événements; leur explication détaillée demeure dans les notions correspondantes."
    ]
  },
  {
    "key": "gouvernement",
    "title": "1914-1917 — Le gouvernement de guerre",
    "sources": [
      "entry",
      "measures"
    ],
    "paragraphs": [
      "Le Canada est juridiquement entraîné dans la guerre par sa relation avec le Royaume-Uni en 1914. Le gouvernement de Robert Borden organise cependant l’effort canadien : recrutement, entraînement, envoi de troupes et coordination de la production. Le gouvernement de guerre désigne ici l’élargissement de l’action de l’État pour conduire le conflit, et non la disparition de toutes les institutions parlementaires.",
      "La Loi sur les mesures de guerre de 1914 accorde au gouvernement fédéral des pouvoirs extraordinaires. Les autorités peuvent contrôler l’information, restreindre des libertés et prendre des mesures d’internement. L’objectif affiché de sécurité doit être distingué des conséquences pour les personnes visées, qui ne sont pas toutes coupables d’un acte hostile.",
      "Des résidents considérés comme ressortissants de puissances ennemies subissent des restrictions. Cette politique révèle que la mobilisation patriotique peut s’accompagner de discrimination. Une source officielle qui justifie ces mesures présente la position de l’État; elle ne démontre pas à elle seule la réalité d’un danger attribué à chaque communauté."
    ]
  },
  {
    "key": "conscription",
    "title": "1917-1918 — La crise de la conscription",
    "sources": [
      "conscription",
      "recruitment"
    ],
    "paragraphs": [
      "Le recrutement est d’abord volontaire. À mesure que les pertes augmentent et que les engagements diminuent, le gouvernement cherche des renforts. La Loi du service militaire de 1917 impose le service à des hommes répondant aux conditions prévues. La conscription est une obligation légale; elle ne doit pas être confondue avec l’enthousiasme volontaire des premiers mois.",
      "Borden défend la nécessité de remplacer les pertes. De nombreux Canadiens français contestent un engagement obligatoire dans une guerre européenne; les obstacles linguistiques et les tensions scolaires alimentent aussi la distance envers l’effort impérial. Des cultivateurs et des travailleurs d’autres origines s’y opposent également. La division linguistique est importante sans expliquer à elle seule toutes les positions.",
      "Le gouvernement unioniste de Borden remporte l’élection fédérale de décembre 1917. Les lois électorales de guerre modifient le corps électoral, notamment en donnant le vote à certaines parentes de militaires et en le retirant à certains citoyens naturalisés originaires de pays ennemis. Au printemps 1918, les émeutes de Québec et leur répression montrent la gravité de la crise; quatre civils sont tués."
    ]
  },
  {
    "key": "effort",
    "title": "L’effort de guerre des hommes et des femmes",
    "sources": [
      "finance",
      "women",
      "recruitment"
    ],
    "paragraphs": [
      "Les hommes mobilisés servent dans les forces armées; d’autres travaillent dans les fermes, les transports et les usines. La guerre exige des armes, des munitions, des aliments et du matériel. L’effort de guerre ne se limite donc pas au combat : la production et l’organisation du travail au Canada soutiennent directement les opérations outre-mer.",
      "Des femmes fabriquent des munitions, participent aux collectes et aux secours, et certaines servent comme infirmières militaires. Les images d’usines montrent leur présence dans la production de guerre. Il faut éviter d’en conclure que les femmes ne travaillaient pas auparavant ou que la guerre abolit immédiatement les inégalités entre femmes et hommes.",
      "Les obligations de guerre mobilisent l’épargne des ménages et l’impôt fédéral sur le revenu, instauré en 1917, élargit les recettes de l’État. Ces mesures relient la vie quotidienne au conflit. Le financement, la production et le recrutement sont complémentaires, mais chacun répond à un besoin différent : argent, matériel ou personnel."
    ]
  },
  {
    "key": "retablissement",
    "title": "1918-1919 et après — Le rétablissement civil des soldats",
    "sources": [
      "return",
      "benefits",
      "reintegration"
    ],
    "paragraphs": [
      "L’armistice du 11 novembre 1918 met fin aux combats avec l’Allemagne sans ramener immédiatement tous les soldats au pays. La démobilisation exige des navires, des transports et une organisation administrative. L’attente peut provoquer frustration et désordre; le retour à la vie civile est un processus qui se prolonge après la date de fin des combats.",
      "Les anciens combattants doivent retrouver une activité et réorganiser leur vie familiale. Des blessures physiques, des invalidités et des traumatismes compliquent ce retour. Les besoins ne sont pas identiques pour un soldat sans blessure visible, un homme amputé ou une famille ayant perdu un proche. La paix ne supprime pas les effets humains de la guerre.",
      "L’État met en place des pensions, de la réadaptation, de la formation et des mesures d’établissement agricole. Ces programmes reconnaissent une responsabilité publique envers les anciens combattants, mais leur existence ne garantit pas une réintégration facile ni un accès égal pour tous. Le rétablissement civil doit être compris comme un enjeu social autant que militaire."
    ]
  },
  {
    "key": "sdn",
    "title": "1919-1920 — La Société des Nations et la place du Canada",
    "sources": [
      "league",
      "recognition",
      "poincare-paix"
    ],
    "paragraphs": [
      "Les pertes humaines et les destructions de la Première Guerre mondiale renforcent la volonté d’éviter un nouveau conflit meurtrier. Lors de l’ouverture de la Conférence de la paix en janvier 1919, Poincaré relie ces sacrifices au projet d’une association de peuples chargée de prévenir le retour des guerres. Les négociations de paix cherchent ainsi à construire un nouvel ordre international. Le pacte de la Société des Nations est élaboré en 1919; l’organisation commence ses activités en janvier 1920. Elle vise à préserver la paix par la coopération et le règlement des différends plutôt que par la guerre.",
      "Le Canada participe à la Société des Nations en son propre nom, ce qui accroît sa visibilité internationale tout en maintenant ses liens avec le Royaume-Uni. Il faut distinguer cette reconnaissance diplomatique du Statut de Westminster de 1931, qui porte sur l’autonomie juridique. Les deux étapes sont liées sans être identiques.",
      "La sécurité collective suppose que des États acceptent d’agir ensemble contre les menaces à la paix. Cette ambition rencontre des limites politiques et institutionnelles. La création d’une organisation ne garantit donc pas l’absence de nouvelles guerres; ses difficultés seront étudiées dans le contexte de l’entre-deux-guerres et de la Seconde Guerre mondiale."
    ]
  }
],
[
  {
    "label": "Intérêts nationaux européens",
    "sections": [
      "interets"
    ]
  },
  {
    "label": "Gouvernement de guerre",
    "sections": [
      "gouvernement"
    ]
  },
  {
    "label": "Crise de la conscription",
    "sections": [
      "conscription"
    ]
  },
  {
    "label": "Effort de guerre des hommes et des femmes",
    "sections": [
      "effort"
    ]
  },
  {
    "label": "Rétablissement civil des soldats",
    "sections": [
      "retablissement"
    ]
  },
  {
    "label": "Société des Nations",
    "sections": [
      "sdn"
    ]
  }
]);

export const CANADA_1896_1945_HISTORICAL_RECORDS = [
  BRITISH_EMPIRE_STATUS_HISTORICAL_RECORD, CLERICAL_NATIONALISM, DOMESTIC_POLICY_HISTORICAL_RECORD,
  SECOND_INDUSTRIALIZATION_HISTORICAL_RECORD, URBAN_AREAS_HISTORICAL_RECORD, MASS_CULTURE,
  WOMENS_STRUGGLES, LABOUR_MOVEMENT, CATHOLIC_CHURCH, EDUCATION, MIGRATION_FLOWS,
  FIRST_WORLD_WAR_HISTORICAL_RECORD, DEPRESSION, CAPITALISM_DEBATES, SECOND_WORLD_WAR,
] as const;

/** Explicit topics supplement lexical passage selection, including transversal IDs. */
export const CANADA_1896_1945_QUESTION_TOPICS: Readonly<Record<string, readonly string[]>> = {
  "question:seconde-guerre-mondiale:entree-en-guerre-1914-1939": ["gouvernement"],
  "question:premiere-guerre-mondiale:causalite-creation-sdn": ["sdn"],
  "question:premiere-guerre-mondiale:difficulte-retour-vie-civile": ["retablissement"],
  "question:premiere-guerre-mondiale:contributions-civiles-effort-guerre": ["effort"],
  "question:premiere-guerre-mondiale:travail-femmes-usines-effort-guerre": ["effort"],
  "question:premiere-guerre-mondiale:pouvoirs-mesures-guerre-1914": ["gouvernement"],
  "question:politique-interieure-canadienne:carte-ordre-provinces-territoire": ["territoire"],
  "question:politique-interieure-canadienne:pensionnats-assimilation-1896-1945": ["gouverne"],
  "question:politique-interieure-canadienne:election-laurier-1896": ["ere"],
  "question:politique-interieure-canadienne:impot-revenu-cause-1917": ["fiscal"],
  "question:politique-interieure-canadienne:financement-federal-guerre": ["fiscal"],
  "question:politique-interieure-canadienne:reglement-17-positions": ["minorite"],
  "question:politique-interieure-canadienne:inuit-responsabilite-federale-1939": ["gouverne"],
  "question:politique-interieure-canadienne:territoire-quebec-1896-1912": ["territoire"],
  "question:statut-du-canada-dans-l-empire-britannique:imperialistes-soutien-guerres": ["imperialisme", "nationalisme"],
  "question:statut-du-canada-dans-l-empire-britannique:positions-imperialistes-nationalistes": ["imperialisme", "nationalisme"],
  "question:statut-du-canada-dans-l-empire-britannique:laurier-compromis-guerre-boers": ["boers"],
  "question:statut-du-canada-dans-l-empire-britannique:marine-canadienne-desaccords-1910": ["marine"],
  "question:statut-du-canada-dans-l-empire-britannique:westminster-autonomie-1931": ["westminster"],
  "question:premiere-guerre-mondiale:causes-declenchement-1914": ["interets"],
  "question:premiere-guerre-mondiale:developpement-consequences": ["retablissement", "sdn"],
  "question:premiere-guerre-mondiale:consequences-conscription-travail-femmes": ["conscription", "effort"],
  "question:premiere-guerre-mondiale:identifier-conscription-1917": ["conscription"],
  "question:premiere-guerre-mondiale:consequence-conscription-emeutes-quebec": ["conscription"],
  "question:transversal:chronology-first-world-war": ["interets"],
};
