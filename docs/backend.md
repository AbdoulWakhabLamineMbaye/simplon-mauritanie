# API — architecture hexagonale

L'API (`backoffice/backend`) suit l'organisation de l'API de Simplon Africa : le métier au centre, la technique en périphérie, et une seule racine de composition qui assemble le tout.

```
src/
├── domain/                  Le métier, sans aucune dépendance technique
│   ├── entities/            Entités, valeurs, règles pures (phase d'une rentrée, permissions…)
│   ├── repositories/        Ports de persistance (interfaces)
│   ├── services/            Ports de services externes : e-mails, stockage, anti-robot
│   └── errors/              Erreurs métier (DomainError), traduites en HTTP par la couche web
├── application/
│   ├── use-cases/           Un cas d'usage = une intention (publier, candidater, exporter…)
│   └── shared/              Outils transverses (exports CSV/Excel)
├── infrastructure/          Adaptateurs
│   ├── config/              Variables d'environnement, validées au démarrage (Zod)
│   ├── database/            MySQL : migrations SQL, adaptateurs des dépôts, jeu de données initial
│   ├── storage/             Fichiers sur disque (publics et privés)
│   ├── mail/                Envoi SMTP (nodemailer) et gabarits d'e-mails
│   ├── analytics/           Rapport d'audience Google Analytics 4 (Data API, compte de service)
│   ├── security/            Vérification anti-robot (reCAPTCHA, Turnstile)
│   └── web/                 Express : contrôleurs, validation des entrées, middlewares
├── routes/                  Une déclaration de routes par module, assemblées dans routes/index.ts
├── main.ts                  Racine de composition : cas d'usage + adaptateurs → application Express
├── index.ts                 Démarrage du serveur : adaptateurs réels (MySQL, SMTP, disque)
└── test-utils/, __tests__/  Doubles en mémoire et tests d'intégration
```

## Règles de dépendance

- `domain` n'importe rien d'autre que `domain`.
- `application` importe `domain` (et `utils` pour la cryptographie, les journaux).
- `infrastructure` et `routes` importent tout le reste ; personne ne les importe, sauf `main.ts` et `index.ts`.
- Les cas d'usage ne reçoivent que des **ports** dans leur constructeur (inversion des dépendances) : les tests injectent des doubles en mémoire, le serveur les adaptateurs MySQL.

## Briques génériques (DRY)

| Brique | Fichier | Rôle |
| --- | --- | --- |
| Cycle de publication | `domain/entities/shared/Publication.ts` | `ContentItem<F>`, `SluggedContentItem<F>` |
| Port des collections | `domain/repositories/shared/ContentRepository.ts` | Contrat commun des onze collections |
| Cas d'usage des collections | `application/use-cases/content/` | Lister, publier, créer, modifier, supprimer |
| Adaptateur MySQL générique | `infrastructure/database/shared/MysqlContentRepository.ts` | Une description de table suffit |
| Contrôleur et routes génériques | `web/controllers/content/ContentController.ts`, `routes/content.route.ts` | Vues publique / back-office, droits |
| Catalogue des sections | `domain/entities/sections/SectionCatalog.ts` | Modèle unique : validation, formulaire, contenu |
| Politiques de formulaires | `application/use-cases/submissions/SubmissionPolicies.ts` | Une stratégie par formulaire public |

## Ajouter une collection (exemple : « événements »)

1. **Domaine** : `domain/entities/events/Event.ts` avec `EventFields` et `type Event = SluggedContentItem<EventFields>` ; alias de port dans `ContentRepositories.ts` ; erreur `eventNotFound` dans `DomainError.ts`.
2. **Base** : migration `00X_create_events.sql` avec les colonnes de publication communes ; description de table dans `contentTables.ts` ; ajout dans `createMysqlContentRepositories`.
3. **Web** : schémas dans `contentSchemas.ts` (`contentSchemas({...}, defaults)`).
4. **Composition** : une entrée dans le tableau `collections` de `main.ts`, le dépôt dans `ContentRepositories`, son double dans `test-utils/testApp.ts`.
5. **Journal** : le segment d'adresse dans `activityTargets.ts`.
6. **Back-office** : une entrée dans `lib/collections.ts` — la liste et le formulaire sont générés.
7. **Tests** : un cas dans `content.routes.test.ts`.

## Ajouter une section de page

Déclarer la section dans `SectionCatalog.ts` (avec les fabriques `heading()`, `cta()`, `cards()`…), lui donner un contenu initial dans `seeds/sectionDefaults.ts`, puis l'afficher dans la page du site. Le test `sections.routes.test.ts` vérifie que chaque section a un contenu initial valide.

## Ajouter un formulaire public

1. Un type dans `SUBMISSION_KINDS`, ses statuts dans `SUBMISSION_STATUSES` et son libellé (`Submission.ts`).
2. Ses réponses dans `SubmissionInputs.ts` et sa politique dans `SubmissionPolicies.ts`.
3. Son schéma public et son adresse dans `submissionSchemas.ts` (`SUBMISSION_FORM_SCHEMAS`, `FORM_ROUTES`).
4. Ses libellés d'export dans `submissionFields.ts` — le back-office les reçoit par `GET /admin/submissions/meta`.

## Erreurs

Un cas d'usage lève une `DomainError` (`kind` : `invalid`, `unauthorized`, `forbidden`, `not_found`, `conflict`, `delivery_failed`). Le middleware `errorHandler` la traduit en statut HTTP et en `{ error: { code, message } }`. Les messages de validation Zod sont rendus en français et nomment le champ refusé. Les erreurs inattendues ne renvoient jamais de détail technique.

## Tests

```bash
npm test          # Jest + Supertest, sans base ni SMTP
npm run typecheck
```

Les tests d'intégration démarrent l'application complète (`buildTestApp`) sur des dépôts en mémoire, avec un compte de chaque rôle, et l'interrogent en HTTP : ils couvrent routes, droits, validation et règles métier.

## Base de données

- Migrations SQL ordonnées (`001_…`), appliquées au démarrage de l'API et par `npm run db:migrate`, enregistrées dans `schema_migrations`.
- `npm run db:seed` : super administrateur, contenus initiaux des sections (sans jamais écraser un contenu modifié), catégories de formations.
- `npm run db:seed:demo` : données de démonstration du tableau de bord (demandes sur 30 jours, abonnés, contenus), réservées au développement et refusées si `NODE_ENV=production`. Le script et ses données ne sont pas compilés dans `dist/`.
- Toutes les dates en UTC (`DATETIME(3)`), identifiants UUID, `utf8mb4`.
