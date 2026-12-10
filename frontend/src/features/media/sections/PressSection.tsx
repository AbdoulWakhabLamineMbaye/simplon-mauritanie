import { useId } from "react";

import { PressCard } from "@/components/cards";
import { Section } from "@/components/shared/layout";
import { SectionHeading } from "@/components/shared/SectionHeading";
import type { PressArticle } from "@/lib/api/types";
import { filled, type Heading } from "@/lib/content";

/**
 * Médiathèque › « Revue de presse » (Pages › Médiathèque › Revue de presse) : les articles publiés, sur deux
 * colonnes. La section ne s'affiche pas sans article.
 */
export function PressSection({
  heading,
  articles,
}: {
  heading: Heading | undefined;
  articles: PressArticle[];
}) {
  const id = useId();
  if (articles.length === 0) return null;
  return (
    <Section tone="muted" labelledBy={`${id}-titre`} className="py-12 lg:py-16">
      <SectionHeading
        id={`${id}-titre`}
        heading={{ ...heading, title: filled(heading?.title) ? heading.title : "Revue de presse" }}
      />
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {articles.map((article) => (
          <PressCard key={article.id} article={article} />
        ))}
      </div>
    </Section>
  );
}
