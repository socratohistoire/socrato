type Guide = {
  requiredDocumentIds: string[];
  hints: { 1: string; 2: string };
  criterion: string;
};

const guides: Readonly<Record<string, Guide>> = {
  "election-laurier-1896": {
    requiredDocumentIds: ["PIC-LAURIER-PREMIER-1900"],
    hints: {
      1: "Relis le début de l’article. Quel détail sur Laurier le journaliste met-il en évidence?",
      2: "Comment le journal décrit-il l’origine de Laurier par rapport à celle des chefs de gouvernement précédents?",
    },
    criterion: "Une seule réponse suffit dès que l’élève reconnaît que Laurier est le premier Canadien français ou francophone à diriger le gouvernement canadien. Si la fonction est implicite dans la réponse, l’accepter. Si l’élève relève uniquement l’alternance politique, reconnaître le fait juste et le guider vers ce qui distingue Laurier de ses prédécesseurs. Ne demander aucun autre changement.",
  },
  "financement-federal-guerre": {
    requiredDocumentIds: ["PIC-FIN-WHITE-1917"],
    hints: {
      1: "Repère les revenus que le ministre évoque après le mot « Jusqu’ici ». Que prévoit ensuite la loi?",
      2: "Quel mot à la fin du discours indique si le prélèvement remplace les anciennes recettes ou vient s’y ajouter?",
    },
    criterion: "Un changement et une continuité suffisent. Accepter l’impôt sur le revenu ajouté à une recette antérieure identifiée, même en une phrase. Conserver l’élément juste et demander uniquement celui qui manque. White évoque les deux éléments. La loi confirme le changement sans devoir être citée séparément.",
  },
  "impot-revenu-cause-1917": {
    requiredDocumentIds: [],
    hints: {
      1: "Compare les montants de la première et de la dernière ligne. Que remarques-tu?",
      2: "Que doit trouver le gouvernement pour payer les dépenses du tableau? Relis la question que pose Maclean au sujet des impôts.",
    },
    criterion: "Une explication du besoin de financer la guerre suffit, même sans montant. Si l’élève évoque seulement la guerre, demander quel problème elle pose pour les finances du pays. S’il repère la hausse des dépenses, demander le rôle de l’impôt seulement si le lien n’est pas déjà clair. Aucune obligation de citer les deux sources ou d’indiquer une continuité.",
  },
  "reglement-17-positions": {
    requiredDocumentIds: ["PIC-R17-REGLEMENT-1912", "PIC-R17-BELCOURT-1916"],
    hints: {
      1: "Que permet le règlement à l’école? Quel droit Belcourt veut-il défendre?",
      2: "Compare la place que le gouvernement et Belcourt souhaitent donner au français comme langue d’enseignement après les premières années du primaire.",
    },
    criterion: "Relier les deux positions dans la même comparaison. Une seule phrase opposant restriction et maintien du français comme langue d’enseignement suffit. Une position juste est un acquis. Demander seulement l’autre si elle manque. Distinguer les règles écrites des intentions que Belcourt prête au gouvernement.",
  },
  "pensionnats-assimilation-1896-1945": {
    requiredDocumentIds: [],
    hints: {
      1: "Observe la personne debout au fond de la classe de Fort George. Que remarques-tu sur son habit?",
      2: "Choisis une pratique. Quel effet les autorités voulaient-elles qu’elle ait sur la langue, les croyances ou les traditions des enfants?",
    },
    criterion: "Une pratique liée à un seul changement culturel recherché suffit, même sans le mot assimilation. Accepter un lien implicite clair. Si un seul élément est présent, faire préciser la pratique ou le but manquant. La photo et la déclaration se complètent sans devoir être citées ensemble. Ne jamais déduire de la photo que l’objectif a été atteint.",
  },
  "inuit-responsabilite-federale-1939": {
    requiredDocumentIds: ["PIC-INUIT-JUGEMENT-1939"],
    hints: {
      1: "Quel passage du jugement parle du pouvoir de faire des lois?",
      2: "À quel parlement la Cour reconnaît-elle ce pouvoir? Explique ce que cela confirme pour les Inuit.",
    },
    criterion: "Accepter une phrase qui attribue clairement la responsabilité au fédéral, y compris une formulation simple avec Ottawa. Ne pas exiger le numéro de l’article ni de services précis. La photo antérieure au jugement sert de contexte. Si l’élève parle seulement de nouveaux droits, demander quel gouvernement est concerné.",
  },
  "territoire-quebec-1896-1912": {
    requiredDocumentIds: ["PIC-TERRITOIRE-EXTENSION-1912"],
    hints: {
      1: "Lequel des textes décrit une frontière? Repère l’endroit où se terminait la limite précédente.",
      2: "Suis le tracé depuis la rivière Eastmain. Quel plan d’eau te permet de situer la nouvelle limite et dans quelle direction s’est-elle déplacée?",
    },
    criterion: "Accepter une seule phrase qui situe l’agrandissement vers le nord avec un repère géographique pertinent. Accepter une direction déductible d’un trajet exact. Conserver chaque élément juste. Si la direction est déjà claire, demander uniquement un lieu qui l’appuie. Le texte sur l’enseignement en Ontario est à écarter sans justification.",
  },
};

const prefix = "question:politique-interieure-canadienne:";
export function domesticPolicyGuide(id: string): Guide | undefined {
  return id.startsWith(prefix) ? guides[id.slice(prefix.length)] : undefined;
}

export const DOMESTIC_POLICY_ACCEPTANCE_RULES = [
  "Accepter les formulations équivalentes de secondaire 4. Un fait pertinent intégré à la réponse suffit sans citation ni numéro de document. Tolérer les maladresses qui ne changent pas le sens.",
  "Conserver les acquis des tours précédents. Pour une réponse incomplète, nommer ce qui est juste et poser une seule question sur ce qui manque. Pour une erreur, cibler uniquement le passage erroné et guider vers l’indice pertinent. Accepter un complément sans faire réécrire la réponse.",
];
