import { createFileRoute } from "@tanstack/react-router";

import { publicApi } from "@/lib/api/public";
import { settle } from "@/lib/content";
import { siteOrigin } from "@/lib/seo";
import { STATIC_PATHS } from "@/lib/site";

type Entry = { path: string; lastModified?: string | null };

const escapeXml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        // Une liste indisponible n'empêche pas de publier le reste du plan du site.
        const [trainings, projects, articles, offers] = await Promise.all([
          settle(publicApi.trainings(), []),
          settle(publicApi.projects(), []),
          settle(publicApi.articles(), []),
          settle(publicApi.jobOffers(), []),
        ]);
        const entries: Entry[] = [
          ...STATIC_PATHS.map((path) => ({ path })),
          ...trainings.map((item) => ({
            path: `/formations/${encodeURIComponent(item.slug)}`,
            lastModified: item.publishedAt,
          })),
          ...projects.map((item) => ({
            path: `/projets/${encodeURIComponent(item.slug)}`,
            lastModified: item.publishedAt,
          })),
          ...articles.map((item) => ({
            path: `/actualites/${encodeURIComponent(item.slug)}`,
            lastModified: item.publishedAt,
          })),
          ...offers.map((item) => ({
            path: `/la-fabrique/offres/${encodeURIComponent(item.slug)}`,
            lastModified: item.publishedAt,
          })),
        ];
        const origin = siteOrigin(request);
        const urls = entries
          .map(({ path, lastModified }) => {
            const lastmod = lastModified
              ? `<lastmod>${escapeXml(new Date(lastModified).toISOString())}</lastmod>`
              : "";
            return `  <url><loc>${escapeXml(origin + path)}</loc>${lastmod}</url>`;
          })
          .join("\n");
        return new Response(
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
          {
            headers: {
              "Content-Type": "application/xml; charset=utf-8",
              "Cache-Control": "public, max-age=3600",
            },
          },
        );
      },
    },
  },
});
