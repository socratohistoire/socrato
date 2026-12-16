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
    "title": "Tout le monde peut servir",
    "typeLabel": "Affiche",
    "dateLabel": "1918",
    "authorLabel": "Lithographe non identifié, d’après une photographie Brown Bros.",
    "sourceLabel": "Affiche canadienne de collecte de fonds, 1918 : Elles servent la France — Tout le monde peut servir — Souscrivons à l’Emprunt de la Victoire. Lithographe non identifié, d’après une photographie Brown Bros. Library of Congress, Prints and Photographs Division, identifiant cph.3g10661. Version restaurée par Durova, reproduite sur Commons : rotation, recadrage et correction de salissures, plis et couleurs documentés dans la notice; aucune génération d’image. La scène représente trois Françaises tirant une charrue.",
    "sourceUrls": [
      "https://commons.wikimedia.org/wiki/File:Canada_WWI_l'Emprunt_de_la_Victoire2.jpg",
      "https://hdl.loc.gov/loc.pnp/cph.3g10661"
    ],
    "rightsLabel": "Affiche canadienne de 1918, domaine public au Canada selon la notice Commons (PD-Canada); document historique conservé à la Library of Congress. Version numérisée restaurée de 2601 × 3806 pixels; crédit de restauration Durova conservé.",
    "content": {
      "kind": "historical_image",
      "localSrc": "/historical-documents/pgm-emprunt-victoire-1918.jpg",
      "alt": "Affiche canadienne de 1918 montrant trois femmes françaises tirant une charrue, avec les mots Elles servent la France, Tout le monde peut servir et Souscrivons à l’Emprunt de la Victoire.",
      "description": "Affiche canadienne de 1918 montrant trois femmes travaillant en France. Elles tirent une charrue dans un champ.",
      "visibleCaption": "Affiche canadienne de 1918 montrant des femmes aux champs en France."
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
  "expectedAnswer": "Plusieurs moyens civils sont possibles. Les documents montrent les dons d’argent au Fonds patriotique pour soutenir les familles de militaires, le bénévolat dans les comités de secours, la collecte et l’envoi de matériel ou de fournitures pour les hôpitaux et les prisonniers par la Croix-Rouge, ainsi que l’achat d’obligations de la Victoire pour prêter de l’argent au gouvernement et financer la guerre. Accepter deux moyens pertinents et distincts; ne pas exiger une liste exhaustive. Une réponse courte sous forme de liste ou une phrase suffit. Par exemple : la population fait des dons ou du bénévolat et achète des obligations pour financer la guerre. Accepter également d’autres contributions civiles historiquement justes si elles sont claires : travailler dans les usines de munitions, accroître la production agricole, économiser les aliments pour approvisionner les Alliés, collecter ou confectionner des vêtements et fournitures pour les soldats. Ne pas exiger les noms exacts des organismes, une date, un chiffre, une citation, un numéro de document, la méthode ARP ou 150 mots. Accepter les formulations équivalentes et les fautes de langue si le sens reste clair. Deux formulations du même moyen, par exemple donner de l’argent et faire un don, ne forment qu’un seul moyen : reconnaître ce qui est juste puis inviter à en nommer un différent. Si l’élève donne un seul moyen, le conserver et demander seulement un second. Le service comme soldat et le service comme infirmière militaire ne sont pas des contributions civiles; le bénévolat civil auprès de la Croix-Rouge est recevable. L’achat d’obligations est un prêt remboursable avec intérêts, à distinguer du don non remboursable aux organismes de secours. La population ne prête pas de l’argent aux soldats individuellement. L’affiche a été diffusée au Canada mais la scène représente des femmes françaises : ne pas exiger d’identifier ces femmes ni en déduire qu’elles sont canadiennes. La propagande invite à agir; elle ne prouve pas que toute la population achète des obligations ou donne de l’argent.",
  "historicalDocumentIds": [
    "PGM-CIVILS-SECOURS-1918",
    "PGM-CIVILS-EMPRUNT-1918"
  ],
  "commonErrors": [
    "Donner le service militaire comme moyen alors que la question l’exclut.",
    "Confondre l’achat d’obligations avec un don non remboursable.",
    "Nommer deux fois le même moyen avec des mots différents.",
    "Présenter les femmes représentées sur l’affiche comme des Canadiennes."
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
      "title": "Elles servent la France — Tout le monde peut servir — Souscrivons à l’Emprunt de la Victoire",
      "creator": "Lithographe non identifié, d’après une photographie Brown Bros.",
      "publisher": "Library of Congress, cph.3g10661; reproduction Commons, restauration Durova",
      "publicationYear": 1918,
      "url": "https://commons.wikimedia.org/wiki/File:Canada_WWI_l'Emprunt_de_la_Victoire2.jpg",
      "locator": "Affiche canadienne de collecte de fonds, 1918 : Elles servent la France — Tout le monde peut servir — Souscrivons à l’Emprunt de la Victoire. Lithographe non identifié, d’après une photographie Brown Bros. Library of Congress, Prints and Photographs Division, identifiant cph.3g10661. Version restaurée par Durova, reproduite sur Commons : rotation, recadrage et correction de salissures, plis et couleurs documentés dans la notice; aucune génération d’image. La scène représente trois Françaises tirant une charrue.",
      "rightsNote": "Affiche canadienne de 1918, domaine public au Canada selon la notice Commons (PD-Canada); document historique conservé à la Library of Congress. Version numérisée restaurée de 2601 × 3806 pixels; crédit de restauration Durova conservé.",
      "verificationStatus": "verified"
    }
  ],
  "rationale": "Section A, notion Première Guerre mondiale, précision Effort de guerre des hommes et des femmes, opération Établir des faits. Identifier plusieurs formes de mobilisation civile hors du service militaire : dons, bénévolat, fournitures et financement par l’Emprunt de la Victoire. Deux documents primaires de 1918, dont un extrait de quatre phrases et une affiche canadienne en français du domaine public. Lien explicite à la section effort de la monographie pour l’API. Correction souple; deux moyens distincts suffisent, sans accompagnement ARP. Aucun document du RÉCIT.",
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
