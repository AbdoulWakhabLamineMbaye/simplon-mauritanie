// Rendu des composants dans un vrai routeur TanStack, en mémoire : les liens (`<Link>`), la navigation et les
// réglages du site (`useSiteSettings`, lus dans les données de la route racine) fonctionnent comme sur le site.
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { act, render } from "@testing-library/react";
import type { ReactNode } from "react";

import type { Intake, Training, TrainingCategory } from "@/lib/api/types";
import { DEFAULT_SETTINGS, type SiteSettings } from "@/lib/site-settings";

export async function renderWithRouter(
  ui: ReactNode,
  {
    path = "/",
    settings = DEFAULT_SETTINGS,
  }: { path?: string; settings?: Partial<SiteSettings> } = {},
) {
  const merged = { ...DEFAULT_SETTINGS, ...settings } as SiteSettings;
  const rootRoute = createRootRoute({
    loader: () => ({ settings: merged }),
    component: () => <Outlet />,
  });
  // Route « attrape-tout » : le composant testé s'affiche quelle que soit l'adresse (utile après un clic).
  const pageRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "$",
    component: () => <>{ui}</>,
  });
  const router = createRouter({
    routeTree: rootRoute.addChildren([pageRoute]),
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  await act(() => router.load());
  const result = render(<RouterProvider router={router as never} />);
  return { ...result, router };
}

// --- Données d'exemple -------------------------------------------------------------------------------

const PUBLISHED = { status: "published", publishedAt: "2026-11-01T00:00:00.000Z" } as const;

export function makeTraining(overrides: Partial<Training> = {}): Training {
  return {
    id: "t-devops",
    slug: "devops",
    title: "Devops",
    categoryId: "c-acc",
    tag: "",
    summary: "3 mois intensifs. Alternance possible.",
    content: [],
    icon: null,
    imageUrl: null,
    duration: "3 mois",
    format: "onsite",
    location: "",
    skills: [],
    careers: [],
    prerequisites: [],
    applyUrl: null,
    isFeatured: false,
    displayOrder: 0,
    ...PUBLISHED,
    ...overrides,
  } as unknown as Training;
}

export function makeCategory(overrides: Partial<TrainingCategory> = {}): TrainingCategory {
  return {
    id: "c-acc",
    name: "Acculturation",
    slug: "inclusion-numerique",
    description: "",
    displayOrder: 0,
    ...overrides,
  } as unknown as TrainingCategory;
}

export function makeIntake(overrides: Partial<Intake> = {}): Intake {
  return {
    id: "i-web",
    title: "Développeur·se web",
    trainingId: "t-web",
    description: "",
    imageUrl: null,
    campus: "Nouakchott",
    duration: "7 mois",
    applicationOpensAt: "2026-11-20T00:00:00.000Z",
    applicationClosesAt: "2099-12-31T23:59:00.000Z",
    startsAt: "2099-01-12T08:00:00.000Z",
    seats: 25,
    applyUrl: null,
    displayOrder: 0,
    phase: "open",
    ...PUBLISHED,
    ...overrides,
  } as unknown as Intake;
}
