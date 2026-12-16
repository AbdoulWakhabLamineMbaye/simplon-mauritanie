const STORAGE_KEY = "smr_admin_sidebar";

/** Choix mémorisé du repli du menu latéral (mode icônes sur grand écran). Lu au premier rendu de la coquille. */
export function storedSidebarCollapsed(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "collapsed";
  } catch {
    return false;
  }
}

export function storeSidebarCollapsed(collapsed: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEY, collapsed ? "collapsed" : "expanded");
  } catch {
    // Stockage indisponible : le repli vaut pour la page en cours.
  }
}
