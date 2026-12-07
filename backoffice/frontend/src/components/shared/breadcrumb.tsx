import { Link, type LinkOptions } from "@tanstack/react-router";
import { ChevronRight, Home } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  /**
   * Construit avec linkOptions(...) pour garantir
   * la vérification des routes et des paramètres.
   * Absent : élément non cliquable.
   */
  link?: LinkOptions;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

export function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav aria-label="Fil d’Ariane">
      <ol className="flex flex-wrap items-center gap-2 text-sm">
        <li>
          <Link to="/" className="flex items-center text-muted-foreground hover:text-primary">
            <Home className="size-4" />
            <span className="sr-only">Tableau de bord</span>
          </Link>
        </li>

        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-2">
              <ChevronRight aria-hidden="true" className="size-4 text-muted-foreground" />

              {item.link && !isLast ? (
                <Link {...item.link} className="text-muted-foreground hover:text-primary">
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className={isLast ? "font-medium" : "text-muted-foreground"}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
