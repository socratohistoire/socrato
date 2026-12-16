import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion } from "./types.ts";

export const FIRST_WORLD_WAR_WOMEN_FACTORIES_DOCUMENTS: LearningSessionDocument[] = [
  {
    "historicalKnowledgeIds": [
      "premiere-guerre-mondiale"
    ],
    "intellectualOperationIds": [
      "changes_and_continuities"
    ],
    "rightsLabel": "Brochure gouvernementale canadienne publiée en 1918, domaine public. Traduction pédagogique des passages primaires, sans ajouter de commentaire moderne à la citation.",
    "id": "PGM-FEMMES-USINES-BILAN-1918",
    "title": "La production de munitions et le travail des femmes",
    "typeLabel": "Bilan gouvernemental",
    "dateLabel": "1918",
    "authorLabel": "Directeur de l’information publique du Canada",
    "sourceLabel": "Canada’s War Effort, 1914–1918, Directeur de l’information publique du Canada, Ottawa, 1918, sections Munitions (p. 13 imprimée, PDF p. 15) et Women’s Work (p. 24 imprimée, PDF p. 26). Quatre phrases traduites et simplifiées, dans l’ordre des passages du document; omissions marquées par […]. La première condense la création du Shell Committee pour fournir des obus au gouvernement britannique. La troisième omet banques et bureaux pour cibler les usines, omission indiquée. Le chiffre de 30 000 est l’estimation donnée par ce bilan gouvernemental pour un moment de la guerre, non un nombre constant de 1914 à 1918 ni une donnée exigée de l’élève. Lecture vérifiée sur les pages originales.",
    "sourceUrls": [
      "https://upload.wikimedia.org/wikipedia/commons/e/e9/Canada's_war_effort_1914-1918_(IA_canadaswareffort00canaiala).pdf#page=15",
      "https://upload.wikimedia.org/wikipedia/commons/e/e9/Canada's_war_effort_1914-1918_(IA_canadaswareffort00canaiala).pdf#page=26"
    ],
    "content": {
      "kind": "historical_excerpt",
      "adapted": true,
      "excerpt": "En septembre 1914, un comité est créé pour fournir des obus au gouvernement britannique. […] À la fin de mai 1915, environ 400 établissements au Canada fabriquent des obus ou leurs pièces. […] Des milliers de femmes travaillent dans des […] usines dont le personnel était presque entièrement masculin avant la guerre. Le nombre de femmes employées dans les usines de munitions a atteint 30 000."
    }
  },
  {
    "historicalKnowledgeIds": [
      "premiere-guerre-mondiale"
    ],
    "intellectualOperationIds": [
      "changes_and_continuities"
    ],
    "rightsLabel": "Publication gouvernementale canadienne de novembre 1916, domaine public. Seuls le texte primaire et les photographies anciennes sont repris; aucun commentaire moderne du site. Source numérisée conservée.",
    "id": "PGM-FEMMES-USINES-OBUS-1916",
    "title": "Des ouvrières fabriquent des obus au Canada",
    "typeLabel": "Photographies d’époque",
    "dateLabel": "1916",
    "authorLabel": "Service d’ingénierie de la Commission impériale des munitions",
    "sourceLabel": "Women in the Production of Munitions in Canada (Commission impériale des munitions, novembre 1916), page imprimée 35 (page 30 du PDF Wartime Canada), section General Operations on 18-Pounders. Planche complète avec deux photographies d’ouvrières au tour usinant des obus; reprise aussi par le Musée canadien de la guerre sous le titre Women Making 18-pounder Shells, référence D 547 C2 A37. Photographies prises dans des usines canadiennes par le service d’ingénierie de la Commission. Aucune ville ni usine précise attribuée sans preuve. Image de page extraite à 2600 pixels de hauteur, sans retouche des scènes; différente de la photographie de Verdun a024438 déjà utilisée.",
    "sourceUrls": [
      "https://wartimecanada.ca/sites/default/files/documents/Munitions.pdf#page=30",
      "https://www.warmuseum.ca/firstworldwar/objects-and-photos/archival-documents/documents-created-by-organizations/women-making-18-pounder-shells/"
    ],
    "content": {
      "kind": "historical_image",
      "localSrc": "/historical-documents/pgm-ouvrieres-obus-1916.jpg",
      "alt": "Deux photographies de 1916 montrent des ouvrières utilisant des tours pour usiner des obus dans des usines canadiennes.",
      "description": "Planche de 1916 montrant des ouvrières effectuant différentes opérations d’usinage sur des obus dans des usines canadiennes. Les légendes originales décrivent le travail sur des obus de 18 livres; la publication ne précise pas ici la ville ou le nom des usines.",
      "visibleCaption": "Des ouvrières usinent des obus dans des usines canadiennes, en 1916. Commission impériale des munitions, p. 35."
    }
  }
];

export const FIRST_WORLD_WAR_WOMEN_FACTORIES_QUESTION = {
  "schemaVersion": 1,
  "id": "question:premiere-guerre-mondiale:travail-femmes-usines-effort-guerre",
  "scope": "notional",
  "knowledgeHeadingId": "premiere-guerre-mondiale",
  "relatedKnowledgeHeadingIds": [
    "premiere-guerre-mondiale"
  ],
  "referenceCardId": "reference-card:premiere-guerre-mondiale",
  "historicalRecordId": "historical-record:premiere-guerre-mondiale",
  "status": "ready-for-review",
  "format": "document-interpretation",
  "prompt": "Quel changement observe-t-on dans la composition de la main-d’œuvre industrielle canadienne pendant la Première Guerre mondiale?",
  "instruction": "Compare la situation avant la guerre à celle observée pendant le conflit.",
  "expectedAnswer": "Des usines qui employaient presque uniquement des hommes avant la guerre embauchent davantage de femmes pendant le conflit, notamment dans la fabrication de munitions. Accepter « Il y a plus de femmes dans les usines » ou toute formulation qui exprime cette évolution, y compris le remplacement d’une partie des hommes par des femmes. Une seule phrase suffit. Un comparatif comme « davantage » exprime déjà les deux moments. Accepter aussi une main-d’œuvre devenue plus mixte ou moins exclusivement masculine. Si l’élève décrit seulement les ouvrières, leur production ou leur nombre en 1918, reconnaître cette observation puis demander ce qui a changé par rapport à l’avant-guerre. Ne pas exiger de cause, de conséquence sur le front, de chiffre, de date, de citation ni les deux documents. La photographie illustre le travail en usine en 1916. Le bilan de 1918 permet la comparaison. Le nombre de 30 000 vise les usines de munitions et ne démontre pas une majorité féminine. Corriger les généralisations selon lesquelles aucune femme ne travaillait avant 1914 ou tous les hommes auraient été remplacés.",
  "historicalDocumentIds": [
    "PGM-FEMMES-USINES-BILAN-1918",
    "PGM-FEMMES-USINES-OBUS-1916"
  ],
  "commonErrors": [
    "Décrire le travail des ouvrières sans indiquer ce qui change par rapport à l’avant-guerre.",
    "Conclure que les femmes remplacent tous les hommes ou deviennent majoritaires dans toutes les usines.",
    "Affirmer que les femmes ne travaillaient pas avant la guerre.",
    "Répondre uniquement par le droit de vote ou l’égalité salariale."
  ],
  "distractors": [],
  "operationId": "changes_and_continuities",
  "sourceIds": [
    "source:pgm-femmes-usines-bilan-1918",
    "source:pgm-femmes-usines-obus-1916"
  ],
  "sourceCatalog": [
    {
      "id": "source:pgm-femmes-usines-bilan-1918",
      "kind": "government",
      "title": "Canada’s War Effort, 1914–1918 — Munitions et Women’s Work",
      "creator": "Directeur de l’information publique du Canada",
      "publisher": "Ottawa : J. de Labroquerie Taché, imprimeur du Roi",
      "publicationYear": 1918,
      "url": "https://upload.wikimedia.org/wikipedia/commons/e/e9/Canada's_war_effort_1914-1918_(IA_canadaswareffort00canaiala).pdf",
      "locator": "Canada’s War Effort, 1914–1918, Directeur de l’information publique du Canada, Ottawa, 1918, sections Munitions (p. 13 imprimée, PDF p. 15) et Women’s Work (p. 24 imprimée, PDF p. 26). Quatre phrases traduites et simplifiées, dans l’ordre des passages du document; omissions marquées par […]. La première condense la création du Shell Committee pour fournir des obus au gouvernement britannique. La troisième omet banques et bureaux pour cibler les usines, omission indiquée. Le chiffre de 30 000 est l’estimation donnée par ce bilan gouvernemental pour un moment de la guerre, non un nombre constant de 1914 à 1918 ni une donnée exigée de l’élève. Lecture vérifiée sur les pages originales.",
      "rightsNote": "Brochure gouvernementale canadienne publiée en 1918, domaine public. Traduction pédagogique des passages primaires, sans ajouter de commentaire moderne à la citation.",
      "verificationStatus": "verified"
    },
    {
      "id": "source:pgm-femmes-usines-obus-1916",
      "kind": "government",
      "title": "Women in the Production of Munitions in Canada — General Operations on 18-Pounders",
      "creator": "Service d’ingénierie de la Commission impériale des munitions",
      "publisher": "Ottawa : Commission impériale des munitions; numérisation reproduite par Wartime Canada",
      "publicationYear": 1916,
      "url": "https://wartimecanada.ca/sites/default/files/documents/Munitions.pdf#page=30",
      "locator": "Women in the Production of Munitions in Canada (Commission impériale des munitions, novembre 1916), page imprimée 35 (page 30 du PDF Wartime Canada), section General Operations on 18-Pounders. Planche complète avec deux photographies d’ouvrières au tour usinant des obus; reprise aussi par le Musée canadien de la guerre sous le titre Women Making 18-pounder Shells, référence D 547 C2 A37. Photographies prises dans des usines canadiennes par le service d’ingénierie de la Commission. Aucune ville ni usine précise attribuée sans preuve. Image de page extraite à 2600 pixels de hauteur, sans retouche des scènes; différente de la photographie de Verdun a024438 déjà utilisée.",
      "rightsNote": "Publication gouvernementale canadienne de novembre 1916, domaine public. Seuls le texte primaire et les photographies anciennes sont repris; aucun commentaire moderne du site. Source numérisée conservée.",
      "verificationStatus": "verified"
    }
  ],
  "rationale": "Section A, notion Première Guerre mondiale, précision Effort de guerre des hommes et des femmes. Déterminer des changements et des continuités. Le bilan de 1918 permet de comparer la composition du personnel des usines avant et pendant la guerre. La planche photographique de 1916 montre le travail des ouvrières dans les usines de munitions canadiennes.",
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
