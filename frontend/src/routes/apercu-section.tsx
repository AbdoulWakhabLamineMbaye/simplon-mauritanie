import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

import { BrandLogo } from "@/components/layout/BrandLogo";
import { ContactCta } from "@/components/layout/ContactCta";
import { CookieConsentBanner } from "@/components/layout/CookieConsentBanner";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { NewsletterBlock } from "@/components/layout/NewsletterBlock";
import { ApplyPage } from "@/features/apply/ApplyPage";
import { ContactPage } from "@/features/contact/ContactPage";
import { FabriquePage, type FabriqueData } from "@/features/fabrique/FabriquePage";
import { FaqPage } from "@/features/faq/FaqPage";
import { HomePage, type HomeData } from "@/features/home/HomePage";
import { IntakesPage, type IntakesData } from "@/features/intakes/IntakesPage";
import { JobsPage } from "@/features/jobs/JobsPages";
import { MediaPage } from "@/features/media/MediaPage";
import { LegalPage } from "@/features/misc/OtherPages";
import { NewsPage } from "@/features/news/NewsPages";
import { PartnershipsPage, type PartnershipsData } from "@/features/partnerships/PartnershipsPage";
import { ProjectsPage } from "@/features/projects/ProjectsPages";
import { SolutionsPage, type SolutionsData } from "@/features/solutions/SolutionsPage";
import { TrainingsPage, type TrainingsData } from "@/features/trainings/TrainingsPages";
import { publicApi } from "@/lib/api/public";
import type {
  Album,
  Article,
  Faq,
  JobOffer,
  PressArticle,
  Project,
  PublicPage,
} from "@/lib/api/types";
import { sectionOf, settle, settleOrNull } from "@/lib/content";
import {
  SECTION_PREVIEW_READY,
  isAllowedPreviewOrigin,
  isSectionPreviewMessage,
  type SectionPreviewMessage,
} from "@/lib/preview";
import { seo } from "@/lib/seo";
import { SiteSettingsOverrideProvider, toSiteSettings } from "@/lib/site-settings";

/**
 * Aperçu d'une section avant publication, pour le cadre de l'éditeur du back-office.
 * La page est rendue par les vrais composants du site, avec les collections publiées du moment ;
 * seule la section visée est remplacée par la saisie en cours reçue en `postMessage` (voir lib/preview).
 * Rien n'est enregistré ni publié : aucun contenu non publié n'est lu côté serveur.
 */

type Collections = Record<string, unknown>;

/** Mêmes lectures que les loaders des vraies pages : l'aperçu montre les collections telles qu'elles sont en ligne. */
async function loadCollections(pageId: string): Promise<Collections> {
  switch (pageId) {
    case "home": {
      const [
        trainings,
        testimonials,
        projects,
        articles,
        partners,
        albums,
        pressArticles,
        promotions,
      ] = await Promise.all([
        settle(publicApi.trainings(), []),
        settle(publicApi.testimonials(), []),
        settle(publicApi.projects(), []),
        settle(publicApi.articles(), []),
        settle(publicApi.partners(), []),
        settle(publicApi.albums(), []),
        settle(publicApi.pressArticles(), []),
        settle(publicApi.promotions(), []),
      ]);
      return {
        trainings,
        testimonials,
        projects,
        articles,
        partners,
        albums,
        pressArticles,
        promotions,
      };
    }
    case "trainings": {
      const [trainings, categories, faqs] = await Promise.all([
        settle(publicApi.trainings(), []),
        settle(publicApi.trainingCategories(), []),
        settle(publicApi.faqs(), []),
      ]);
      return { trainings, categories, faqs };
    }
    case "intakes": {
      const [intakes, trainings, faqs] = await Promise.all([
        settle(publicApi.intakes(), []),
        settle(publicApi.trainings(), []),
        settle(publicApi.faqs(), []),
      ]);
      return { intakes, trainings, faqs };
    }
    case "partnerships": {
      const [partners, faqs] = await Promise.all([
        settle(publicApi.partners(), []),
        settle(publicApi.faqs(), []),
      ]);
      return { partners, faqs };
    }
    case "solutions": {
      const [faqs] = await Promise.all([settle(publicApi.faqs(), [])]);
      return { faqs };
    }
    case "projects":
      return { projects: await settle(publicApi.projects(), []) };
    case "news":
      return { articles: await settle(publicApi.articles(), []) };
    case "media": {
      const [albums, pressArticles] = await Promise.all([
        settle(publicApi.albums(), []),
        settle(publicApi.pressArticles(), []),
      ]);
      return { albums, pressArticles };
    }
    case "jobs":
      return { offers: await settle(publicApi.jobOffers(), []) };
    case "faq":
      return { faqs: await settle(publicApi.faqs(), []) };
    default:
      return {};
  }
}

function renderGlobalSection(sectionKey: string, page: PublicPage | null): ReactNode {
  const settings = toSiteSettings(page);
  return (
    <SiteSettingsOverrideProvider value={settings}>
      {sectionKey === "identity" && (
        <div className="flex min-h-[30vh] flex-col items-center justify-center gap-4 px-5 py-16">
          <BrandLogo className="h-14 w-auto" />
          {settings.identity.tagline && (
            <p className="text-center text-muted-foreground">{settings.identity.tagline}</p>
          )}
        </div>
      )}
      {sectionKey === "header" && <Header />}
      {sectionKey === "footer" && <Footer />}
      {sectionKey === "newsletter" && <NewsletterBlock />}
      {sectionKey === "contactCta" && <ContactCta />}
      {sectionKey === "cookies" && <CookieConsentBanner />}
      {sectionKey === "seo" && (
        <div className="mx-auto max-w-2xl px-5 py-16 text-center">
          <h1 className="text-2xl font-bold">{settings.seo.defaultTitle}</h1>
          <p className="mt-3 text-muted-foreground">{settings.seo.defaultDescription}</p>
          <p className="mt-6 text-sm text-muted-foreground">
            Le référencement ne s’affiche pas sur les pages : titre, description et image de partage
            par défaut de tout le site.
          </p>
        </div>
      )}
    </SiteSettingsOverrideProvider>
  );
}

function renderPreviewPage(
  pageId: string,
  sectionKey: string,
  page: PublicPage | null,
  collections: Collections,
): ReactNode {
  switch (pageId) {
    case "home":
      return <HomePage data={{ page, ...collections } as HomeData} />;
    case "fabrique":
      return <FabriquePage data={{ page } as FabriqueData} />;
    case "trainings":
      return (
        <TrainingsPage
          data={{ page, ...collections } as TrainingsData}
          category={undefined}
          query={undefined}
        />
      );
    case "intakes":
      // « form » et « apply » sont rendues par la page Candidater, les autres par la liste des rentrées.
      return sectionKey === "form" || sectionKey === "apply" ? (
        <ApplyPage
          data={
            { page, intakes: collections["intakes"], trainings: collections["trainings"] } as never
          }
        />
      ) : (
        <IntakesPage data={{ page, ...collections } as IntakesData} />
      );
    case "partnerships":
      return <PartnershipsPage data={{ page, ...collections } as PartnershipsData} />;
    case "solutions":
      return <SolutionsPage data={{ page, ...collections } as SolutionsData} />;
    case "projects":
      return (
        <ProjectsPage page={page} projects={collections["projects"] as Project[]} current={1} />
      );
    case "news":
      return <NewsPage page={page} articles={collections["articles"] as Article[]} search={{}} />;
    case "media":
      return (
        <MediaPage
          page={page}
          albums={collections["albums"] as Album[]}
          press={collections["pressArticles"] as PressArticle[]}
        />
      );
    case "jobs":
      return <JobsPage page={page} offers={collections["offers"] as JobOffer[]} />;
    case "faq":
      return <FaqPage page={page} faqs={collections["faqs"] as Faq[]} />;
    case "contact":
      return <ContactPage page={page} />;
    case "legal":
      return (
        <LegalPage
          section={sectionOf<{ title?: string; content?: string }>(page, sectionKey)}
          fallbackTitle={
            sectionKey === "privacy" ? "Politique de confidentialité" : "Mentions légales"
          }
        />
      );
    case "global":
      return renderGlobalSection(sectionKey, page);
    default:
      return (
        <div className="mx-auto max-w-md px-5 py-28 text-center">
          <h1 className="text-xl font-semibold">Aperçu indisponible pour cette page</h1>
          <p className="mt-2 text-muted-foreground">
            La page « {pageId} » n’a pas de rendu dans l’aperçu. Enregistrez la section pour la voir
            sur le site.
          </p>
        </div>
      );
  }
}

export const Route = createFileRoute("/apercu-section")({
  validateSearch: (search: Record<string, unknown>): { page: string; section: string } => ({
    page:
      typeof search["page"] === "string" && search["page"].trim() ? search["page"].trim() : "home",
    section:
      typeof search["section"] === "string" && search["section"].trim()
        ? search["section"].trim()
        : "hero",
  }),
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    const [page, collections] = await Promise.all([
      settleOrNull(publicApi.page(deps.page)),
      loadCollections(deps.page),
    ]);
    return { page, collections };
  },
  head: () =>
    seo({
      title: "Aperçu de section",
      description: "Aperçu d’une section avant publication, réservé à l’éditeur du back-office.",
      path: "/apercu-section",
      noindex: true,
    }),
  component: function RouteComponent() {
    const { page: requestedPage, section: requestedSection } = Route.useSearch();
    const { page: publishedPage, collections } = Route.useLoaderData();
    const [preview, setPreview] = useState<SectionPreviewMessage | null>(null);

    useEffect(() => {
      const handler = (event: MessageEvent) => {
        if (!isAllowedPreviewOrigin(event.origin, import.meta.env["VITE_BACKOFFICE_URL"])) return;
        if (!isSectionPreviewMessage(event.data)) return;
        if (event.data.page !== requestedPage || event.data.section !== requestedSection) return;
        setPreview(event.data);
      };
      window.addEventListener("message", handler);
      // L'éditeur attend ce signal pour envoyer la saisie : un message envoyé avant cette écoute
      // (dès le chargement du cadre, sur une machine lente) serait perdu. Le signal ne contient rien.
      window.parent.postMessage({ type: SECTION_PREVIEW_READY }, "*");
      return () => window.removeEventListener("message", handler);
    }, [requestedPage, requestedSection]);

    const page: PublicPage | null = preview
      ? {
          page: requestedPage,
          sections: { ...(publishedPage?.sections ?? {}), [requestedSection]: preview.content },
        }
      : publishedPage;

    return renderPreviewPage(requestedPage, requestedSection, page, collections);
  },
});
