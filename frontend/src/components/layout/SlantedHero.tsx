import { Link, type LinkProps } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";

import { Container } from "@/components/shared/layout";

/**
 * Bandeau rouge des pages intérieures (maquettes Simplon Sénégal : Rentrées, fiche formation…) : pastille
 * (« Simplon Mauritanie » par défaut), grand titre <h1>, bord bas incliné et cercle en pointillés en décor.
 * `back` : lien de retour facultatif au-dessus de la pastille ; `children` : contenu sous le titre (résumé,
 * informations clés…).
 */
export function SlantedHero({
  title,
  badge,
  back,
  children,
}: {
  title: string;
  badge?: string | undefined;
  back?: { to: NonNullable<LinkProps["to"]>; label: string } | undefined;
  children?: ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-brand-accent pb-20 text-white [clip-path:polygon(0_0,100%_0,100%_78%,0_100%)] lg:pb-28">
      <div
        aria-hidden="true"
        className="absolute -right-24 top-6 -z-10 size-[26rem] rounded-full border-2 border-dashed border-white/25"
      />
      <div
        aria-hidden="true"
        className="absolute -left-24 -top-24 -z-10 size-80 rounded-full bg-white/10 blur-3xl"
      />
      <Container className="pt-10 lg:pt-14">
        {back && (
          <Link
            to={back.to}
            className="mb-8 flex w-fit items-center gap-1 rounded-full text-sm font-semibold text-white/80 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ChevronLeft aria-hidden="true" className="size-4" /> {back.label}
          </Link>
        )}
        <p className="flex w-fit items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold uppercase tracking-wider ring-1 ring-white/25">
          <span aria-hidden="true" className="size-2 rounded-full bg-white" />
          {badge || "Simplon Mauritanie"}
        </p>
        <h1 className="mt-5 max-w-4xl text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        {children}
      </Container>
    </section>
  );
}
