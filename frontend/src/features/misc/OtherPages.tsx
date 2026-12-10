import { PageHero } from "@/components/layout/PageHero";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { Container } from "@/components/shared/layout";
import { Paragraphs } from "@/components/shared/Prose";

/** Mentions légales ou politique de confidentialité (Pages légales du back-office). */
export function LegalPage({
  section,
  fallbackTitle,
}: {
  section: { title?: string; content?: string } | undefined;
  fallbackTitle: string;
}) {
  return (
    <SiteLayout contactCta={false}>
      <PageHero hero={{ title: section?.title || fallbackTitle }} fallbackTitle={fallbackTitle} />
      <Container className="max-w-3xl py-16">
        <Paragraphs text={section?.content} />
      </Container>
    </SiteLayout>
  );
}
