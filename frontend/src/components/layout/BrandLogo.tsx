import { SimplonLogo } from "@/components/layout/SimplonLogo";
import { filled } from "@/lib/content";
import { useSiteSettings } from "@/lib/site-settings";
import { cn } from "@/lib/utils";

/**
 * Logo du site : ceux envoyés dans le back-office (Paramètres › Identité : « Logo » et « Logo (fond
 * sombre) »), sinon le logo officiel de la charte.
 *  - `inverse` : toujours la version pour fond sombre (pied de page, panneaux rouges…) ;
 *  - sinon (en-tête…) : le logo normal en thème clair, la version pour fond sombre en thème sombre.
 */
export function BrandLogo({
  inverse = false,
  className,
}: {
  inverse?: boolean;
  className?: string;
}) {
  const { identity } = useSiteSettings();
  const light = filled(identity.logoUrl) ? identity.logoUrl : "";
  const dark = filled(identity.logoInverseUrl) ? identity.logoInverseUrl : light;

  const lightLogo = light ? (
    <img src={light} alt={identity.siteName} className={cn("h-10 w-auto", className)} />
  ) : (
    <SimplonLogo title={identity.siteName} className={className} />
  );
  const darkLogo = dark ? (
    <img src={dark} alt={identity.siteName} className={cn("h-10 w-auto", className)} />
  ) : (
    <SimplonLogo variant="white" title={identity.siteName} className={className} />
  );

  if (inverse) return darkLogo;
  // Une seule des deux versions est affichée (l'autre est masquée, aussi pour les lecteurs d'écran).
  return (
    <>
      <span className="contents dark:hidden">{lightLogo}</span>
      <span className="hidden dark:contents">{darkLogo}</span>
    </>
  );
}
