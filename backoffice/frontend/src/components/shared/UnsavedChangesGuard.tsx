import { useBlocker } from "@tanstack/react-router";
import { useEffect, useRef } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

/**
 * Demande confirmation avant de quitter une page dont la saisie n'est pas enregistrée :
 * navigation interne (liens, boutons, retour arrière) et fermeture/rechargement de l'onglet.
 * À monter dans les éditeurs avec `enabled` dès que l'état courant diffère de l'état enregistré.
 */
export function UnsavedChangesGuard({ enabled }: { enabled: boolean }) {
  const blocker = useBlocker({
    shouldBlockFn: () => enabled,
    // Le `beforeunload` est géré ci-dessous, pour tous les types d'historique du routeur.
    enableBeforeUnload: false,
    disabled: !enabled,
    withResolver: true,
  });

  // Fermeture ou rechargement de l'onglet : confirmation native du navigateur.
  useEffect(() => {
    if (!enabled) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [enabled]);
  // Distingue la fermeture par le bouton « Quitter » (qui doit naviguer) d'un abandon du dialogue (rester).
  const leavingRef = useRef(false);
  const blocked = blocker.status === "blocked";

  return (
    <AlertDialog
      open={blocked}
      onOpenChange={(open) => {
        if (!open && !leavingRef.current) blocker.reset?.();
        leavingRef.current = false;
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Modifications non enregistrées</AlertDialogTitle>
          <AlertDialogDescription>
            Si vous quittez cette page, les modifications en cours seront perdues. Enregistrez-les
            avant de partir pour les conserver.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => blocker.reset?.()}>
            Rester sur la page
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={() => {
              leavingRef.current = true;
              blocker.proceed?.();
            }}
          >
            Quitter sans enregistrer
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
