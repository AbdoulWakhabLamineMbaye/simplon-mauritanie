import { useEffect, useRef } from "react";

/**
 * Ctrl+S (⌘S sur Mac) enregistre l'éditeur courant sans ouvrir la boîte « Enregistrer
 * la page » du navigateur : le raccourci est toujours intercepté sur l'écran, mais la
 * sauvegarde n'est déléguée que si aucune fenêtre modale n'est ouverte par-dessus
 * (palette de commandes, confirmation de suppression…).
 */
export function useSaveShortcut(onSave: () => void): void {
  const saveRef = useRef(onSave);
  useEffect(() => {
    saveRef.current = onSave;
  });

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.isComposing || event.altKey || event.shiftKey || event.defaultPrevented) return;
      if (!(event.ctrlKey || event.metaKey)) return;
      if (event.key.toLowerCase() !== "s") return;
      event.preventDefault();
      if (event.repeat) return;
      if (document.querySelector('[role$="dialog"][data-state="open"]')) return;
      saveRef.current();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
