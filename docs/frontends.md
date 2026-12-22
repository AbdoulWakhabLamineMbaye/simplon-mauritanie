# Frontends

Les deux frontends partagent la stack et la charte de Simplon Africa : React 19, TanStack Router, Tailwind CSS 4, composants shadcn/ui (Radix), icônes Lucide, Zod, react-hook-form, Sonner, Recharts pour les graphiques du tableau de bord. TypeScript strict, ESLint + Prettier, Vitest.

## Site vitrine (`frontend`)

TanStack Start avec rendu serveur (Nitro, `node .output/server/index.mjs` en production).

````text
src/
├── routes/              Une route par page : chargement des données (loader) et balises SEO (head)
├── features/<page>/     L'interface de chaque page (accueil, formations, rentrées, partenariats…) :
│                        la page (`…Page.tsx`) et ses composants propres, dans `sections/`
│                        (accueil, La Fabrique, Partenariats, Nos solutions, Projets) ou `components/`
│                        (formations, contact) quand ils sont nombreux
├── components/          Briques utilisées par plusieurs pages
│   ├── layout/          En-tête, pied de page, bandeaux (dont le bandeau incliné), gabarit plein écran,
│   │                    bandeau cookies, boutons flottants
│   ├── forms/           Formulaires publics (contact, candidatures, partenariat, newsletter)
│   ├── shared/          Briques réutilisables (titres de section, chiffres, FAQ, galerie, flèches de carrousel,
│   │                    diaporama de logos)
│   ├── cards.tsx        Cartes des collections (une présentation par type de contenu)
│   └── ui/              Composants shadcn/ui
└── lib/
    ├── api/             Client HTTP (sans cookie) et fonctions par point d'accès
    ├── content.ts       Lecture typée des sections, valeurs de repli
    ├── site-settings.ts Paramètres communs (page « global » du back-office)
    ├── seo.ts           Balises titre, description, canonique, Open Graph
    └── …                Cookies, thème, langue, reCAPTCHA, mises à jour en direct
````

Principes :

- **Les données d'une page sont chargées côté serveur** dans le `loader` de la route : le HTML envoyé contient le contenu (SEO). Chaque appel a une valeur de repli (`settle`) : une API indisponible affiche une page dégradée, jamais une erreur.
- **Types d'API générés** depuis le contrat OpenAPI (`backoffice/backend/openapi.yaml`) : `src/lib/api/schema.d.ts` ne se modifie pas à la main ; après un changement de contrat, lancer `npm run generate:api-types` à la racine (la CI vérifie avec `npm run check:api-types`).
- **Tout ce qui s'affiche vient du back-office** : textes des sections, collections, paramètres (coordonnées, réseaux sociaux, bandeau cookies). Les composants ne contiennent que des libellés d'interface.
- **Mises à jour en direct** : le site écoute `GET /content-updates` et relit ses chargeurs après une publication.
- **Accessibilité** : lien d'évitement, titres hiérarchisés, libellés de formulaires, focus visibles, animations désactivées si le visiteur réduit les animations.
- **Thème sombre** et **choix de la langue** (traduction automatique FR → AR / EN, comme au Sénégal, chargée seulement à la demande).
- `robots.txt` et `sitemap.xml` sont produits par le serveur ; données structurées (`EducationalOrganization`, `FAQPage`).

## Back-office (`backoffice/frontend`)

Application monopage (Vite + TanStack Router à routes fichiers), sans rendu serveur.

````text
src/
├── routes/              _app.* : espace connecté (garde de session) ; connexion, activation, réinitialisation
├── features/            Écrans : tableau de bord, pages, contenus, demandes, audience, équipe, journal, profil
├── components/
│   ├── forms/           Moteur de formulaires (FieldsForm) et champs composés (images, listes, articles)
│   ├── layout/          Coquille (menu, notifications, compte), garde de permission
│   └── shared/          Briques d'écran (en-têtes, panneaux, badges, confirmations)
└── lib/
    ├── api/             Client HTTP (cookie de session) et points d'accès par domaine
    ├── collections.ts   Description déclarative des onze collections (champs, colonnes)
    ├── fields.ts        Modèle des champs et conversions (dates, nombres)
    ├── navigation.ts    Menu, filtré par les permissions de la session
    ├── queries.ts       Fabriques queryOptions (clé + chargement typés ensemble)
    ├── query-keys.ts    Clés du cache TanStack Query (source unique, invalidation par préfixe)
    └── session.ts       Session (TanStack Query), permissions, libellés des rôles
````

Principes :

- **Un éditeur générique** sert toutes les collections : la liste et le formulaire sont déduits de `lib/collections.ts`. Les sections de pages utilisent le même moteur, avec le modèle envoyé par l'API.
- **Les permissions de la session** (renvoyées par l'API) masquent menus et actions ; l'API refuse de toute façon ce qui n'est pas permis.
- Session expirée : retour à la connexion, puis à la page en cours.
- Données mises en cache et invalidées par TanStack Query après chaque modification. Les clés vivent dans `lib/query-keys.ts` (une règle ESLint interdit les tableaux écrits à la main) et les requêtes sont déclarées par des fabriques `queryOptions` dans `lib/queries.ts`.
- **Types d'API générés** depuis le contrat OpenAPI (`backoffice/backend/openapi.yaml`) : `src/lib/api/schema.d.ts` ne se modifie pas à la main ; après un changement de contrat, lancer `npm run generate:api-types` à la racine (la CI vérifie avec `npm run check:api-types`).
- **Filtres et pagination dans l'adresse** : chaque liste décrit ses filtres dans `validateSearch` (helpers de `lib/filters.ts`) et les affiche avec la barre commune `FilterBar`. Un rechargement ou le bouton Précédent restitue les mêmes filtres et la même page.

### Commandes

Depuis `backoffice/frontend` :

| Commande | Description |
|---|---|
| `npm run storybook` | Lance Storybook en mode développement pour explorer les composants et leurs variantes. |
| `npm run build-storybook` | Génère la version statique de Storybook. |
| `npm run test:stories` | Exécute les tests des stories Storybook. |

**Prérequis pour les tests Storybook :**

Avant la première exécution de `test:stories`, installer le navigateur Chromium :

````bash
npx playwright install chromium
````

## Variables d'environnement

| Variable | Site | Back-office | Rôle |
| --- | --- | --- | --- |
| `VITE_API_BASE_URL` | ✓ | ✓ | Adresse de l'API (sans `/api/v1`) |
| `VITE_SITE_URL` | ✓ | ✓ | Adresse publique du site |
| `VITE_GA_MEASUREMENT_ID` | ✓ | | Google Analytics 4, chargé après consentement |
| `VITE_RECAPTCHA_SITE_KEY` | ✓ | | reCAPTCHA v3 des formulaires |
| `API_INTERNAL_URL` | ✓ (serveur) | | Adresse interne de l'API pendant le rendu serveur |
| `VITE_BACKOFFICE_URL` | ✓ | | Seule origine autorisée à envoyer un aperçu de section à `/apercu-section` (vide : en développement seulement, port du back-office lancé en local, 5174) |