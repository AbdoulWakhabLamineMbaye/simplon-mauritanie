import { useLocation } from "@tanstack/react-router";
import { useEffect } from "react";

import { pageTitleForPath } from "@/lib/page-title";

/**
 * Titre de l'onglet du navigateur, mis à jour à chaque navigation.
 * Le back-office est une application monopage sans rendu serveur : le titre est posé sur
 * `document.title` plutôt que dans le document, dès le changement de chemin (avant même
 * le chargement des données de l'écran).
 */
export function DocumentTitle() {
  const { pathname, searchStr } = useLocation();

  useEffect(() => {
    document.title = pageTitleForPath(pathname, searchStr);
  }, [pathname, searchStr]);

  return null;
}
