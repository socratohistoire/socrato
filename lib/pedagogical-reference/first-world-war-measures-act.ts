import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion } from "./types.ts";

export const FIRST_WORLD_WAR_MEASURES_DOCUMENTS: LearningSessionDocument[] = [
  {
    "id": "PGM-MESURES-LOI-1914",
    "title": "Les pouvoirs prévus par la loi",
    "typeLabel": "Loi fédérale",
    "dateLabel": "22 août 1914",
    "authorLabel": "Parlement du Canada",
    "sourceLabel": "Loi du 22 août 1914, articles 3 et 6, alinéas a et b. Transcription du texte législatif primaire reproduite par le Musée canadien de l’histoire, colonne de gauche, distincte du commentaire pédagogique moderne. Quatre phrases simplifiées pour le secondaire 4; l’énumération de l’article 6 est divisée en deux phrases. Omissions marquées par […]; précisions éditoriales entre crochets. Gouverneur en conseil désigne juridiquement le gouverneur général agissant sur l’avis du Cabinet : la précision gouvernement fédéral désigne ici l’exécutif, sans abolir le Parlement.",
    "sourceUrls": [
      "https://www.museedelhistoire.ca/zone-pedagogique/libertes-sacrifiees/premiere-guerre-mondiale/loi-sur-les-mesures-de-guerre/"
    ],
    "rightsLabel": "Texte législatif fédéral de 1914 du domaine public. Adaptation pédagogique des dispositions primaires; aucun commentaire moderne du musée repris comme citation historique.",
    "historicalKnowledgeIds": [
      "premiere-guerre-mondiale"
    ],
    "intellectualOperationIds": [
      "changes_and_continuities"
    ],
    "content": {
      "kind": "historical_excerpt",
      "adapted": true,
      "excerpt": "Ces pouvoirs ne sont en vigueur qu’en cas de guerre, d’invasion ou d’insurrection, réelle ou appréhendée [redoutée]. […] Le gouverneur en conseil [le gouvernement fédéral] peut adopter les ordres et règlements qu’il juge nécessaires pour la sécurité, la défense, la paix, l’ordre et le bien-être du Canada. […] Ses pouvoirs comprennent la censure et le contrôle des publications et des communications. Ils comprennent aussi l’arrestation, la détention, l’exclusion et l’expulsion de personnes. […]"
    }
  },
  {
    "id": "PGM-MESURES-INTERNEMENT-1915",
    "title": "Le camp d’internement de Castle Mountain",
    "typeLabel": "Photographie d’époque",
    "dateLabel": "1915",
    "authorLabel": "Photographe non identifié",
    "sourceLabel": "Photographie de 1915, Glenbow Archives, NA-3959-2; reproduction Commons de 900 × 664 pixels. Des hommes passent près de la clôture de barbelés du camp de Castle Mountain. Le fichier représente l’internement en Alberta, non une manifestation ou un camp de soldats canadiens au front.",
    "sourceUrls": [
      "https://commons.wikimedia.org/wiki/File:Castle_mountain_camp_1915.jpg",
      "https://www.historymuseum.ca/teachers-zone/lost-liberties/first-world-war/internees-at-the-internment-camp-in-castle-mountain/"
    ],
    "rightsLabel": "Photographie canadienne de 1915, auteur non identifié; domaine public au Canada selon la notice Commons (PD-Canada, photographie antérieure à 1949). Source archivistique et provenance conservées; légende descriptive rédigée pour Socrato.",
    "historicalKnowledgeIds": [
      "premiere-guerre-mondiale"
    ],
    "intellectualOperationIds": [
      "changes_and_continuities"
    ],
    "content": {
      "kind": "historical_image",
      "localSrc": "/historical-documents/pgm-internement-castle-mountain-1915.jpg",
      "alt": "Des hommes passent près de la clôture de barbelés du camp d’internement de Castle Mountain, en Alberta, en 1915.",
      "description": "Camp de Castle Mountain, en Alberta, en 1915. Ces hommes sont détenus comme « étrangers ennemis », en raison de leurs liens avec des pays en guerre contre l’Empire britannique. Parmi les personnes internées au Canada, beaucoup sont des civils d’origine ukrainienne provenant de l’Empire austro-hongrois. Leur détention ne signifie pas qu’ils ont commis un acte hostile. Glenbow Archives, NA-3959-2. Les identités individuelles des hommes photographiés ne sont pas précisées dans la notice.",
      "visibleCaption": "Camp de Castle Mountain, en Alberta, en 1915. Ces hommes sont détenus comme « étrangers ennemis », en raison de leurs liens avec des pays en guerre contre l’Empire britannique. Parmi les personnes internées au Canada, beaucoup sont des civils d’origine ukrainienne provenant de l’Empire austro-hongrois. Leur détention ne signifie pas qu’ils ont commis un acte hostile. Glenbow Archives, NA-3959-2."
    }
  }
];

export const FIRST_WORLD_WAR_MEASURES_QUESTION = {
  "schemaVersion": 1,
  "id": "question:premiere-guerre-mondiale:pouvoirs-mesures-guerre-1914",
  "scope": "notional",
  "knowledgeHeadingId": "premiere-guerre-mondiale",
  "relatedKnowledgeHeadingIds": [
    "premiere-guerre-mondiale"
  ],
  "referenceCardId": "reference-card:premiere-guerre-mondiale",
  "historicalRecordId": "historical-record:premiere-guerre-mondiale",
  "status": "ready-for-review",
  "format": "document-interpretation",
  "prompt": "Quel changement la Loi sur les mesures de guerre de 1914 apporte-t-elle aux pouvoirs du gouvernement fédéral? Appuie ta réponse sur un fait.",
  "instruction": "Détermine ce changement.",
  "expectedAnswer": "La loi élargit les pouvoirs du gouvernement fédéral : l’exécutif obtient des pouvoirs exceptionnels pour adopter des ordres et règlements en temps de guerre sans faire adopter une nouvelle loi par le Parlement pour chaque mesure. Il peut notamment censurer les publications et les communications, arrêter, détenir, exclure ou expulser des personnes. La photographie du camp de Castle Mountain en 1915 illustre l’internement. Accepter une réponse courte qui exprime clairement que le gouvernement obtient davantage de pouvoirs et peut restreindre certaines libertés. La réponse doit aussi s’appuyer sur un fait pertinent, par exemple le pouvoir de censurer les publications ou la détention d’hommes au camp de Castle Mountain en 1915. Accepter également le pouvoir d’arrêter, de détenir ou d’expulser des personnes indiqué dans la loi. Ne pas exiger de citation, de numéro de document, de lieu ou de date précise si le fait est clair. Si le changement est bien expliqué mais qu’aucun fait ne l’appuie, conserver cet élément réussi et inviter seulement à ajouter un exemple concret tiré des documents. Ne pas exiger à la fois la formule gouverner par décret, la mention du Parlement et une liste de tous les pouvoirs. Accepter toute formulation équivalente et les fautes de langue si le sens est clair. Une phrase peut suffire : dire que le gouvernement peut désormais censurer les communications exprime à la fois le changement et un fait d’appui, sans devoir répéter davantage de pouvoirs dans une seconde phrase. Ne pas imposer la méthode ARP ni 150 mots. Si l’élève écrit seulement censure ou arrestations sans expliquer le changement, inviter à préciser ce que le gouvernement peut désormais faire davantage grâce à la loi. Il possédait déjà des pouvoirs ordinaires d’arrestation : le changement porte sur les pouvoirs extraordinaires de l’exécutif, non sur la première existence de toute arrestation au Canada. Ces pouvoirs ont un cadre de guerre, d’invasion ou d’insurrection réelle ou appréhendée; ne pas présenter la loi comme une suppression définitive du Parlement, de toutes les lois ou de toutes les libertés. Le gouverneur en conseil est juridiquement le gouverneur général agissant sur l’avis du Cabinet. Ne pas confondre cette loi de 1914 avec l’instauration de la conscription par la Loi du service militaire de 1917. Ne pas déduire de la photographie que tous les immigrants étaient internés ou que toutes les personnes détenues étaient coupables d’espionnage.",
  "historicalDocumentIds": [
    "PGM-MESURES-LOI-1914",
    "PGM-MESURES-INTERNEMENT-1915"
  ],
  "commonErrors": [
    "Affirmer que le gouvernement perd des pouvoirs ou doit désormais demander une autorisation pour chaque mesure.",
    "Présenter les pouvoirs exceptionnels comme une abolition permanente du Parlement.",
    "Confondre cette loi de 1914 avec la conscription de 1917.",
    "Considérer tous les détenus comme coupables d’actes hostiles."
  ],
  "distractors": [],
  "operationId": "changes_and_continuities",
  "sourceIds": [
    "source:pgm-mesures-loi-1914",
    "source:pgm-mesures-internement-1915"
  ],
  "sourceCatalog": [
    {
      "id": "source:pgm-mesures-loi-1914",
      "kind": "government",
      "title": "Loi sur les mesures de guerre, 1914",
      "creator": "Parlement du Canada",
      "publisher": "Ottawa : J. de L. Taché; reproduction et transcription du Musée canadien de l’histoire",
      "publicationYear": 1914,
      "url": "https://www.museedelhistoire.ca/zone-pedagogique/libertes-sacrifiees/premiere-guerre-mondiale/loi-sur-les-mesures-de-guerre/",
      "locator": "Loi du 22 août 1914, articles 3 et 6, alinéas a et b. Transcription du texte législatif primaire reproduite par le Musée canadien de l’histoire, colonne de gauche, distincte du commentaire pédagogique moderne. Quatre phrases simplifiées pour le secondaire 4; l’énumération de l’article 6 est divisée en deux phrases. Omissions marquées par […]; précisions éditoriales entre crochets. Gouverneur en conseil désigne juridiquement le gouverneur général agissant sur l’avis du Cabinet : la précision gouvernement fédéral désigne ici l’exécutif, sans abolir le Parlement.",
      "rightsNote": "Texte législatif fédéral de 1914 du domaine public. Adaptation pédagogique des dispositions primaires; aucun commentaire moderne du musée repris comme citation historique.",
      "verificationStatus": "verified"
    },
    {
      "id": "source:pgm-mesures-internement-1915",
      "kind": "museum-or-archive",
      "title": "Castle Mountain internment camp, 1915",
      "creator": "Photographe non identifié",
      "publisher": "Glenbow Archives, NA-3959-2; reproduction Wikimedia Commons",
      "publicationYear": 1915,
      "url": "https://commons.wikimedia.org/wiki/File:Castle_mountain_camp_1915.jpg",
      "locator": "Photographie de 1915, Glenbow Archives, NA-3959-2; reproduction Commons de 900 × 664 pixels. Des hommes passent près de la clôture de barbelés du camp de Castle Mountain. Le fichier représente l’internement en Alberta, non une manifestation ou un camp de soldats canadiens au front.",
      "rightsNote": "Photographie canadienne de 1915, auteur non identifié; domaine public au Canada selon la notice Commons (PD-Canada, photographie antérieure à 1949). Source archivistique et provenance conservées; légende descriptive rédigée pour Socrato.",
      "verificationStatus": "verified"
    }
  ],
  "rationale": "Section A, opération Déterminer des changements et des continuités, notion Première Guerre mondiale, précision Gouvernement de guerre. Identifier l’élargissement des pouvoirs de l’exécutif à partir d’un extrait primaire des articles 3 et 6 de la loi de 1914 et d’une photographie du camp d’internement de Castle Mountain en 1915. Lien explicite à la section gouvernement de la monographie pour l’accompagnement API. Réponse courte, correction souple, aucun guidage ARP. Aucun document du RÉCIT.",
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
