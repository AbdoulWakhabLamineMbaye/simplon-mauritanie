import { queryOptions, useQuery } from "@tanstack/react-query";

import { authApi } from "@/lib/api/endpoints";
import type { Permission, Role, SessionUser } from "@/lib/api/types";
import { queryKeys } from "@/lib/query-keys";

export type SessionData = Awaited<ReturnType<typeof authApi.session>>;

/** Session en cours, partagée par toutes les pages (mise en cache par TanStack Query). */
export const sessionQuery = queryOptions({
  queryKey: queryKeys.session.current(),
  queryFn: authApi.session,
  staleTime: 60_000,
  retry: false,
});

/** Utilisateur connecté. À n'utiliser que sous la route protégée `_app`, qui garantit la session. */
export function useCurrentUser(): SessionUser {
  const { data } = useQuery(sessionQuery);
  if (!data?.user) throw new Error("useCurrentUser appelé hors de l'espace connecté");
  return data.user;
}

/** Le serveur vérifie toujours les droits ; ceci ne sert qu'à masquer ce que l'utilisateur ne peut pas faire. */
export function hasPermission(
  user: SessionUser | null | undefined,
  permission: Permission,
): boolean {
  return Boolean(user?.permissions.includes(permission));
}

export function useCan(permission: Permission): boolean {
  return hasPermission(useCurrentUser(), permission);
}

export const ROLE_LABELS: Record<Role, string> = {
  super_admin: "Super administrateur",
  admin: "Administrateur",
  editor: "Éditeur",
};

export const displayName = (user: { firstName: string; lastName: string; email: string }) =>
  `${user.firstName} ${user.lastName}`.trim() || user.email;
