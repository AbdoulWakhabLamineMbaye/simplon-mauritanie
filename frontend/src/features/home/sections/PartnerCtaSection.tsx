import { Section } from "@/components/shared/layout";
import { CtaButton } from "@/components/shared/SmartLink";
import type { PublicPage } from "@/lib/api/types";
import { filled, sectionOf, type Cta, type Heading } from "@/lib/content";

/** Accueil › encart rouge « Devenir partenaire » (Pages › Accueil › Appel aux partenaires). */
export function PartnerCtaSection({ page }: { page: PublicPage | null }) {
  const partnerCta = sectionOf<Heading & Cta & { imageUrl?: string }>(page, "partnerCta");
  if (!partnerCta) return null;
  return (
    <Section>
      <div className="relative isolate overflow-hidden rounded-[2rem] bg-brand-accent px-8 py-14 text-white sm:px-14">
        {filled(partnerCta.imageUrl) && (
          <img
            src={partnerCta.imageUrl}
            alt=""
            className="absolute inset-0 -z-10 size-full object-cover opacity-20"
          />
        )}
        <div className="max-w-2xl">
          {filled(partnerCta.eyebrow) && (
            <p className="text-xs font-bold uppercase tracking-wider text-white/80">
              {partnerCta.eyebrow}
            </p>
          )}
          <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">{partnerCta.title}</h2>
          {filled(partnerCta.description) && (
            <p className="mt-4 text-lg leading-8 text-white/85">{partnerCta.description}</p>
          )}
          <CtaButton
            label={partnerCta.ctaLabel}
            href={partnerCta.ctaUrl}
            variant="light"
            className="mt-8"
          />
        </div>
      </div>
    </Section>
  );
}
