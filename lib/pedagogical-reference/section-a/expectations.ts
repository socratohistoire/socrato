// Seuil de réussite des questions où les notes de correction détaillent aussi des enrichissements.
export const minimumAnswer: Readonly<Record<string, string>> = {
  "question:role-des-femmes:short-answer-009": "Deux objectifs distincts suffisent, même sans exemple d’action. Deux moyens servant un seul but ne font pas deux objectifs.",
  "question:acte-union:001": "Une réponse britannique pertinente et son lien avec la radicalisation suffisent. Le refus peut intégrer implicitement la demande initiale.",
  "question:acte-union:short-answer-003": "Comparer populations et dettes puis expliquer l’avantage financier. Les tendances exactes suffisent sans chiffres.",
  "question:acte-union:document-interpretation-003": "Deux points de vue opposés correctement attribués suffisent. Les arguments tirés des textes sont utiles mais facultatifs.",
  "question:acte-union:document-interpretation-004": "Une recommandation appliquée et une différée suffisent. Aucune preuve additionnelle.",
  "question:acte-union:document-interpretation-006": "Accepter le contraste des dettes et la charge injuste pour le Bas-Canada sans exiger de nombre ni une comparaison démographique séparée.",
  "question:acte-union:document-interpretation-011": "Deux types distincts de conséquences expliqués. Aucune obligation de citer deux documents.",
  "question:gouvernement-responsable:document-interpretation-002": "Deux conséquences distinctes suffisent dans tout ordre, par exemple manifestation, jets de projectiles, émeute, destruction du mobilier ou incendie. Ne demander ni motif des Tories ni chaîne causale. Ne pas attribuer l’incendie à La Fontaine.",
  "question:relations-federales-provinciales:document-interpretation-006": "Une concession et un élément maintenu. Pas d’autre justification obligatoire.",
  "question:relations-federales-provinciales:document-interpretation-009": "Deux causes historiquement fondées distinctes dans tout ordre. Ne pas exiger des références numérotées.",
  "question:politique-nationale:document-interpretation-007": "Comparer les fonctions économique et territoriale suffit. Aucun exemple supplémentaire obligatoire.",
  "question:migrations:short-answer-005": "Une similitude et une différence entre le départ vers Montréal et celui vers la Nouvelle-Angleterre suffisent.",
  "question:migrations:short-answer-006": "Une conséquence expliquée pour les Innus suffit, sans fait justificatif supplémentaire.",
  "question:presence-de-l-eglise-catholique:short-answer-001": "Deux positions opposées sur le même enjeu, sans exiger de preuve supplémentaire.",
  "question:presence-de-l-eglise-catholique:short-answer-004": "Expliquer le lien entre les réseaux et les confessions suffit, sans statistique obligatoire.",
  "question:manifestations-socioculturelles:short-answer-001": "Expliquer comment le contexte politique suscite les œuvres patriotiques sans imposer deux preuves.",
  "question:premiere-phase-d-industrialisation:conditions-de-logement": "Un contraste concret entre logements sur le même aspect suffit. Pas de justification supplémentaire.",
  "question:deuxieme-phase-d-industrialisation:role-etat-industries": "Deux interventions pertinentes et distinctes, pas nécessairement dans l’ordre du corrigé.",
  "question:premiere-guerre-mondiale:consequences-conscription-travail-femmes": "Deux conséquences sociales distinctes expliquées suffisent. Accepter d’autres conséquences historiquement valables.",
};

export const operationGuidance: Readonly<Record<string, string>> = {
  establish_facts: "Un fait précis suffit par élément à identifier. Un nom peut suffire.",
  time_and_space: "Vérifier le repère, le sens du déplacement ou l’ordre demandé, sans imposer de date supplémentaire.",
  differences_and_similarities: "Relier les cas sur le même aspect. Accepter une comparaison implicite claire.",
  changes_and_continuities: "Vérifier la transition ou le maintien demandé, sans exiger deux descriptions complètes.",
  causes_and_consequences: "Distinguer le facteur de l’effet. Pour nommer, identifier suffit. Pour expliquer, vérifier le lien.",
  relationships_between_facts: "Vérifier le rapport entre les faits demandés sans imposer une causalité supplémentaire.",
  causal_connections: "Vérifier le sens des liens demandés. Accepter des liens clairs sans connecteur imposé.",
};

export function visibleInstruction(operation: string, instruction: string) {
  return operation === "causal_connections" && instruction.includes("\n") ? instruction : "";
}

export function asksForEvidence(prompt: string) {
  return /appui|appuy|justifi|(?:deux|une?) (?:valeurs?|données?|indices?|preuves?|traces?)|comparaison de données/iu.test(prompt);
}
