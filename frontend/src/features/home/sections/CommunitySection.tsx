import { CircleCheck } from "lucide-react";
import { useId } from "react";

import { Section } from "@/components/shared/layout";
import { MediaImage } from "@/components/shared/MediaImage";
import { CtaButton } from "@/components/shared/SmartLink";
import type { PublicPage } from "@/lib/api/types";
import { filled, sectionOf, type Cta, type Heading } from "@/lib/content";

interface Ring {
  value: number;
  label: string;
  text?: string | undefined;
}

export type CommunityContent = Heading &
  Cta & {
    rings?: Ring[];
    quote?: string | undefined;
    imageUrl?: string | undefined;
    image2Url?: string | undefined;
    image3Url?: string | undefined;
    badge?: string | undefined;
  };

/**
 * Accueil › « Rejoignez la communauté » (Pages › Accueil › Rejoignez la communauté, clé « about ») : titre dans
 * un encadré rouge, texte, deux chiffres en anneau, citation et bouton ; trois photos et un badge à droite.
 */
export function CommunitySection({ page }: { page: PublicPage | null }) {
  const content = sectionOf<CommunityContent>(page, "about");
  const id = useId();
  if (!content || !filled(content.title)) return null;
  const rings = (content.rings ?? []).filter((ring) => filled(ring.label));

  return (
    <Section tone="muted" labelledBy={`${id}-titre`} className="py-12 lg:py-16">
      {/* Photos alignées en haut sur l'encadré rouge du titre. */}
      <div className="grid gap-12 lg:grid-cols-2 lg:items-start lg:gap-16">
        <div>
          <h2
            id={`${id}-titre`}
            className="rounded-2xl bg-brand-accent px-6 py-5 font-heading text-2xl font-extrabold leading-tight tracking-tight text-white shadow-[0_20px_40px_-24px_rgba(228,0,70,0.7)] sm:text-3xl lg:text-4xl"
          >
            {content.title}
          </h2>
          {filled(content.description) && (
            <p className="mt-5 leading-7 text-muted-foreground">{content.description}</p>
          )}
          {rings.length > 0 && (
            <ul className="mt-7 grid gap-6 sm:grid-cols-2">
              {rings.map((ring, index) => (
                <li key={`${ring.label}-${index}`} className="flex items-center gap-4">
                  <ProgressRing value={ring.value} />
                  <span>
                    <span className="block font-semibold text-primary dark:text-foreground">
                      {ring.label}
                    </span>
                    {filled(ring.text) && (
                      <span className="block text-sm text-muted-foreground">{ring.text}</span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {filled(content.quote) && (
            <blockquote className="mt-7 rounded-xl border-l-4 border-brand-accent bg-brand-accent-soft px-5 py-4 text-primary dark:bg-brand-accent/15 dark:text-foreground">
              « {content.quote} »
            </blockquote>
          )}
          <CtaButton
            label={content.ctaLabel}
            href={content.ctaUrl}
            className="mt-7 rounded-full px-7"
          />
        </div>

        <div className="relative grid grid-cols-2 gap-4">
          <MediaImage
            src={content.imageUrl}
            alt=""
            className="row-span-2 h-full min-h-72 w-full rounded-2xl shadow-[0_24px_50px_-30px_rgba(0,0,0,0.5)]"
          />
          <MediaImage src={content.image2Url} alt="" className="aspect-[4/3] w-full rounded-2xl" />
          <MediaImage src={content.image3Url} alt="" className="aspect-[4/3] w-full rounded-2xl" />
          {filled(content.badge) && (
            <p className="absolute left-1/2 top-1/2 flex max-w-60 -translate-x-1/2 -translate-y-1/2 items-center gap-3 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-white shadow-lg dark:bg-card">
              <CircleCheck aria-hidden="true" className="size-6 shrink-0 text-brand-green" />
              {content.badge}
            </p>
          )}
        </div>
      </div>
    </Section>
  );
}

/** Pourcentage dans un anneau rouge (lu « 95 % » par les lecteurs d'écran). */
function ProgressRing({ value }: { value: number }) {
  const percent = Math.max(0, Math.min(100, value));
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  return (
    <span className="relative flex size-16 shrink-0 items-center justify-center">
      <svg aria-hidden="true" viewBox="0 0 64 64" className="absolute inset-0 size-full -rotate-90">
        <circle cx="32" cy="32" r={radius} fill="none" strokeWidth="5" className="stroke-muted" />
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - percent / 100)}
          className="stroke-brand-accent"
        />
      </svg>
      <span className="text-sm font-bold text-primary dark:text-foreground">
        {percent}
        <span className="text-xs">%</span>
      </span>
    </span>
  );
}
