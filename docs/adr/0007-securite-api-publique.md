# 0007 — Pas de jeton public pour l'API du site

**Contexte.** Le site du Sénégal obtenait un « jeton public » auprès de l'API, puis passait par un proxy. Ce jeton était délivré à tout visiteur : il ne protégeait rien de plus qu'une API publique.

**Décision.** Les lectures publiques sont ouvertes, en lecture seule, ne renvoient que du contenu publié et sont mises en cache. Les écritures publiques (formulaires, newsletter, consentements) sont protégées par validation stricte, limitation de débit, piège à robots, captcha facultatif et vérification de l'origine. Tout ce qui touche aux données de l'équipe ou des candidats est derrière la session et les permissions.

**Conséquences.** Moins de composants (ni jeton, ni proxy), une sécurité réelle plutôt qu'apparente, et un site plus rapide.
