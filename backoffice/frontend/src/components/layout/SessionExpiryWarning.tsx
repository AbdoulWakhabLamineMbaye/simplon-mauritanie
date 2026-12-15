import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Loader2, Timer } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { errorMessage } from "@/lib/api/client";
import { authApi } from "@/lib/api/endpoints";
import { formatCountdown, linkExpiry } from "@/lib/link-expiry";
import { sessionQuery } from "@/lib/session";

/**
 * Avertissement avant l'expiration de la session (espace connecté) : à partir de 5 minutes,
 * un compte à rebours s'affiche et la reconnexion par mot de passe se fait dans une fenêtre
 * par-dessus la page — la saisie en cours, elle, n'est jamais quittée ni réinitialisée.
 */
export function SessionExpiryWarning() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { data } = useQuery(sessionQuery);
  const expiresAt = data?.expiresAt ?? undefined;
  const [nowMs, setNowMs] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const reconnectButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!expiresAt) return;
    const timer = setInterval(() => setNowMs(Date.now()), 1_000);
    return () => clearInterval(timer);
  }, [expiresAt]);

  const refresh = useMutation({
    mutationFn: (value: string) => authApi.refreshSession(value),
    onSuccess: ({ expiresAt: newExpiry }) => {
      queryClient.setQueryData(sessionQuery.queryKey, (old) =>
        old ? { ...old, expiresAt: newExpiry } : old,
      );
      setOpen(false);
      setPassword("");
      setError(null);
      toast.success("Session prolongée.");
    },
    onError: (cause) => setError(errorMessage(cause)),
  });

  const expiry = linkExpiry(expiresAt, nowMs ?? Date.now());
  if (expiry.remainingMs === null || (!expiry.expiringSoon && !expiry.expired)) return null;

  async function reconnect() {
    if (expiry.expired) {
      // Sans cela, /connexion lit encore l'ancienne session en cache et renvoie aussitôt ici.
      queryClient.setQueryData(sessionQuery.queryKey, {
        user: null,
        expiresAt: null,
        googleLoginEnabled: false,
      });
      await navigate({
        to: "/connexion",
        search: {
          redirect: `${window.location.pathname}${window.location.search}`,
          expired: true,
        },
      });
      return;
    }
    setError(null);
    setOpen(true);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    refresh.mutate(password);
  }

  return (
    <>
      <div
        role="alert"
        className={`flex flex-wrap items-center justify-center gap-x-3 gap-y-2 border-b px-4 py-3 lg:px-8 ${
          expiry.expired
            ? "border-destructive/30 bg-destructive/10 text-destructive"
            : "border-chart-4/40 bg-chart-4/15 text-foreground"
        }`}
      >
        <span className="flex items-center gap-2 text-sm font-medium">
          <Timer aria-hidden="true" className="size-4 shrink-0" />
          {expiry.expired ? (
            "Votre session a expiré."
          ) : (
            <>
              Votre session expire dans{" "}
              <span aria-hidden="true" className="font-bold tabular-nums">
                {formatCountdown(expiry.remainingMs)}
              </span>
              <span className="sr-only">moins de 5 minutes</span>. Reconnectez-vous pour continuer
              sans perdre votre saisie en cours.
            </>
          )}
        </span>
        <Button ref={reconnectButton} type="button" size="sm" onClick={() => void reconnect()}>
          Se reconnecter
        </Button>
      </div>

      <Dialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) {
            setPassword("");
            setError(null);
          }
        }}
      >
        <DialogContent
          onCloseAutoFocus={(event) => {
            // Ouverte sans DialogTrigger : Radix ne sait pas où rendre le focus.
            if (!reconnectButton.current) return;
            event.preventDefault();
            reconnectButton.current.focus();
          }}
        >
          <DialogHeader>
            <DialogTitle>Se reconnecter</DialogTitle>
            <DialogDescription>
              Votre page et votre saisie en cours restent telles quelles : confirmez votre mot de
              passe pour prolonger votre session. Si vous vous connectez habituellement avec Google,
              utilisez le mot de passe de votre compte back-office (défini à l’activation).
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="session-refresh-password">Mot de passe</Label>
              <Input
                id="session-refresh-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                aria-invalid={Boolean(error) || undefined}
              />
              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}
            </div>
            <Button type="submit" disabled={refresh.isPending} className="w-full">
              {refresh.isPending && <Loader2 className="size-4 animate-spin" />}
              Prolonger la session
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
