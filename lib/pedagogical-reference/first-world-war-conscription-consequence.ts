import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion } from "./types.ts";

export const FIRST_WORLD_WAR_CONSCRIPTION_CONSEQUENCE_DOCUMENTS: LearningSessionDocument[] = [
  {
    "id": "PGM-EMEUTES-ARTICLE-1918",
    "title": "Des affrontements entre opposants à la conscription et militaires",
    "typeLabel": "Article de journal",
    "dateLabel": "2 avril 1918",
    "authorLabel": "Norwich Bulletin",
    "sourceLabel": "Page 1, article « Four Civilians Killed and Four Wounded — And a Number of Soldiers Wounded in Quebec Street Riots ». Deux premières phrases, puis début du paragraphe suivant : « Four civilians were killed … between anti-conscriptionists and the military »; « One hundred men … were arrested »; affrontements de 8 h 30 du soir à minuit. Texte vérifié dans la transcription OCR de la Library of Congress. Trois phrases traduites et simplifiées. « Four civilians … wounded » est rendu par « plusieurs civils … blessés » pour conserver le sens sans exiger le bilan provisoire des blessés. La fin de la troisième phrase, consacrée aux échanges de tirs et au brouillard, est omise et marquée par […].",
    "sourceUrls": [
      "https://www.loc.gov/resource/sn82014086/1918-04-02/ed-1/?st=text"
    ],
    "rightsLabel": "Article de presse américain publié en 1918, domaine public. Traduction pédagogique française de la dépêche primaire; aucun commentaire moderne repris.",
    "historicalKnowledgeIds": [
      "premiere-guerre-mondiale"
    ],
    "intellectualOperationIds": [
      "causes_and_consequences"
    ],
    "content": {
      "kind": "historical_excerpt",
      "adapted": true,
      "excerpt": "Québec, 1er avril — Quatre civils ont été tués et plusieurs civils et soldats ont été blessés lors des affrontements de ce soir entre les opposants à la conscription et les militaires. Cent hommes accusés d’avoir participé aux émeutes ont été arrêtés. Les affrontements entre les militaires et les opposants à la conscription ont duré de 20 h 30 jusqu’à minuit. […]"
    }
  },
  {
    "id": "PGM-EMEUTES-UNE-1918",
    "title": "Les événements de Québec à la une",
    "typeLabel": "Une illustrée de journal",
    "dateLabel": "2 avril 1918",
    "authorLabel": "La Presse",
    "sourceLabel": "Reproduction de la une illustrée consacrée aux émeutes de Québec : grand titre, vue du quartier Saint-Roch et vue de la rue Saint-Joseph. Source de la page entière : BAnQ, ark:/52327/3197533. Le titre imprimé annonce à chaud cinq morts; le bilan établi est de quatre civils. L’image est un document de presse, pas une photographie prise pendant la fusillade. Aucune image de Montréal en 1917 n’est utilisée.",
    "sourceUrls": [
      "https://commons.wikimedia.org/wiki/File:La_Presse_(Montreal)_-_Frontpage_-_1918-04-02_(cropped).jpg"
    ],
    "rightsLabel": "Publication canadienne de 1918, domaine public au Canada et aux États-Unis selon la notice Commons (PD-Canada et PD-US). Reproduction historique conservée sans altérer le titre; le bilan provisoire est rectifié dans la légende.",
    "historicalKnowledgeIds": [
      "premiere-guerre-mondiale"
    ],
    "intellectualOperationIds": [
      "causes_and_consequences"
    ],
    "content": {
      "kind": "historical_image",
      "localSrc": "/historical-documents/pgm-quebec-la-presse-1918.jpg",
      "alt": "Une de La Presse du 2 avril 1918 consacrée aux émeutes de Québec, avec un grand titre sur les civils tués, des articles et des photographies du quartier Saint-Roch et de la rue Saint-Joseph.",
      "description": "Une illustrée de La Presse du 2 avril 1918 sur les événements de Québec. Elle annonce à chaud cinq morts, mais le bilan établi est de quatre civils tués le 1er avril 1918. Les photographies montrent les lieux évoqués par le journal, pas la fusillade elle-même.",
      "visibleCaption": "La Presse, 2 avril 1918. Le titre annonce cinq morts; le bilan établi est de quatre civils tués."
    }
  }
];

export const FIRST_WORLD_WAR_CONSCRIPTION_CONSEQUENCE_QUESTION = {
  "schemaVersion": 1,
  "id": "question:premiere-guerre-mondiale:consequence-conscription-emeutes-quebec",
  "scope": "notional",
  "knowledgeHeadingId": "premiere-guerre-mondiale",
  "relatedKnowledgeHeadingIds": [
    "premiere-guerre-mondiale"
  ],
  "referenceCardId": "reference-card:premiere-guerre-mondiale",
  "historicalRecordId": "historical-record:premiere-guerre-mondiale",
  "status": "ready-for-review",
  "format": "document-interpretation",
  "prompt": "Explique comment l’opposition à la conscription entraîne des conséquences pour la population de Québec au printemps 1918.",
  "instruction": "Relie les événements à une conséquence pour les habitants de la ville.",
  "expectedAnswer": "La conscription suscite une vive opposition et des manifestations, notamment à Québec, qui dégénèrent en affrontements violemment réprimés par l’armée. Le 1er avril 1918, les soldats tirent sur la foule et quatre civils sont tués; il y a aussi des blessés et des arrestations. Réponse courte acceptable : la conscription provoque des manifestations qui sont réprimées par les soldats et entraînent des morts à Québec. Accepter une phrase qui relie les manifestations contre la conscription aux affrontements avec les militaires ou à la répression, puis à un effet pour la population de Québec (morts, blessures ou arrestations). Un seul effet suffit. Par exemple, des manifestants sont arrêtés lors de la répression des émeutes contre la conscription. Le contexte déjà précisé dans la question peut rester implicite. Ne pas exiger date, chiffre, quartier, citation ni numéro de document. Les divisions au Canada, une simple mention des manifestations ou un bilan isolé restent partiels. Conserver le fait juste et demander uniquement le lien manquant avec les événements locaux. Ne pas imposer ARP ou 150 mots. La conscription est instaurée en 1917, mais la fusillade de Québec survient le 1er avril 1918 : ne pas déplacer ces morts en 1917. Ne pas présenter les quatre victimes comme des soldats morts en Europe ou affirmer qu’elles participaient toutes à l’émeute; les personnes tuées sont des civils, dont l’enquête établit qu’elles ne prennent pas part aux troubles. La une de La Presse annonce provisoirement cinq morts; le bilan établi et précisé dans sa légende est quatre civils. Si l’élève reprend cinq en lisant le grand titre, conserver son explication juste de la conséquence et l’inviter simplement à vérifier le bilan dans la légende; cette imprécision ne doit pas annuler l’ensemble de sa réponse, mais elle doit donner lieu à une correction ciblée avant de déclarer la réponse entièrement réussie. Si cinq morts est présenté comme le bilan établi, la réponse reste partiellement satisfaisante jusqu’à la correction; si l’élève explique déjà qu’il s’agit du titre provisoire et donne quatre comme bilan établi, sa réponse est juste. Guider uniquement la partie manquante ou erronée. La vue de la rue Saint-Joseph est une image des lieux, pas une photographie de la fusillade.",
  "historicalDocumentIds": [
    "PGM-EMEUTES-ARTICLE-1918",
    "PGM-EMEUTES-UNE-1918"
  ],
  "commonErrors": [
    "Confondre les soldats tués au front avec les civils tués à Québec.",
    "Placer la fusillade de Québec en 1917 au lieu de 1918.",
    "Reprendre le bilan provisoire de cinq morts sans lire la précision de la légende.",
    "Évoquer uniquement des tensions au Canada sans expliquer les conséquences des affrontements à Québec.",
    "Présenter la photographie des lieux comme une scène de fusillade prise sur le vif."
  ],
  "distractors": [],
  "operationId": "causes_and_consequences",
  "sourceIds": [
    "source:pgm-emeutes-norwich-1918",
    "source:pgm-emeutes-la-presse-1918",
    "source:pgm-emeutes-bilan-rpcq"
  ],
  "sourceCatalog": [
    {
      "id": "source:pgm-emeutes-norwich-1918",
      "kind": "museum-or-archive",
      "title": "Four Civilians Killed and Four Wounded",
      "creator": "Correspondant non identifié; dépêche de Québec du 1er avril 1918",
      "publisher": "Norwich Bulletin, Norwich (Connecticut), 2 avril 1918, page 1; Library of Congress, Chronicling America",
      "publicationYear": 1918,
      "url": "https://www.loc.gov/resource/sn82014086/1918-04-02/ed-1/?st=text",
      "locator": "Page 1, article « Four Civilians Killed and Four Wounded — And a Number of Soldiers Wounded in Quebec Street Riots ». Deux premières phrases, puis début du paragraphe suivant : « Four civilians were killed … between anti-conscriptionists and the military »; « One hundred men … were arrested »; affrontements de 8 h 30 du soir à minuit. Texte vérifié dans la transcription OCR de la Library of Congress. Trois phrases traduites et simplifiées. « Four civilians … wounded » est rendu par « plusieurs civils … blessés » pour conserver le sens sans exiger le bilan provisoire des blessés. La fin de la troisième phrase, consacrée aux échanges de tirs et au brouillard, est omise et marquée par […].",
      "rightsNote": "Article de presse américain publié en 1918, domaine public. Traduction pédagogique française de la dépêche primaire; aucun commentaire moderne repris.",
      "verificationStatus": "verified"
    },
    {
      "id": "source:pgm-emeutes-la-presse-1918",
      "kind": "museum-or-archive",
      "title": "Une de La Presse du 2 avril 1918",
      "creator": "Rédaction et photographes de La Presse; numérisation BAnQ",
      "publisher": "La Presse, Montréal, 2 avril 1918; Bibliothèque et Archives nationales du Québec; reproduction Wikimedia Commons",
      "publicationYear": 1918,
      "url": "https://commons.wikimedia.org/wiki/File:La_Presse_(Montreal)_-_Frontpage_-_1918-04-02_(cropped).jpg",
      "locator": "Reproduction de la une illustrée consacrée aux émeutes de Québec : grand titre, vue du quartier Saint-Roch et vue de la rue Saint-Joseph. Source de la page entière : BAnQ, ark:/52327/3197533. Le titre imprimé annonce à chaud cinq morts; le bilan établi est de quatre civils. L’image est un document de presse, pas une photographie prise pendant la fusillade. Aucune image de Montréal en 1917 n’est utilisée.",
      "rightsNote": "Publication canadienne de 1918, domaine public au Canada et aux États-Unis selon la notice Commons (PD-Canada et PD-US). Reproduction historique conservée sans altérer le titre; le bilan provisoire est rectifié dans la légende.",
      "verificationStatus": "verified"
    },
    {
      "id": "source:pgm-emeutes-bilan-rpcq",
      "kind": "government",
      "title": "Émeutes de la conscription à Québec",
      "creator": "Ministère de la Culture et des Communications du Québec",
      "publisher": "Répertoire du patrimoine culturel du Québec",
      "url": "https://www.patrimoine-culturel.gouv.qc.ca/detail.do?id=10947&methode=consulter&type=pge",
      "locator": "Notice historique : manifestations du 28 mars au 1er avril 1918, intervention des troupes et mort de quatre civils le 1er avril. Source de vérification du contexte et du bilan, non un troisième document élève.",
      "rightsNote": "Source consultée pour vérifier les faits; aucun extrait moderne reproduit.",
      "verificationStatus": "verified"
    }
  ],
  "rationale": "Question normale de section A sur une conséquence de la conscription de 1917 : opposition et manifestations qui mènent notamment aux violences et à la répression de Québec en avril 1918. Dépêche primaire du Norwich Bulletin et une illustrée de La Presse, toutes deux publiées le 2 avril 1918. La dépêche nomme explicitement les opposants à la conscription et les militaires, et rapporte quatre morts civils; le lien avec la question figure donc dans la source d’époque elle-même. Le visuel est distinct de la photographie de Montréal de 1917 de la question d’identification. Le bilan provisoire de la une est explicitement corrigé dans la légende à partir de la notice gouvernementale. La monographie est liée à la section conscription. Aucun document du RÉCIT.",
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
