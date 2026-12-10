import { useEffect, useRef, useState } from "react";

import { Icon } from "@/components/shared/Icon";
import { Reveal } from "@/components/shared/Reveal";
import { SmartLink } from "@/components/shared/SmartLink";
import type { Card, Figure, Step } from "@/lib/content";
import { filled } from "@/lib/content";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Nombre qui compte jusqu'à sa valeur quand il apparaît (valeur finale rendue dès le serveur). */
export function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const element = ref.current;
    if (!element || value === 0 || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / 1400);
        setDisplay(Math.round(value * (1 - (1 - progress) ** 3)));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      setDisplay(0);
      frame = requestAnimationFrame(tick);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return <span ref={ref}>{formatNumber(display)}</span>;
}

/** Mosaïque de chiffres clés. */
export function StatsGrid({
  figures,
  inverse = false,
}: {
  figures: Figure[] | undefined;
  inverse?: boolean;
}) {
  if (!figures?.length) return null;
  return (
    <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {figures.map((figure, index) => (
        <Reveal key={index} delay={index * 80}>
          <div
            className={cn(
              "h-full rounded-3xl p-7",
              inverse
                ? "bg-white/10 text-primary-foreground"
                : "border border-border bg-card shadow-sm",
            )}
          >
            <Icon
              name={figure.icon}
              className={cn("size-8", inverse ? "text-brand-green" : "text-brand-accent")}
            />
            <dd
              className={cn(
                "mt-5 font-heading text-4xl font-extrabold",
                !inverse && "text-primary dark:text-foreground",
              )}
            >
              <CountUp value={figure.value} />
              {figure.suffix}
            </dd>
            <dt
              className={cn(
                "mt-2 text-sm font-medium",
                inverse ? "text-primary-foreground/75" : "text-muted-foreground",
              )}
            >
              {figure.label}
            </dt>
          </div>
        </Reveal>
      ))}
    </dl>
  );
}

/** Cartes à icône (valeurs, services, engagements…). */
export function CardGrid({
  cards,
  columns = 3,
}: {
  cards: Card[] | undefined;
  columns?: 2 | 3 | 4;
}) {
  if (!cards?.length) return null;
  const grid = {
    2: "md:grid-cols-2",
    3: "md:grid-cols-2 lg:grid-cols-3",
    4: "md:grid-cols-2 lg:grid-cols-4",
  }[columns];
  return (
    <div className={cn("grid gap-6", grid)}>
      {cards.map((card, index) => (
        <Reveal key={index} delay={index * 80}>
          <article className="group h-full rounded-3xl border border-border bg-card p-7 transition duration-300 hover:-translate-y-1 hover:border-brand-accent hover:shadow-[0_24px_50px_-24px_rgba(0,0,0,0.3)]">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-brand-green-soft text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-brand-green dark:bg-primary/30 dark:text-brand-green">
              <Icon name={card.icon} className="size-7" />
            </span>
            <h3 className="mt-6 text-xl font-bold text-brand-blue dark:text-foreground">
              {card.title}
            </h3>
            {filled(card.text) && (
              <p className="mt-3 leading-7 text-muted-foreground">{card.text}</p>
            )}
            {filled(card.linkUrl) && (
              <SmartLink
                href={card.linkUrl}
                className="mt-5 inline-flex font-bold text-brand-accent underline-offset-4 hover:underline"
              >
                En savoir plus
              </SmartLink>
            )}
          </article>
        </Reveal>
      ))}
    </div>
  );
}

/** Étapes numérotées (recrutement, candidature…). */
export function StepsList({
  steps,
  inverse = false,
}: {
  steps: Step[] | undefined;
  inverse?: boolean;
}) {
  if (!steps?.length) return null;
  return (
    <ol className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {steps.map((step, index) => (
        <Reveal key={index} delay={index * 80}>
          <li
            className={cn(
              "relative h-full rounded-3xl p-7",
              inverse ? "bg-white/10" : "border border-border bg-card",
            )}
          >
            <span
              aria-hidden="true"
              className="flex size-12 items-center justify-center rounded-full bg-brand-accent font-heading text-lg font-extrabold text-white"
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <h3
              className={cn(
                "mt-5 text-lg font-bold",
                inverse ? "text-primary-foreground" : "text-brand-blue dark:text-foreground",
              )}
            >
              {step.title}
            </h3>
            {filled(step.text) && (
              <p
                className={cn(
                  "mt-2 leading-7",
                  inverse ? "text-primary-foreground/75" : "text-muted-foreground",
                )}
              >
                {step.text}
              </p>
            )}
          </li>
        </Reveal>
      ))}
    </ol>
  );
}

/** Message affiché quand une liste est vide (rien de publié pour l'instant). */
export function EmptyState({ title, text }: { title: string; text?: string }) {
  return (
    <div className="rounded-3xl border border-dashed border-border bg-card px-6 py-14 text-center">
      <p className="text-lg font-bold text-primary dark:text-foreground">{title}</p>
      {text && <p className="mx-auto mt-2 max-w-md text-muted-foreground">{text}</p>}
    </div>
  );
}
