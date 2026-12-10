import { filled, type Heading } from "@/lib/content";
import { cn } from "@/lib/utils";

/**
 * Sur-titre, titre et introduction d'une section, tels que saisis dans le back-office.
 *  - `default` : sur-titre en petites capitales, titre moyen ;
 *  - `display` : sur-titre précédé d'un point rouge, grand titre (sections phares de l'accueil).
 */
export function SectionHeading({
  heading,
  id,
  align = "left",
  inverse = false,
  variant = "default",
  className,
  titleClassName,
  as: Title = "h2",
}: {
  heading: Heading | undefined;
  id?: string;
  align?: "left" | "center";
  inverse?: boolean;
  variant?: "default" | "display";
  className?: string;
  /** Ajuste le titre (taille…), par exemple un titre « display » plus petit. */
  titleClassName?: string;
  as?: "h1" | "h2" | "h3";
}) {
  if (!heading || !filled(heading.title)) return null;
  const display = variant === "display";
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      {filled(heading.eyebrow) &&
        (display ? (
          <p
            className={cn(
              "inline-flex items-center gap-3 font-heading text-base font-semibold text-brand-accent sm:text-lg",
              inverse && "text-brand-green",
            )}
          >
            <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full bg-current" />
            {heading.eyebrow}
          </p>
        ) : (
          <p className="text-xs font-bold uppercase tracking-wider text-brand-accent">
            {heading.eyebrow}
          </p>
        ))}
      <Title
        id={id}
        className={cn(
          display
            ? "mt-4 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl"
            : "mt-3 text-3xl font-extrabold leading-tight sm:text-4xl",
          inverse ? "text-primary-foreground" : "text-brand-blue dark:text-foreground",
          titleClassName,
        )}
      >
        {heading.title}
      </Title>
      {filled(heading.description) && (
        <p
          className={cn(
            "mt-5 text-lg leading-8",
            inverse ? "text-primary-foreground/75" : "text-muted-foreground",
          )}
        >
          {heading.description}
        </p>
      )}
    </div>
  );
}
