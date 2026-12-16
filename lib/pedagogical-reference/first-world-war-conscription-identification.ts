import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion } from "./types.ts";

export const FIRST_WORLD_WAR_CONSCRIPTION_DOCUMENTS: LearningSessionDocument[] = [
  {
    "id": "PGM-IDENTIFIER-LOI-1917",
    "title": "Une loi fédérale sur le recrutement militaire",
    "typeLabel": "Loi fédérale",
    "dateLabel": "29 août 1917",
    "authorLabel": "Parlement du Canada",
    "sourceLabel": "Préambule (« enough men do not volunteer »), article 2 (1), article 4 (2) et (4). Loi sanctionnée le 29 août 1917. Quatre phrases traduites et simplifiées; omissions marquées par […]. La première phrase reprend le préambule; la deuxième conserve la portée limitée aux catégories prévues, la qualité de sujet britannique, la résidence et les exceptions. La peine maximale de cinq ans n’est pas nécessaire à l’identification et n’est pas reprise.",
    "sourceUrls": [
      "https://lermuseum.org/military-service-act/?ml=1"
    ],
    "rightsLabel": "Loi fédérale de 1917 du domaine public. Traduction pédagogique des dispositions primaires, sans reprendre un commentaire moderne du musée.",
    "historicalKnowledgeIds": [
      "premiere-guerre-mondiale"
    ],
    "intellectualOperationIds": [
      "establish_facts"
    ],
    "content": {
      "kind": "historical_excerpt",
      "adapted": true,
      "excerpt": "Il n’y a pas assez de volontaires pour fournir les renforts nécessaires au Corps expéditionnaire canadien. […] Les hommes visés par la loi, qui sont sujets britanniques et résident au Canada, peuvent être appelés au service actif au Canada ou à l’étranger, sauf les exceptions prévues. […] Les hommes ainsi appelés doivent se présenter aux autorités militaires. […] Celui qui ne se présente pas sans excuse valable commet une infraction et risque une peine de prison."
    }
  },
  {
    "id": "PGM-IDENTIFIER-MANIFESTATION-1917",
    "title": "Un rassemblement à Montréal",
    "typeLabel": "Photographie d’époque",
    "dateLabel": "1917",
    "authorLabel": "Photographe non identifié",
    "sourceLabel": "Photographie d’un défilé au square Victoria, Montréal, en 1917; fichier original de 768 × 601 pixels. La notice Commons indique le 17 mai; la légende pédagogique conserve uniquement l’année, suffisante pour l’exercice. Le rassemblement précède la sanction de la loi du 29 août : il ne prouve pas que la mesure est déjà appliquée au moment de la photographie.",
    "sourceUrls": [
      "https://commons.wikimedia.org/wiki/File:Anti-conscription_parade_at_Victoria_Square.jpg"
    ],
    "rightsLabel": "Domaine public au Canada et aux États-Unis selon la notice Commons (PD-Canada et PD-1923). Référence archivistique C-006859 conservée. Légende descriptive rédigée pour Socrato.",
    "historicalKnowledgeIds": [
      "premiere-guerre-mondiale"
    ],
    "intellectualOperationIds": [
      "establish_facts"
    ],
    "content": {
      "kind": "historical_image",
      "localSrc": "/historical-documents/pgm-manifestation-montreal-1917.jpg",
      "alt": "Une foule nombreuse défile dans les rues autour du square Victoria à Montréal; des manifestants portent des pancartes.",
      "description": "Des manifestants défilent autour du square Victoria, à Montréal, en 1917. Certains portent des pancartes.",
      "visibleCaption": "Manifestation au square Victoria, à Montréal, en 1917."
    }
  }
];

export const FIRST_WORLD_WAR_CONSCRIPTION_QUESTION = {
  "schemaVersion": 1,
  "id": "question:premiere-guerre-mondiale:identifier-conscription-1917",
  "scope": "notional",
  "knowledgeHeadingId": "premiere-guerre-mondiale",
  "relatedKnowledgeHeadingIds": [
    "premiere-guerre-mondiale"
  ],
  "referenceCardId": "reference-card:premiere-guerre-mondiale",
  "historicalRecordId": "historical-record:premiere-guerre-mondiale",
  "status": "ready-for-review",
  "format": "document-interpretation",
  "prompt": "Quelle mesure le gouvernement canadien impose-t-il en 1917 pour recruter des soldats?",
  "instruction": "Nomme cette mesure.",
  "expectedAnswer": "La conscription, c’est-à-dire le service militaire obligatoire instauré au Canada en 1917. Accepter conscription seule, service militaire obligatoire, enrôlement obligatoire, recrutement forcé ou toute formulation équivalente indiquant que les hommes visés sont obligés de servir. Ne pas exiger de définition en plus du mot conscription, une explication des causes ou des conséquences, une date, un nom de loi, une citation ou un numéro de document : la tâche consiste à identifier la mesure. Accepter les fautes de langue tant que le sens est clair. Ne pas imposer la méthode ARP ni un texte de 150 mots. Le texte législatif indique le manque de volontaires, l’appel au service et l’obligation de se présenter avec sanction en cas de refus non justifié. La photographie situe une manifestation à Montréal. Pour identifier la mesure, guider vers les dispositions de la loi. Si l’élève répond seulement recrutement, service militaire ou enrôlement volontaire, inviter à préciser ce que la loi impose aux hommes appelés; ne pas dévoiler immédiatement le terme attendu. Ne pas confondre conscription et Loi sur les mesures de guerre, rationnement, censure ou financement de l’armée. La loi comporte des catégories et des exceptions : ne pas affirmer que tous les hommes ou toute la population partent au front. La manifestation est antérieure à l’adoption de la loi; elle ne prouve pas que la loi est déjà appliquée à la date du défilé.",
  "historicalDocumentIds": [
    "PGM-IDENTIFIER-LOI-1917",
    "PGM-IDENTIFIER-MANIFESTATION-1917"
  ],
  "commonErrors": [
    "Répondre enrôlement volontaire alors que le texte impose une obligation.",
    "Nommer seulement le recrutement sans en préciser le caractère obligatoire.",
    "Confondre cette mesure avec la Loi sur les mesures de guerre.",
    "Affirmer que tous les Canadiens sont forcés de partir au front."
  ],
  "distractors": [],
  "operationId": "establish_facts",
  "sourceIds": [
    "source:pgm-identifier-loi-1917",
    "source:pgm-identifier-manifestation-1917"
  ],
  "sourceCatalog": [
    {
      "id": "source:pgm-identifier-loi-1917",
      "kind": "government",
      "title": "An Act respecting Military Service, 1917",
      "creator": "Parlement du Canada",
      "publisher": "Statuts du Canada, 7–8 George V, chapitre 19; transcription du Loyal Edmonton Regiment Military Museum",
      "publicationYear": 1917,
      "url": "https://lermuseum.org/military-service-act/?ml=1",
      "locator": "Préambule (« enough men do not volunteer »), article 2 (1), article 4 (2) et (4). Loi sanctionnée le 29 août 1917. Quatre phrases traduites et simplifiées; omissions marquées par […]. La première phrase reprend le préambule; la deuxième conserve la portée limitée aux catégories prévues, la qualité de sujet britannique, la résidence et les exceptions. La peine maximale de cinq ans n’est pas nécessaire à l’identification et n’est pas reprise.",
      "rightsNote": "Loi fédérale de 1917 du domaine public. Traduction pédagogique des dispositions primaires, sans reprendre un commentaire moderne du musée.",
      "verificationStatus": "verified"
    },
    {
      "id": "source:pgm-identifier-manifestation-1917",
      "kind": "museum-or-archive",
      "title": "Anti-conscription parade at Victoria Square",
      "creator": "Photographe non identifié",
      "publisher": "Bibliothèque et Archives Canada, C-006859, MIKAN 3193206; reproduction Wikimedia Commons",
      "publicationYear": 1917,
      "url": "https://commons.wikimedia.org/wiki/File:Anti-conscription_parade_at_Victoria_Square.jpg",
      "locator": "Photographie d’un défilé au square Victoria, Montréal, en 1917; fichier original de 768 × 601 pixels. La notice Commons indique le 17 mai; la légende pédagogique conserve uniquement l’année, suffisante pour l’exercice. Le rassemblement précède la sanction de la loi du 29 août : il ne prouve pas que la mesure est déjà appliquée au moment de la photographie.",
      "rightsNote": "Domaine public au Canada et aux États-Unis selon la notice Commons (PD-Canada et PD-1923). Référence archivistique C-006859 conservée. Légende descriptive rédigée pour Socrato.",
      "verificationStatus": "verified"
    }
  ],
  "rationale": "Section A, opération Établir des faits, notion Première Guerre mondiale, précision Crise de la conscription. Identifier la mesure de recrutement obligatoire à partir de quatre phrases de la loi du 29 août 1917 et d’une photographie de manifestation à Montréal en 1917. Réponse courte attendue : conscription. L’extrait conserve les conditions d’application et les exceptions sans exiger la connaissance détaillée de la loi. La monographie est liée à la section conscription. Aucun document du RÉCIT.",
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
