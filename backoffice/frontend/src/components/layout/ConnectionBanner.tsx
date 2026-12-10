import { useQueryClient } from "@tanstack/react-query";
import { RefreshCw, WifiOff } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";

/** Bandeau affiché quand le navigateur est hors ligne ; la reconnexion relance les requêtes actives. */
export function ConnectionBanner() {
  const queryClient = useQueryClient();
  const [online, setOnline] = useState(() => navigator.onLine);
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    const reconnect = () => {
      update();
      void queryClient.refetchQueries({ type: "active" });
    };
    window.addEventListener("online", reconnect);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", reconnect);
      window.removeEventListener("offline", update);
    };
  }, [queryClient]);

  if (online) return null;

  async function retry() {
    setRetrying(true);
    try {
      await queryClient.refetchQueries({ type: "active" });
    } finally {
      setRetrying(false);
      setOnline(navigator.onLine);
    }
  }

  return (
    <div
      role="alert"
      className="sticky top-0 z-50 flex flex-wrap items-center justify-center gap-3 bg-destructive px-4 py-2 text-destructive-foreground"
    >
      <span className="flex items-center gap-2 text-sm font-medium">
        <WifiOff className="size-4" aria-hidden="true" />
        Hors ligne — vérifiez votre connexion, puis réessayez.
      </span>
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() => void retry()}
        disabled={retrying}
        className="border-destructive-foreground/40 bg-transparent text-destructive-foreground hover:bg-destructive-foreground/10 hover:text-destructive-foreground"
      >
        <RefreshCw className={`size-4 ${retrying ? "animate-spin" : ""}`} aria-hidden="true" />
        Nouvelle tentative
      </Button>
    </div>
  );
}
