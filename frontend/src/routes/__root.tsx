import type { QueryClient } from "@tanstack/react-query";
import { QueryClientProvider } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  HeadContent,
  Link,
  Outlet,
  Scripts,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import type { ReactNode } from "react";

import { SiteLayout } from "@/components/layout/SiteLayout";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { publicApi } from "@/lib/api/public";
import { settleOrNull } from "@/lib/content";
import { useLiveContentUpdates } from "@/lib/live-updates";
import { SITE_NAME } from "@/lib/seo";
import { toSiteSettings } from "@/lib/site-settings";
import { THEME_BOOTSTRAP } from "@/lib/theme";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <SiteLayout contactCta={false}>
      <div className="mx-auto max-w-md px-5 py-28 text-center">
        <p className="font-heading text-8xl font-extrabold text-brand-accent">404</p>
        <h1 className="mt-4 text-2xl font-bold text-brand-blue dark:text-foreground">
          Page introuvable
        </h1>
        <p className="mt-2 text-muted-foreground">
          La page que vous cherchez n’existe pas ou a été déplacée.
        </p>
        <Button asChild className="mt-8 h-12 rounded-xl px-6">
          <Link to="/">Retour à l’accueil</Link>
        </Button>
      </div>
    </SiteLayout>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold text-brand-blue dark:text-foreground">
          Cette page n’a pas pu s’afficher
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Une erreur s’est produite de notre côté. Réessayez ou revenez à l’accueil.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button
            onClick={() => {
              void router.invalidate();
              reset();
            }}
          >
            Réessayer
          </Button>
          <Button asChild variant="outline">
            <Link to="/">Retour à l’accueil</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  // Paramètres communs (en-tête, pied de page, cookies…) : une seule lecture pour toutes les pages.
  loader: async () => ({ settings: toSiteSettings(await settleOrNull(publicApi.page("global"))) }),
  // Les paramètres changent rarement : inutile de les relire à chaque navigation.
  staleTime: 5 * 60 * 1000,
  head: ({ loaderData }) => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: loaderData?.settings.seo.defaultTitle ?? SITE_NAME },
      { name: "description", content: loaderData?.settings.seo.defaultDescription ?? "" },
      { name: "theme-color", content: "#ffffff" },
      { property: "og:type", content: "website" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Poppins:wght@300;400;500;600;700&display=swap",
      },
    ],
    // Thème posé avant le premier affichage : pas de flash clair pour qui a choisi le thème sombre.
    scripts: [{ children: THEME_BOOTSTRAP }],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  useLiveContentUpdates();
  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
      <Toaster richColors position="top-right" />
    </QueryClientProvider>
  );
}
