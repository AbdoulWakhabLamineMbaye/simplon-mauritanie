import { PressCard } from "@/components/cards";
import { Section } from "@/components/shared/layout";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { CtaButton } from "@/components/shared/SmartLink";
import type { Album, PressArticle, PublicPage } from "@/lib/api/types";
import { sectionOf } from "@/lib/content";

/** Accueil › « Médiathèque » : 6 dernières photos des albums et 3 articles de presse. */
export function MediaSection({
  page,
  albums,
  pressArticles,
}: {
  page: PublicPage | null;
  albums: Album[];
  pressArticles: PressArticle[];
}) {
  const heading = sectionOf(page, "media");
  const latestPhotos = albums
    .flatMap((album) => album.photos.map((photo) => ({ photo, album: album.title })))
    .slice(0, 6);
  if (!heading || (latestPhotos.length === 0 && pressArticles.length === 0)) return null;
  return (
    <Section>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading heading={heading} />
        <CtaButton label={heading.ctaLabel} href={heading.ctaUrl} variant="secondary" />
      </div>
      <div className="mt-12 grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {latestPhotos.map(({ photo, album }) => (
            <li key={photo}>
              <img
                src={photo}
                alt={album}
                loading="lazy"
                className="aspect-square w-full rounded-2xl object-cover"
              />
            </li>
          ))}
        </ul>
        <div className="space-y-4">
          {pressArticles.slice(0, 3).map((article) => (
            <PressCard key={article.id} article={article} />
          ))}
        </div>
      </div>
    </Section>
  );
}
