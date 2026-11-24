# Sécurité

## Signaler une vulnérabilité

Ne créez pas de ticket public. Écrivez à l'équipe technique de Simplon Mauritanie, en décrivant le problème et la façon de le reproduire. Nous accusons réception sous 72 heures.

## Mesures en place

Le détail est dans [docs/securite.md](docs/securite.md). En résumé :

- sessions par cookie `HttpOnly`, `SameSite=Lax`, `Secure` en production ; seule l'empreinte SHA-256 du jeton est stockée ;
- mots de passe hachés avec scrypt (paramètres OWASP), règle de complexité, liens d'activation et de réinitialisation à usage unique ;
- contrôle d'accès par permissions vérifié par l'API à chaque requête (trois rôles) ;
- protection CSRF par vérification de l'origine, CORS limité aux deux frontends ;
- validation stricte de toutes les entrées (Zod), requêtes SQL paramétrées, noms de colonnes jamais issus des données reçues ;
- fichiers reconnus à leurs premiers octets ; CV et lettres stockés hors du dossier public, téléchargeables seulement depuis le back-office ;
- formulaires publics protégés par limitation de débit, piège à robots et reCAPTCHA (facultatif) ;
- journal d'activité (modifications, connexions avec adresse IP), droit à l'effacement des données personnelles.

## Secrets

Aucun secret dans le dépôt : chaque application lit un fichier `.env` (ignoré par Git) décrit par son `.env.example`.
