# Contrat de l'API

Base : `/api/v1`. Corps JSON, dates ISO 8601 (UTC), identifiants UUID. Les fichiers sont renvoyés en adresses complètes ; on renvoie à l'API soit l'adresse reçue, soit le chemin `/uploads/…`.

Le contrat OpenAPI de référence est [`backoffice/backend/openapi.yaml`](../backoffice/backend/openapi.yaml). Les types TypeScript des deux frontends en sont générés (`src/lib/api/schema.d.ts`, à ne pas modifier à la main) : après toute modification du contrat, lancer `npm run generate:api-types` à la racine et committer les fichiers générés. La CI lance `npm run check:api-types` et échoue si les types générés ont divergé du contrat. Des tests de l'API (`openapiContract.test.ts`) valident en outre des réponses réelles (session, page publique, collections publiques du site et leurs fiches, demandes, erreur de validation) contre les schémas du YAML, pour que l'API et le contrat ne divergent pas en silence.

## Erreurs

Toute erreur a la forme `{ "error": { "code": "…", "message": "…" } }`. Le message est rédigé pour l'utilisateur, en français. Les erreurs de validation (`INVALID_INPUT`) ajoutent `fields: [{ "field": "…", "message": "…" }]`, où `field` est le chemin du champ refusé (par exemple `email` ou `content.2.text`) et `message` sa raison ; le back-office s'en sert pour surligner chaque champ fautif.

| Statut | Codes fréquents |
| --- | --- |
| 400 | `INVALID_INPUT` (nomme les champs refusés), `INVALID_IMAGE`, `INVALID_ATTACHMENT`, `INVALID_STATUS`, `INVALID_PHONE` |
| 401 | `UNAUTHENTICATED`, `INVALID_CREDENTIALS` |
| 403 | `FORBIDDEN`, `FORBIDDEN_ORIGIN`, `CANNOT_MANAGE_ROLE`, `CAPTCHA_FAILED` |
| 404 | `NOT_FOUND`, `<ÉLÉMENT>_NOT_FOUND` |
| 409 | `ALREADY_SUBSCRIBED`, `EMAIL_ALREADY_EXISTS`, `INTAKE_CLOSED`, `JOB_OFFER_CLOSED`, `CATEGORY_IN_USE`, `ATTACHMENT_ALREADY_USED`, `LAST_SUPER_ADMIN` |
| 429 | `TOO_MANY_REQUESTS` |
| 502 | `EMAIL_NOT_SENT` |
| 503 | `DATABASE_UNAVAILABLE` |

## Rôles et permissions

| Permission | Super administrateur | Administrateur | Éditeur |
| --- | :-: | :-: | :-: |
| `content.edit` — rédiger, publier | ✓ | ✓ | ✓ |
| `content.delete` | ✓ | ✓ | |
| `settings.manage` — paramètres, pages légales, pop-up | ✓ | ✓ | |
| `inbox.manage` — demandes reçues | ✓ | ✓ | |
| `audience.manage` — newsletter, cookies | ✓ | ✓ | |
| `users.manage` — comptes (super admin : réservés aux super admins) | ✓ | ✓ | |
| `audit.read` — journal | ✓ | ✓ | |

## Public (site vitrine)

| Méthode | Route | Description |
| --- | --- | --- |
| GET | `/health` | État de l'API et de la base |
| GET | `/pages/:page` | Sections publiées : `{ page, sections: { <clé>: {…} } }` |
| GET | `/trainings`, `/trainings/:slug` | Formations publiées |
| GET | `/training-categories` | Catégories (filtres) |
| GET | `/intakes` | Rentrées ouvertes ou à venir, avec `phase` |
| GET | `/projects`, `/projects/:slug` | Projets |
| GET | `/articles`, `/articles/:slug` | Actualités, de la plus récente à la plus ancienne |
| GET | `/testimonials`, `/partners`, `/albums`, `/press-articles`, `/faqs` | Collections publiées |
| GET | `/job-offers`, `/job-offers/:slug` | Offres dont la date limite n'est pas passée |
| GET | `/promotions` | Pop-up et diapositives dans leur fenêtre de diffusion |
| GET | `/content-updates` | Flux SSE `content-changed` après chaque publication |
| POST | `/forms/attachments` | Corps : le PDF (`Content-Type: application/pdf`, 2 Mo max, en-tête `X-File-Name`) → `{ id, fileName, sizeBytes }` |
| POST | `/forms/contact` | Message de contact |
| POST | `/forms/candidature-formation` | Candidature à une rentrée (`intakeId`) ou une formation (`trainingId`) |
| POST | `/forms/candidature-emploi` | Candidature à une offre (`jobOfferId`, `cvAttachmentId`, `coverLetterAttachmentId?`) |
| POST | `/forms/candidature-spontanee` | Candidature spontanée (`cvAttachmentId`) |
| POST | `/forms/partenariat` | Demande de partenariat (`engagementType` : recruitment, pedagogical, funding, fabrique, other) |
| POST | `/newsletter/subscriptions` | `{ email, source? }` |
| POST | `/newsletter/unsubscribe` | `{ token }` (lien reçu par e-mail) |
| POST | `/consents` | `{ visitorId, choices: { analytics, marketing }, policyVersion }` |

Tout formulaire accepte `website` (piège à robots, à laisser vide), `captchaToken` (si reCAPTCHA est activé) et exige `consent: true`. Réponse : `201 { received: true, reference }`.

## Authentification et compte

| Méthode | Route | Description |
| --- | --- | --- |
| GET | `/auth/session` | `{ user, expiresAt, googleLoginEnabled }` (avec `permissions`) ou `{ user: null, expiresAt: null, googleLoginEnabled }` |
| POST | `/auth/session/refresh` | `{ password }` → prolonge la session (reconnexion sans quitter la page) |
| GET | `/auth/google/login` · `/auth/google/callback` | Connexion Google (OAuth) : redirections, réservée aux comptes `@simplon.co` existants et activés ; aucun compte créé automatiquement |
| POST | `/auth/login` | `{ email, password }` → cookie `smr_session` (HttpOnly) |
| POST | `/auth/logout` | Ferme la session |
| POST · GET | `/auth/password/forgot` · `/auth/password/reset` (GET : `expiresAt` du lien) | Réinitialisation par lien |
| GET · POST | `/auth/activation` (`email`, `firstName`, `expiresAt`) · `/auth/activate` | Activation d'un compte invité |
| GET · PATCH | `/me` | Profil (nom, téléphone, photo) |
| POST | `/me/password` | `{ currentPassword, newPassword }` |

## Back-office (`/admin/…`, cookie de session, origine du back-office uniquement)

| Route | Permission | Description |
| --- | --- | --- |
| `GET /admin/dashboard` | session | Compteurs, tendance des demandes sur 30 jours et évolution par semaine et par type sur 8 semaines, demandes récentes, audience selon les droits |
| `GET /admin/dashboard/audience` | `audience.manage` | Rapport Google Analytics 4 des 30 derniers jours : `{ analytics: { visits, pageViews, sources: [{ source, visits }] } }`, ou `{ analytics: null }` si GA4 n'est pas configuré ou indisponible. Servi à part pour que la lenteur de Google ne retarde pas le tableau de bord |
| `GET /admin/pages` | `content.edit` | Catalogue : pages, sections, état, `editable` |
| `GET · PUT /admin/pages/:page/sections/:key` | `content.edit` (+ `settings.manage` pour `global` et `legal`) | Modèle et contenu ; `PUT { content, status }` |
| `GET /admin/pages/:page/sections/:key/versions` | `content.edit` | Versions précédentes conservées à chaque enregistrement qui modifie la section : `{ versions: [{ id, content, status, updatedBy, createdAt }] }`, de la plus récente à la plus ancienne, 20 maximum |
| `GET · POST /admin/<collection>` | `content.edit` | Liste `{ <pluriel>: [...] }`, création `{ <singulier>: {...} }` |
| `GET · PATCH /admin/<collection>/:id` | `content.edit` | Détail, modification partielle |
| `DELETE /admin/<collection>/:id` | `content.delete` | Suppression définitive |
| `… /admin/training-categories` | `content.edit` / `content.delete` | Catégories (suppression refusée si utilisée) |
| `POST /admin/uploads/images · documents · videos` | `content.edit` | Corps : le fichier → `{ url }` |
| `GET /admin/submissions` | `inbox.manage` | `?kind&status&search&from&to&unread&trashed&page&pageSize` |
| `GET /admin/submissions/meta` | `inbox.manage` | Types, statuts, libellés des réponses |
| `GET /admin/submissions/stats` | `inbox.manage` | `?kind` : par type, statut et regroupements |
| `GET /admin/submissions/export` | `inbox.manage` | `?kind&format=csv\|xlsx` + filtres |
| `GET · PATCH · DELETE /admin/submissions/:id` | `inbox.manage` | Ouvrir (marque lu), qualifier (`status`, `notes`), effacer définitivement |
| `POST /admin/submissions/trash` · `/:id/restore` | `inbox.manage` | Corbeille `{ ids }`, restauration |
| `GET /admin/submissions/:id/attachments/:attachmentId` | `inbox.manage` | Téléchargement d'un CV ou d'une lettre |
| `… /admin/newsletter/subscribers` (+ `/export`) | `audience.manage` | Liste, export, `PATCH { isActive }`, suppression |
| `GET /admin/consents` · `/stats` | `audience.manage` | Preuves et statistiques de consentement |
| `… /admin/users` (+ `/:id/invitation`) | `users.manage` | Comptes de l'équipe, invitations |
| `GET /admin/activity` · `/export` | `audit.read` | Journal filtrable, export |
| `GET /admin/notifications` · `PATCH /:id/read` · `POST /read-all` | session | Cloche du back-office |

Collections : `trainings`, `intakes`, `projects`, `articles`, `testimonials`, `partners`, `albums`, `press-articles`, `faqs`, `job-offers`, `promotions` (cette dernière exige `settings.manage`).
