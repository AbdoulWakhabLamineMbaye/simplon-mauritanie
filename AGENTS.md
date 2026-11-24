# Consignes pour les assistants de code

- Lire [README.md](README.md), [docs/architecture.md](docs/architecture.md) et [docs/backend.md](docs/backend.md) avant de modifier l'architecture.
- API : respecter les couches hexagonales (domaine sans dépendance, cas d'usage qui ne voient que des ports, adaptateurs dans `infrastructure/`). Brancher tout nouvel adaptateur dans `main.ts` (racine de composition) et `index.ts`.
- Une modification du schéma = une nouvelle migration dans `backoffice/backend/src/infrastructure/database/migrations/`.
- Le contrat de l'API est décrit dans [docs/api.md](docs/api.md) ; le garder à jour.
- Garder l'historique Git publié intact ; `main` reste toujours déployable.
- Vérifier avant de terminer : `npm run typecheck`, `npm run lint`, `npm test` dans les applications touchées.
