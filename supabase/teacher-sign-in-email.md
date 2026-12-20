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

## Invitations des enseignants

Appliquer les migrations 20260813100000 et 20261220100000 dans cet ordre. Définir SOCRATO_TEACHER_AUTH_ENABLED à enabled, NEXT_PUBLIC_SITE_URL avec l’adresse du site et SOCRATO_ADMIN_EMAIL_ALLOWLIST avec les adresses des administrateurs. Utiliser un expéditeur SMTP autorisé pour les destinataires externes.

Dans les URL de redirection Supabase, autoriser l’adresse exacte du site suivie de /teacher/login?invitation=1. Le courriel utilise le même code que la connexion ordinaire. Pour inclure un bouton d’accueil, utiliser ce modèle dans **Confirm signup** et **Magic Link**. Remplacer https://socrato.example par l’origine réelle du site dans la comparaison et dans le lien. Garder le lien fixe pour ne jamais inclure de code, de jeton ni d’adresse personnelle dans l’URL.

~~~html
{{ if eq .RedirectTo "https://socrato.example/teacher/login?invitation=1" }}
<h2>Vous êtes invité à utiliser Socrato</h2>
<p>Ouvrez votre espace enseignant pour créer vos groupes et préparer vos activités.</p>
<p><a href="https://socrato.example/teacher/login?invitation=1">Accéder à Socrato</a></p>
<p>Saisissez votre adresse courriel et ce code à usage unique.</p>
{{ else }}
<h2>Connexion à Socrato</h2>
<p>Saisissez ce code dans la fenêtre de connexion.</p>
{{ end }}
<p><strong>{{ .Token }}</strong></p>
<p>Ne partagez jamais ce code. Si vous ne vous attendiez pas à ce courriel, ignorez-le.</p>
~~~

Un renvoi demande un nouveau code. Le retrait prend effet dès la prochaine requête protégée. Le contrôle de l’onglet visible se fait toutes les 30 secondes et au retour sur l’onglet. Le délai de 30 jours s’applique par session. Pour les sessions sans activité enregistrée avant l’installation, le point de départ est la création de la session.
