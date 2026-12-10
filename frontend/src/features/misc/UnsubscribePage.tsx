import { Link } from "@tanstack/react-router";
import { CheckCircle2, Loader2, MailX } from "lucide-react";
import { useState } from "react";

import { SiteLayout } from "@/components/layout/SiteLayout";
import { Container } from "@/components/shared/layout";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/api/client";
import { unsubscribeFromNewsletter } from "@/lib/api/public";

/** Désinscription depuis le lien reçu par e-mail : une confirmation explicite évite les désinscriptions par erreur. */
export function UnsubscribePage({ token }: { token: string | undefined }) {
  const [state, setState] = useState<"idle" | "sending" | "done" | { error: string }>("idle");

  async function confirm() {
    if (!token) return;
    setState("sending");
    try {
      await unsubscribeFromNewsletter(token);
      setState("done");
    } catch (cause) {
      setState({ error: errorMessage(cause) });
    }
  }

  return (
    <SiteLayout contactCta={false}>
      <Container className="max-w-xl py-24 text-center">
        {state === "done" ? (
          <>
            <CheckCircle2 aria-hidden="true" className="mx-auto size-14 text-success" />
            <h1 className="mt-6 text-3xl font-extrabold text-brand-blue dark:text-foreground">
              Vous êtes désinscrit·e
            </h1>
            <p className="mt-4 text-muted-foreground">
              Vous ne recevrez plus notre newsletter. Vous pouvez vous réinscrire à tout moment.
            </p>
          </>
        ) : (
          <>
            <MailX aria-hidden="true" className="mx-auto size-14 text-brand-accent" />
            <h1 className="mt-6 text-3xl font-extrabold text-brand-blue dark:text-foreground">
              Se désinscrire de la newsletter
            </h1>
            {token ? (
              <>
                <p className="mt-4 text-muted-foreground">
                  Confirmez-vous ne plus vouloir recevoir notre newsletter ?
                </p>
                <Button
                  className="mt-8 h-12 rounded-xl px-8"
                  disabled={state === "sending"}
                  onClick={() => void confirm()}
                >
                  {state === "sending" && (
                    <Loader2 aria-hidden="true" className="size-5 animate-spin" />
                  )}
                  Confirmer la désinscription
                </Button>
                {typeof state === "object" && (
                  <p role="alert" className="mt-4 text-sm font-medium text-destructive">
                    {state.error}
                  </p>
                )}
              </>
            ) : (
              <p className="mt-4 text-muted-foreground">
                Ce lien est incomplet. Utilisez le lien reçu dans votre e-mail.
              </p>
            )}
          </>
        )}
        <Link
          to="/"
          className="mt-10 inline-flex font-bold text-primary underline-offset-4 hover:underline dark:text-brand-green"
        >
          Retour à l’accueil
        </Link>
      </Container>
    </SiteLayout>
  );
}
