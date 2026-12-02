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
| `npm run storybook`                               | Lance Storybook en mode développement pour explorer les composants.   |
| `npm run build-storybook`                         | Génère la version statique de Storybook.                              |
| `npm run test:stories`                            | Exécute les tests des stories Storybook.                              |

**Prérequis pour les tests Storybook :** avant la première exécution de `npm run test:stories`, installer Chromium avec :

```bash
npx playwright install chromium

Ajouter une collection : une entrée dans `src/lib/collections.ts` (voir [docs/backend.md](../../docs/backend.md)). Structure : [docs/frontends.md](../../docs/frontends.md).
```
