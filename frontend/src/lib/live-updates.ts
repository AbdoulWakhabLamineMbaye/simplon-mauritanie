import { useRouter } from "@tanstack/react-router";
import { useEffect } from "react";

import { API_BASE_URL } from "@/lib/api/client";

/**
 * Garde le site à jour sans rechargement : l'API signale chaque publication faite dans le back-office
 * (Server-Sent Events) et les données de la page sont relues (les chargeurs des routes sont rejoués).
 */
export function useLiveContentUpdates() {
  const router = useRouter();

  useEffect(() => {
    if (typeof EventSource === "undefined") return;

    let source: EventSource | null = null;
    let missedUpdates = false;
    let timer: number | undefined;
    // Plusieurs modifications rapprochées ne déclenchent qu'une relecture.
    const refresh = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void router.invalidate(), 500);
    };

    const connect = () => {
      if (source) return;
      source = new EventSource(`${API_BASE_URL}/api/v1/content-updates`);
      source.addEventListener("content-changed", refresh);
      // Le navigateur se reconnecte seul ; ce qui a changé pendant la coupure est relu à la reprise.
      source.onerror = () => {
        missedUpdates = true;
      };
      source.onopen = () => {
        if (missedUpdates) refresh();
        missedUpdates = false;
      };
    };

    // Un onglet en arrière-plan libère sa connexion : le navigateur n'en autorise que quelques-unes par site.
    const onVisibilityChange = () => {
      if (document.hidden) {
        source?.close();
        source = null;
        missedUpdates = true;
      } else {
        connect();
      }
    };

    if (!document.hidden) connect();
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      source?.close();
    };
  }, [router]);
}
