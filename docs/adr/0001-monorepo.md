# 0001 — Un dépôt, trois applications autonomes

**Contexte.** Simplon Sénégal répartissait site et back-office dans deux dépôts, avec deux technologies d'API différentes. Simplon Africa réunissait frontend et backend dans un dépôt.

**Décision.** Un seul dépôt `simplon-mauritanie` : `frontend/` (site), `backoffice/frontend/` et `backoffice/backend/` (API). Chaque application garde son `package.json`, son verrou et sa CI ; la racine ne fait qu'orchestrer (`npm run install:all`, `test`, `build`). Pas d'outil de workspace.

**Conséquences.** Une évolution qui touche l'API et ses écrans tient dans une seule PR. Chaque application se construit et se déploie seule. Les types partagés (contrat de l'API) sont dupliqués côté frontends, volontairement : `docs/api.md` fait foi.
