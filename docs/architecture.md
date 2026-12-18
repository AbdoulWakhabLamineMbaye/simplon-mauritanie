# Architecture

## Vue d'ensemble

Trois applications indépendantes, une base de données :

| Application | Technologie | Responsabilité |
| --- | --- | --- |
| **API** (`backoffice/backend`) | Node.js, Express 5, TypeScript, MySQL 8 | Règles métier, données, sécurité, e-mails, fichiers |
| **Site vitrine** (`frontend`) | React 19, TanStack Start (SSR), Tailwind 4, shadcn/ui | Pages publiques référencées, formulaires |
| **Back-office** (`backoffice/frontend`) | React 19, TanStack Router (SPA), TanStack Query, Tailwind 4, shadcn/ui | Gestion des contenus, des demandes, de l'audience et de l'équipe |

Les deux frontends ne parlent qu'à l'API (jamais à la base). L'API est la seule source de vérité : validation, droits et règles métier y sont toutes appliquées, les contrôles des frontends ne sont qu'un confort.

## Flux principaux

**Lecture d'une page du site.** Le serveur du site (TanStack Start) exécute le chargeur de la route : il lit `GET /pages/<page>` (sections publiées) et les collections utiles (`GET /trainings`…), puis rend le HTML complet — lisible par les moteurs de recherche. Une API indisponible n'empêche pas l'affichage : chaque chargement a une valeur de repli.

**Publication depuis le back-office.** Un éditeur modifie une section ou une formation (`PUT`/`PATCH /admin/…`). L'API valide, enregistre, inscrit l'action au journal et prévient les navigateurs ouverts sur le site (Server-Sent Events, `GET /content-updates`) : les pages se relisent sans rechargement.

**Envoi d'un formulaire.** Le site envoie `POST /forms/<formulaire>` (et, pour un CV, `POST /forms/attachments` d'abord). L'API vérifie l'anti-robot, applique les règles du formulaire (rentrée ouverte, offre en cours…), enregistre la demande, envoie un accusé de réception et notifie les administrateurs (cloche + e-mail).

## Modèle de contenu

Le site de Simplon Sénégal reposait sur plus de soixante tables « contenu de section » et « éléments ». Mauritanie les remplace par trois mécanismes, plus simples et extensibles :

1. **Sections de pages** — chaque page est une suite de sections dont le modèle (champs typés) est déclaré **une seule fois** dans `SectionCatalog.ts`. L'API en déduit la validation, le back-office en déduit le formulaire, le site lit le contenu publié. Ajouter une section ne demande ni table, ni route, ni écran. Voir [ADR 0003](adr/0003-sections-de-pages.md).
2. **Collections publiables** — formations, rentrées, projets, actualités, témoignages, partenaires, albums, presse, FAQ, offres d'emploi, pop-up : même cycle de vie (brouillon/publié, auteur, ordre), mêmes routes, même éditeur générique. Voir [ADR 0004](adr/0004-collections-generiques.md).
3. **Demandes reçues** — les cinq formulaires publics partagent un même traitement (statuts, notes, corbeille, export, statistiques) ; seules les réponses diffèrent. Voir [ADR 0005](adr/0005-demandes-recues.md).

## Choix techniques

- **Stack Simplon Africa** pour toute la plateforme, afin que les équipes partagent outils et savoir-faire.
- **Rendu serveur pour le site** (SEO, partage social), **application monopage pour le back-office** (aucun besoin de référencement). Voir [ADR 0006](adr/0006-back-office-monopage.md).
- **Architecture hexagonale pour l'API** : le métier ne dépend d'aucune technologie et se teste sans base de données. Voir [ADR 0002](adr/0002-architecture-hexagonale.md).
- **Monorepo sans outil de workspace** : trois applications autonomes, chacune avec son `package.json` et son verrou, orchestrées par des scripts racine. Voir [ADR 0001](adr/0001-monorepo.md).

## Évolutivité

- Un seul processus API suffit au trafic attendu. Pour plusieurs instances : sessions déjà en base (aucun état mémoire), mais la diffusion en direct (SSE) et le limiteur de débit sont en mémoire — les déporter (Redis) le jour venu, derrière les mêmes interfaces.
- Le stockage de fichiers passe par des ports (`ImageStorage`, `AttachmentStorage`…) : un adaptateur S3 ou équivalent remplace le disque local sans toucher au métier.
- La synchronisation de la newsletter avec un outil d'e-mailing est une extension prévue par un port à ajouter, comme les e-mails et le captcha. Le rapport d'audience Google Analytics 4 est déjà branché derrière le port `AudienceAnalytics` (`infrastructure/analytics/Ga4AudienceAnalytics.ts`), actif seulement si les trois variables `GA4_*` sont renseignées (la clé privée est validée au démarrage). Son rapport est servi à part du tableau de bord (`GET /admin/dashboard/audience`) pour que la lenteur de Google ne retarde pas l'accueil.
