# Simplon Mauritanie

Plateforme web de Simplon Mauritanie : le **site vitrine** public et le **back-office** de l'équipe, alimentés par une **API** unique.

Le projet reprend :

- la **stack, l'architecture et la charte graphique de Simplon Africa** (React 19, TanStack, Tailwind 4, shadcn/ui ; API Express en architecture hexagonale ; MySQL) ;
- la **structure des pages et toutes les fonctionnalités des refontes de Simplon Sénégal** (site vitrine et back-office), réorganisées sur un modèle plus simple et plus extensible.

## Organisation du dépôt

```
simplon-mauritanie/
├── frontend/                 Site vitrine — TanStack Start (rendu serveur, SEO)
├── backoffice/
│   ├── frontend/             Back-office — application React monopage
│   └── backend/              API REST — Express 5, architecture hexagonale, MySQL
├── docs/                     Architecture, contrat d'API, fonctionnalités, sécurité, décisions (ADR)
├── docker-compose.yml        Pile complète en local (base, API, site, back-office, boîte mail de test)
└── .github/                  Intégration continue et modèles de tickets / PR
```

```
 Navigateur public ──► Site vitrine (SSR) ──┐
                                            ├──► API /api/v1 ──► MySQL
 Équipe ──► Back-office (SPA, cookie) ──────┘          │
                                                       └──► SMTP, stockage des fichiers
```

| Application | Rôle | Port local |
| --- | --- | --- |
| `backoffice/backend` | API publique (lecture des contenus, formulaires) et API d'administration | 3000 |
| `frontend` | Site vitrine : pages, formulaires, newsletter, cookies | 5173 |
| `backoffice/frontend` | Gestion des pages, collections, demandes reçues, audience, équipe | 5174 |

## Démarrage rapide

Prérequis : **Node.js 22** (20.19 minimum, exigé par Vite 8), npm, Docker (pour MySQL).

```bash
# 1. Dépendances des trois applications
npm run install:all

# 2. Configuration (à adapter)
cp backoffice/backend/.env.example backoffice/backend/.env
cp frontend/.env.example frontend/.env
cp backoffice/frontend/.env.example backoffice/frontend/.env

# 3. Base de données, schéma, premier super administrateur et contenus initiaux
npm run db:up
npm run db:seed

# 4. Base + les trois applications, en une commande (Ctrl+C pour tout arrêter)
npm run dev
```

`npm run dev` démarre la base (Docker), puis l'API, le site et le back-office dans le même terminal, chaque ligne préfixée par son application (`[api]`, `[site]`, `[admin]`). Pour lancer une application seule : `npm run dev:api`, `npm run dev:site` ou `npm run dev:admin`.

Le back-office s'ouvre sur <http://localhost:5174> avec le compte `ADMIN_EMAIL` / `ADMIN_PASSWORD` du fichier `.env` de l'API. Le site s'ouvre sur <http://localhost:5173>.

Pour visualiser le tableau de bord avec des données réalistes (demandes réparties sur 30 jours, abonnés, contenus de chaque collection) : `npm run db:seed:demo`. Cette commande est réservée au développement et peut être relancée sans risque.

Pour tout lancer d'un coup dans Docker (images de production) : `docker compose up --build`, puis site sur <http://localhost:8080>, back-office sur <http://localhost:8081> et e-mails de test sur <http://localhost:8025>.

## Commandes utiles

| Commande (à la racine) | Effet |
| --- | --- |
| `npm test` | Tests des trois applications |
| `npm run typecheck` | Vérification TypeScript stricte |
| `npm run lint` | ESLint + Prettier des deux frontends |
| `npm run build` | Builds de production |
| `npm run db:seed:demo` | Données de démonstration du tableau de bord (développement uniquement) |

## Documentation

| Document | Contenu |
| --- | --- |
| [docs/architecture.md](docs/architecture.md) | Vue d'ensemble, flux, choix techniques |
| [docs/backend.md](docs/backend.md) | Architecture hexagonale, ajouter un module pas à pas |
| [docs/frontends.md](docs/frontends.md) | Site vitrine et back-office : structure et conventions |
| [docs/api.md](docs/api.md) | Contrat de l'API (routes, droits, erreurs) |
| [docs/fonctionnalites.md](docs/fonctionnalites.md) | Couverture des fonctionnalités de Simplon Sénégal |
| [docs/charte-graphique.md](docs/charte-graphique.md) | Couleurs, typographies, composants |
| [docs/securite.md](docs/securite.md) | Mesures de sécurité et données personnelles |
| [docs/deploiement.md](docs/deploiement.md) | Mise en production, variables d'environnement |
| [docs/adr/](docs/adr/) | Décisions d'architecture et leurs raisons |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Branches, commits, revues, définition de « terminé » |

## À compléter par l'équipe

Les contenus initiaux (`npm run db:seed`) sont des propositions : les **coordonnées** (adresse, téléphones, e-mail), les **chiffres clés**, les **textes légaux** et les **logos** sont à renseigner depuis le back-office (Pages et sections). Sans logo envoyé, le nom « simplon. Mauritanie » s'affiche en texte aux couleurs de la charte.
