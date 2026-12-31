// Seuil de réussite des questions où les notes de correction détaillent aussi des enrichissements.
export const minimumAnswer: Readonly<Record<string, string>> = {
  "question:role-des-femmes:short-answer-009": "Deux objectifs distincts suffisent, même sans exemple d’action. Deux moyens servant un seul but ne font pas deux objectifs.",
  "question:acte-union:001": "Relier une revendication au refus britannique, puis ce refus à la radicalisation. Le refus peut intégrer implicitement la demande initiale.",
  "question:acte-union:short-answer-003": "Comparer les populations et les dettes, puis expliquer en quoi le partage avantage le Haut-Canada. Les comparaisons exactes des deux tableaux suffisent sans chiffres. Accepter les arrondis fidèles.",
  "question:acte-union:document-interpretation-003": "Deux positions opposées correctement attribuées et un argument du texte pour chacune, même exprimé dans la même phrase.",
  "question:acte-union:document-interpretation-004": "Une recommandation appliquée et une différée, chacune soutenue par une information du dossier. Une reformulation précise suffit.",
  "question:acte-union:document-interpretation-006": "Le Bas-Canada, moins endetté, doit contribuer au remboursement de la dette plus élevée du Haut-Canada. Accepter ce lien avec le sentiment d’injustice sans exiger de chiffres ni une comparaison démographique séparée.",
  "question:acte-union:document-interpretation-011": "Une conséquence politique et une conséquence humaine expliquées, avec un fait de deux sources différentes. Les numéros des documents sont facultatifs.",
  "question:gouvernement-responsable:document-interpretation-002": "Deux conséquences distinctes suffisent dans tout ordre, par exemple manifestation, jets de projectiles, émeute, destruction du mobilier ou incendie. Ne demander ni motif des Tories ni chaîne causale. Ne pas attribuer l’incendie à La Fontaine.",
  "question:relations-federales-provinciales:document-interpretation-006": "Une concession sur le français OU l’enseignement religieux sous conditions, et le maintien du réseau public non confessionnel. Accepter aussi le refus de rétablir le réseau catholique séparé comme continuité. Aucune citation exigée.",
  "question:relations-federales-provinciales:document-interpretation-009": "Deux causes distinctes dans tout ordre. Regrouper l’arpentage et l’arrivée de colons dans le même problème foncier. Accepter les démarches pacifiques restées sans résultat. L’exécution de Riel est postérieure au soulèvement. Les numéros des documents sont facultatifs.",
  "question:politique-nationale:document-interpretation-007": "Comparer les fonctions économique et territoriale suffit. Aucun exemple supplémentaire obligatoire.",
  "question:presence-de-l-eglise-catholique:short-answer-002": "Deux actions liées à la préservation de l’identité. Associer l’identité à la foi puis transmettre cette identité aux enfants par l’enseignement religieux suffit. Ne pas exiger une explication supplémentaire de l’effet d’appartenance ni le nom de Laflèche.",
  "question:migrations:short-answer-002": "Deux facteurs distincts reliés au départ. Des difficultés qui diminuent les revenus et des dettes qui poussent à chercher du travail aux États-Unis peuvent se compléter en deux messages. Accepter un lien final commun si le mécanisme est clair. Une liste seule reste incomplète.",
  "question:migrations:short-answer-005": "Une similitude et une différence entre le départ vers Montréal et celui vers la Nouvelle-Angleterre suffisent.",
  "question:migrations:short-answer-006": "Une conséquence expliquée pour les Innus suffit, sans fait justificatif supplémentaire.",
  "question:presence-de-l-eglise-catholique:short-answer-001": "Deux positions opposées sur le même enjeu. Accepter le rôle de l’Église dans la vie civile, les lectures ou la liberté de penser. Une opposition claire suffit sans imposer les noms des auteurs.",
  "question:presence-de-l-eglise-catholique:short-answer-004": "Expliquer le lien entre les réseaux et les confessions suffit, sans statistique obligatoire.",
  "question:manifestations-socioculturelles:short-answer-001": "Expliquer comment le contexte politique suscite les œuvres patriotiques sans imposer deux preuves.",
  "question:deuxieme-phase-d-industrialisation:role-etat-industries": "Deux interventions distinctes dans tout ordre. Accepter la transformation du bois à pâte au pays et le soutien à la formation technique. Ne pas exiger une date ni une citation.",
  "question:premiere-guerre-mondiale:consequences-conscription-travail-femmes": "Deux conséquences sociales distinctes reliées à la guerre, dans tout ordre. Les exemples de la conscription et du travail féminin ne sont pas obligatoires. Ne pas compter deux formulations du même effet.",
};

export const operationGuidance: Readonly<Record<string, string>> = {
  establish_facts: "Un fait précis suffit par élément à identifier. Un nom peut suffire.",
  time_and_space: "Vérifier le repère, le sens du déplacement ou l’ordre demandé, sans imposer de date supplémentaire.",
  differences_and_similarities: "Relier les cas sur le même aspect. Accepter une comparaison implicite claire.",
  changes_and_continuities: "Vérifier la transition ou le maintien demandé, sans exiger deux descriptions complètes.",
  causes_and_consequences: "Distingue cause et conséquence pour chaque élément. Nommer, indiquer ou déterminer sans demande d’explication : un fait précis suffit. Expliquer : accepte un lien bref ou implicite clair. Ne confonds pas le nombre de critères et le nombre d’effets demandés.",
  relationships_between_facts: "Vérifier le rapport entre les faits demandés sans imposer une causalité supplémentaire.",
  causal_connections: "Vérifier le fait de départ puis les deux liens. Pour accepter le deuxième ou le troisième critère, il faut que le fait soit relié au précédent. Un fait juste isolé reste partiel. Accepter les liens implicites clairs, même dans le désordre ou en plusieurs messages. Ne pas exiger de connecteur, citation, date ou chiffre en plus. Relancer uniquement sur le premier lien manquant, même si le second est juste.",
};

export function visibleInstruction(operation: string, instruction: string) {
  return operation === "causal_connections" && instruction.includes("\n") ? instruction : "";
}

export function asksForEvidence(prompt: string) {
  return /appui|appuy|justifi|(?:deux|une?) (?:valeurs?|données?|indices?|preuves?|traces?)|comparaison de données/iu.test(prompt);
}
