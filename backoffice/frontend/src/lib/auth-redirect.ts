/**
 * Page interne à rouvrir après connexion (ou directement si la session est déjà valide).
 * Seuls les chemins internes sont acceptés : un lien externe ne peut pas servir de redirection,
 * et `/connexion` elle-même retombe sur le tableau de bord pour éviter une boucle.
 */
export function safeInternalPath(redirect: string | undefined): string {
  if (
    !redirect?.startsWith("/") ||
    redirect.startsWith("//") ||
    redirect === "/connexion" ||
    redirect.startsWith("/connexion?") ||
    redirect.startsWith("/connexion/") ||
    redirect.startsWith("/connexion#")
  ) {
    return "/";
  }
  return redirect;
}
