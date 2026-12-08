import { Link } from "@tanstack/react-router";
import { useId } from "react";

import { AccentHeading } from "@/components/shared/AccentHeading";
import { Container } from "@/components/shared/layout";
import { MediaImage } from "@/components/shared/MediaImage";
import { filled, type Figure, type Heading } from "@/lib/content";

import { gaugeWidth } from "../figures";

const BUTTON =
  "inline-flex h-11 items-center justify-center rounded-full bg-brand-accent px-6 text-sm font-bold text-white shadow-[0_12px_26px_-12px_rgba(228,1,70,0.7)] transition duration-300 hover:-translate-y-0.5 hover:bg-brand-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2";

/**
 * La Fabrique › « Notre Fabrique » : photo des locaux (image de « Notre histoire »), en-tête de la section
 * « Nous rejoindre », jauges (chiffres en pourcentage au-delà des cartes de « Nos chiffres »), puis les
 * liens vers les offres d'emploi et la candidature spontanée.
 */
export function JoinSection({
  join,
  imageUrl,
  gauges,
}: {
  join: Heading | undefined;
  imageUrl?: string | undefined;
  gauges: Figure[];
}) {
  const id = useId();
  if (!join || !filled(join.title)) return null;
  const bars = gauges.filter((figure) => gaugeWidth(figure) !== null);

  return (
    <section aria-labelledby={`${id}-titre`} className="relative isolate overflow-hidden">
      <Container>
        <div className="relative isolate grid items-center gap-10 overflow-hidden rounded-[2rem] bg-ice p-5 sm:p-10 lg:grid-cols-2 lg:gap-16 dark:bg-card">
          <JoinWaves />
          <MediaImage
            src={imageUrl}
            alt=""
            className="aspect-[4/3] w-full rounded-2xl shadow-[0_24px_50px_-30px_rgba(0,0,0,0.5)]"
          />
          <div>
            <AccentHeading heading={join} id={`${id}-titre`} />
            {bars.length > 0 && (
              <ul className="mt-8 space-y-5 rounded-2xl bg-card p-6 shadow-[0_18px_40px_-30px_rgba(0,0,0,0.45)] ring-1 ring-border/60 dark:bg-background">
                {bars.map((figure, index) => (
                  <li key={`${figure.label}-${index}`}>
                    <div className="flex items-baseline justify-between gap-4 text-sm font-semibold text-primary dark:text-foreground">
                      <span>{figure.label}</span>
                      <span>
                        {figure.value}
                        {figure.suffix}
                      </span>
                    </div>
                    <div aria-hidden="true" className="mt-2 h-2 rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-brand-accent"
                        style={{ width: `${gaugeWidth(figure)}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/la-fabrique/offres" className={BUTTON}>
                Offres en cours
              </Link>
              <Link to="/la-fabrique/candidature-spontanee" className={BUTTON}>
                Nous rejoindre
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

/** Courbe bleue en haut à droite, comme sur la maquette (ici en vert d'eau, couleur de la charte). */
function JoinWaves() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 160"
      fill="none"
      className="pointer-events-none absolute -right-6 -top-4 -z-10 hidden h-40 w-52 text-brand-green lg:block"
    >
      <path
        d="M10 20C60 0 120 10 150 50C170 80 185 120 200 150"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M0 70C40 40 100 40 130 70C150 90 165 110 200 130"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.6"
      />
    </svg>
  );
}
