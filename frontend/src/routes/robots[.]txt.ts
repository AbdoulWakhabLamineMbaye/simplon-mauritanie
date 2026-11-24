import { createFileRoute } from "@tanstack/react-router";

import { siteOrigin } from "@/lib/seo";

// Produit par le serveur plutôt que servi depuis public/ : l'adresse du plan du site doit être absolue.
export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: ({ request }) =>
        new Response(
          `User-agent: *\nAllow: /\nDisallow: /newsletter/\n\nSitemap: ${siteOrigin(request)}/sitemap.xml\n`,
          {
            headers: {
              "Content-Type": "text/plain; charset=utf-8",
              "Cache-Control": "public, max-age=3600",
            },
          },
        ),
    },
  },
});
