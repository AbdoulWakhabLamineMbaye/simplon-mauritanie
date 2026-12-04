import { ArticleCard } from "@/components/cards";
import { Section } from "@/components/shared/layout";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { CtaButton } from "@/components/shared/SmartLink";
import type { Article, PublicPage } from "@/lib/api/types";
import { sectionOf } from "@/lib/content";

/** Accueil › « Actualités » : les 3 derniers articles. */
export function NewsSection({ page, articles }: { page: PublicPage | null; articles: Article[] }) {
  const heading = sectionOf(page, "news");
  if (!heading || articles.length === 0) return null;
  return (
    <Section tone="muted">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading heading={heading} />
        <CtaButton label={heading.ctaLabel} href={heading.ctaUrl} variant="secondary" />
      </div>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {articles.slice(0, 3).map((article) => (
          <ArticleCard key={article.id} article={article} />
        ))}
      </div>
    </Section>
  );
}
