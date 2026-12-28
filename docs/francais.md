# Socrato Français

Le tableau de bord Histoire conserve ses liens existants et est également accessible par `/histoire`. Le français s’ouvre à `/francais`. La sélection de matières est une préférence d’accueil du compte enseignant. Les autorisations reposent toujours sur la session et le groupe.

## Avant la mise en ligne

Sur le serveur de développement, un administrateur connecté peut choisir **Activer Socrato Français** sur `/francais` si les quatre tables sont absentes. Cette action applique les deux migrations de français dans une seule transaction sur la base configurée, qui peut être partagée avec le site en ligne. Elle consigne leurs versions dans `socrato.schema_migrations`. Ne pas rejouer les migrations sur une base déjà activée. En cas d’installation partielle, vérifier le schéma avant de poursuivre. Le mode classe reste disponible.

Pour une installation manuelle sur une nouvelle base Socrato, appliquer `supabase/migrations/20261223150000_francais.sql` puis `supabase/migrations/20261223170000_francais_sauvegarde.sql` après les migrations Socrato existantes.

Tester sur un environnement isolé avec un enseignant et deux codes élèves fictifs. La création d’une tâche fige la liste des destinataires. L’option Tous les groupes réunit les groupes actifs de cet enseignant et attribue une seule copie à chaque identifiant élève, même en cas de double appartenance. L’adhésion au groupe doit rester active pour lire une copie ou télécharger le dossier. Le PDF facultatif (4 Mo maximum) est stocké une seule fois par tâche. Ne pas mettre de renseignements personnels dans le dossier de textes.

## Correction

Le mode classe fournit trois exemples locaux. Les indices sont attachés aux passages de ces exemples et ne constituent pas une analyse linguistique. La correction automatique des productions réelles est désactivée. La grille sommative peut être complétée manuellement puis approuvée par l’enseignant. La remise verrouille la rédaction. La correction de groupe traite les copies rendues sans grille, séquentiellement, tant que l’écran reste ouvert. Une relance reprend les copies restantes.

Le point de branchement est le fournisseur serveur dans `lib/francais/correction.ts`. Fournir une implémentation de CorrectionProvider, conserver les secrets exclusivement sur le serveur et valider le service sur des textes fictifs avant tout usage en classe. Aucune clé d’histoire n’est utilisée. Le contrat exclut les identifiants, la liste de classe, le PDF et le plan. Une copie ou sa consigne peut toutefois contenir des renseignements saisis librement. Prévoir la protection des données, les limites de consommation et l’extraction des sources si l’on souhaite évaluer la fidélité aux documents.

## Sources pédagogiques

- [Progression des apprentissages du Ministère](https://cdn-contenu.quebec.ca/cdn-contenu/education/pfeq/secondaire/progressions-apprentissages/PFEQ-progression-apprentissages-francais-langue-enseignement-secondaire.pdf), tableaux des colonnes Écriture de 4e secondaire. Nouvelle ou récit et texte d’opinion argumentée. L’option personnalisée est une création Socrato.
- [Programme de français au deuxième cycle](https://cdn-contenu.quebec.ca/cdn-contenu/education/pfeq/secondaire/programmes/PFEQ-francais-langue-enseignement-deuxieme-cycle-secondaire.pdf).
- Grilles de 4e secondaire diffusées par le CSSDM pour [l’argumentation](https://cybersavoir.cssdm.gouv.qc.ca/evaluation/wp-content/uploads/sites/9/2021/11/Ecriture_Argumentatiif_4_VD.pdf) et [la narration](https://cybersavoir.cssdm.gouv.qc.ca/evaluation/wp-content/uploads/sites/9/2021/11/Ecriture_Narratif__4_VD.pdf). La pondération 30, 20, 5, 25 et 20 est indicative. Le calcul par nombre d’erreurs de langue est borné à la plage de 401 à 450 mots. Les autres longueurs requièrent une appréciation contextualisée. Le décompte de Socrato est indicatif. Le plan et les questions de révision sont des outils pédagogiques adaptés.

## Suivi des textes

Les messages du tableau de bord dépendent uniquement des données de la copie. Une sommative reste en attente pendant la préparation de la grille, jusqu’à « Approuver et transmettre ». Une formative vérifiée apparaît dans les tâches terminées et redevient un brouillon actif à la première modification enregistrée. Les trois derniers résultats sont visibles directement. Les autres se déplient dans l’historique, sous réserve des mêmes droits de groupe. Aucune demande de correction ne part du tableau de bord.

## Double sauvegarde des productions

La migration `20261223170000_francais_sauvegarde.sql` ajoute une clé aléatoire par copie, les dates et le déclencheur qui conserve les cinq brouillons précédents dans la même transaction que la mise à jour de la copie.

- En rédaction formative et sommative, les changements du texte, de la mise en forme et du plan déclenchent un enregistrement chiffré dans IndexedDB, puis une mise à jour environ chaque seconde pendant la saisie. Le serveur reçoit les changements environ toutes les dix secondes, à la reconnexion, au départ de la page et avant une vérification. Une sauvegarde n’appelle aucun modèle.
- Pour rouvrir un éditeur fermé, il faut se reconnecter à Socrato sur le même profil de navigateur et le même appareil afin de retrouver un brouillon local non synchronisé. La page déjà ouverte permet de continuer à rédiger pendant une coupure. En cas de stockage local indisponible, de suppression des données du navigateur ou de fermeture avant la fin de l’écriture locale, les modifications non synchronisées peuvent être perdues.
- La clé de la copie est transmise uniquement à l’éditeur de l’élève autorisé, via HTTPS en production. Les données locales sont chiffrées avec AES-GCM. Les onglets utilisent des entrées distinctes pour les changements en attente. Un changement de session bloque une écriture destinée à un autre élève. Les divergences sont présentées pour comparaison. La remise reste explicite et requiert une confirmation du serveur. Après la remise, le serveur retire la clé et les versions intermédiaires de la copie, et l’éditeur efface le cache de cette tâche sur l’appareil. Les autres appareils le nettoient à la prochaine ouverture de la copie remise.
- Pour la recette sur Edge et Chrome gérés par l’école, utiliser un élève fictif. Vérifier la récupération après une coupure pendant la saisie, la restauration du plan et du gras, une session expirée et deux appareils en parallèle. La démo HTML utilise un serveur simulé dans l’onglet et des comptes fictifs. Ne pas y inscrire de données réelles.
