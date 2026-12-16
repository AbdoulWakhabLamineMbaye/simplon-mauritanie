/** Nom de l'application dans l'onglet du navigateur, après le titre de l'écran. */
export const APP_TITLE_SUFFIX = "Back-office Simplon Mauritanie";

/** Titre d’onglet : « <écran> — Back-office Simplon Mauritanie ». */
export function pageTitle(screen: string): string {
  return `${screen} — ${APP_TITLE_SUFFIX}`;
}
