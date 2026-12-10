import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

import { Container } from "@/components/shared/layout";
import { MediaImage } from "@/components/shared/MediaImage";

/** En-tête des pages de détail (formation, projet, actualité, offre) : fil d'Ariane, titre, image. */
export function DetailHero({
  parent,
  title,
  eyebrow,
  subtitle,
  imageUrl,
  children,
}: {
  parent: { to: string; label: string };
  title: string;
  eyebrow?: string | undefined;
  subtitle?: string | undefined;
  imageUrl?: string | null | undefined;
  children?: ReactNode;
}) {
  return (
    <section className="bg-primary text-primary-foreground dark:bg-card">
      <Container className="grid items-center gap-10 py-14 lg:grid-cols-[1.2fr_0.8fr] lg:py-20">
        <div>
          <nav
            aria-label="Fil d’Ariane"
            className="flex items-center gap-1 text-sm text-primary-foreground/70"
          >
            <Link to="/" className="hover:text-brand-green">
              Accueil
            </Link>
            <ChevronRight aria-hidden="true" className="size-4" />
            <Link to={parent.to} className="hover:text-brand-green">
              {parent.label}
            </Link>
          </nav>
          {eyebrow && (
            <p className="mt-6 text-xs font-bold uppercase tracking-wider text-brand-green">
              {eyebrow}
            </p>
          )}
          <h1 className="mt-3 text-4xl font-extrabold leading-tight md:text-5xl">{title}</h1>
          {subtitle && (
            <p className="mt-5 max-w-2xl text-lg leading-8 text-primary-foreground/75">
              {subtitle}
            </p>
          )}
          {children}
        </div>
        <MediaImage
          src={imageUrl}
          alt=""
          eager
          className="aspect-[4/3] w-full rounded-[2rem] shadow-2xl"
        />
      </Container>
    </section>
  );
}

/** Page de détail introuvable (contenu dépublié, adresse erronée, API injoignable). */
export function MissingContent({
  parent,
  label,
}: {
  parent: { to: string; label: string };
  label: string;
}) {
  return (
    <Container className="py-24 text-center">
      <p className="text-xs font-bold uppercase tracking-wider text-brand-accent">Introuvable</p>
      <h1 className="mt-3 text-3xl font-extrabold text-brand-blue dark:text-foreground">{label}</h1>
      <p className="mx-auto mt-4 max-w-md text-muted-foreground">
        Ce contenu n’existe pas ou n’est plus publié.
      </p>
      <Link
        to={parent.to}
        className="mt-8 inline-flex h-12 items-center rounded-xl bg-primary px-6 font-bold text-primary-foreground"
      >
        {parent.label}
      </Link>
    </Container>
  );
}
