import { fireEvent, screen, within } from "@testing-library/react";
import { act } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { HomePage } from "@/features/home/HomePage";
import {
  CommunitySection,
  ImpactSection,
  MediaSection,
  NewsSection,
  PartnersSection,
  ProjectsSection,
  TestimonialsSection,
} from "@/features/home/sections";
import type {
  Album,
  Article,
  Partner,
  PressArticle,
  Project,
  PublicPage,
  Testimonial,
} from "@/lib/api/types";

import { renderWithRouter } from "./render";

const page = (sections: Record<string, unknown>) => ({ page: "home", sections }) as PublicPage;

const testimonial = (index: number) =>
  ({
    id: `t-${index}`,
    fullName: `Personne ${index + 1}`,
    position: `Poste ${index + 1}`,
    quote: `Citation ${index + 1}`,
    photoUrl: `/uploads/t-${index}.jpg`,
    videoUrl: null,
    displayOrder: index,
  }) as unknown as Testimonial;

const project = (index: number, isFeatured = false) =>
  ({
    id: `p-${index}`,
    slug: `projet-${index}`,
    title: `Projet ${index + 1}`,
    summary: `Résumé ${index + 1}`,
    imageUrl: null,
    isFeatured,
  }) as unknown as Project;

const article = (index: number) =>
  ({
    id: `a-${index}`,
    slug: `actu-${index}`,
    title: `Actualité ${index + 1}`,
    category: "Simplon Mauritanie",
    coverImageUrl: null,
  }) as unknown as Article;

const album = (index: number, category: string, photos: number) =>
  ({
    id: `al-${index}`,
    title: `Album ${index + 1}`,
    category,
    photos: Array.from({ length: photos }, (_, i) => `/uploads/al-${index}-${i}.jpg`),
  }) as unknown as Album;

const press = (index: number, outlet: string) =>
  ({
    id: `pr-${index}`,
    title: `Article de presse ${index + 1}`,
    outlet,
    url: `https://presse.example/${index}`,
    publishedOn: "2026-11-18T00:00:00.000Z",
  }) as unknown as PressArticle;

describe("TestimonialsSection", () => {
  const content = page({
    testimonials: { eyebrow: "Témoignages", title: "Ils se sont engagés à nos côtés" },
  });

  it("affiche le premier témoignage, puis celui qu'on choisit", async () => {
    await renderWithRouter(
      <TestimonialsSection page={content} testimonials={[0, 1, 2].map(testimonial)} />,
    );
    expect(
      screen.getByRole("heading", { name: "Ils se sont engagés à nos côtés" }),
    ).toBeInTheDocument();
    expect(screen.getByText("« Citation 1 »")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Témoignage de Personne 1" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    fireEvent.click(screen.getByRole("button", { name: "Témoignage de Personne 3" }));
    expect(screen.getByText("« Citation 3 »")).toBeInTheDocument();
    expect(screen.getByText("Poste 3")).toBeInTheDocument();
  });

  it("n'affiche pas de choix avec un seul témoignage, et rien sans témoignage", async () => {
    const { rerender } = await renderWithRouter(
      <TestimonialsSection page={content} testimonials={[testimonial(0)]} />,
    );
    expect(screen.queryByRole("button", { name: /Témoignage de/ })).not.toBeInTheDocument();
    rerender(<TestimonialsSection page={content} testimonials={[]} />);
    expect(screen.queryByText("Ils se sont engagés à nos côtés")).not.toBeInTheDocument();
  });
});

describe("TestimonialsSection › diaporama", () => {
  const content = page({ testimonials: { title: "Ils se sont engagés à nos côtés" } });
  const reduceMotion = (reduce: boolean) =>
    vi.spyOn(window, "matchMedia").mockImplementation(
      (query: string) =>
        ({
          matches: reduce && query.includes("prefers-reduced-motion"),
          media: query,
          addEventListener: () => {},
          removeEventListener: () => {},
          addListener: () => {},
          removeListener: () => {},
        }) as unknown as MediaQueryList,
    );

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("passe au témoignage suivant toutes les 6 secondes, en boucle", async () => {
    reduceMotion(false);
    vi.useFakeTimers({ shouldAdvanceTime: true });
    await renderWithRouter(
      <TestimonialsSection page={content} testimonials={[0, 1].map(testimonial)} />,
    );
    act(() => vi.advanceTimersByTime(6000));
    expect(screen.getByText("« Citation 2 »")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(6000));
    expect(screen.getByText("« Citation 1 »")).toBeInTheDocument();
  });

  it("se met en pause sous la souris", async () => {
    reduceMotion(false);
    vi.useFakeTimers({ shouldAdvanceTime: true });
    await renderWithRouter(
      <TestimonialsSection page={content} testimonials={[0, 1].map(testimonial)} />,
    );
    fireEvent.mouseEnter(screen.getByText("« Citation 1 »").closest("div.grid")!);
    act(() => vi.advanceTimersByTime(12000));
    expect(screen.getByText("« Citation 1 »")).toBeInTheDocument();
  });

  it("s'arrête avec le bouton pause, puis reprend", async () => {
    reduceMotion(false);
    vi.useFakeTimers({ shouldAdvanceTime: true });
    await renderWithRouter(
      <TestimonialsSection page={content} testimonials={[0, 1].map(testimonial)} />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Mettre le défilement des témoignages en pause" }),
    );
    act(() => vi.advanceTimersByTime(12000));
    expect(screen.getByText("« Citation 1 »")).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Reprendre le défilement des témoignages" }),
    );
    act(() => vi.advanceTimersByTime(6000));
    expect(screen.getByText("« Citation 2 »")).toBeInTheDocument();
  });

  it("ne défile pas si l'utilisateur réduit les animations", async () => {
    reduceMotion(true);
    vi.useFakeTimers({ shouldAdvanceTime: true });
    await renderWithRouter(
      <TestimonialsSection page={content} testimonials={[0, 1].map(testimonial)} />,
    );
    act(() => vi.advanceTimersByTime(12000));
    expect(screen.getByText("« Citation 1 »")).toBeInTheDocument();
  });
});

describe("CommunitySection", () => {
  it("affiche le titre, les anneaux, la citation, le badge et le bouton", async () => {
    await renderWithRouter(
      <CommunitySection
        page={page({
          about: {
            title: "Rejoignez la communauté Simplon Mauritanie",
            rings: [
              { value: 100, label: "Taux de satisfaction", text: "de nos apprenant·es" },
              { value: 95, label: "Taux d'insertion professionnelle" },
            ],
            quote: "Des talents numériques prêts à l'emploi.",
            badge: "+ 1 000 apprenant·es formé·es",
            ctaLabel: "Recrutez nos profils",
            ctaUrl: "/partenariats/demande?engagement=recruitment",
          },
        })}
      />,
    );
    expect(
      screen.getByRole("heading", { name: "Rejoignez la communauté Simplon Mauritanie" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("Taux de satisfaction")).toBeInTheDocument();
    expect(screen.getByText("« Des talents numériques prêts à l'emploi. »")).toBeInTheDocument();
    expect(screen.getByText("+ 1 000 apprenant·es formé·es")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Recrutez nos profils/ })).toHaveAttribute(
      "href",
      "/partenariats/demande?engagement=recruitment",
    );
  });
});

describe("ImpactSection", () => {
  it("affiche seulement les pourcentages en jauges, la carte du rapport et le téléchargement", async () => {
    await renderWithRouter(
      <ImpactSection
        page={page({
          impact: {
            title: "Notre impact en Mauritanie",
            figures: [
              { value: 54, suffix: "%", label: "Femmes formées" },
              { value: 300, suffix: "+", label: "Apprenant·es" },
            ],
            reportTitle: "Découvrez notre impact !",
            reportUrl: "/uploads/rapport.pdf",
            reportLabel: "Télécharger notre impact",
          },
        })}
      />,
    );
    expect(screen.getByText("Femmes formées")).toBeInTheDocument();
    expect(screen.queryByText("Apprenant·es")).not.toBeInTheDocument();
    expect(screen.getByText("Découvrez notre impact !")).toBeInTheDocument();
    const download = screen.getByRole("link", { name: /Télécharger notre impact/ });
    expect(download).toHaveAttribute("href", "/uploads/rapport.pdf");
    expect(download).toHaveAttribute("target", "_blank");
  });

  it("n'affiche pas le bouton sans rapport", async () => {
    await renderWithRouter(<ImpactSection page={page({ impact: { title: "Notre impact" } })} />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});

describe("ProjectsSection", () => {
  it("affiche quatre projets, les mis en avant d'abord, et le bouton", async () => {
    await renderWithRouter(
      <ProjectsSection
        page={page({
          projects: {
            title: "Projets en vitrine",
            ctaLabel: "Voir plus de projets",
            ctaUrl: "/projets",
          },
        })}
        projects={[project(0), project(1), project(2), project(3, true), project(4)]}
      />,
    );
    const links = screen.getAllByRole("link", { name: /^Projet/ });
    expect(links).toHaveLength(4);
    expect(links[0]).toHaveTextContent("Projet 4");
    expect(links[0]).toHaveAttribute("href", "/projets/projet-3");
    expect(screen.getByRole("link", { name: /Voir plus de projets/ })).toHaveAttribute(
      "href",
      "/projets",
    );
  });
});

describe("MediaSection", () => {
  const content = page({ media: { galleryTitle: "Galerie", pressTitle: "Pressbook" } });
  const albums = [album(0, "Graduation", 5), album(1, "Atelier", 4)];
  const articles = Array.from({ length: 7 }, (_, index) =>
    press(index, index % 2 ? "Journal" : "Article"),
  );

  it("pagine la galerie par 6 photos et la filtre par catégorie", async () => {
    await renderWithRouter(<MediaSection page={content} albums={albums} pressArticles={[]} />);
    const gallery = screen.getByRole("region", { name: "Galerie" });
    expect(within(gallery).getAllByRole("button", { name: /Agrandir la photo/ })).toHaveLength(6);
    // « 1/2 » à l'écran, « Page 1 sur 2 » pour les lecteurs d'écran.
    expect(within(gallery).getByRole("status")).toHaveTextContent("1/2");
    expect(within(gallery).getByText("Page 1 sur 2")).toHaveClass("sr-only");

    fireEvent.click(within(gallery).getByRole("button", { name: "Atelier" }));
    expect(within(gallery).getAllByRole("button", { name: /Agrandir la photo/ })).toHaveLength(4);
    expect(within(gallery).getByRole("button", { name: "Atelier" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    // Une seule page : plus de pagination.
    expect(within(gallery).queryByRole("status")).not.toBeInTheDocument();
  });

  it("ouvre la visionneuse au clic sur une photo", async () => {
    await renderWithRouter(<MediaSection page={content} albums={albums} pressArticles={[]} />);
    fireEvent.click(screen.getAllByRole("button", { name: /Agrandir la photo/ })[0]!);
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });

  it("pagine la presse par 5, la filtre par média, avec des liens externes", async () => {
    await renderWithRouter(<MediaSection page={content} albums={[]} pressArticles={articles} />);
    expect(screen.queryByRole("region", { name: "Galerie" })).not.toBeInTheDocument();
    const pressbook = screen.getByRole("region", { name: "Pressbook" });
    expect(within(pressbook).getAllByRole("link")).toHaveLength(5);
    expect(within(pressbook).getAllByRole("link")[0]).toHaveAttribute("target", "_blank");

    fireEvent.click(
      within(pressbook).getByRole("button", { name: "Page suivante des articles de presse" }),
    );
    expect(within(pressbook).getAllByRole("link")).toHaveLength(2);
    expect(within(pressbook).getByRole("status")).toHaveTextContent("2/2");

    fireEvent.click(within(pressbook).getByRole("button", { name: "Journal" }));
    expect(within(pressbook).getAllByRole("link")).toHaveLength(3);
  });
});

describe("NewsSection", () => {
  it("affiche les actualités avec leur catégorie en pastille et le bouton « Voir plus »", async () => {
    await renderWithRouter(
      <NewsSection
        page={page({
          news: {
            title: "Actualités Simplon Mauritanie",
            ctaLabel: "Voir plus",
            ctaUrl: "/actualites",
          },
        })}
        articles={[article(0), article(1)]}
      />,
    );
    expect(screen.getByRole("link", { name: "Actualité 1" })).toHaveAttribute(
      "href",
      "/actualites/actu-0",
    );
    // Même carte que la page Actualités : catégorie en pastille, une carte par actualité.
    expect(screen.getAllByText("Simplon Mauritanie")).toHaveLength(2);
    expect(screen.getAllByRole("article")).toHaveLength(2);
    expect(screen.getByRole("link", { name: /Voir plus/ })).toHaveAttribute("href", "/actualites");
  });
});

describe("PartnersSection", () => {
  it("affiche les partenaires mis en avant, avec un lien vers leur site", async () => {
    const partners = [
      {
        id: "1",
        name: "Sahel Tech",
        logoUrl: null,
        websiteUrl: "https://sahel.example",
        isFeatured: true,
      },
      { id: "2", name: "Atlas Data", logoUrl: null, websiteUrl: null, isFeatured: false },
    ] as unknown as Partner[];
    await renderWithRouter(
      <PartnersSection
        page={page({ partners: { title: "Nos partenaires" } })}
        partners={partners}
      />,
    );
    expect(screen.getByRole("link", { name: "Sahel Tech" })).toHaveAttribute(
      "href",
      "https://sahel.example",
    );
    expect(screen.queryByText("Atlas Data")).not.toBeInTheDocument();
  });
});

describe("HomePage", () => {
  it("affiche les sections dans l'ordre voulu, sans « Parlons de votre projet »", async () => {
    await renderWithRouter(
      <HomePage
        data={{
          page: page({
            testimonials: { title: "Ils se sont engagés à nos côtés" },
            about: { title: "Rejoignez la communauté" },
            impact: { title: "Notre impact" },
            projects: { title: "Projets en vitrine" },
            news: { title: "Actualités" },
            partners: { title: "Nos partenaires" },
          }),
          trainings: [],
          testimonials: [testimonial(0)],
          projects: [project(0)],
          articles: [article(0)],
          partners: [],
          albums: [],
          pressArticles: [],
          promotions: [],
        }}
      />,
    );
    const titles = within(screen.getByRole("main"))
      .getAllByRole("heading", { level: 2 })
      .map((heading) => heading.textContent);
    expect(titles).toEqual([
      "Rejoignez la communauté",
      "Notre impact",
      "Ils se sont engagés à nos côtés",
      "Projets en vitrine",
      "Actualités",
      "Nos partenaires",
    ]);
    expect(screen.queryByText(/Parlons de votre projet/)).not.toBeInTheDocument();
  });
});

describe("PartnersSection › diaporama", () => {
  it("affiche les logos mis en avant par diapositives de six, séparés par des traits, sans flèches", async () => {
    const partners = Array.from(
      { length: 12 },
      (_, index) =>
        ({
          id: `p-${index}`,
          name: `Partenaire ${index + 1}`,
          logoUrl: null,
          websiteUrl: null,
          isFeatured: true,
        }) as unknown as Partner,
    );
    await renderWithRouter(
      <PartnersSection
        page={page({ partners: { title: "Nos partenaires" } })}
        partners={partners}
      />,
    );
    const slides = screen.getAllByRole("group", { name: /^Logos/ });
    expect(slides).toHaveLength(2);
    expect(within(slides[0]!).getAllByRole("listitem")).toHaveLength(6);
    // Trois colonnes à partir de « sm » : trait à droite des deux premiers logos d'une ligne, et sous la
    // première ligne seulement.
    const logos = within(slides[0]!).getAllByRole("listitem");
    expect(logos[0]).toHaveClass("sm:border-r", "sm:border-b");
    expect(logos[2]).toHaveClass("sm:border-r-0");
    expect(logos[5]).toHaveClass("sm:border-r-0", "sm:border-b-0");
    expect(screen.queryByRole("button", { name: /Faire défiler/ })).not.toBeInTheDocument();
  });
});
