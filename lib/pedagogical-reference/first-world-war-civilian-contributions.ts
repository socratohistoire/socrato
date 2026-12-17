import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion } from "./types.ts";

export const FIRST_WORLD_WAR_CIVILIAN_DOCUMENTS: LearningSessionDocument[] = [
  {
    "historicalKnowledgeIds": [
      "premiere-guerre-mondiale"
    ],
    "intellectualOperationIds": [
      "establish_facts"
    ],
    "id": "PGM-CIVILS-SECOURS-1918",
    "title": "Les organismes de secours",
    "typeLabel": "Bilan gouvernemental",
    "dateLabel": "1918",
    "authorLabel": "Directeur de l’information publique du Canada",
    "sourceLabel": "Canada’s War Effort, 1914–1918, Directeur de l’information publique du Canada, Ottawa, 1918, section 10 Voluntary War Organizations, pages imprimées 23–24 (PDF pages 25–26). Quatre phrases traduites et simplifiées : mission du Fonds patriotique, comités servant gratuitement, contributions volontaires, activités de la Croix-Rouge canadienne. Omissions marquées par […]. La dernière phrase condense l’énumération des activités de secours; elle ne transforme pas les bénévoles en militaires. Les dons aux organismes de secours se distinguent des obligations achetées dans le document 2.",
    "sourceUrls": [
      "https://upload.wikimedia.org/wikipedia/commons/e/e9/Canada's_war_effort_1914-1918_(IA_canadaswareffort00canaiala).pdf#page=25",
      "https://upload.wikimedia.org/wikipedia/commons/e/e9/Canada's_war_effort_1914-1918_(IA_canadaswareffort00canaiala).pdf#page=26"
    ],
    "rightsLabel": "Brochure gouvernementale canadienne publiée en 1918, domaine public. Traduction pédagogique de passages primaires; aucun commentaire moderne présenté comme une citation historique.",
    "content": {
      "kind": "historical_excerpt",
      "adapted": true,
      "excerpt": "Le Fonds patriotique canadien vient en aide, au besoin, aux familles qui dépendent financièrement de Canadiens en service actif. Des comités locaux administrent ce fonds bénévolement. […] L’argent est recueilli grâce à des contributions volontaires. […] La Croix-Rouge canadienne fournit du matériel aux hôpitaux militaires, aide les prisonniers de guerre canadiens et recueille puis expédie diverses fournitures. […]"
    }
  },
  {
    "historicalKnowledgeIds": [
      "premiere-guerre-mondiale"
    ],
    "intellectualOperationIds": [
      "establish_facts"
    ],
    "id": "PGM-CIVILS-EMPRUNT-1918",
    "title": "Souscrivez à l’Emprunt de la Victoire",
    "typeLabel": "Affiche",
    "dateLabel": "Vers 1917–1918",
    "authorLabel": "Artiste non identifié",
    "sourceLabel": "Affiche canadienne, vers 1917–1918. Hoover Institution Library & Archives, Stanford, Poster collection, CN 457 (XX343.1870). Datation d’après le Musée canadien de la guerre, 19920166-186.",
    "sourceUrls": [
      "https://digitalcollections.hoover.org/objects/11494/",
      "https://www.museedelaguerre.ca/collections/artifact/1019547"
    ],
    "rightsLabel": "La Hoover Institution indique qu’aucune restriction n’est connue pour cet exemplaire.",
    "content": {
      "kind": "historical_image",
      "localSrc": "/historical-documents/pgm-souscrivez-victoire.jpg",
      "alt": "Un soldat pointe le doigt vers le public. Le slogan dit « Souscrivez à l’Emprunt de la Victoire ».",
      "description": "Un soldat s’adresse directement à la population canadienne pour l’inciter à soutenir l’effort de guerre.",
      "visibleCaption": "Un soldat s’adresse directement à la population canadienne pour l’inciter à soutenir l’effort de guerre."
    }
  }
];

export const FIRST_WORLD_WAR_CIVILIAN_QUESTION = {
  "schemaVersion": 1,
  "id": "question:premiere-guerre-mondiale:contributions-civiles-effort-guerre",
  "scope": "notional",
  "knowledgeHeadingId": "premiere-guerre-mondiale",
  "relatedKnowledgeHeadingIds": [
    "premiere-guerre-mondiale"
  ],
  "referenceCardId": "reference-card:premiere-guerre-mondiale",
  "historicalRecordId": "historical-record:premiere-guerre-mondiale",
  "status": "ready-for-review",
  "format": "document-interpretation",
  "prompt": "Indique deux moyens par lesquels les civils canadiens participent à l’effort de guerre entre 1914 et 1918.",
  "instruction": "Nomme deux moyens distincts.",
  "expectedAnswer": "Plusieurs moyens civils sont possibles. Les documents montrent les dons d’argent au Fonds patriotique pour soutenir les familles de militaires, le bénévolat dans les comités de secours, la collecte et l’envoi de matériel ou de fournitures pour les hôpitaux et les prisonniers par la Croix-Rouge, ainsi que l’achat d’obligations de la Victoire pour prêter de l’argent au gouvernement et financer la guerre. Accepter deux moyens pertinents et distincts; ne pas exiger une liste exhaustive. Une réponse courte sous forme de liste ou une phrase suffit. Par exemple : la population fait des dons ou du bénévolat et achète des obligations pour financer la guerre. Accepter également d’autres contributions civiles historiquement justes si elles sont claires : travailler dans les usines de munitions, accroître la production agricole, économiser les aliments pour approvisionner les Alliés, collecter ou confectionner des vêtements et fournitures pour les soldats. Ne pas exiger les noms exacts des organismes, une date, un chiffre, une citation, un numéro de document, la méthode ARP ou 150 mots. Accepter les formulations équivalentes et les fautes de langue si le sens reste clair. Deux formulations du même moyen, par exemple donner de l’argent et faire un don, ne forment qu’un seul moyen : reconnaître ce qui est juste puis inviter à en nommer un différent. Si l’élève donne un seul moyen, le conserver et demander seulement un second. Le service comme soldat et le service comme infirmière militaire ne sont pas des contributions civiles; le bénévolat civil auprès de la Croix-Rouge est recevable. L’achat d’obligations est un prêt remboursable avec intérêts, à distinguer du don non remboursable aux organismes de secours. La population ne prête pas de l’argent aux soldats individuellement. Le soldat invite les civils à souscrire à l’emprunt. Sa présence sur l’affiche ne signifie pas qu’il s’agit de recrutement militaire. L’affiche ne prouve pas que toute la population souscrit.",
  "historicalDocumentIds": [
    "PGM-CIVILS-SECOURS-1918",
    "PGM-CIVILS-EMPRUNT-1918"
  ],
  "commonErrors": [
    "Donner le service militaire comme moyen alors que la question l’exclut.",
    "Confondre l’achat d’obligations avec un don non remboursable.",
    "Nommer deux fois le même moyen avec des mots différents.",
    "Confondre l’appel à souscrire à l’emprunt avec une invitation à s’enrôler."
  ],
  "distractors": [],
  "operationId": "establish_facts",
  "sourceIds": [
    "source:pgm-civils-secours-1918",
    "source:pgm-civils-emprunt-1918"
  ],
  "sourceCatalog": [
    {
      "id": "source:pgm-civils-secours-1918",
      "kind": "government",
      "title": "Canada’s War Effort, 1914–1918 — Voluntary War Organizations",
      "creator": "Directeur de l’information publique du Canada",
      "publisher": "Ottawa : J. de Labroquerie Taché, imprimeur du Roi",
      "publicationYear": 1918,
      "url": "https://upload.wikimedia.org/wikipedia/commons/e/e9/Canada's_war_effort_1914-1918_(IA_canadaswareffort00canaiala).pdf",
      "locator": "Canada’s War Effort, 1914–1918, Directeur de l’information publique du Canada, Ottawa, 1918, section 10 Voluntary War Organizations, pages imprimées 23–24 (PDF pages 25–26). Quatre phrases traduites et simplifiées : mission du Fonds patriotique, comités servant gratuitement, contributions volontaires, activités de la Croix-Rouge canadienne. Omissions marquées par […]. La dernière phrase condense l’énumération des activités de secours; elle ne transforme pas les bénévoles en militaires. Les dons aux organismes de secours se distinguent des obligations achetées dans le document 2.",
      "rightsNote": "Brochure gouvernementale canadienne publiée en 1918, domaine public. Traduction pédagogique de passages primaires; aucun commentaire moderne présenté comme une citation historique.",
      "verificationStatus": "verified"
    },
    {
      "id": "source:pgm-civils-emprunt-1918",
      "kind": "museum-or-archive",
      "title": "Souscrivez à l’Emprunt de la Victoire",
      "creator": "Artiste non identifié",
      "publisher": "Hoover Institution Library & Archives, Stanford",
      "url": "https://digitalcollections.hoover.org/objects/11494/",
      "locator": "Affiche canadienne, vers 1917–1918. Hoover Institution Library & Archives, Stanford, Poster collection, CN 457 (XX343.1870). Datation d’après le Musée canadien de la guerre, 19920166-186.",
      "rightsNote": "La Hoover Institution indique qu’aucune restriction n’est connue pour cet exemplaire.",
      "verificationStatus": "verified"
    }
  ],
  "rationale": "Section A, notion Première Guerre mondiale, précision Effort de guerre des hommes et des femmes, opération Établir des faits. Identifier plusieurs formes de mobilisation civile hors du service militaire : dons, bénévolat, fournitures et financement par l’Emprunt de la Victoire. Deux sources primaires de la Première Guerre mondiale, un extrait de 1918 et une affiche canadienne en français vers 1917–1918. Lien explicite à la section effort de la monographie pour l’API. Correction souple; deux moyens distincts suffisent, sans accompagnement ARP. Aucun document du RÉCIT.",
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
