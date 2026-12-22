# Déploiement

## Topologie recommandée

| Service | Exemple de domaine | Image / commande |
| --- | --- | --- |
| Site vitrine | `simplon.mr` | `frontend/Dockerfile` → `node .output/server/index.mjs` |
| Back-office | `admin.simplon.mr` | `backoffice/frontend/Dockerfile` → nginx (fichiers statiques) |
| API | `api.simplon.mr` | `backoffice/backend/Dockerfile` → `node dist/index.js` |
| Base | interne | MySQL 8.4 |

Le back-office et l'API doivent partager le même domaine enregistré (`*.simplon.mr`) : le cookie de session `SameSite=Lax` circule alors entre eux. Un reverse proxy (nginx, Traefik) termine le HTTPS devant les trois services.

## Variables de l'API

| Variable | Obligatoire | Description |
| --- | :-: | --- |
| `NODE_ENV` | | `production` en production (cookie `Secure`, HSTS) |
| `PORT` | | 3000 par défaut |
| `SITE_URL`, `BACKOFFICE_URL` | ✓ | Origines exactes des deux frontends (CORS, CSRF, liens des e-mails) |
| `CORS_EXTRA_ORIGINS` | | Autres origines du site, séparées par des virgules |
| `PUBLIC_URL` | ✓ en prod | Adresse publique de l'API (liens des fichiers) |
| `TRUST_PROXY` | ✓ derrière un proxy | Nombre de proxys (1 pour nginx) |
| `UPLOAD_DIR`, `ATTACHMENTS_DIR` | | Dossiers des fichiers publics et des pièces jointes (volumes persistants) |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | ✓ | Connexion MySQL |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_AUTH`, `SMTP_USERNAME`, `SMTP_PASSWORD`, `SMTP_STARTTLS`, `MAIL_FROM` | ✓ | Envoi des e-mails (voir [email.md](email.md)) |
| `SESSION_TTL_HOURS` | | 8 par défaut |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | | Connexion Google du back-office (ensemble ou aucun) ; déclarer chez Google l'URI de retour `PUBLIC_URL/api/v1/auth/google/callback` |
| `GA4_PROPERTY_ID`, `GA4_SERVICE_ACCOUNT_EMAIL`, `GA4_SERVICE_ACCOUNT_PRIVATE_KEY` | | Rapport d'audience Google Analytics 4 du tableau de bord (ensemble ou aucun) : identifiant numérique de la propriété, compte de service lecteur (Analytics Data API activée) et clé privée PEM (les `\n` littéraux d'un `.env` sont acceptés) |
| `CAPTCHA_SECRET`, `CAPTCHA_VERIFY_URL` | conseillé | Anti-robot des formulaires |

Les variables des frontends sont décrites dans [frontends.md](frontends.md) ; celles préfixées `VITE_` sont lues **au build** (arguments de l'image Docker). Pour l'aperçu de section, `VITE_BACKOFFICE_URL` (build du site) doit valoir l'adresse publique du back-office, sans barre finale (ex. `https://admin.simplon.mr`) : sans elle, les messages d'aperçu sont ignorés en production et le cadre reste sur la version publiée.

## Première mise en service

```bash
# Sur le serveur de l'API, avec le .env de production
npm ci && npm run build
ADMIN_EMAIL=prenom.nom@simplon.co ADMIN_PASSWORD='…' npm run db:seed   # schéma, super admin, contenus initiaux
npm start                                                             # applique aussi les migrations au démarrage
```

Ensuite, depuis le back-office : renseigner les paramètres du site (identité, coordonnées, réseaux sociaux, bandeau cookies, pages légales), puis les contenus.

## Mises à jour

Les migrations en attente sont appliquées au démarrage de l'API. Déployer l'API avant les frontends quand le contrat change. Sauvegarder la base et les dossiers de fichiers avant chaque mise en production.

Depuis le durcissement de la validation, les champs essentiels sont obligatoires à l'enregistrement, y compris pour un brouillon. Les contenus existants incomplets doivent être complétés avant toute nouvelle modification, y compris une dépublication.

## Pile locale complète

`docker compose up --build` à la racine lance la base, l'API, le site, le back-office et Mailpit (e-mails de test sur <http://localhost:8025>). Créer ensuite le premier compte :

```bash
docker compose exec api sh -c "ADMIN_EMAIL=prenom.nom@simplon.co ADMIN_PASSWORD='Change-me-2026' node dist/infrastructure/database/seed.js"
```
