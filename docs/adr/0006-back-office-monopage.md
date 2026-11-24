# 0006 — Site en rendu serveur, back-office monopage

**Contexte.** Simplon Africa utilise TanStack Start (rendu serveur) pour son site, administration comprise. Le site doit être référencé ; le back-office, réservé à l'équipe, ne doit pas l'être.

**Décision.** Le site garde TanStack Start (SSR, `loader` par route, `robots.txt`, `sitemap.xml`). Le back-office est une application monopage Vite + TanStack Router + TanStack Query, avec la même charte et les mêmes composants, servie en fichiers statiques.

**Conséquences.** Le back-office n'a pas de serveur à exploiter et se déploie derrière nginx ; il ne partage aucun code d'exécution avec le site, ce qui réduit sa surface d'attaque publique.
