# E-mails

L'API envoie cinq e-mails, mis en page aux couleurs de la charte (`infrastructure/mail/SmtpMailer.ts`), chacun avec une version texte :

| E-mail | Destinataire | Déclencheur |
| --- | --- | --- |
| Activation du compte | Nouveau membre de l'équipe | Invitation depuis le back-office (lien 48 h) |
| Réinitialisation du mot de passe | Membre de l'équipe | « Mot de passe oublié » (lien 1 h) |
| Notification | Super administrateurs et administrateurs | Nouvelle demande, nouvel abonné |
| Accusé de réception | Personne qui envoie un formulaire | Contact, candidature, partenariat |
| Confirmation de newsletter | Nouvel abonné | Inscription (avec lien de désinscription) |

L'échec d'un accusé de réception ou d'une notification n'empêche jamais l'enregistrement de la demande (il est journalisé). L'échec de l'e-mail d'activation annule la création du compte (`502 EMAIL_NOT_SENT`).

## Configuration

| Variable | Rôle | Défaut |
| --- | --- | --- |
| `SMTP_HOST`, `SMTP_PORT` | Serveur SMTP. 465 : chiffré d'emblée ; 587 : STARTTLS | port 587 |
| `SMTP_AUTH`, `SMTP_USERNAME`, `SMTP_PASSWORD` | Identifiants | `true` |
| `SMTP_STARTTLS` | Refuse d'envoyer sans chiffrement | `true` |
| `MAIL_FROM` | Expéditeur, par exemple `Simplon Mauritanie <no-reply@simplon.co>` | requis |

En développement, utiliser une boîte de test (Mailtrap, Mailpit) : les e-mails sont capturés, jamais délivrés. En production, l'expéditeur doit appartenir à un domaine configuré (SPF, DKIM, DMARC) pour ne pas finir en indésirables.
