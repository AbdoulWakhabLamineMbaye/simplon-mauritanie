import { onlineManager } from "@tanstack/react-query";
import { WifiOff } from "lucide-react";
import { useSyncExternalStore } from "react";

/**
 * Bandeau passif hors ligne. TanStack Query met les requêtes en pause sans réseau
 * (`onlineManager`) et les relance au retour (`refetchOnReconnect`) : aucun
 * écouteur `online` ni bouton de nouvelle tentative n'a de travail à faire ici.
 */
export function ConnectionBanner() {
  const online = useSyncExternalStore(
    (onStoreChange) => onlineManager.subscribe(onStoreChange),
    () => onlineManager.isOnline(),
    () => true,
  );

  if (online) return null;

  return (
    <div
      role="alert"
      className="sticky top-0 z-50 flex items-center justify-center bg-destructive px-4 py-2 text-destructive-foreground"
    >
      <span className="flex items-center gap-2 text-sm font-medium">
        <WifiOff className="size-4" aria-hidden="true" />
        Hors ligne — les requêtes reprendront au retour du réseau.
      </span>
    </div>
  );
}
