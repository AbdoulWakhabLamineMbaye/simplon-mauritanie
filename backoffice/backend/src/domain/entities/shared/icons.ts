/**
 * Icônes proposées dans le back-office pour illustrer cartes et listes (noms de la bibliothèque Lucide).
 * Le site vitrine fait correspondre chaque nom à son composant : une icône ajoutée ici doit l'être aussi
 * dans frontend/src/components/shared/icon.tsx.
 */
export const ICON_NAMES = [
  "graduation-cap",
  "book-open",
  "code",
  "laptop",
  "cpu",
  "database",
  "cloud",
  "shield-check",
  "palette",
  "rocket",
  "lightbulb",
  "target",
  "trending-up",
  "award",
  "star",
  "sparkles",
  "users",
  "user-check",
  "handshake",
  "heart-handshake",
  "hand-heart",
  "briefcase",
  "building",
  "factory",
  "globe",
  "map-pin",
  "calendar",
  "clock",
  "phone",
  "mail",
  "message-circle",
  "megaphone",
  "puzzle",
  "layers",
  "leaf",
  "scale",
] as const;

export type IconName = (typeof ICON_NAMES)[number];
