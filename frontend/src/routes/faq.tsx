import { createFileRoute } from "@tanstack/react-router";

import { FaqPage } from "@/features/misc/OtherPages";
import { publicApi } from "@/lib/api/public";
import { settle, settleOrNull } from "@/lib/content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/faq")({
  loader: async () => {
    const [page, faqs] = await Promise.all([
      settleOrNull(publicApi.page("faq")),
      settle(publicApi.faqs(), []),
    ]);
    return { page, faqs };
  },
  head: ({ loaderData }) => ({
    ...seo({
      title: "Questions fréquentes",
      description: "Les réponses à vos questions sur Simplon Mauritanie.",
      path: "/faq",
    }),
    // Données structurées FAQ : les moteurs de recherche peuvent afficher les réponses directement.
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: (loaderData?.faqs ?? []).map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: { "@type": "Answer", text: faq.answer },
          })),
        }),
      },
    ],
  }),
  component: function FaqRoute() {
    const { page, faqs } = Route.useLoaderData();
    return <FaqPage page={page} faqs={faqs} />;
  },
});
