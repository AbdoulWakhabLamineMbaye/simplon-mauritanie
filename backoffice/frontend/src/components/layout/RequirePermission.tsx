import { Link } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import type { Permission } from "@/lib/api/types";
import { useCan } from "@/lib/session";

/** Affiche l'écran seulement si le rôle le permet. Le serveur refuse de toute façon les requêtes interdites. */
export function RequirePermission({
  permission,
  children,
}: {
  permission: Permission;
  children: ReactNode;
}) {
  const allowed = useCan(permission);
  if (allowed) return <>{children}</>;
  return (
    <div className="mx-auto max-w-md py-20 text-center">
      <ShieldAlert aria-hidden="true" className="mx-auto size-12 text-brand-accent" />
      <h1 className="mt-4 text-2xl font-bold">Accès réservé</h1>
      <p className="mt-2 text-muted-foreground">
        Votre rôle ne donne pas accès à cette rubrique. Adressez-vous à un administrateur.
      </p>
      <Button asChild className="mt-6">
        <Link to="/">Retour au tableau de bord</Link>
      </Button>
    </div>
  );
}
