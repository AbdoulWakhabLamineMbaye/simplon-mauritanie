# 0003 — Sections de pages décrites par un catalogue unique

**Contexte.** Au Sénégal, chaque bloc de chaque page avait sa table, son contrôleur, ses routes et son écran (plus de soixante). Ajouter un bloc demandait du travail dans trois projets.

**Décision.** Chaque page est une liste de sections dont les champs (texte, image, lien, liste de cartes…) sont déclarés dans `domain/entities/sections/SectionCatalog.ts`. Le contenu est stocké en JSON dans `page_sections`. La validation (Zod) est déduite du catalogue ; le back-office reçoit le modèle et construit le formulaire ; le site lit `GET /pages/:page`.

**Conséquences.** Une section se crée en déclarant ses champs et son contenu initial. Validation et formulaire ne peuvent pas diverger. Les données qui ont leur propre cycle de vie (formations, offres…) restent des collections typées en base, avec index et contraintes (ADR 0004) : le JSON est réservé au contenu éditorial des pages.
