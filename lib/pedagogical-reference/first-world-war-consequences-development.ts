import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion } from "./types.ts";

export const FIRST_WORLD_WAR_CONSEQUENCES_DOCUMENTS: LearningSessionDocument[] = [
  {
    "id": "PGM-C-RETOUR-1920",
    "title": "Le retour des soldats au travail",
    "typeLabel": "Annuaire officiel",
    "dateLabel": "1920",
    "authorLabel": "Bureau fédéral de la statistique",
    "sourceLabel": "p. 26, Employment of Demobilized Soldiers : soins et accès à l’emploi; catégories 3 et 4 du rapport de 1915 sur les soldats invalides. Passages traduits et simplifiés, omis avec […]. Le document de 1920 décrit aussi des mesures amorcées pendant la guerre.",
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
      "excerpt": "Il ne suffit pas d’offrir des soins médicaux au soldat de retour au pays : il faut aussi l’aider à trouver un emploi lorsqu’il est en état de travailler. […] Certains soldats blessés ne peuvent plus reprendre leur ancien métier à cause de leur invalidité. Une formation adaptée peut toutefois leur permettre d’exercer un autre travail. D’autres sont atteints d’une invalidité permanente et ne pourront plus gagner leur vie."
    }
  },
  {
    "historicalKnowledgeIds": [
      "premiere-guerre-mondiale"
    ],
    "intellectualOperationIds": [
      "causes_and_consequences"
    ],
    "id": "PGM-C-FORMATION-1918",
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
  },
  {
    "historicalKnowledgeIds": [
      "premiere-guerre-mondiale"
    ],
    "intellectualOperationIds": [
      "causes_and_consequences"
    ],
    "id": "PGM-C-SERVICES-1918",
    "title": "Des services pour les soldats de retour",
    "typeLabel": "Publication gouvernementale",
    "dateLabel": "1918",
    "authorLabel": "Directeur de l’information publique du Canada",
    "sourceLabel": "p. 27 imprimée, PDF p. 29 (index 28), Medical Care : création du ministère en février 1918, hôpitaux et maisons de convalescence, formation, emploi et pensions. Texte traduit et simplifié; services déjà créés pendant la guerre, et non seulement après novembre 1918.",
    "sourceUrls": [
      "https://upload.wikimedia.org/wikipedia/commons/e/e9/Canada's_war_effort_1914-1918_(IA_canadaswareffort00canaiala).pdf"
    ],
    "rightsLabel": "Brochure gouvernementale canadienne de 1918 du domaine public. Traduction pédagogique des passages originaux.",
    "content": {
      "kind": "historical_excerpt",
      "adapted": true,
      "excerpt": "En février 1918, un nouveau ministère est créé : celui du Rétablissement civil des soldats. Il doit fournir des hôpitaux, des maisons de convalescence et des sanatoriums pour soigner les militaires invalides libérés du service. La formation professionnelle et l’aide à la recherche d’un emploi pour les anciens soldats relèvent aussi de ce ministère. Il s’occupe également des questions concernant les pensions des membres du Corps expéditionnaire canadien."
    }
  },
  {
    "id": "PGM-C-BORDEN-1919",
    "title": "Le Canada et la paix",
    "typeLabel": "Discours parlementaire",
    "dateLabel": "2 septembre 1919",
    "authorLabel": "Robert Borden, premier ministre du Canada",
    "sourceLabel": "p. 14, Equality of Nationhood in Britannic Commonwealth, puis p. 15, Basis of Canada’s National Status : insistance diplomatique, sacrifices et revendication du statut. Passages traduits et simplifiés; coupure avec […]. Argumentaire de Borden, non constat neutre d’une indépendance complète.",
    "sourceUrls": [
      "https://wartimecanada.ca/sites/default/files/documents/CanadaPeace.1919.pdf"
    ],
    "rightsLabel": "Discours de 1919; Borden est décédé en 1937. Texte du domaine public au Canada; traduction simplifiée.",
    "historicalKnowledgeIds": [
      "premiere-guerre-mondiale"
    ],
    "intellectualOperationIds": [
      "causes_and_consequences"
    ],
    "content": {
      "kind": "historical_excerpt",
      "adapted": true,
      "excerpt": "J’espère que la Chambre comprendra que le statut accordé aux dominions britanniques à la Conférence de la paix n’a pas été obtenu sans efforts constants et sans insistance. […] Les sacrifices du Canada ont été remarquables et son effort s’est poursuivi jusqu’à la fin de la guerre. Le même esprit qui a rendu possibles ces efforts et ces sacrifices nous empêche d’accepter un statut inférieur à celui d’autres nations, à la Conférence de la paix ou à la Société des Nations."
    }
  },
  {
    "historicalKnowledgeIds": [
      "premiere-guerre-mondiale"
    ],
    "intellectualOperationIds": [
      "causes_and_consequences"
    ],
    "id": "PGM-C-ORPEN-1919",
    "title": "La signature de la paix à Versailles",
    "typeLabel": "Peinture d’époque",
    "dateLabel": "1919 · événement du 28 juin 1919",
    "authorLabel": "William Orpen · Imperial War Museums",
    "sourceLabel": "Peinture de 1919 montrant la signature du traité de Versailles. Notice IWM reproduite sur Commons : George E. Foster (Canada) parmi les personnes du rang arrière. Reproduction intégrale, 2 271 × 2 720 pixels. Tableau composé par l’artiste, non photographie instantanée; ne prouve pas à lui seul la souveraineté juridique canadienne.",
    "sourceUrls": [
      "https://commons.wikimedia.org/wiki/File:William_Orpen_-_The_Signing_of_Peace_in_the_Hall_of_Mirrors.jpg"
    ],
    "rightsLabel": "Œuvre et reproduction fidèle du domaine public : William Orpen est décédé en 1931; tableau publié en 1919. Notice Commons PD-Art.",
    "content": {
      "kind": "historical_image",
      "localSrc": "/historical-documents/pgm-versailles-1919.jpg",
      "alt": "Peinture de William Orpen : des délégués de plusieurs pays réunis autour de tables dans la galerie des Glaces à Versailles.",
      "description": "William Orpen représente la signature du traité de Versailles dans la galerie des Glaces, le 28 juin 1919. George E. Foster, délégué canadien, figure parmi les participants représentés au rang arrière. Cette peinture d’époque est une représentation composée de la cérémonie, non une photographie.",
      "visibleCaption": "William Orpen représente la signature du traité de Versailles, le 28 juin 1919. George E. Foster, délégué canadien, figure parmi les participants représentés."
    }
  },
  {
    "id": "PGM-C-SDN-1919",
    "title": "Une nouvelle organisation internationale",
    "typeLabel": "Traité international",
    "dateLabel": "28 juin 1919 · entrée en vigueur en 1920",
    "authorLabel": "Puissances signataires du traité de paix",
    "sourceLabel": "Préambule, article 3 et annexe I, Original Members of the League of Nations Signatories of the Treaty of Peace. Extrait composite traduit et simplifié. Liste partielle avec […]; Canada nommé distinctement de l’Empire britannique. Signature le 28 juin 1919; entrée en vigueur le 10 janvier 1920. Le texte ne prouve pas une pleine indépendance canadienne.",
    "sourceUrls": [
      "https://avalon.law.yale.edu/imt/parti.asp"
    ],
    "rightsLabel": "Texte diplomatique de 1919 du domaine public. Adaptation française des dispositions, sans reprise des commentaires éditoriaux de Yale.",
    "historicalKnowledgeIds": [
      "premiere-guerre-mondiale"
    ],
    "intellectualOperationIds": [
      "causes_and_consequences"
    ],
    "content": {
      "kind": "historical_excerpt",
      "adapted": true,
      "excerpt": "Les pays signataires souhaitent développer la coopération internationale et assurer la paix et la sécurité. […] L’Assemblée se compose de représentants des membres de la Société. Chaque membre dispose d’une voix à l’Assemblée. […] Membres d’origine signataires du traité de paix : […] Empire britannique, Canada, Australie, Afrique du Sud, Nouvelle-Zélande, Inde […]."
    }
  }
];

export const FIRST_WORLD_WAR_CONSEQUENCES_QUESTION = {
  "schemaVersion": 1,
  "id": "question:premiere-guerre-mondiale:developpement-consequences",
  "scope": "notional",
  "knowledgeHeadingId": "premiere-guerre-mondiale",
  "relatedKnowledgeHeadingIds": [
    "premiere-guerre-mondiale"
  ],
  "referenceCardId": "reference-card:premiere-guerre-mondiale",
  "historicalRecordId": "historical-record:premiere-guerre-mondiale",
  "status": "ready-for-review",
  "format": "development-150",
  "developmentContext": "De 1914 à 1918, le Canada participe à la Première Guerre mondiale. La fin du conflit entraîne des transformations dans la vie des soldats et dans la place du Canada sur la scène internationale.",
  "prompt": "Explique les conséquences de la Première Guerre mondiale sur le retour des soldats à la vie civile et sur la place du Canada dans les relations internationales.",
  "instruction": "Dans un texte d’environ 150 mots, appuie ton explication sur le dossier documentaire. Tu dois :\nIndiquer une difficulté rencontrée par les soldats lors de leur retour à la vie civile et expliquer pourquoi ils la rencontrent;\nIndiquer un changement dans la place du Canada sur la scène internationale et expliquer pourquoi ce changement se produit.",
  "initialGuidance": "Prépare deux éléments avec la méthode ARP : une affirmation, une raison qui l’explique et une preuve fondée sur un fait du dossier.",
  "expectedAnswer": "La Première Guerre mondiale rend difficile le retour au travail de certains soldats. Des blessures ou une invalidité les empêchent de reprendre le métier qu’ils exerçaient avant la guerre. L’Annuaire de 1920 indique que certains blessés doivent recevoir une nouvelle formation pour exercer un autre emploi, tandis que d’autres ne peuvent plus gagner leur vie. La guerre contribue également à l’affirmation internationale du Canada. L’importance de ses efforts et de ses sacrifices appuie les revendications de ses dirigeants pour obtenir une voix distincte dans les décisions de paix. Borden relie explicitement cette contribution au refus d’un statut inférieur pour le Canada. Le Pacte de la Société des Nations nomme le Canada distinctement de l’Empire britannique parmi ses membres d’origine, et prévoit une voix par membre à l’Assemblée. Il s’agit d’une reconnaissance internationale accrue, sans indépendance juridique complète dès 1919. Accepter pour le second volet la représentation distincte à la conférence de paix, la signature du traité ou l’adhésion à la SDN, avec un fait pertinent du dossier. Deux éléments seulement sont requis : une difficulté et sa raison; un changement international et sa raison. Pour chacun, identifier A, R et P dans le texte réel de l’élève, avec preuve documentaire précise. Une phrase peut remplir plusieurs fonctions. Ne pas exiger toutes les mesures d’aide, les dates exactes, des chiffres, les noms propres, une citation littérale ou 150 mots exactement. Tolérer les fautes de langue. Une affirmation juste mais sans explication ou sans fait pertinent appelle une correction locale seulement; conserver tous les acquis et inviter à modifier la seule composante ARP manquante ou erronée. Ne pas présenter la guerre comme l’unique cause de l’autonomie, confondre reconnaissance internationale et indépendance constitutionnelle complète, ou considérer toutes les personnes de retour comme invalides. Ne pas exiger une conséquence économique supplémentaire ou la crise de la conscription, absentes des deux volets demandés. Ne pas donner la réponse modèle avant la rétroaction finale. Le document 2 illustre la formation technique des anciens soldats et le document 3 précise les services publics mis en place dès 1918. Ils peuvent servir de faits d’appui au premier volet, si le lien avec la difficulté rencontrée est expliqué. Le document 5 situe visuellement la participation canadienne au règlement de paix; le document 6 atteste la présence distincte du Canada dans la liste du Pacte. Une preuve pertinente par volet suffit : ne jamais exiger une mention des six documents. Accepter une situation documentaire précise intégrée à la raison, comme la formation technique d’anciens soldats ou la voix distincte du Canada à la SDN, sans réclamer une citation supplémentaire. Ne pas diagnostiquer une invalidité à partir de la seule photographie et ne pas confondre peinture et photographie.",
  "historicalDocumentIds": [
    "PGM-C-RETOUR-1920",
    "PGM-C-FORMATION-1918",
    "PGM-C-SERVICES-1918",
    "PGM-C-BORDEN-1919",
    "PGM-C-ORPEN-1919",
    "PGM-C-SDN-1919"
  ],
  "commonErrors": [
    "Présenter tous les soldats de retour comme incapables de travailler.",
    "Nommer les blessures sans expliquer leur effet sur le retour au travail.",
    "Affirmer que le Canada devient entièrement indépendant en 1919.",
    "Nommer la SDN sans expliquer le lien entre la contribution canadienne et sa reconnaissance.",
    "Répéter une idée générale sans appui documentaire précis."
  ],
  "distractors": [],
  "operationId": "causes_and_consequences",
  "sourceIds": [
    "source:pgm-retour-annuaire-1920",
    "source:pgm-borden-paix-1919",
    "source:pgm-pacte-sdn-1919",
    "source:pgm-guide-section-c",
    "source:pgm-formation-photo-1918",
    "source:pgm-rehabilitation-officielle-1918",
    "source:pgm-orpen-paix-1919"
  ],
  "sourceCatalog": [
    {
      "id": "source:pgm-retour-annuaire-1920",
      "kind": "government",
      "title": "Canada Year Book 1920 — Reconstruction in Canada",
      "creator": "Bureau fédéral de la statistique",
      "publisher": "Gouvernement du Canada",
      "publicationYear": 1920,
      "url": "https://www66.statcan.gc.ca/eng/1920/192000510026_p.%2026.pdf",
      "locator": "p. 26, Employment of Demobilized Soldiers : soins et accès à l’emploi; catégories 3 et 4 du rapport de 1915 sur les soldats invalides. Passages traduits et simplifiés, omis avec […]. Le document de 1920 décrit aussi des mesures amorcées pendant la guerre.",
      "rightsNote": "Publication gouvernementale de 1920 du domaine public; traduction pédagogique non officielle.",
      "verificationStatus": "verified"
    },
    {
      "id": "source:pgm-borden-paix-1919",
      "kind": "government",
      "title": "Canada and the Peace — discours du 2 septembre 1919",
      "creator": "Robert Laird Borden",
      "publisher": "Brochure du discours à la Chambre des communes; exemplaire numérisé Wartime Canada",
      "publicationYear": 1919,
      "url": "https://wartimecanada.ca/sites/default/files/documents/CanadaPeace.1919.pdf",
      "locator": "p. 14, Equality of Nationhood in Britannic Commonwealth, puis p. 15, Basis of Canada’s National Status : insistance diplomatique, sacrifices et revendication du statut. Passages traduits et simplifiés; coupure avec […]. Argumentaire de Borden, non constat neutre d’une indépendance complète.",
      "rightsNote": "Discours de 1919; Borden est décédé en 1937. Texte du domaine public au Canada; traduction simplifiée.",
      "verificationStatus": "verified"
    },
    {
      "id": "source:pgm-pacte-sdn-1919",
      "kind": "government",
      "title": "Pacte de la Société des Nations — Traité de Versailles",
      "creator": "Puissances signataires du traité de paix",
      "publisher": "Texte original reproduit par Avalon Project, Yale Law School",
      "publicationYear": 1919,
      "url": "https://avalon.law.yale.edu/imt/parti.asp",
      "locator": "Préambule, article 3 et annexe I, Original Members of the League of Nations Signatories of the Treaty of Peace. Extrait composite traduit et simplifié. Liste partielle avec […]; Canada nommé distinctement de l’Empire britannique. Signature le 28 juin 1919; entrée en vigueur le 10 janvier 1920. Le texte ne prouve pas une pleine indépendance canadienne.",
      "rightsNote": "Texte diplomatique de 1919 du domaine public. Adaptation française des dispositions, sans reprise des commentaires éditoriaux de Yale.",
      "verificationStatus": "verified"
    },
    {
      "id": "source:pgm-guide-section-c",
      "kind": "official-program",
      "title": "Histoire du Québec et du Canada — Guide à l’intention des parents",
      "publisher": "Ministère de l’Éducation du Québec",
      "publicationYear": 2025,
      "url": "https://cdn-contenu.quebec.ca/cdn-contenu/education/evaluation-epreuves-ministerielles/guides-parents/Guide-parents-HQC-4e-Sec.pdf",
      "locator": "Version décembre 2025, p. 13 imprimée (PDF p. 16), exemple section C : contexte, explication à deux volets introduits par Dans votre texte, vous devez; environ 150 mots. Structure reprise, thème et documents originaux de Socrato.",
      "verificationStatus": "verified"
    },
    {
      "id": "source:pgm-formation-photo-1918",
      "kind": "museum-or-archive",
      "title": "Veterans in Technical Training — Soldier-Citizens",
      "creator": "Photographe non identifié; publication Soldier-Citizens",
      "publisher": "Soldier-Citizens, Toronto, 1918; reproduction conservée par le Laurier Centre for the Study of Canada",
      "publicationYear": 1918,
      "url": "https://studyofcanada.ca/soldier-citizens-industrial-and-agricultural-rehabilitation-programs-in-the-first-world-war/",
      "locator": "Photographie légendée Veterans in Technical Training, Soldier-Citizens (Toronto: RMCC, 1918), p. 12. Seule la photographie historique est reprise; aucun texte de recherche contemporain reproduit. Atelier avec machines-outils et stagiaires. La photographie ne permet pas de diagnostiquer l’invalidité de chaque homme.",
      "rightsNote": "Photographie publiée au Canada en 1918 : domaine public au Canada (ancienne durée de protection photographique expirée). Reproduction fidèle; référence de la publication et de la conservation universitaire maintenue.",
      "verificationStatus": "verified"
    },
    {
      "id": "source:pgm-rehabilitation-officielle-1918",
      "kind": "government",
      "title": "Canada’s War Effort, 1914–1918 — Medical Care",
      "creator": "Directeur de l’information publique",
      "publisher": "Imprimeur du Roi, Ottawa",
      "publicationYear": 1918,
      "url": "https://upload.wikimedia.org/wikipedia/commons/e/e9/Canada's_war_effort_1914-1918_(IA_canadaswareffort00canaiala).pdf",
      "locator": "p. 27 imprimée, PDF p. 29 (index 28), Medical Care : création du ministère en février 1918, hôpitaux et maisons de convalescence, formation, emploi et pensions. Texte traduit et simplifié; services déjà créés pendant la guerre, et non seulement après novembre 1918.",
      "rightsNote": "Brochure gouvernementale canadienne de 1918 du domaine public. Traduction pédagogique des passages originaux.",
      "verificationStatus": "verified"
    },
    {
      "id": "source:pgm-orpen-paix-1919",
      "kind": "museum-or-archive",
      "title": "The Signing of Peace in the Hall of Mirrors, Versailles, 28 June 1919",
      "creator": "William Orpen (1878–1931)",
      "publisher": "Imperial War Museums, ART 2856; reproduction Wikimedia Commons",
      "publicationYear": 1919,
      "url": "https://commons.wikimedia.org/wiki/File:William_Orpen_-_The_Signing_of_Peace_in_the_Hall_of_Mirrors.jpg",
      "locator": "Peinture de 1919 montrant la signature du traité de Versailles. Notice IWM reproduite sur Commons : George E. Foster (Canada) parmi les personnes du rang arrière. Reproduction intégrale, 2 271 × 2 720 pixels. Tableau composé par l’artiste, non photographie instantanée; ne prouve pas à lui seul la souveraineté juridique canadienne.",
      "rightsNote": "Œuvre et reproduction fidèle du domaine public : William Orpen est décédé en 1931; tableau publié en 1919. Notice Commons PD-Art.",
      "verificationStatus": "verified"
    }
  ],
  "rationale": "Question originale de section C reprenant la structure de l’exemple du guide ministériel p. 13 : contexte bref, explication, deux volets et texte d’environ 150 mots. Porte sur les précisions Rétablissement civil des soldats et Société des Nations. Six documents historiques primaires : quatre textes (annuaire de 1920, publication gouvernementale de 1918, discours de Borden et Pacte de la SDN) et deux documents illustrés (formation technique d’anciens soldats et peinture d’Orpen sur la paix à Versailles). ARP constitue l’accompagnement de Socrato et non un barème officiel du Ministère. Aucun document du RÉCIT.",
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
