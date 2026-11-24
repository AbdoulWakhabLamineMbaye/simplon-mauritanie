import { filled, type Heading } from "@/lib/content";
import { cn } from "@/lib/utils";

/** Sur-titre, titre et introduction d'une section, tels que saisis dans le back-office. */
export function SectionHeading({
  heading,
  id,
  align = "left",
  inverse = false,
  className,
  as: Title = "h2",
}: {
  heading: Heading | undefined;
  id?: string;
  align?: "left" | "center";
  inverse?: boolean;
  className?: string;
  as?: "h1" | "h2" | "h3";
}) {
  if (!heading || !filled(heading.title)) return null;
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      {filled(heading.eyebrow) && (
        <p className="text-xs font-bold uppercase tracking-wider text-brand-accent">
          {heading.eyebrow}
        </p>
      )}
      <Title
        id={id}
        className={cn(
          "mt-3 text-3xl font-extrabold leading-tight sm:text-4xl",
          inverse ? "text-primary-foreground" : "text-primary dark:text-foreground",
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
