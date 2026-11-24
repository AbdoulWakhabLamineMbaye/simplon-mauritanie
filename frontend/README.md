# Site vitrine Simplon Mauritanie

TanStack Start (React 19, rendu serveur), Tailwind CSS 4, shadcn/ui. Tout le contenu vient de l'API, géré depuis le back-office.

```bash
npm install
cp .env.example .env        # VITE_API_BASE_URL=http://localhost:3000
npm run dev                 # http://localhost:5173
```

| Commande | Effet |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` / `npm start` | Build de production (`.output/`) / démarrage |
| `npm run typecheck` · `npm run lint` · `npm test` | Vérifications |

Node.js 20.19 minimum (Vite 8). Structure et conventions : [docs/frontends.md](../docs/frontends.md). Charte : [docs/charte-graphique.md](../docs/charte-graphique.md).
