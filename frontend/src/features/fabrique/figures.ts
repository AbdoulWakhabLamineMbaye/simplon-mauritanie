import type { Figure } from "@/lib/content";

/** Nombre de chiffres présentés en cartes ; les suivants deviennent les jauges du bloc « Notre Fabrique ». */
export const FIGURE_CARDS = 4;

/** Part d'une jauge, pour un chiffre en pourcentage ; `null` sinon (pas de jauge). */
export function gaugeWidth(figure: Figure): number | null {
  if (figure.suffix?.trim() !== "%") return null;
  return Math.max(0, Math.min(100, figure.value));
}
