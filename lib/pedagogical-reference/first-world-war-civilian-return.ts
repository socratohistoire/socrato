import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion } from "./types.ts";

export const FIRST_WORLD_WAR_CIVILIAN_RETURN_DOCUMENTS: LearningSessionDocument[] = [
  {
    "id": "PGM-RETOUR-DIFFICULTES-1920",
    "title": "Reprendre un métier après la guerre",
    "typeLabel": "Annuaire officiel",
    "dateLabel": "1920",
    "authorLabel": "Bureau fédéral de la statistique",
    "sourceLabel": "Annuaire du Canada de 1920, p. 26, Employment of Demobilized Soldiers (catégorie 3 du rapport de 1915) et Employment Conditions. Trois phrases traduites et adaptées. La première résume la situation des soldats invalides. Les coupures sont signalées par […].",
    "sourceUrls": [
      "https://www66.statcan.gc.ca/eng/1920/192000510026_p.%2026.pdf"
    ],
    "rightsLabel": "Publication gouvernementale de 1920 du domaine public; traduction pédagogique non officielle.",
    "historicalKnowledgeIds": [
      "premiere-guerre-mondiale"
    ],
    "intellectualOperationIds": [
      "causes_and_consequences"
    ],
    "content": {
      "kind": "historical_excerpt",
      "adapted": true,
      "excerpt": "Certains soldats reviennent de la guerre avec une invalidité. […] Après la fin des combats en novembre 1918, il faut réintégrer rapidement environ 350 000 hommes dans la vie économique du pays. Les organismes provinciaux de placement ne peuvent pas traiter toute cette demande. […]"
    }
  },
  {
    "historicalKnowledgeIds": [
      "premiere-guerre-mondiale"
    ],
    "intellectualOperationIds": [
      "causes_and_consequences"
    ],
    "id": "PGM-RETOUR-FORMATION-1918",
    "title": "Une formation pour les anciens soldats",
    "typeLabel": "Photographie d’époque",
    "dateLabel": "Publiée en 1918",
    "authorLabel": "Photographe non identifié · Soldier-Citizens",
    "sourceLabel": "Photographie légendée Veterans in Technical Training, Soldier-Citizens (Toronto: RMCC, 1918), p. 12. Seule la photographie historique est reprise; aucun texte de recherche contemporain reproduit. Atelier avec machines-outils et stagiaires. La photographie ne permet pas de diagnostiquer l’invalidité de chaque homme.",
    "sourceUrls": [
      "https://studyofcanada.ca/soldier-citizens-industrial-and-agricultural-rehabilitation-programs-in-the-first-world-war/"
    ],
    "rightsLabel": "Photographie publiée au Canada en 1918 : domaine public au Canada (ancienne durée de protection photographique expirée). Reproduction fidèle; référence de la publication et de la conservation universitaire maintenue.",
    "content": {
      "kind": "historical_image",
      "localSrc": "/historical-documents/pgm-retablissement-1919.jpg",
      "alt": "Des anciens soldats se forment dans un atelier équipé de machines-outils.",
      "description": "Des anciens soldats participent à une formation technique dans un atelier. Cette photographie est publiée en 1918 dans Soldier-Citizens, une publication canadienne sur leur rétablissement civil. Elle illustre la préparation à un emploi; elle ne permet pas de connaître l’état de santé de chaque participant.",
      "visibleCaption": "Des anciens soldats suivent une formation technique dans un atelier. Photographie publiée au Canada dans Soldier-Citizens, en 1918."
    }
  }
];

export const FIRST_WORLD_WAR_CIVILIAN_RETURN_QUESTION = {
  "schemaVersion": 1,
  "id": "question:premiere-guerre-mondiale:difficulte-retour-vie-civile",
  "scope": "notional",
  "knowledgeHeadingId": "premiere-guerre-mondiale",
  "relatedKnowledgeHeadingIds": [
    "premiere-guerre-mondiale"
  ],
  "referenceCardId": "reference-card:premiere-guerre-mondiale",
  "historicalRecordId": "historical-record:premiere-guerre-mondiale",
  "status": "ready-for-review",
  "format": "document-interpretation",
  "prompt": "Explique pourquoi certains soldats canadiens doivent apprendre un nouveau métier à leur retour de la Première Guerre mondiale.",
  "instruction": "Explique le lien entre la situation de ces soldats et la nécessité de changer de métier.",
  "expectedAnswer": "Certains soldats reviennent de la guerre avec des blessures qui les empêchent de reprendre leur ancien métier. Ils doivent donc apprendre un métier adapté à leurs capacités. Accepter une seule phrase qui relie une séquelle de guerre à l’impossibilité ou à la difficulté de refaire le travail d’avant. Le besoin de changer de métier est déjà dans la question. Accepter une formulation simple, par exemple « À cause de leurs blessures, ils ne peuvent plus faire le même travail ». Une autre cause historique est recevable si son lien avec la nécessité de changer de métier est expliqué. Mentionner seulement une invalidité, le chômage, le retour massif des soldats ou la formation ne suffit pas. Ne pas exiger de date, de chiffre, de citation ni de numéro de document. La photographie publiée en 1918 illustre la formation technique, sans établir l’état de santé des participants.",
  "historicalDocumentIds": [
    "PGM-RETOUR-DIFFICULTES-1920",
    "PGM-RETOUR-FORMATION-1918"
  ],
  "commonErrors": [
    "Nommer une blessure sans expliquer son effet sur le travail d’avant-guerre.",
    "Décrire la formation ou le manque d’emplois sans expliquer pourquoi un changement de métier est nécessaire.",
    "Affirmer que tous les anciens soldats sont incapables de travailler.",
    "Déduire une blessure précise de la seule photographie ou présenter la formation comme une garantie d’emploi."
  ],
  "distractors": [],
  "operationId": "causes_and_consequences",
  "sourceIds": [
    "source:pgm-retour-difficulte-annuaire-1920",
    "source:pgm-retour-difficulte-formation-1918"
  ],
  "sourceCatalog": [
    {
      "id": "source:pgm-retour-difficulte-annuaire-1920",
      "kind": "government",
      "title": "Canada Year Book 1920 — Reconstruction in Canada",
      "creator": "Bureau fédéral de la statistique",
      "publisher": "Gouvernement du Canada",
      "publicationYear": 1920,
      "url": "https://www66.statcan.gc.ca/eng/1920/192000510026_p.%2026.pdf",
      "locator": "Annuaire du Canada de 1920, p. 26, Employment of Demobilized Soldiers (catégorie 3 du rapport de 1915) et Employment Conditions. Trois phrases traduites et adaptées. La première résume la situation des soldats invalides. Les coupures sont signalées par […].",
      "rightsNote": "Publication gouvernementale de 1920 du domaine public; traduction pédagogique non officielle.",
      "verificationStatus": "verified"
    },
    {
      "id": "source:pgm-retour-difficulte-formation-1918",
      "kind": "museum-or-archive",
      "title": "Veterans in Technical Training — Soldier-Citizens",
      "creator": "Photographe non identifié; publication Soldier-Citizens",
      "publisher": "Soldier-Citizens, Toronto, 1918; reproduction conservée par le Laurier Centre for the Study of Canada",
      "publicationYear": 1918,
      "url": "https://studyofcanada.ca/soldier-citizens-industrial-and-agricultural-rehabilitation-programs-in-the-first-world-war/",
      "locator": "Photographie légendée Veterans in Technical Training, Soldier-Citizens (Toronto: RMCC, 1918), p. 12. Seule la photographie historique est reprise; aucun texte de recherche contemporain reproduit. Atelier avec machines-outils et stagiaires. La photographie ne permet pas de diagnostiquer l’invalidité de chaque homme.",
      "rightsNote": "Photographie publiée au Canada en 1918 : domaine public au Canada (ancienne durée de protection photographique expirée). Reproduction fidèle; référence de la publication et de la conservation universitaire maintenue.",
      "verificationStatus": "verified"
    }
  ],
  "rationale": "Section A, rétablissement civil des soldats. L’élève relie une difficulté évoquée dans l’annuaire de 1920 à la nécessité d’apprendre un autre métier, illustrée par la formation technique sur la photographie publiée en 1918. Le lien causal est à déduire.",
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
