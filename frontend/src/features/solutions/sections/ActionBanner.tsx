import { useId } from "react";

import { Container } from "@/components/shared/layout";
import { CtaButton } from "@/components/shared/SmartLink";
import { filled, type Cta, type Heading } from "@/lib/content";

export type ActionContent = Heading & Cta & { imageUrl?: string | undefined };

/**
 * Nos solutions › « Passons à l'action » : bandeau arrondi sur photo assombrie, titre, texte et bouton
 * centrés. Sans photo, un dégradé sombre la remplace.
 */
export function ActionBanner({ action }: { action: ActionContent | undefined }) {
  const id = useId();
  if (!action || !filled(action.title)) return null;

  return (
    <section aria-labelledby={`${id}-titre`} className="pb-12 lg:pb-16">
      <Container>
        <div className="relative isolate overflow-hidden rounded-3xl bg-primary px-6 py-14 text-center text-white sm:px-12 lg:py-20">
          {filled(action.imageUrl) && (
            <img
              src={action.imageUrl}
              alt=""
              loading="lazy"
              className="absolute inset-0 -z-20 size-full object-cover"
            />
          )}
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black/65" />
          <h2
            id={`${id}-titre`}
            className="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl"
          >
            {action.title}
          </h2>
          {filled(action.description) && (
            <p className="mx-auto mt-4 max-w-2xl leading-7 text-white/90">{action.description}</p>
          )}
          <CtaButton
            label={action.ctaLabel}
            href={action.ctaUrl}
            className="mt-8 rounded-full px-7 uppercase tracking-wide"
          />
        </div>
      </Container>
    </section>
  );
}
