import { Pause, Play, Quote, Star } from "lucide-react";
import { type CSSProperties, useEffect, useId, useState } from "react";

import { AccentHeading } from "@/components/shared/AccentHeading";
import { Section } from "@/components/shared/layout";
import { MediaImage } from "@/components/shared/MediaImage";
import type { PublicPage, Testimonial } from "@/lib/api/types";
import { filled, sectionOf, type Heading } from "@/lib/content";
import { cn } from "@/lib/utils";

/** Nombre maximal de témoignages proposés. */
const MAX_TESTIMONIALS = 6;

/** Délai avant de passer au témoignage suivant. */
const SLIDE_DELAY_MS = 6000;

/**
 * Accueil › « Ils se sont engagés à nos côtés » (Pages › Accueil › Témoignages) : photo de la section à gauche,
 * témoignage choisi dans une carte rouge (citation, puis la personne), et les photos des personnes à droite
 * pour passer de l'un à l'autre. En diaporama : un nouveau témoignage toutes les 6 secondes, en boucle, en
 * pause sous la souris, au clavier ou avec le bouton pause (écrans tactiles), et jamais si l'utilisateur
 * réduit les animations.
 */
export function TestimonialsSection({
  page,
  testimonials,
}: {
  page: PublicPage | null;
  testimonials: Testimonial[];
}) {
  const heading = sectionOf<Heading & { imageUrl?: string | undefined }>(page, "testimonials");
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  // Bouton pause, comme la bannière : sur écran tactile, ni survol ni focus n'arrêtent le défilement.
  const [stopped, setStopped] = useState(false);
  const id = useId();
  const items = testimonials.slice(0, MAX_TESTIMONIALS);
  const count = items.length;

  useEffect(() => {
    if (count < 2 || paused || stopped) return;
    // Comme le reste du site : pas de défilement automatique si l'utilisateur réduit les animations.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(
      () => setActive((current) => (current + 1) % count),
      SLIDE_DELAY_MS,
    );
    return () => window.clearInterval(timer);
  }, [count, paused, stopped]);

  if (!heading || !filled(heading.title) || items.length === 0) return null;
  const current = items[Math.min(active, items.length - 1)]!;

  return (
    <Section tone="muted" labelledBy={`${id}-titre`} className="py-12 lg:py-16">
      <AccentHeading heading={heading} id={`${id}-titre`} align="center" underline />

      <div
        className="mt-10 grid items-center gap-8 lg:grid-cols-[1fr_1fr_auto] lg:gap-10"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <MediaImage
          src={filled(heading.imageUrl) ? heading.imageUrl : current.photoUrl}
          alt=""
          className="aspect-[4/3] w-full rounded-3xl shadow-[0_24px_50px_-30px_rgba(0,0,0,0.5)]"
        />

        <figure aria-live={paused || stopped ? "polite" : "off"} className="relative">
          <div
            key={current.id}
            className="relative rounded-3xl bg-brand-accent p-6 text-white shadow-[0_24px_50px_-24px_rgba(228,0,70,0.6)] motion-safe:animate-[reveal_500ms_ease-out_both] sm:p-8"
          >
            <div className="flex items-center justify-between">
              {/* Décor de la maquette, pas une note. */}
              <span aria-hidden="true" className="flex gap-1">
                {Array.from({ length: 5 }, (_, index) => (
                  <Star key={index} className="size-5 fill-amber-300 text-amber-300" />
                ))}
              </span>
              <Quote aria-hidden="true" className="size-8 fill-white/90 text-white/90" />
            </div>
            <blockquote className="mt-5 text-lg leading-8">« {current.quote} »</blockquote>
            {/* Pointe de la bulle, vers la personne. */}
            <span
              aria-hidden="true"
              className="absolute -bottom-2 left-10 size-5 rotate-45 bg-brand-accent"
            />
          </div>
          <figcaption className="mt-6 flex items-center gap-4">
            <MediaImage
              src={current.photoUrl}
              alt=""
              className="size-12 shrink-0 rounded-full ring-2 ring-brand-accent ring-offset-2"
            />
            <span>
              <span className="block font-bold text-primary dark:text-foreground">
                {current.fullName}
              </span>
              {filled(current.position) && (
                <span className="block text-sm text-muted-foreground">{current.position}</span>
              )}
            </span>
          </figcaption>
        </figure>

        {items.length > 1 && (
          <div className="flex flex-col items-center gap-4">
            <AvatarWheel items={items} active={items.indexOf(current)} onSelect={setActive} />
            <button
              type="button"
              onClick={() => setStopped((value) => !value)}
              aria-label={
                stopped
                  ? "Reprendre le défilement des témoignages"
                  : "Mettre le défilement des témoignages en pause"
              }
              className="flex size-9 items-center justify-center rounded-full text-muted-foreground ring-1 ring-border transition hover:text-brand-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent"
            >
              {stopped ? (
                <Play aria-hidden="true" className="size-4 fill-current" />
              ) : (
                <Pause aria-hidden="true" className="size-4 fill-current" />
              )}
            </button>
          </div>
        )}
      </div>
    </Section>
  );
}

/** Écart vertical entre deux photos de la roue (px). */
const WHEEL_STEP = 76;

/**
 * Photos des personnes en roue : celle du témoignage affiché au centre (plus grande, cerclée de rouge), la
 * précédente au-dessus et la suivante en dessous, sur un même axe. À chaque changement, toutes glissent
 * d'un cran et la boucle continue sans fin ; les autres attendent, invisibles, hors de la roue.
 * Sur mobile, la roue tourne à l'horizontale.
 */
function AvatarWheel({
  items,
  active,
  onSelect,
}: {
  items: Testimonial[];
  active: number;
  onSelect: (index: number) => void;
}) {
  const count = items.length;
  return (
    <ul
      aria-label="Choisir un témoignage"
      className="relative mx-auto h-24 w-72 lg:h-[19rem] lg:w-24"
    >
      {items.map((testimonial, index) => {
        // Position sur la roue, de -n/2 à n/2 autour du témoignage affiché (0).
        let offset = (index - active + count) % count;
        if (offset > count / 2) offset -= count;
        const selected = offset === 0;
        const visible = Math.abs(offset) <= 1;
        const shift = offset * WHEEL_STEP;
        return (
          <li
            key={testimonial.id}
            aria-hidden={visible ? undefined : true}
            // Taille fixe : sans elle, le navigateur ne laisse à la photo que la moitié de la colonne (ovale).
            className="absolute left-1/2 top-1/2 size-14 transition-all duration-700 ease-out motion-reduce:transition-none [--x:var(--shift)] [--y:0px] lg:[--x:0px] lg:[--y:var(--shift)]"
            style={
              {
                "--shift": `${shift}px`,
                transform: `translate(calc(-50% + var(--x)), calc(-50% + var(--y))) scale(${selected ? 1.15 : visible ? 0.9 : 0.5})`,
                opacity: visible ? 1 : 0,
                zIndex: selected ? 2 : 1,
              } as CSSProperties
            }
          >
            <button
              type="button"
              tabIndex={visible ? undefined : -1}
              aria-pressed={selected}
              aria-label={`Témoignage de ${testimonial.fullName}`}
              onClick={() => onSelect(index)}
              className={cn(
                "block size-14 rounded-full transition duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2",
                selected
                  ? "ring-2 ring-brand-accent ring-offset-2"
                  : "opacity-75 hover:opacity-100",
                !visible && "pointer-events-none",
              )}
            >
              <MediaImage
                src={testimonial.photoUrl}
                alt=""
                className="size-14 shrink-0 rounded-full"
              />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
