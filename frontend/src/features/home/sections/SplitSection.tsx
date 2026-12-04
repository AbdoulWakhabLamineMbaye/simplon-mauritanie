import type { ReactNode } from "react";

import { Section } from "@/components/shared/layout";
import { MediaImage } from "@/components/shared/MediaImage";
import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { CtaButton } from "@/components/shared/SmartLink";
import type { Cta, Heading } from "@/lib/content";
import { cn } from "@/lib/utils";

/** Mise en page commune « image d'un côté, texte de l'autre » (Qui sommes-nous, Recrutement…). */
export function SplitSection({
  section,
  imageUrl,
  reverse = false,
  children,
  tone = "default",
}: {
  section: (Heading & Cta) | undefined;
  imageUrl?: string | undefined;
  reverse?: boolean;
  children?: ReactNode;
  tone?: "default" | "muted";
}) {
  if (!section) return null;
  return (
    <Section tone={tone}>
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <Reveal className={cn(reverse && "lg:order-last")}>
          <MediaImage src={imageUrl} alt="" className="aspect-[5/4] w-full rounded-[2rem]" />
        </Reveal>
        <div>
          <SectionHeading heading={section} />
          {children}
          <CtaButton
            label={section.ctaLabel}
            href={section.ctaUrl}
            variant="secondary"
            className="mt-8"
          />
        </div>
      </div>
    </Section>
  );
}
