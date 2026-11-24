# Contribuer

## Branches

- `main` : ce qui est en production. Protégée : on n'y pousse jamais directement.
- `develop` : intégration continue de la prochaine version.
- `feat/<sujet>`, `fix/<sujet>`, `chore/<sujet>`, `docs/<sujet>` : une branche par sujet, créée depuis `develop`.

Une pull request vers `develop`, relue par au moins une personne, avec la CI au vert. `develop` est fusionnée dans `main` à chaque mise en production.

## Messages de commit

Format [Conventional Commits](https://www.conventionalcommits.org/fr/), en français, à l'impératif :

```
feat(rentrees): affiche le nombre de places restantes
fix(api): refuse une candidature sans CV
docs(api): décrit l'export des demandes
```

Portées usuelles : `api`, `site`, `backoffice`, et le module concerné (`rentrees`, `demandes`, `sections`…).

## Définition de « terminé »

- Le comportement est couvert par un test (API : tests d'intégration Supertest ; frontends : Vitest).
- `npm run typecheck`, `npm run lint` et `npm test` passent dans chaque application touchée.
- Une évolution du schéma passe par une **nouvelle** migration SQL ; une migration appliquée ne se modifie jamais.
- Une évolution du contrat de l'API met à jour [docs/api.md](docs/api.md) et les types des frontends.
- Les textes visibles sont en français correct, accessibles (libellés, contrastes, clavier).

## Conventions de code

- **TypeScript strict partout** (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`).
- **API** : respecter les couches (voir [docs/backend.md](docs/backend.md)). Le domaine n'importe ni Express, ni MySQL, ni Zod ; un cas d'usage ne reçoit que des ports (interfaces).
- **Frontends** : les routes restent fines (chargement + SEO), l'interface vit dans `features/` et `components/`. Aucun appel `fetch` hors de `lib/api/`.
- Commentaires en français, qui expliquent le **pourquoi** plutôt que le comment.
- Formatage automatique : Prettier (largeur 100) dans les frontends.

## Ajouter une fonctionnalité courante

| Besoin | Où intervenir |
| --- | --- |
| Une section de page éditable | `SectionCatalog.ts` + `sectionDefaults.ts` (API), puis la page du site |
| Une collection de contenus | entité + table + `contentTables.ts` + entrée dans `main.ts` (API), `lib/collections.ts` (back-office) |
| Un formulaire public | type + statuts (`Submission.ts`), politique, schéma (API), composant de formulaire (site) |
| Un droit | `Permissions.ts` (API) ; le back-office lit les permissions de la session |
