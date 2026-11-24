# 0004 — Collections publiables génériques

**Contexte.** Onze types de contenus partagent le même cycle : brouillon ou publié, auteur, ordre d'affichage, page de détail pour certains.

**Décision.** Un port commun (`ContentRepository`), des cas d'usage génériques, un adaptateur MySQL configuré par une description de table, un contrôleur et des routes uniques. Chaque collection garde son entité typée, sa table et ses schémas ; les règles propres (rentrées ouvertes, offres en cours, pop-up dans leur fenêtre) sont des cas d'usage dédiés. Côté back-office, un éditeur générique piloté par `lib/collections.ts`.

**Conséquences.** Une collection s'ajoute en quelques déclarations, sans dupliquer de CRUD. Les tables restent relationnelles (index, clés étrangères, slugs uniques).
