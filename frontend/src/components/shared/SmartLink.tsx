import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

import { filled } from "@/lib/content";
import { cn } from "@/lib/utils";

const isExternal = (href: string) => /^https?:\/\//i.test(href);

/**
 * Lien saisi dans le back-office : page du site (« /formations », navigation sans rechargement) ou site
 * externe (nouvel onglet, sans transmettre l'origine).
 */
export function SmartLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  if (isExternal(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link to={href} className={className}>
      {children}
    </Link>
  );
}

const VARIANTS = {
  primary:
    "bg-brand-accent text-white hover:bg-brand-accent-strong focus-visible:ring-brand-accent shadow-[0_12px_30px_-12px_rgba(228,1,70,0.6)]",
  secondary:
    "bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-primary dark:bg-brand-green dark:text-primary-foreground",
  light:
    "bg-white text-primary hover:bg-brand-accent hover:text-white focus-visible:ring-brand-green",
  outline:
    "border-2 border-current bg-transparent hover:bg-primary hover:text-primary-foreground focus-visible:ring-primary",
} as const;

/** Bouton d'appel à l'action. Rien n'est affiché si le libellé ou le lien est vide. */
export function CtaButton({
  label,
  href,
  variant = "primary",
  className,
}: {
  label: string | undefined;
  href: string | undefined;
  variant?: keyof typeof VARIANTS;
  className?: string;
}) {
  if (!filled(label) || !filled(href)) return null;
  const Arrow = isExternal(href) ? ArrowUpRight : ArrowRight;
  return (
    <SmartLink
      href={href}
      className={cn(
        "group/cta inline-flex h-12 items-center justify-center gap-2 rounded-xl px-6 text-base font-bold transition duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
        VARIANTS[variant],
        className,
      )}
    >
      {label}
      <Arrow
        aria-hidden="true"
        className="size-5 transition-transform duration-300 group-hover/cta:translate-x-0.5"
        strokeWidth={2.5}
      />
    </SmartLink>
  );
}
