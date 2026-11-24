import { SimplonLogo } from "@/components/layout/SimplonLogo";
import { filled } from "@/lib/content";
import { useSiteSettings } from "@/lib/site-settings";
import { cn } from "@/lib/utils";

/**
 * Logo du site : celui envoyé dans le back-office (Paramètres › Identité), sinon le logo officiel de la
 * charte. `inverse` : version pour fond sombre (le logo s'adapte aussi seul au thème sombre).
 */
export function BrandLogo({
  inverse = false,
  className,
}: {
  inverse?: boolean;
  className?: string;
}) {
  const { identity } = useSiteSettings();
  const logo = inverse ? identity.logoInverseUrl || identity.logoUrl : identity.logoUrl;

  if (filled(logo)) {
    return <img src={logo} alt={identity.siteName} className={cn("h-10 w-auto", className)} />;
  }

  if (inverse) {
    return <SimplonLogo variant="white" title={identity.siteName} className={className} />;
  }
  return (
    <>
      <SimplonLogo title={identity.siteName} className={cn("dark:hidden", className)} />
      <SimplonLogo
        variant="white"
        title={identity.siteName}
        className={cn("hidden dark:block", className)}
      />
    </>
  );
}
