# Sécurité et données personnelles

## Authentification et sessions

- Comptes réservés aux adresses `@simplon.co`. Connexion Google (OAuth, si `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` sont configurés) : l'id-token est vérifié (signature par les clés Google, audience, e-mail vérifié, domaine Google Workspace (`hd`) = `simplon.co`) et la connexion n'aboutit que pour un compte `@simplon.co` déjà existant, actif et activé — aucun compte n'est créé automatiquement. Une connexion Google réussie est inscrite au journal d'activité comme une connexion par mot de passe. URI de retour à déclarer chez Google : `PUBLIC_URL` + `/api/v1/auth/google/callback`. Pas d'inscription libre : un administrateur invite, la personne choisit son mot de passe depuis un lien personnel (48 h, usage unique).
- Mots de passe hachés avec **scrypt** (N=2^15, r=8, p=3), comparaison en temps constant ; règle : 8 caractères, majuscule, chiffre, caractère spécial.
- Session : jeton aléatoire de 256 bits dans un cookie `HttpOnly`, `SameSite=Lax`, `Secure` en production ; seule son empreinte SHA-256 est en base. Durée de vie configurable (8 h par défaut). Changer de mot de passe ou désactiver un compte ferme ses sessions. Le back-office avertit 5 minutes avant l'expiration et permet de se reconnecter par mot de passe (`POST /auth/session/refresh`, limité comme la connexion) sans quitter la page en cours.
- Message d'erreur identique pour un e-mail inconnu, un mot de passe faux ou un compte désactivé. Connexion et liens par e-mail limités à 10 essais / 15 min / adresse IP ; le retour de Google (callback) a sa propre limite de 30 passages / 15 min / adresse IP, avec redirection vers la page de connexion en cas de dépassement.

## Autorisations

- Les routes demandent une **permission** (`Permissions.ts`), jamais un rôle : la matrice se modifie à un seul endroit.
- Règles métier dans les cas d'usage : un administrateur ne gère pas les comptes super administrateur ; personne ne change son propre rôle ; le dernier super administrateur actif est protégé ; les paramètres du site exigent `settings.manage`.
- Le back-office masque ce qui n'est pas permis, mais l'API vérifie chaque requête.

## Requêtes web

- **CORS** limité aux origines du site et du back-office ; **CSRF** : une requête qui modifie des données doit venir d'une origine autorisée, et les routes `/admin`, `/auth`, `/me` n'acceptent que l'origine du back-office.
- En-têtes de sécurité sur toutes les réponses de l'API (`nosniff`, `DENY`, CSP restrictive, HSTS en production). Réponses du back-office jamais en cache.
- Corps JSON limité à 256 ko ; fichiers limités par type (images 20 Mo, PDF 30 Mo, vidéos 100 Mo, pièces jointes 2 Mo).

## Entrées

- Toutes les entrées passent par des schémas **Zod stricts** (champ inconnu refusé). Les sections sont validées par un schéma déduit de leur modèle.
- Liens : seuls `https://…` et les chemins internes `/…` sont acceptés (pas de `javascript:`). Images, PDF et vidéos : uniquement les fichiers envoyés à l'API, reconnus à leurs premiers octets, renommés avec un identifiant généré.
- SQL : requêtes préparées ; les noms de colonnes viennent de listes du code, jamais des données reçues.
- Aucun HTML saisi n'est affiché : les textes sont rendus comme du texte, les articles sont des blocs structurés.
- Exports CSV protégés contre l'injection de formules.

## Formulaires publics

Limitation de débit par adresse IP, piège à robots silencieux, reCAPTCHA v3 / Turnstile si `CAPTCHA_SECRET` est renseigné, consentement explicite exigé.

## Données personnelles

- **Minimisation** : le bandeau cookies n'enregistre qu'un identifiant aléatoire, les choix et la version ; aucune adresse IP. Le journal ne garde l'adresse IP que pour les connexions de l'équipe.
- **Pièces jointes privées** : CV et lettres hors du dossier public, téléchargeables uniquement par `inbox.manage`, jamais mis en cache ; fichiers de formulaires abandonnés supprimés après 24 h.
- **Droit à l'effacement** : suppression définitive d'une demande (et de ses fichiers), d'un abonné, d'un compte.
- **Mesure d'audience** chargée seulement après consentement, et coupée dès son retrait.
- Désinscription de la newsletter par lien personnel, sans compte.

## Exploitation

- Variables d'environnement validées au démarrage : l'API refuse de démarrer avec une configuration incomplète.
- Les erreurs inattendues sont journalisées côté serveur, jamais renvoyées au client.
- À prévoir en production : sauvegardes chiffrées de la base et des dossiers `uploads/` et `storage/`, rotation des journaux, mises à jour de sécurité (`npm audit` en CI).
