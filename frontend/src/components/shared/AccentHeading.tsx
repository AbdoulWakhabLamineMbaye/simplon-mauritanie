import { filled, type Heading } from "@/lib/content";
import { cn } from "@/lib/utils";

/**
 * En-tête de section des maquettes (La Fabrique, Partenariats…) : sur-titre rouge précédé d'un point, titre de taille
 * moyenne, introduction facultative. `underline` : petit trait rouge sous le titre (« Nos chiffres »).
 */
export function AccentHeading({
  heading,
  id,
  align = "left",
  underline = false,
  className,
  titleClassName,
}: {
  heading: Heading;
  id: string;
  align?: "left" | "center";
  underline?: boolean;
  className?: string;
  titleClassName?: string;
}) {
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      {filled(heading.eyebrow) && (
        <p className="inline-flex items-center gap-2.5 font-heading text-sm font-semibold text-brand-accent sm:text-base">
          <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-current" />
          {heading.eyebrow}
        </p>
      )}
      <h2
        id={id}
        className={cn(
          "mt-3 text-3xl font-extrabold leading-tight tracking-tight text-brand-blue sm:text-4xl lg:text-[2.75rem] dark:text-foreground",
          underline &&
            "after:mt-3 after:block after:h-1 after:w-14 after:rounded-full after:bg-brand-accent",
          titleClassName,
        )}
      >
        {heading.title}
      </h2>
      {filled(heading.description) && (
        <p className="mt-5 text-lg leading-8 text-muted-foreground">{heading.description}</p>
      )}
    </div>
  );
}
