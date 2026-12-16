import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion } from "./types.ts";

export const FIRST_WORLD_WAR_CAUSES_DOCUMENTS: LearningSessionDocument[] = [
  {
    "id": "PGM-CAUSES-ARMEMENTS",
    "title": "Un discours au Parlement britannique",
    "typeLabel": "Discours parlementaire",
    "dateLabel": "18 mars 1912",
    "authorLabel": "Winston Churchill, responsable de la marine britannique",
    "sourceLabel": "Discours du 18 mars 1912, colonnes 1556–1557 : supériorité de 60 % en Dreadnoughts; toute augmentation allemande exige des mesures supplémentaires; deux navires allemands supplémentaires sur six ans entraîneraient quatre constructions britanniques supplémentaires, trois en entraîneraient six. Passages traduits et simplifiés; omissions signalées par […]. Le ratio conditionnel de deux pour un ne doit pas être confondu avec la norme générale de 60 %.",
    "sourceUrls": [
      "https://api.parliament.uk/historic-hansard/commons/1912/mar/18/navy-estimates-1912-13"
    ],
    "rightsLabel": "Discours parlementaire de 1912 du domaine public. Traduction pédagogique simplifiée, non officielle.",
    "historicalKnowledgeIds": [
      "premiere-guerre-mondiale"
    ],
    "intellectualOperationIds": [
      "causes_and_consequences"
    ],
    "content": {
      "kind": "historical_excerpt",
      "adapted": true,
      "excerpt": "Nous cherchons à conserver une supériorité de 60 % en cuirassés de type Dreadnought [puissants navires de guerre] par rapport à la marine allemande. […] Toute augmentation des constructions allemandes exige donc des mesures supplémentaires de notre part. […] Si l’Allemagne construit deux navires supplémentaires au cours des six prochaines années, nous proposons d’en construire quatre de plus pendant la même période. Si elle en ajoute trois, nous en construirons six."
    }
  },
  {
    "id": "PGM-CAUSES-ALLIANCES",
    "title": "Un accord militaire entre la France et la Russie",
    "typeLabel": "Convention militaire",
    "dateLabel": "1892",
    "authorLabel": "États-majors français et russe",
    "sourceLabel": "Section II, Convention militaire, articles 1 et 2. Convention négociée en 1892, ratifiée en 1893-1894. Langage simplifié; article 2 divisé en deux phrases. Les conditions d’attaque sont conservées; les noms des trois membres de la Triple Alliance sont une précision entre crochets. Mobilisation signifie préparation des forces à la guerre et non déclaration de guerre automatique.",
    "sourceUrls": [
      "https://mjp.univ-perp.fr/traites/1893petersbourg.htm"
    ],
    "rightsLabel": "Texte diplomatique de 1892 du domaine public. Reformulation pédagogique des clauses originales; aucun commentaire universitaire reproduit.",
    "historicalKnowledgeIds": [
      "premiere-guerre-mondiale"
    ],
    "intellectualOperationIds": [
      "causes_and_consequences"
    ],
    "content": {
      "kind": "historical_excerpt",
      "adapted": true,
      "excerpt": "Si la France est attaquée par l’Allemagne, ou par l’Italie soutenue par l’Allemagne, la Russie utilisera toutes ses forces disponibles pour attaquer l’Allemagne. Si la Russie est attaquée par l’Allemagne, ou par l’Autriche soutenue par l’Allemagne, la France utilisera toutes ses forces disponibles pour combattre l’Allemagne. Si les forces de la Triple Alliance [Allemagne, Autriche-Hongrie et Italie], ou celles d’un de ses membres, se mobilisent, la France et la Russie mobiliseront immédiatement et en même temps toutes leurs forces. Elles les rapprocheront le plus possible de leurs frontières."
    }
  },
  {
    "id": "PGM-CAUSES-FERDINAND",
    "title": "François-Ferdinand à Sarajevo",
    "typeLabel": "Photographie d’époque",
    "dateLabel": "28 juin 1914",
    "authorLabel": "Photographe non identifié",
    "sourceLabel": "Photographie du 28 juin 1914 : François-Ferdinand et Sophie montent dans une automobile devant l’hôtel de ville de Sarajevo, peu avant leur assassinat par Gavrilo Princip. Fichier de 800 × 649 pixels; légende historique rédigée pour Socrato, distincte du témoignage visuel.",
    "sourceUrls": [
      "https://commons.wikimedia.org/wiki/File:Archduke_Franz_Ferdinand_in_Sarajevo,_June_1914_Q91848.jpg"
    ],
    "rightsLabel": "Domaine public selon la notice Commons (PD-scan, PD-UKGov; Crown copyright expiré). Référence archivistique IWM Q 91848 conservée.",
    "historicalKnowledgeIds": [
      "premiere-guerre-mondiale"
    ],
    "intellectualOperationIds": [
      "causes_and_consequences"
    ],
    "content": {
      "kind": "historical_image",
      "localSrc": "/historical-documents/francois-ferdinand-sarajevo-1914.jpg",
      "alt": "François-Ferdinand en uniforme et Sophie, en robe claire et chapeau, près de leur automobile à Sarajevo le 28 juin 1914.",
      "description": "François-Ferdinand, héritier du trône d’Autriche-Hongrie, et son épouse Sophie montent dans leur automobile à Sarajevo, le 28 juin 1914. Peu après cette photographie, ils sont assassinés par Gavrilo Princip, un nationaliste serbe de Bosnie. Cet attentat provoque une crise entre l’Autriche-Hongrie et la Serbie.",
      "visibleCaption": "François-Ferdinand, héritier du trône d’Autriche-Hongrie, et son épouse Sophie montent dans leur automobile à Sarajevo, le 28 juin 1914. Peu après cette photographie, ils sont assassinés par Gavrilo Princip, un nationaliste serbe de Bosnie. Cet attentat provoque une crise entre l’Autriche-Hongrie et la Serbie."
    }
  }
];

export const FIRST_WORLD_WAR_CAUSES_QUESTION = {
  "schemaVersion": 1,
  "id": "question:premiere-guerre-mondiale:causes-declenchement-1914",
  "scope": "notional",
  "knowledgeHeadingId": "premiere-guerre-mondiale",
  "relatedKnowledgeHeadingIds": [
    "premiere-guerre-mondiale"
  ],
  "referenceCardId": "reference-card:premiere-guerre-mondiale",
  "historicalRecordId": "historical-record:premiere-guerre-mondiale",
  "status": "ready-for-review",
  "format": "document-interpretation",
  "prompt": "Explique le déclenchement de la Première Guerre mondiale en 1914 à l’aide de trois éléments.",
  "instruction": "Explique brièvement le rôle de chacun des trois éléments.",
  "expectedAnswer": "La course aux armements augmente la puissance militaire des pays et les tensions entre eux. Les alliances militaires favorisent l’élargissement du conflit puisque des pays s’engagent à soutenir leurs alliés. L’assassinat de François-Ferdinand à Sarajevo constitue l’événement déclencheur de la crise qui mène à la guerre. Correction indulgente : accepter une brève explication pour chacun des trois éléments, dans les mots de l’élève. Accepter compétition militaire ou construction de navires pour course aux armements, soutien ou entraide entre pays pour alliances, et meurtre de l’archiduc ou de l’héritier d’Autriche-Hongrie pour assassinat de François-Ferdinand. Ne pas exiger les chiffres, le ratio naval, les conditions exactes du traité, le nom de l’assassin, la date exacte, les noms de toutes les alliances ou une citation. Tolérer les fautes de langue. Une simple liste des trois éléments est partielle : inviter seulement à expliquer leur rôle, sans imposer un long texte ni ARP. Reconnaître les éléments déjà justes et guider uniquement l’élément manquant ou erroné. Distinguer les tensions de fond (armements, alliances) de l’événement déclencheur (attentat). Ne pas dire que l’assassinat suffit à lui seul à expliquer la guerre, que la mobilisation équivaut automatiquement à une déclaration de guerre ou que tous les membres d’une alliance entrent nécessairement ensemble dans le conflit. La photographie montre les personnes avant l’attentat; les informations sur l’assassinat proviennent de sa légende historique, non d’une scène visible. Aucun autre facteur, tel le nationalisme ou l’impérialisme, n’est exigé en plus de ces trois éléments.",
  "historicalDocumentIds": [
    "PGM-CAUSES-ARMEMENTS",
    "PGM-CAUSES-ALLIANCES",
    "PGM-CAUSES-FERDINAND"
  ],
  "commonErrors": [
    "Confondre l’assassinat de François-Ferdinand avec celui du souverain régnant.",
    "Présenter l’attentat comme l’unique cause.",
    "Nommer des éléments sans expliquer leur rôle.",
    "Présenter les alliances comme un mécanisme automatique sans décisions politiques."
  ],
  "distractors": [],
  "operationId": "causes_and_consequences",
  "sourceIds": [
    "source:pgm-churchill-armements-1912",
    "source:pgm-alliance-franco-russe-1892",
    "source:pgm-ferdinand-sarajevo-1914"
  ],
  "sourceCatalog": [
    {
      "id": "source:pgm-churchill-armements-1912",
      "kind": "government",
      "title": "Navy Estimates, 1912–13",
      "creator": "Winston Churchill",
      "publisher": "Parlement britannique, Hansard",
      "publicationYear": 1912,
      "url": "https://api.parliament.uk/historic-hansard/commons/1912/mar/18/navy-estimates-1912-13",
      "locator": "Discours du 18 mars 1912, colonnes 1556–1557 : supériorité de 60 % en Dreadnoughts; toute augmentation allemande exige des mesures supplémentaires; deux navires allemands supplémentaires sur six ans entraîneraient quatre constructions britanniques supplémentaires, trois en entraîneraient six. Passages traduits et simplifiés; omissions signalées par […]. Le ratio conditionnel de deux pour un ne doit pas être confondu avec la norme générale de 60 %.",
      "rightsNote": "Discours parlementaire de 1912 du domaine public. Traduction pédagogique simplifiée, non officielle.",
      "verificationStatus": "verified"
    },
    {
      "id": "source:pgm-alliance-franco-russe-1892",
      "kind": "government",
      "title": "Convention militaire franco-russe, articles 1 et 2",
      "creator": "États-majors français et russe; généraux de Boisdeffre et Obroutcheff",
      "publisher": "Texte historique reproduit par la Digithèque de matériaux juridiques et politiques, Université de Perpignan",
      "publicationYear": 1892,
      "url": "https://mjp.univ-perp.fr/traites/1893petersbourg.htm",
      "locator": "Section II, Convention militaire, articles 1 et 2. Convention négociée en 1892, ratifiée en 1893-1894. Langage simplifié; article 2 divisé en deux phrases. Les conditions d’attaque sont conservées; les noms des trois membres de la Triple Alliance sont une précision entre crochets. Mobilisation signifie préparation des forces à la guerre et non déclaration de guerre automatique.",
      "rightsNote": "Texte diplomatique de 1892 du domaine public. Reformulation pédagogique des clauses originales; aucun commentaire universitaire reproduit.",
      "verificationStatus": "verified"
    },
    {
      "id": "source:pgm-ferdinand-sarajevo-1914",
      "kind": "museum-or-archive",
      "title": "Archduke Franz Ferdinand in Sarajevo, June 1914",
      "creator": "Photographe non identifié",
      "publisher": "Imperial War Museums, Q 91848; reproduction Wikimedia Commons",
      "publicationYear": 1914,
      "url": "https://commons.wikimedia.org/wiki/File:Archduke_Franz_Ferdinand_in_Sarajevo,_June_1914_Q91848.jpg",
      "locator": "Photographie du 28 juin 1914 : François-Ferdinand et Sophie montent dans une automobile devant l’hôtel de ville de Sarajevo, peu avant leur assassinat par Gavrilo Princip. Fichier de 800 × 649 pixels; légende historique rédigée pour Socrato, distincte du témoignage visuel.",
      "rightsNote": "Domaine public selon la notice Commons (PD-scan, PD-UKGov; Crown copyright expiré). Référence archivistique IWM Q 91848 conservée.",
      "verificationStatus": "verified"
    }
  ],
  "rationale": "Question de section A sur les causes du déclenchement de la Première Guerre mondiale. Deux textes primaires de 1912 et de 1892, et une photographie de 1914 avec une légende moderne clairement documentée. Correspond à la précision Intérêts nationaux européens; liée explicitement au chapitre interets de la monographie. Trois éléments ciblés, sans développement de 150 mots. Aucun document du RÉCIT.",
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
