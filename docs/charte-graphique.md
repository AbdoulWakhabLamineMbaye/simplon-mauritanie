# Charte graphique

La plateforme reprend la charte de Simplon Africa. Les jetons sont définis une seule fois dans `src/styles.css` de chaque frontend (couleurs en `oklch`, exposées à Tailwind par `@theme inline`).

## Couleurs

| Jeton | Rôle | Valeur claire | Équivalent hex (e-mails) |
| --- | --- | --- | --- |
| `primary` | Bleu canard profond : en-tête, aplats, titres | `oklch(0.289 0.052 217.7)` | `#00313c` |
| `brand-accent` | Rouge framboise : appels à l'action, sur-titres | `oklch(0.583 0.233 17)` | `#e40146` |
| `brand-green` | Turquoise : survols, éléments actifs, accents sur fond sombre | `oklch(0.783 0.097 192.8)` | `#64ccc9` |
| `brand-green-soft`, `brand-accent-soft` | Fonds légers des cartes et sélections | | |
| `ice` | Fond des sections alternées | `oklch(0.98 0.006 220)` | `#f4f9fb` |
| `success`, `destructive` | États (succès, erreur), toujours accompagnés d'un texte ou d'une icône | | |

Le thème sombre (`.dark`) reprend le bleu canard en fond et le turquoise en couleur principale.

## Typographies

- **DM Sans** pour les titres (`font-heading`), graisse 700 à 800.
- **Poppins** pour le texte courant (`font-sans`).

## Composants et motifs

- Rayons généreux : cartes `rounded-3xl`, bandeaux `rounded-[2rem]`, boutons `rounded-xl`.
- Sur-titre en capitales, petit, gras, en `brand-accent` au-dessus de chaque titre de section.
- Boutons : principal framboise, secondaire bleu canard, clair sur fond sombre ; flèche animée au survol.
- Sections alternées blanc / `ice`, bandeaux pleins en `primary` pour les chiffres clés.
- Animations sobres (apparition au défilement, compteurs, transitions du diaporama), toutes désactivées si le visiteur demande à réduire les animations.
- Sans image envoyée, un aplat dégradé aux couleurs de la marque garde la mise en page.

## Logo

Tant qu'aucun logo n'est envoyé (Pages › Paramètres du site › Identité), le site affiche le nom en texte : « simplon» en blanc ou bleu canard, le point en framboise, « Mauritanie » en turquoise. Prévoir deux versions du logo officiel : sur fond clair et sur fond sombre.
