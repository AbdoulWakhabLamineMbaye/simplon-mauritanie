# API Simplon Mauritanie

API REST (Express 5, TypeScript, MySQL 8) en architecture hexagonale. Elle alimente le site vitrine (routes publiques) et le back-office (routes `/admin`, session par cookie).

```bash
npm install
cp .env.example .env        # puis adapter
npm run db:up               # MySQL dans Docker (port 3308)
npm run db:seed             # schéma, super administrateur, contenus initiaux
npm run dev                 # http://localhost:3000/api/v1
```

| Commande | Effet |
| --- | --- |
| `npm run dev` | Serveur avec rechargement |
| `npm test` | Tests d'intégration (Jest + Supertest, sans base) |
| `npm run typecheck` | TypeScript strict |
| `npm run build` / `npm start` | Build de production / démarrage |
| `npm run db:migrate` | Applique les migrations (aussi fait au démarrage) |
| `npm run db:seed` | Données initiales, idempotent |

Documentation : [architecture hexagonale et ajout d'un module](../../docs/backend.md), [contrat de l'API](../../docs/api.md), [e-mails](../../docs/email.md), [sécurité](../../docs/securite.md).
