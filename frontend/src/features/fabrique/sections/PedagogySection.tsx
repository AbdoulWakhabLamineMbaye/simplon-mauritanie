import { Check } from "lucide-react";
import { type KeyboardEvent, useId, useRef, useState } from "react";

import { AccentHeading } from "@/components/shared/AccentHeading";
import { Section } from "@/components/shared/layout";
import { MediaImage } from "@/components/shared/MediaImage";
import { filled, type Card, type Heading } from "@/lib/content";
import { cn } from "@/lib/utils";

/** Carte de « Notre pédagogie » : elle peut avoir sa propre image. */
export type PedagogyItem = Card & { imageUrl?: string | undefined };

export type PedagogyContent = Heading & { imageUrl?: string | undefined; items?: PedagogyItem[] };

/**
 * La Fabrique › « Notre pédagogie » : une pastille par carte du back-office ; la pastille choisie affiche son
 * image (sinon l'image par défaut de la section), son titre et son texte. Onglets accessibles (flèches,
 * Début, Fin).
 */
export function PedagogySection({ pedagogy }: { pedagogy: PedagogyContent | undefined }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const items = (pedagogy?.items ?? []).filter((item) => filled(item.title));
  if (!pedagogy || !filled(pedagogy.title)) return null;
  const current = items[Math.min(active, items.length - 1)];

  const onKeyDown = (event: KeyboardEvent) => {
    const last = items.length - 1;
    const next =
      event.key === "ArrowRight"
        ? (active + 1) % items.length
        : event.key === "ArrowLeft"
          ? (active - 1 + items.length) % items.length
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? last
              : null;
    if (next === null) return;
    event.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <Section labelledBy={`${id}-titre`} className="py-10 lg:py-14">
      <AccentHeading heading={pedagogy} id={`${id}-titre`} align="center" />

      {current && (
        <>
          <div
            role="tablist"
            aria-label={pedagogy.title}
            onKeyDown={onKeyDown}
            className="mt-8 flex flex-wrap justify-center gap-3"
          >
            {items.map((item, index) => {
              const selected = item === current;
              return (
                <button
                  key={`${item.title}-${index}`}
                  ref={(element) => {
                    tabs.current[index] = element;
                  }}
                  type="button"
                  role="tab"
                  id={`${id}-onglet-${index}`}
                  aria-selected={selected}
                  aria-controls={`${id}-panneau`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(index)}
                  className={cn(
                    "inline-flex items-center gap-2.5 rounded-full py-2 pl-2 pr-5 text-sm font-semibold ring-1 transition duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent sm:text-base",
                    selected
                      ? "bg-brand-accent text-white shadow-[0_12px_30px_-12px_rgba(228,1,70,0.6)] ring-brand-accent"
                      : "bg-card text-primary ring-border hover:ring-brand-accent dark:text-foreground",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex size-6 items-center justify-center rounded-full",
                      selected
                        ? "bg-white text-brand-accent"
                        : "bg-brand-accent-soft text-brand-accent",
                    )}
                  >
                    <Check className="size-3.5" strokeWidth={3} />
                  </span>
                  {item.title}
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            id={`${id}-panneau`}
            aria-labelledby={`${id}-onglet-${items.indexOf(current)}`}
            className="mt-8 grid items-center gap-8 rounded-[2rem] bg-ice p-5 sm:p-8 lg:grid-cols-2 lg:gap-14 lg:p-10 dark:bg-card"
          >
            <div className="overflow-hidden rounded-3xl bg-white p-4 shadow-[0_20px_50px_-30px_rgba(0,0,0,0.45)]">
              <MediaImage
                key={`${items.indexOf(current)}-${current.imageUrl ?? ""}`}
                src={filled(current.imageUrl) ? current.imageUrl : pedagogy.imageUrl}
                alt=""
                className="aspect-[4/3] w-full rounded-2xl object-contain"
              />
            </div>
            <div key={current.title} className="motion-safe:animate-[reveal_500ms_ease-out_both]">
              <h3 className="text-2xl font-bold text-brand-blue sm:text-3xl dark:text-foreground">
                {current.title}
              </h3>
              {filled(current.text) && (
                <p className="mt-4 max-w-md text-lg leading-8 text-muted-foreground">
                  {current.text}
                </p>
              )}
            </div>
          </div>
        </>
      )}
    </Section>
  );
}
