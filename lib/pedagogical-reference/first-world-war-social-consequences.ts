import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion } from "./types.ts";

export const FIRST_WORLD_WAR_SOCIAL_DOCUMENTS: LearningSessionDocument[] = [
  {
    "id": "PGM-SOCIAL-CARICATURE",
    "title": "Vous êtes en faveur de la conscription! Pourquoi?",
    "typeLabel": "Caricature de presse",
    "dateLabel": "8 juillet 1917",
    "authorLabel": "Joe (signature du dessin)",
    "sourceLabel": "Caricature légendée « Joe, Le Canard, 8 juillet 1917 » dans la reproduction. Le fichier reproduit le dessin; le dialogue original est transcrit séparément dans la légende visible. Il s’agit du point de vue satirique du journal, non d’un portrait de tous les anglophones.",
    "sourceUrls": [
      "https://robertaird.wordpress.com/2024/03/08/la-caricature-au-quebec-pendant-les-deux-guerres-mondiales-partie-1/"
    ],
    "rightsLabel": "Dessin de presse publié en 1917, domaine public au Canada. Seuls le dessin ancien et son dialogue sont repris; aucun texte d’analyse de Robert Aird n’est reproduit.",
    "historicalKnowledgeIds": [
      "premiere-guerre-mondiale"
    ],
    "intellectualOperationIds": [
      "causes_and_consequences"
    ],
    "content": {
      "kind": "historical_image",
      "localSrc": "/historical-documents/pgm-conscription-1917.png",
      "alt": "Deux hommes discutent; l’un imagine un bureau de placement conservateur sous le mot Patronage. Le dessin est signé Joe.",
      "description": "Caricature du Canard, 8 juillet 1917. Dialogue original : « Vous êtes en faveur de la Conscription! Pourquoi? — Parce que j’ai 50 ans, que je suis anglais et conservateur et que j’ai des jobs du gouvernement. » Le journal critique un partisan de la conscription et ses intérêts personnels; cette représentation satirique n’exprime pas l’opinion de tous les anglophones.",
      "visibleCaption": "« Vous êtes en faveur de la Conscription! Pourquoi? — Parce que j’ai 50 ans, que je suis anglais et conservateur et que j’ai des jobs du gouvernement. »"
    }
  },
  {
    "id": "PGM-SOCIAL-BOURASSA",
    "title": "« Win the War », and Lose Canada",
    "typeLabel": "Écrit politique",
    "dateLabel": "1917",
    "authorLabel": "Henri Bourassa, directeur du Devoir",
    "sourceLabel": "Page 3 (introduction, cinquième argument) et pages 11–12 (section 5, National Disunion and Strife). Trois phrases traduites et simplifiées; les coupures sont marquées par […]. Le dernier propos de la page 11 se poursuit au début de la page 12. Les opinions de Bourassa sont conservées comme telles.",
    "sourceUrls": [
      "https://wartimecanada.ca/sites/default/files/documents/WinTheWar.HBourassa.1917.pdf"
    ],
    "rightsLabel": "Texte de Henri Bourassa (1868–1952), publié en 1917, domaine public au Canada. Traduction pédagogique française de passages de l’original anglais.",
    "historicalKnowledgeIds": [
      "premiere-guerre-mondiale"
    ],
    "intellectualOperationIds": [
      "causes_and_consequences"
    ],
    "content": {
      "kind": "historical_excerpt",
      "adapted": true,
      "excerpt": "La conscription signifie la division et les conflits dans le pays. […] Il faut aussi tenir compte des sentiments des Canadiens français. Certaines choses absurdes ont été écrites à leur sujet dans des journaux du Canada anglais. […]"
    }
  },
  {
    "id": "PGM-SOCIAL-VERDUN",
    "title": "Des femmes au travail à la British Munitions Supply Company, Verdun",
    "typeLabel": "Photographie d’époque",
    "dateLabel": "1916–1918",
    "authorLabel": "Photographe non identifié",
    "sourceLabel": "Notice et photographie a024438, datée de 1916–1918. Les rangées d’ouvrières et les postes de travail sont visibles. La date précise de la prise de vue n’est pas connue; l’année 1916 sert uniquement de début de l’intervalle dans le catalogue.",
    "sourceUrls": [
      "https://www.histoiresdecheznous.ca/v2/verdun-temps-de-guerre_wartime/galerie/ouvrieres-au-travail-a-la-british-munitions-supply-company/"
    ],
    "rightsLabel": "Photographie canadienne de 1916–1918, domaine public au Canada (ancienne photographie, droits expirés). Crédit BAC et cote a024438 conservés. Aucun texte moderne de l’exposition n’est reproduit.",
    "historicalKnowledgeIds": [
      "premiere-guerre-mondiale"
    ],
    "intellectualOperationIds": [
      "causes_and_consequences"
    ],
    "content": {
      "kind": "historical_image",
      "localSrc": "/historical-documents/pgm-ouvrieres-verdun-1916-1918.jpg",
      "alt": "De nombreuses ouvrières en rangées travaillent à des machines et à l’assemblage de pièces dans une grande usine de munitions à Verdun.",
      "description": "Des ouvrières travaillent à la British Munitions Supply Company, à Verdun, entre 1916 et 1918. Elles participent à la production de munitions destinées à l’effort de guerre.",
      "visibleCaption": "Ouvrières à la British Munitions Supply Company, Verdun, 1916–1918."
    }
  },
  {
    "id": "PGM-SOCIAL-IRISH",
    "title": "Women in the Production of Munitions in Canada — préface",
    "typeLabel": "Préface",
    "dateLabel": "novembre 1916",
    "authorLabel": "Mark H. Irish, Commission impériale des munitions",
    "sourceLabel": "Préface, page imprimée 5, page 4 du fichier PDF. Deux phrases françaises issues de deux passages de la préface : objet du livre et mobilisation de toutes les ressources humaines. Le passage intermédiaire sur les photographies et la nécessité de munitions est retiré; omission signalée par […]. Ne pas confondre l’argument de mobilisation de la Commission avec une preuve d’égalité salariale.",
    "sourceUrls": [
      "https://wartimecanada.ca/sites/default/files/documents/Munitions.pdf"
    ],
    "rightsLabel": "Publication gouvernementale de novembre 1916, domaine public. Traduction pédagogique simplifiée du texte de Mark H. Irish, sans reprendre un commentaire moderne.",
    "historicalKnowledgeIds": [
      "premiere-guerre-mondiale"
    ],
    "intellectualOperationIds": [
      "causes_and_consequences"
    ],
    "content": {
      "kind": "historical_excerpt",
      "adapted": true,
      "excerpt": "Nous publions ce livre pour montrer que les femmes peuvent produire des munitions au Canada. […] Le Canada ne pourra faire sa part qu’en utilisant toutes les personnes disponibles."
    }
  }
];

export const FIRST_WORLD_WAR_SOCIAL_QUESTION = {
  "schemaVersion": 1,
  "id": "question:premiere-guerre-mondiale:consequences-conscription-travail-femmes",
  "scope": "notional",
  "knowledgeHeadingId": "premiere-guerre-mondiale",
  "relatedKnowledgeHeadingIds": [
    "premiere-guerre-mondiale"
  ],
  "referenceCardId": "reference-card:premiere-guerre-mondiale",
  "historicalRecordId": "historical-record:premiere-guerre-mondiale",
  "status": "ready-for-review",
  "format": "document-interpretation",
  "prompt": "Explique les conséquences sociales de la Première Guerre mondiale au Canada entre 1914 et 1918.",
  "instruction": "Explique deux conséquences distinctes. Pour chacune, montre comment la guerre entraîne ce changement.",
  "expectedAnswer": "Deux effets sociaux distincts au Canada entre 1914 et 1918, chacun relié à la guerre, dans n’importe quel ordre. Par exemple, en 1917 le désaccord sur la conscription accentue les tensions entre de nombreux francophones et anglophones (documents 1 et 2). Les besoins en munitions ou le départ de travailleurs au front poussent les usines à embaucher davantage de femmes (documents 3 et 4). Ces exemples ne sont pas obligatoires. Accepter aussi, entre autres, le deuil de familles à cause des pertes au front ou les libertés restreintes de personnes internées pendant la guerre. Ne pas compter deux formulations du même effet. Accepter les mots de l’élève et un lien implicite clair. Une courte phrase explicative par effet suffit, sans imposer de citation, de numéro de document, de date ni de plan ARP. Conserver tout effet juste et ne relancer que sur ce qui manque ou est erroné.",
  "historicalDocumentIds": [
    "PGM-SOCIAL-CARICATURE",
    "PGM-SOCIAL-BOURASSA",
    "PGM-SOCIAL-VERDUN",
    "PGM-SOCIAL-IRISH"
  ],
  "commonErrors": [
    "Répéter un même effet ou présenter uniquement une conséquence postérieure à 1918.",
    "Présenter la conscription comme un facteur d’unité entre tous les francophones et anglophones.",
    "Affirmer que tous les anglophones soutiennent la conscription ou que tous les Canadiens français s’y opposent.",
    "Affirmer que les femmes ne travaillaient pas avant la guerre.",
    "Décrire seulement les besoins de l’armée sans expliquer un effet sur la société canadienne."
  ],
  "distractors": [],
  "operationId": "causes_and_consequences",
  "sourceIds": [
    "source:pgm-social-caricature-1917",
    "source:pgm-social-bourassa-1917",
    "source:pgm-social-ouvrieres-verdun",
    "source:pgm-social-irish-1916"
  ],
  "sourceCatalog": [
    {
      "id": "source:pgm-social-caricature-1917",
      "kind": "other",
      "title": "Vous êtes en faveur de la conscription! Pourquoi?",
      "creator": "Joe (signature du dessin)",
      "publisher": "Le Canard, Montréal; reproduction de la caricature par Robert Aird",
      "publicationYear": 1917,
      "url": "https://robertaird.wordpress.com/2024/03/08/la-caricature-au-quebec-pendant-les-deux-guerres-mondiales-partie-1/",
      "locator": "Caricature légendée « Joe, Le Canard, 8 juillet 1917 » dans la reproduction. Le fichier reproduit le dessin; le dialogue original est transcrit séparément dans la légende visible. Il s’agit du point de vue satirique du journal, non d’un portrait de tous les anglophones.",
      "rightsNote": "Dessin de presse publié en 1917, domaine public au Canada. Seuls le dessin ancien et son dialogue sont repris; aucun texte d’analyse de Robert Aird n’est reproduit.",
      "verificationStatus": "verified"
    },
    {
      "id": "source:pgm-social-bourassa-1917",
      "kind": "museum-or-archive",
      "title": "« Win the War », and Lose Canada",
      "creator": "Henri Bourassa, directeur du Devoir",
      "publisher": "Le Devoir, Montréal, 1917; exemplaire numérisé par Wartime Canada",
      "publicationYear": 1917,
      "url": "https://wartimecanada.ca/sites/default/files/documents/WinTheWar.HBourassa.1917.pdf",
      "locator": "Page 3 (introduction, cinquième argument) et pages 11–12 (section 5, National Disunion and Strife). Trois phrases traduites et simplifiées; les coupures sont marquées par […]. Le dernier propos de la page 11 se poursuit au début de la page 12. Les opinions de Bourassa sont conservées comme telles.",
      "rightsNote": "Texte de Henri Bourassa (1868–1952), publié en 1917, domaine public au Canada. Traduction pédagogique française de passages de l’original anglais.",
      "verificationStatus": "verified"
    },
    {
      "id": "source:pgm-social-ouvrieres-verdun",
      "kind": "museum-or-archive",
      "title": "Des femmes au travail à la British Munitions Supply Company, Verdun",
      "creator": "Photographe non identifié",
      "publisher": "Bibliothèque et Archives Canada, fonds du ministère des Forces armées outre-mer du Canada, a024438; reproduction Maison Nivard-De Saint-Dizier / Histoires de chez nous",
      "publicationYear": 1916,
      "url": "https://www.histoiresdecheznous.ca/v2/verdun-temps-de-guerre_wartime/galerie/ouvrieres-au-travail-a-la-british-munitions-supply-company/",
      "locator": "Notice et photographie a024438, datée de 1916–1918. Les rangées d’ouvrières et les postes de travail sont visibles. La date précise de la prise de vue n’est pas connue; l’année 1916 sert uniquement de début de l’intervalle dans le catalogue.",
      "rightsNote": "Photographie canadienne de 1916–1918, domaine public au Canada (ancienne photographie, droits expirés). Crédit BAC et cote a024438 conservés. Aucun texte moderne de l’exposition n’est reproduit.",
      "verificationStatus": "verified"
    },
    {
      "id": "source:pgm-social-irish-1916",
      "kind": "government",
      "title": "Women in the Production of Munitions in Canada — préface",
      "creator": "Mark H. Irish, directeur du service du travail de la Commission impériale des munitions",
      "publisher": "Imperial Munitions Board, Ottawa, novembre 1916; exemplaire numérisé par Wartime Canada",
      "publicationYear": 1916,
      "url": "https://wartimecanada.ca/sites/default/files/documents/Munitions.pdf",
      "locator": "Préface, page imprimée 5, page 4 du fichier PDF. Deux phrases françaises issues de deux passages de la préface : objet du livre et mobilisation de toutes les ressources humaines. Le passage intermédiaire sur les photographies et la nécessité de munitions est retiré; omission signalée par […]. Ne pas confondre l’argument de mobilisation de la Commission avec une preuve d’égalité salariale.",
      "rightsNote": "Publication gouvernementale de novembre 1916, domaine public. Traduction pédagogique simplifiée du texte de Mark H. Irish, sans reprendre un commentaire moderne.",
      "verificationStatus": "verified"
    }
  ],
  "rationale": "Question normale de section A, sans accompagnement ARP, notion Première Guerre mondiale, précisions Crise de la conscription et Effort de guerre des hommes et des femmes. Quatre documents primaires : une caricature du Canard (1917), trois phrases de Bourassa (1917), une photographie d’ouvrières à Verdun (1916–1918) et deux phrases de la préface de Mark H. Irish (1916). Les opinions hostiles ou mobilisatrices sont identifiées comme des points de vue. La monographie est explicitement liée aux sections conscription et effort. Aucun document du RÉCIT.",
  "review": {
    "documented": true,
    "historicallyVerified": true,
    "pedagogicallyVerified": false,
    "biasAndLanguageReviewed": true,
    "approvedBy": null,
    "approvedVersion": null,
    "approvedAt": null
  }
} as const satisfies ApprovedQuestion;
