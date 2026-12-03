# Courriels de connexion pour l’espace enseignant

## Diagnostic de l’envoi

Dans les journaux Auth du projet Supabase de bêta, cherchez la demande d’envoi correspondant à l’heure de l’échec. Socrato consigne aussi le code et le statut du fournisseur dans les journaux serveur sous `Teacher sign-in email was not sent`.

- `over_email_send_rate_limit` : consultez la limite d’envoi du projet. Le service intégré convient aux essais. Pour les comptes enseignants, configurez un fournisseur SMTP transactionnel et conservez une limite adaptée à l’usage.
- `email_address_not_authorized` : vérifiez si le projet utilise le service d’envoi intégré, qui limite les destinataires aux membres de l’équipe Supabase. La liste d’accès Socrato s’applique indépendamment.
- Autre erreur d’envoi : consultez le détail dans les journaux Auth, puis vérifiez le fournisseur, les identifiants SMTP et le domaine expéditeur si un SMTP personnalisé est configuré.

## Activation du code par courriel

Vérifiez d’abord quel modèle le projet envoie pour les comptes existants et pour la première connexion des comptes autorisés. Le code de Socrato peut demander la création d’un compte Auth lorsqu’un enseignant autorisé se connecte pour la première fois.

Après déploiement de l’écran de saisie, adaptez les modèles concernés dans Supabase Auth pour transmettre le code et retirer le lien de validation à usage unique. Exemple de contenu HTML :

```html
<h2>Connexion à Socrato</h2>
<p>Saisissez ce code dans la page de connexion que vous avez ouverte.</p>
<p><strong>{{ .Token }}</strong></p>
<p>Si vous n’avez pas demandé ce code, ignorez ce courriel.</p>
```

Vérifiez le parcours avec un compte enseignant existant et un compte autorisé qui se connecte pour la première fois. Les deux cas doivent permettre d’ouvrir la destination Socrato après la saisie du code.
