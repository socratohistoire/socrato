import { causalInstruction } from "./section-a/causal-instruction.ts";
import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion } from "./types.ts";

export const FIRST_WORLD_WAR_LEAGUE_CAUSALITY_DOCUMENTS: LearningSessionDocument[] = [
  {
    "historicalKnowledgeIds": [
      "premiere-guerre-mondiale"
    ],
    "intellectualOperationIds": [
      "causal_connections"
    ],
    "id": "PGM-SDN-POINCARE-1919",
    "title": "Après les pertes et les destructions",
    "typeLabel": "Discours",
    "dateLabel": "18 janvier 1919",
    "authorLabel": "Raymond Poincaré, président de la République française",
    "sourceLabel": "Raymond Poincaré, discours d’ouverture de la Conférence de la paix, Paris, 18 janvier 1919. Procès-verbal de la séance reproduit dans Papers Relating to the Foreign Relations of the United States, The Paris Peace Conference, 1919, vol. III, document 3, p. 159 et 164. Quatre phrases françaises simplifiées d’après la transcription anglaise de ce discours prononcé en français. Les deux premières divisent le passage sur les provinces dévastées et le tribut humain de la France; les deux suivantes reprennent l’objectif de prévenir le renouvellement des guerres et l’aspiration à une union protectrice. Omissions signalées par […]. Le superlatif nationaliste sur le tribut le plus lourd n’est pas retenu. Le texte expose le point de vue d’un dirigeant allié : il ne prouve pas l’absence de responsabilité de tous les Alliés dans les tensions antérieures.",
    "sourceUrls": [
      "https://history.state.gov/historicaldocuments/frus1919Parisv03/d3"
    ],
    "rightsLabel": "Discours public de 1919, reproduit dans une publication officielle du gouvernement américain; texte primaire du domaine public. Reformulation française pédagogique documentée, distincte des commentaires modernes du site.",
    "content": {
      "kind": "historical_excerpt",
      "adapted": true,
      "excerpt": "Des provinces entières de notre pays ont été transformées en champs de bataille et ravagées. La France a perdu de nombreuses vies humaines. […] Cette association internationale aura pour but essentiel d’empêcher, autant que possible, le retour des guerres. […] Après ces années sanglantes, l’humanité souhaite être protégée par une union de peuples libres."
    }
  },
  {
    "historicalKnowledgeIds": [
      "premiere-guerre-mondiale"
    ],
    "intellectualOperationIds": [
      "causal_connections"
    ],
    "id": "PGM-SDN-PACTE-OBJECTIFS-1919",
    "title": "Les objectifs de la Société des Nations",
    "typeLabel": "Pacte international",
    "dateLabel": "28 juin 1919 · entrée en vigueur le 10 janvier 1920",
    "authorLabel": "États signataires du traité de Versailles",
    "sourceLabel": "Pacte de la Société des Nations, première partie du traité de Versailles du 28 juin 1919, préambule et articles 8 et 12, version originale de 1919 (non la version amendée en 1924). Quatre phrases traduites et simplifiées; omissions marquées par […]. Le préambule fonde coopération, paix, relations justes et respect des traités. L’article 8 vise la réduction des armements compatible avec la sécurité. L’article 12 prévoit arbitrage ou examen du Conseil pour les différends risquant une rupture et un délai avant le recours à la guerre. La simplification ne doit pas être interprétée comme une interdiction absolue de toute guerre, une suppression de toute armée ou une garantie de paix effective.",
    "sourceUrls": [
      "https://avalon.law.yale.edu/imt/parti.asp"
    ],
    "rightsLabel": "Traité international de 1919 du domaine public. Traduction pédagogique des dispositions primaires, sans reprise des commentaires éditoriaux de Yale.",
    "content": {
      "kind": "historical_excerpt",
      "adapted": true,
      "excerpt": "Les États adoptent ce pacte pour développer la coopération internationale et assurer la paix et la sécurité. Ils veulent entretenir des relations justes et respecter les traités. […] Ils reconnaissent que la paix exige de réduire les armements tout en assurant leur sécurité. […] Les différends risquant de provoquer une rupture entre les membres doivent être soumis à un arbitrage ou à l’examen du Conseil de la Société des Nations. […]"
    }
  },
  {
    "historicalKnowledgeIds": [
      "premiere-guerre-mondiale"
    ],
    "intellectualOperationIds": [
      "causal_connections"
    ],
    "id": "PGM-SDN-ASSEMBLEE-1920",
    "title": "La première Assemblée de la Société des Nations",
    "typeLabel": "Photographie d’époque",
    "dateLabel": "novembre 1920",
    "authorLabel": "Frank-Henri Jullien",
    "sourceLabel": "Photographie de Frank-Henri Jullien, Genève, novembre 1920 : première Assemblée de la Société des Nations. Notice Commons issue de la collection photographique de la Société des Nations présentée par Indiana University. Fichier original 750 × 579 pixels, reproduction intégrale. La notice donne novembre 1920 : ne pas attribuer à la prise de vue la date du 15 novembre sans preuve; ne pas confondre Assemblée de 1920, Conférence de la paix de 1919 et réunion de l’ONU.",
    "sourceUrls": [
      "https://commons.wikimedia.org/wiki/File:1920assemb.jpg"
    ],
    "rightsLabel": "Photographie du domaine public selon la notice Commons (auteur mort en 1938; PD-old-80 et Public Domain Mark). Attribution Frank-Henri Jullien conservée.",
    "content": {
      "kind": "historical_image",
      "localSrc": "/historical-documents/pgm-sdn-assemblee-1920.jpg",
      "alt": "Des délégués de différents États siègent à de longues tables dans une salle avec des galeries, lors de la première Assemblée de la Société des Nations à Genève en novembre 1920.",
      "description": "Première Assemblée de la Société des Nations à Genève, en novembre 1920. Des délégués se réunissent pour discuter des affaires internationales. Cette photographie illustre le fonctionnement de la nouvelle organisation; elle ne prouve pas que celle-ci empêchera toutes les guerres.",
      "visibleCaption": "Première Assemblée de la Société des Nations, Genève, novembre 1920. Photographie de Frank-Henri Jullien."
    }
  }
];

export const FIRST_WORLD_WAR_LEAGUE_CAUSALITY_QUESTION = {
  "schemaVersion": 1,
  "id": "question:premiere-guerre-mondiale:causalite-creation-sdn",
  "scope": "notional",
  "knowledgeHeadingId": "premiere-guerre-mondiale",
  "relatedKnowledgeHeadingIds": [
    "premiere-guerre-mondiale"
  ],
  "referenceCardId": "reference-card:premiere-guerre-mondiale",
  "historicalRecordId": "historical-record:premiere-guerre-mondiale",
  "status": "ready-for-review",
  "format": "document-interpretation",
  "prompt": "Explique comment les conséquences de la Première Guerre mondiale amènent des États à créer la Société des Nations.",
  "instruction": causalInstruction(
    "Une conséquence humaine de la Première Guerre mondiale",
    "La volonté des États de préserver la paix",
    "La création et les objectifs de la Société des Nations",
  ),
  "expectedAnswer": "La Première Guerre mondiale provoque de nombreuses pertes humaines. Devant ces morts et ces souffrances, des États veulent éviter qu’une telle catastrophe se reproduise. Ils créent donc la Société des Nations pour préserver la paix par la coopération et le règlement pacifique des différends. Trois éléments doivent être précisés et deux liens de causalité doivent être expliqués : 1) une conséquence humaine du conflit, par exemple les morts, les blessés ou les souffrances des populations; 2) la volonté des États d’éviter une nouvelle guerre; 3) la création de la SDN et son objectif de préserver la paix, notamment par la coopération, la discussion ou l’arbitrage. Premier lien : le coût humain fait naître ou renforce le désir d’éviter une nouvelle guerre. Deuxième lien : cette volonté conduit à créer la SDN pour organiser la paix. Accepter toute formulation équivalente, une réponse courte en deux ou trois phrases ou une phrase bien liée; ne pas exiger de reprendre les intitulés de la liste mot pour mot. Ne pas exiger à la fois les morts, les blessés et les destructions : une conséquence humaine pertinente suffit pour le premier élément. Accepter préserver la paix ou éviter une nouvelle guerre comme formulation du deuxième élément et discuter ou régler les conflits entre pays comme explication du rôle de l’organisation. Les connecteurs parce que, donc, ainsi, c’est pourquoi ou pour peuvent aider à montrer les liens, mais aucun mot de liaison précis n’est obligatoire si l’enchaînement est clair. Une liste des trois éléments sans explication des liens est partielle. Reconnaître les éléments et les liens déjà réussis, puis guider seulement le lien ou l’élément manquant. Si l’élève ne mentionne que les destructions matérielles, reconnaître leur pertinence historique mais l’inviter à préciser aussi une conséquence humaine demandée. Si l’élève indique seulement que la SDN veut éviter les guerres, conserver cet objectif juste puis demander pourquoi les conséquences humaines de la guerre poussent les États à agir. Ne pas imposer de citation, de numéro de document, de chiffre, de date, de nom de dirigeant, de méthode ARP ni de texte de 150 mots. Tolérer les fautes de langue si le sens demeure clair. Les documents éclairent respectivement les pertes et le désir de paix, les objectifs du pacte, puis le fonctionnement de l’organisation. Le discours de Poincaré date de janvier 1919; le pacte est établi en 1919 et entre en vigueur en janvier 1920; la photographie représente une Assemblée en novembre 1920. Distinguer l’objectif du résultat : la SDN n’empêche pas toutes les guerres et ne supprime pas les armées. Ne pas confondre la SDN avec l’ONU de 1945. Ne pas présenter tous les États du monde ou les États-Unis comme membres de la SDN, ni affirmer que le Canada crée seul l’organisation.",
  "historicalDocumentIds": [
    "PGM-SDN-POINCARE-1919",
    "PGM-SDN-PACTE-OBJECTIFS-1919",
    "PGM-SDN-ASSEMBLEE-1920"
  ],
  "commonErrors": [
    "Énumérer les pertes humaines et la SDN sans expliquer le lien entre elles.",
    "Nommer seulement le maintien de la paix sans le relier aux conséquences de la guerre.",
    "Confondre les objectifs de la SDN avec une paix mondiale effectivement garantie.",
    "Confondre la Société des Nations de 1919-1920 avec l’ONU de 1945."
  ],
  "distractors": [],
  "operationId": "causal_connections",
  "sourceIds": [
    "source:pgm-sdn-poincare-1919",
    "source:pgm-sdn-pacte-objectifs-1919",
    "source:pgm-sdn-assemblee-1920",
    "source:pgm-sdn-modele-causalite-guide",
    "source:pgm-sdn-correction-causalite"
  ],
  "sourceCatalog": [
    {
      "id": "source:pgm-sdn-poincare-1919",
      "kind": "government",
      "title": "Discours de Raymond Poincaré à l’ouverture de la Conférence de la paix",
      "creator": "Raymond Poincaré",
      "publisher": "Office of the Historian, U.S. Department of State; FRUS, Paris Peace Conference, 1919, vol. III",
      "publicationYear": 1919,
      "url": "https://history.state.gov/historicaldocuments/frus1919Parisv03/d3",
      "locator": "Raymond Poincaré, discours d’ouverture de la Conférence de la paix, Paris, 18 janvier 1919. Procès-verbal de la séance reproduit dans Papers Relating to the Foreign Relations of the United States, The Paris Peace Conference, 1919, vol. III, document 3, p. 159 et 164. Quatre phrases françaises simplifiées d’après la transcription anglaise de ce discours prononcé en français. Les deux premières divisent le passage sur les provinces dévastées et le tribut humain de la France; les deux suivantes reprennent l’objectif de prévenir le renouvellement des guerres et l’aspiration à une union protectrice. Omissions signalées par […]. Le superlatif nationaliste sur le tribut le plus lourd n’est pas retenu. Le texte expose le point de vue d’un dirigeant allié : il ne prouve pas l’absence de responsabilité de tous les Alliés dans les tensions antérieures.",
      "rightsNote": "Discours public de 1919, reproduit dans une publication officielle du gouvernement américain; texte primaire du domaine public. Reformulation française pédagogique documentée, distincte des commentaires modernes du site.",
      "verificationStatus": "verified"
    },
    {
      "id": "source:pgm-sdn-pacte-objectifs-1919",
      "kind": "government",
      "title": "Pacte de la Société des Nations, traité de Versailles, première partie",
      "creator": "États signataires",
      "publisher": "Texte diplomatique reproduit par Avalon Project, Yale Law School",
      "publicationYear": 1919,
      "url": "https://avalon.law.yale.edu/imt/parti.asp",
      "locator": "Pacte de la Société des Nations, première partie du traité de Versailles du 28 juin 1919, préambule et articles 8 et 12, version originale de 1919 (non la version amendée en 1924). Quatre phrases traduites et simplifiées; omissions marquées par […]. Le préambule fonde coopération, paix, relations justes et respect des traités. L’article 8 vise la réduction des armements compatible avec la sécurité. L’article 12 prévoit arbitrage ou examen du Conseil pour les différends risquant une rupture et un délai avant le recours à la guerre. La simplification ne doit pas être interprétée comme une interdiction absolue de toute guerre, une suppression de toute armée ou une garantie de paix effective.",
      "rightsNote": "Traité international de 1919 du domaine public. Traduction pédagogique des dispositions primaires, sans reprise des commentaires éditoriaux de Yale.",
      "verificationStatus": "verified"
    },
    {
      "id": "source:pgm-sdn-assemblee-1920",
      "kind": "museum-or-archive",
      "title": "Première Assemblée de la Société des Nations",
      "creator": "Frank-Henri Jullien",
      "publisher": "Collection photographique de la Société des Nations; Indiana University; reproduction Wikimedia Commons",
      "publicationYear": 1920,
      "url": "https://commons.wikimedia.org/wiki/File:1920assemb.jpg",
      "locator": "Photographie de Frank-Henri Jullien, Genève, novembre 1920 : première Assemblée de la Société des Nations. Notice Commons issue de la collection photographique de la Société des Nations présentée par Indiana University. Fichier original 750 × 579 pixels, reproduction intégrale. La notice donne novembre 1920 : ne pas attribuer à la prise de vue la date du 15 novembre sans preuve; ne pas confondre Assemblée de 1920, Conférence de la paix de 1919 et réunion de l’ONU.",
      "rightsNote": "Photographie du domaine public selon la notice Commons (auteur mort en 1938; PD-old-80 et Public Domain Mark). Attribution Frank-Henri Jullien conservée.",
      "verificationStatus": "verified"
    },
    {
      "id": "source:pgm-sdn-modele-causalite-guide",
      "kind": "official-program",
      "title": "Histoire du Québec et du Canada — Guide à l’intention des parents",
      "publisher": "Ministère de l’Éducation du Québec",
      "publicationYear": 2025,
      "url": "https://cdn-contenu.quebec.ca/cdn-contenu/education/evaluation-epreuves-ministerielles/guides-parents/Guide-parents-HQC-4e-Sec.pdf",
      "locator": "Version décembre 2025, p. 11 imprimée (PDF p. 14), exemple de section A : question explicative, consigne de préciser les éléments et de les lier, liste de trois éléments. Structure reprise en tutoiement, contenu historique original de Socrato.",
      "verificationStatus": "verified"
    },
    {
      "id": "source:pgm-sdn-correction-causalite",
      "kind": "official-program",
      "title": "Précisions sur les outils d’évaluation — Histoire du Québec et du Canada, 3e et 4e secondaire",
      "publisher": "Ministère de l’Éducation nationale du Québec",
      "publicationYear": 2026,
      "url": "https://cdn-contenu.quebec.ca/cdn-contenu/education/evaluation-epreuves-ministerielles/documents-information/HQC_Precisions_outils_evaluation.pdf",
      "locator": "Version 2026-2027, p. 5 imprimée (PDF p. 8), Établir des liens de causalité : trois éléments, deux liens; acceptation de formulations équivalentes logiques. L’accompagnement distingue les éléments précisés des liens réellement expliqués.",
      "verificationStatus": "verified"
    }
  ],
  "rationale": "Section A, notion Première Guerre mondiale, précision Société des Nations, opération Établir des liens de causalité. Relier le coût humain et matériel du conflit à la volonté d’éviter une nouvelle guerre, puis à la création de la SDN pour organiser la coopération et le règlement des différends. Trois documents primaires : discours de Poincaré du 18 janvier 1919, pacte original de 1919 et photographie de la première Assemblée en novembre 1920. Deux extraits de quatre phrases adaptés au secondaire 4. Le coût humain est illustré par les pertes françaises, sans inventer un bilan chiffré mondial. Lien explicite à la section sdn de la monographie et correction souple, sans accompagnement ARP. Aucun document du RÉCIT. Structure alignée sur l’exemple de causalité de la section A du guide ministériel : énoncé explicatif, consigne et trois éléments affichés séparément. L’évaluation attend trois éléments précisés et deux liens logiques selon les Précisions sur les outils d’évaluation 2026-2027.",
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
