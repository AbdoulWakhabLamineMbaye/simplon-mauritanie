# Back-office Simplon Mauritanie

Application monopage (React 19, Vite, TanStack Router et Query, Tailwind CSS 4, shadcn/ui) pour gérer les pages du site, les collections de contenus, les demandes reçues, l'audience et l'équipe.

```bash
npm install
cp .env.example .env        # VITE_API_BASE_URL=http://localhost:3000
npm run dev                 # http://localhost:5174
```

Connexion avec le compte créé par `npm run db:seed` dans l'API.

| Commande                                          | Effet                                                                 |
| ------------------------------------------------- | --------------------------------------------------------------------- |
| `npm run dev`                                     | Serveur de développement                                              |
| `npm run build`                                   | Fichiers statiques dans `dist/` (servis par nginx, voir `nginx.conf`) |
| `npm run typecheck` · `npm run lint` · `npm test` | Vérifications                                                         |

Ajouter une collection : une entrée dans `src/lib/collections.ts` (voir [docs/backend.md](../../docs/backend.md)). Structure : [docs/frontends.md](../../docs/frontends.md).
