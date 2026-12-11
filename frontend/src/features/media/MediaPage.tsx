import { SiteLayout } from "@/components/layout/SiteLayout";
import { SlantedHero } from "@/components/layout/SlantedHero";
import type { Album, PressArticle, PublicPage } from "@/lib/api/types";
import { filled, sectionOf, type Heading } from "@/lib/content";

import { GallerySection, PressSection } from "./sections";

/**
 * Médiathèque : bandeau rouge incliné (Pages › Médiathèque › Bannière), galerie filtrée par catégorie, puis
 * revue de presse.
 */
export function MediaPage({
  page,
  albums,
  press,
}: {
  page: PublicPage | null;
  albums: Album[];
  press: PressArticle[];
}) {
  const hero = sectionOf<Heading>(page, "hero");
  return (
    <SiteLayout contactCta={false}>
      <SlantedHero title={filled(hero?.title) ? hero.title : "Médiathèque"} badge={hero?.eyebrow} />
      <GallerySection heading={sectionOf<Heading>(page, "gallery")} albums={albums} />
      <PressSection heading={sectionOf<Heading>(page, "press")} articles={press} />
    </SiteLayout>
  );
}
