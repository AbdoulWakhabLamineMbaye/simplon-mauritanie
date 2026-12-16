import { useRouter, type ErrorComponentProps } from "@tanstack/react-router";

import { ErrorState } from "@/components/shared/ui-kit";
import { errorMessage } from "@/lib/api/client";

/**
 * Écran d'erreur d'une route (`errorComponent`) : là où un écran blanc s'affichait quand
 * son rendu ou son chargement levait une exception. Déclaré sur chaque route, il se rend
 * à la place du seul écran fautif — la coquille parente reste montée.
 * « Réessayer » réinitialise la frontière et invalide le routeur, ce qui rejoue le rendu
 * comme les loaders. Le message suit la règle générale : message de l'API s'il y en a un,
 * jamais le détail technique d'une erreur inattendue.
 */
export function RouteError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  const retry = () => {
    reset();
    void router.invalidate();
  };

  return (
    <div className="grid min-h-[60vh] place-items-center">
      <ErrorState message={errorMessage(error)} onRetry={retry} />
    </div>
  );
}
