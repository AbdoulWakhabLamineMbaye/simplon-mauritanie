import { filled } from "@/lib/content";
import { useSiteSettings } from "@/lib/site-settings";
import { cn } from "@/lib/utils";

/**
 * Logo du site : celui envoyé dans le back-office (Paramètres › Identité), sinon le nom de la marque en texte,
 * dans la typographie de la charte. `inverse` : version pour fond sombre.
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

  const [brand = "Simplon", ...rest] = identity.siteName.split(" ");
  return (
    <span className={cn("inline-flex items-baseline gap-1.5 font-heading leading-none", className)}>
      <span
        className={cn(
          "text-2xl font-extrabold lowercase",
          inverse ? "text-white" : "text-primary dark:text-white",
        )}
      >
        {brand}
        <span className="text-brand-accent">.</span>
      </span>
      {rest.length > 0 && (
        <span
          className={cn(
            "text-lg font-semibold",
            inverse ? "text-brand-green" : "text-brand-accent dark:text-brand-green",
          )}
        >
          {rest.join(" ")}
        </span>
      )}
    </span>
  );
}
