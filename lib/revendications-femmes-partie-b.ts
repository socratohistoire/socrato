import type { SectionBSchemaActivityDefinition } from "./section-b-schema-activity.ts";

const ASSEMBLY_SUFFRAGE = "https://www.bibliotheque.assnat.qc.ca/guides/fr/les-femmes-en-politique-au-quebec/14928-1849-1940-le-long-chemin-vers-le-droit-de-vote-et-d-eligibilite";

export const WOMEN_B_ACTIVITY = {
  id: "revendications-femmes-partie-b-v1", template: "revendications-femmes", title: "Les revendications des femmes", periodLabel: "1896–1945",
  prompt: "Décris les luttes menées pour faire reconnaître les droits politiques et civils des femmes au Québec entre 1896 et 1945.",
  instruction: "Consulte le dossier documentaire. Sélectionne uniquement les documents qui éclairent les luttes au Québec durant la période étudiée, puis remplis le schéma. Formule des réponses courtes et précises.",
  fields: [
    { id: "object", prompt: "Nomme le mouvement collectif auquel se rattachent ces luttes." },
    { id: "politicalDemand", prompt: "Indique un droit politique que les militantes réclament à l’échelle provinciale." },
    { id: "action", prompt: "Décris un moyen concret employé pour faire avancer leurs revendications auprès des autorités." },
    { id: "opposition", prompt: "Indique un argument invoqué par des opposantes à cette revendication politique." },
    { id: "legalStatus", prompt: "Indique l’inégalité juridique qui touche les femmes lorsqu’elles se marient." },
    { id: "restriction", prompt: "Décris une restriction concrète qui découle de cette situation dans leur vie civile." },
    { id: "civilGain", prompt: "Indique ce que la réforme adoptée durant la période permet aux femmes mariées de faire avec les revenus de leur propre travail." },
  ],
  branches: [
    { central: "politicalDemand", details: ["action", "opposition"] },
    { central: "legalStatus", details: ["restriction", "civilGain"] },
  ],
  documents: [
    {
      number: 1, title: "Les droits dans le mariage", date: "1902", author: "Marie Lacoste-Gérin-Lajoie",
      excerpt: "La femme mariée ne peut pas plaider en justice sans l’autorisation de son mari. Elle ne peut pas non plus disposer de ses biens ou conclure un contrat sans son concours. […] Si elle est séparée de biens, elle peut cependant accomplir seule les actes de simple administration. Une femme mariée ne peut pas recevoir une donation sans le consentement de son mari.",
      source: "Source primaire : Marie Lacoste-Gérin-Lajoie, Traité de droit usuel, Montréal, Beauchemin, 1902, p. 50–51, paragraphes 67–68. Adaptation en français accessible de passages du texte original; […] signale une coupe et la dernière phrase reprend un passage de la p. 50. Il s’agit des règles décrites en 1902, avec des exceptions, et non d’une incapacité intellectuelle. Numérisation Canadiana, oocihm.77629, images 65–66. Œuvre du domaine public.",
      urls: ["https://www.canadiana.ca/view/oocihm.77629/65", "https://www.canadiana.ca/view/oocihm.77629/66"],
      supports: ["object", "legalStatus", "restriction"], context: "quebec-1896-1945",
      correction: "Utile : l’autrice expose des limites à la capacité juridique des femmes mariées. Une restriction précise est attendue, par exemple l’autorisation du mari pour un contrat, une donation ou une action en justice; nommer seulement l’incapacité ne suffit pas dans la case de précision.",
    },
    {
      number: 2, title: "Un défilé à Washington", date: "3 mars 1913", author: "Harris & Ewing · Library of Congress",
      image: { src: "/historical-documents/revendications-femmes-section-b/defile-washington-1913.jpg", width: 640, height: 468, alt: "Des participantes à un défilé pour le suffrage féminin sur Pennsylvania Avenue, devant le Capitole des États-Unis.", caption: "Défilé sur Pennsylvania Avenue, à Washington, aux États-Unis. Le Capitole apparaît à l’arrière-plan." },
      source: "Source primaire : Harris & Ewing, Woman suffrage parade, Wash., D.C., 3 mars 1913. Library of Congress, LCCN 2013648101, négatif LC-USZ62-34530. Notice : aucune restriction connue de publication. Photographie historique américaine, non générée.",
      urls: ["https://www.loc.gov/pictures/collection/cph/item/2013648101/"], supports: null, context: "etats-unis",
      correction: "À écarter : le sujet est proche et la date appartient à la période, mais la scène documente une manifestation aux États-Unis, pas une action menée au Québec. La présence de femmes ne suffit pas à rendre une image pertinente.",
    },
    {
      number: 3, title: "Les biens réservés", date: "11 mars 1931", author: "Législature du Québec",
      excerpt: "Sous tous les régimes de mariage, les revenus du travail personnel de la femme, les économies qui en proviennent et les biens qu’elle achète avec cet argent sont réservés à sa propre administration. Elle peut, sans autorisation, réclamer ces biens, même devant un tribunal, et les vendre. Ces biens ne comprennent pas les gains provenant du travail commun des deux époux. […] Dans les affaires qui concernent ces biens réservés, elle peut agir en justice sans autorisation.",
      source: "Source primaire : Loi modifiant le Code civil et le Code de procédure civile, relativement aux droits civils de la femme, Statuts du Québec 1930–1931, chapitre 101, art. 27, nouveaux articles 1425a et 1425g du Code civil, p. 388–389. Sanction du 11 mars 1931. Adaptation de ces dispositions en français accessible; coupe signalée. La réforme ne donne pas la pleine capacité juridique dans tous les domaines et prévoit d’autres limites. Loi historique du domaine public, Bibliothèque de l’Assemblée nationale.",
      urls: ["https://www.bibliotheque.assnat.qc.ca/guides/fr/le-code-civil-du-quebec-du-bas-canada-a-aujourd-hui/270-1931-bill-52", "https://bibliotheque.assnat.qc.ca/DepotNumeriqueAPI/FichierStreaming?idFichier=122518"],
      supports: ["civilGain"], context: "quebec-1896-1945", correction: "Utile : la réforme de 1931 permet l’administration des revenus de son travail personnel et des biens acquis avec ces revenus. Elle ne supprime pas toute incapacité juridique des femmes mariées : cette distinction empêche de confondre ce texte avec le document 7.",
    },
    {
      number: 4, title: "Une délégation au Parlement", date: "24 janvier 1927", author: "Photographe non identifié · Bibliothèque de l’Assemblée nationale du Québec",
      image: { src: "/historical-documents/revendications-femmes-section-b/delegation-quebec-1927.jpg", width: 750, height: 547, alt: "Idola Saint-Jean, madame Joseph Mercure et madame E. T. Sampson devant le Parlement de Québec, dans la neige.", caption: "Idola Saint-Jean, madame Joseph Mercure et madame E. T. Sampson se rendent au Parlement de Québec avec une pétition." },
      source: "Source primaire : photographie d’Idola St-Jean, madame Joseph Mercure et madame E. T. Sampson en route vers le Parlement pour y déposer une pétition en faveur du suffrage féminin, 24 janvier 1927. Reproduction du guide Les femmes en politique au Québec, Bibliothèque de l’Assemblée nationale, image 3588. Ancienne photographie canadienne du domaine public; aucune image générée ou du RÉCIT.",
      urls: [ASSEMBLY_SUFFRAGE, "https://www.bibliotheque.assnat.qc.ca/guides/fr/image/3588/2/visualiser.jpg"],
      supports: ["object", "action"], context: "quebec-1896-1945", correction: "Utile : la délégation et le dépôt d’une pétition sont des moyens d’action auprès des autorités. La photographie ne prouve pas à elle seule que la demande a déjà été acceptée.",
    },
    {
      number: 5, title: "Une ordonnance", date: "21 avril 1944", author: "Comité français de la Libération nationale",
      excerpt: "Le peuple français décidera lui-même de ses futures institutions. Une assemblée chargée de rédiger une constitution sera convoquée dès que des élections régulières pourront être organisées, au plus tard un an après la libération complète du territoire. Elle sera élue au vote secret par tous les Français et toutes les Françaises majeurs, sous réserve des exclusions prévues par les lois en vigueur. […] Les femmes sont électrices et éligibles dans les mêmes conditions que les hommes.",
      source: "Source primaire : Ordonnance du 21 avril 1944 portant organisation des pouvoirs publics en France après la Libération, articles 1 et 17. Article 1 adapté en français accessible; article 17 repris textuellement. […] signale la coupe entre les deux articles. Archives départementales de Seine-et-Marne, SC51171, fac-similé de l’ordonnance mis à jour au 15 avril 1945, feuillets 1 et 3. Cette ordonnance concerne la France. Texte juridique du domaine public.",
      urls: ["https://archives.seine-et-marne.fr/sites/archives.seine-et-marne.fr/files/media/downloads/ad77_sc51171_retour_legalite_republicaine.pdf"],
      supports: null, context: "france", correction: "À écarter : ce texte accorde des droits politiques aux femmes en France. La date et le thème correspondent, mais cette ordonnance française n’établit pas les droits au Québec.",
    },
    {
      number: 6, title: "Une requête au gouvernement", date: "février 1922", author: "Femmes signataires d’une requête de la paroisse Sainte-Marie, comté de Montcalm",
      excerpt: "L’entrée des femmes dans la vie politique nous paraît contraire au rôle que le Créateur leur a donné. Les fonctions d’épouse et de mère exigent leur dévouement et doivent les retenir au foyer. […] Si les femmes s’occupent des affaires publiques, elles risquent, selon nous, de négliger l’éducation des enfants et les intérêts de la famille.",
      source: "Source primaire : Requête des femmes de la paroisse de Sainte-Marie, comté de Montcalm, à l’Honorable L.-A. Taschereau et aux Honorables Membres de l’Assemblée législative du Québec, février 1922, feuillet signé. Adaptation en français accessible des premier et deuxième motifs de la requête opposée au suffrage féminin; coupe indiquée. Le texte expose l’opinion des signataires, et non une vérité sur les capacités des femmes. Fac-similé image 3586, Bibliothèque de l’Assemblée nationale. Texte historique du domaine public.",
      urls: [ASSEMBLY_SUFFRAGE, "https://www.bibliotheque.assnat.qc.ca/guides/fr/image/3586/2/visualiser.jpg"],
      supports: ["opposition"], context: "quebec-1896-1945", correction: "Utile même s’il exprime une opposition : la tâche demande aussi l’argument des opposantes. Elles invoquent le rôle d’épouse et de mère et la crainte que la politique détourne les femmes du foyer. Ne pas attribuer cette opinion à toutes les femmes.",
    },
    {
      number: 7, title: "La capacité juridique", date: "1964", author: "Législature du Québec",
      excerpt: "La femme mariée a la pleine capacité juridique, quant à ses droits civils, sous la seule réserve des restrictions découlant du régime matrimonial. […] La femme mariée peut exercer une profession distincte de celle de son mari.",
      source: "Source primaire : Loi sur la capacité juridique de la femme mariée, Statuts du Québec 1964, chapitre 66, art. 1, nouveaux articles 177 et 181 du Code civil. Sanction du 18 juin 1964, entrée en vigueur le 1er juillet 1964. Extraits textuels, coupe signalée. Loi historique du domaine public, Bibliothèque de l’Assemblée nationale.",
      urls: ["https://www.bibliotheque.assnat.qc.ca/guides/fr/code-civil-du-quebec-du-bas-canada-a-aujourd-hui/342-1964-bill-16", "https://bibliotheque.assnat.qc.ca/DepotNumeriqueAPI/FichierStreaming?idFichier=105302"],
      supports: null, context: "quebec-apres-1945", correction: "À écarter : cette réforme de 1964 dépasse la période étudiée. La pleine capacité juridique ne doit pas être confondue avec le droit limité d’administrer les revenus du travail reconnu en 1931 dans le document 3.",
    },
    {
      number: 8, title: "Une lettre au premier ministre", date: "5 mars 1921", author: "Marie Gérin-Lajoie · Fédération nationale Saint-Jean-Baptiste",
      excerpt: "Nous vous demandons, au nom de la Fédération nationale Saint-Jean-Baptiste, d’user de votre influence pour que les demandes des femmes de Montréal soient respectées dans tout projet de charte. Nous souhaitons, dans tous les cas, que le droit de vote municipal soit étendu aux femmes mariées comme aux célibataires et aux veuves qui en bénéficient déjà. […] Votre titre de premier ministre vous désigne pour veiller aux intérêts de toutes les classes de la société, particulièrement de celles qui sont privées de représentation officielle.",
      source: "Source primaire : Marie Gérin-Lajoie, lettre manuscrite à Louis-Alexandre Taschereau, Montréal, 5 mars 1921, deuxième page. Adaptation en français accessible, coupe signalée. Fac-similé image 3582, Bibliothèque de l’Assemblée nationale. Cette lettre concerne le vote municipal à Montréal, distinct du vote provincial. Autrice décédée en 1945, œuvre du domaine public.",
      urls: [ASSEMBLY_SUFFRAGE, "https://www.bibliotheque.assnat.qc.ca/guides/fr/image/3582/2/visualiser.jpg"],
      supports: ["object", "action"], context: "quebec-1896-1945", correction: "Utile : cette démarche écrite auprès du premier ministre fait partie des luttes politiques au Québec. Elle porte sur le palier municipal; il faut la distinguer de la revendication provinciale demandée dans la case centrale. Les femmes ne disposent pas toutes des mêmes droits selon le palier et leur statut matrimonial.",
    },
    {
      number: 9, title: "Un projet de loi sanctionné", date: "25 avril 1940", author: "Assemblée législative du Québec",
      image: { src: "/historical-documents/revendications-femmes-section-b/loi-quebec-1940.jpg", width: 390, height: 600, alt: "Couverture du Bill 18, Loi accordant aux femmes le droit de vote et d’éligibilité, adoptée par l’Assemblée législative et sanctionnée en avril 1940.", caption: "Couverture d’un projet de loi de l’Assemblée législative du Québec portant la signature de sanction." },
      source: "Source primaire : Bill no 18, Loi accordant aux femmes le droit de vote et d’éligibilité, tel qu’adopté par l’Assemblée législative le 18 avril 1940, sanction manuscrite du 25 avril 1940. Bibliothèque de l’Assemblée nationale, image 3590. Fac-similé historique, domaine public. La suppression de l’exclusion fondée sur le sexe n’efface pas toutes les autres exclusions électorales, notamment celles qui touchent les membres des Premières Nations à cette époque.",
      urls: [ASSEMBLY_SUFFRAGE, "https://www.bibliotheque.assnat.qc.ca/guides/fr/image/3590/2/visualiser.jpg"],
      supports: ["politicalDemand"], context: "quebec-1896-1945", correction: "Utile : le titre et la sanction établissent la reconnaissance du droit de vote et d’éligibilité au provincial. Une date seule ne répond pas à la case sur le droit réclamé. La photo du document 4 illustre un moyen d’action antérieur à cette victoire.",
    },
    {
      number: 10, title: "Une disposition électorale", date: "1849", author: "Parlement de la province du Canada",
      excerpt: "Qu’il soit proclamé et décrété qu’aucune femme n’aura le droit de voter à aucune élection, que ce soit dans un comté ou une circonscription ou dans une des cités et villes susmentionnées.",
      source: "Source primaire : loi électorale de la province du Canada de 1849, passage traduit et reproduit par Élections Canada dans L’histoire du vote au Canada, chapitre 2. Traduction officielle reprise sans modification de sens. Cette mesure de 1849 constitue un antécédent, et non une action menée ou une réforme obtenue entre 1896 et 1945. Texte historique du domaine public.",
      urls: ["https://elections.ca/content.aspx?dir=his%2Fchap2&document=index&lang=f&section=res"],
      supports: null, context: "avant-1896", correction: "À écarter pour ce schéma : la disposition date de 1849. Elle renseigne sur l’origine d’une exclusion, mais ne documente pas les actions ou les réformes de la période demandée. Consulte la référence complète avant de conclure que tout texte relatif au vote est pertinent.",
    },
  ],
} as const satisfies SectionBSchemaActivityDefinition;

// Audit pédagogique : le dossier reste exploitable sans transformer les légendes en corrigé.
export const WOMEN_B_DIFFICULTY_REVIEW = [
  { risk: "Une date ou un nom suffit sans décrire le droit.", adjustment: "La case centrale exige un droit provincial; la date 1940 ou un nom de militante seul ne suffit pas." },
  { risk: "Répéter incapacité dans deux cases ne mesure aucune précision.", adjustment: "La précision demande un acte civil concret limité, distinct du statut nommé dans la case centrale." },
  { risk: "Confondre une avancée de 1931 avec l’égalité juridique complète.", adjustment: "La case vise les revenus du travail; le document de 1964 oblige à vérifier la période et l’étendue des droits." },
  { risk: "Écarter automatiquement un document défavorable aux militantes.", adjustment: "Une case demande l’argument des opposantes; leur requête est pertinente malgré son point de vue." },
  { risk: "Classer les dix documents seulement à partir du thème femmes.", adjustment: "Quatre documents proches du sujet demandent de distinguer Québec, France, États-Unis et réformes hors période; les références complètes restent accessibles dans Détails." },
] as const;
