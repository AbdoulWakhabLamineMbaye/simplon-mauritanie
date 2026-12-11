import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MediaPage } from "@/features/media/MediaPage";
import { GallerySection, PressSection } from "@/features/media/sections";
import type { Album, PressArticle, PublicPage } from "@/lib/api/types";

import { renderWithRouter } from "./render";

const album = (index: number, category: string, photos: number) =>
  ({
    id: `al-${index}`,
    title: `Album ${index + 1}`,
    category,
    photos: Array.from({ length: photos }, (_, i) => `/uploads/al-${index}-${i}.jpg`),
    takenOn: null,
  }) as unknown as Album;

const press = (index: number) =>
  ({
    id: `pr-${index}`,
    title: `Article de presse ${index + 1}`,
    outlet: "Le Calame",
    url: `https://presse.example/${index}`,
    excerpt: "",
    imageUrl: null,
    publishedOn: null,
  }) as unknown as PressArticle;

const albums = [album(0, "Graduation", 10), album(1, "Graduation", 5), album(2, "Atelier", 3)];
const heading = { eyebrow: "En images", title: "Galerie", description: "Nos événements." };

describe("GallerySection", () => {
  it("montre les albums sous « Tous », avec l'en-tête du back-office", async () => {
    await renderWithRouter(<GallerySection heading={heading} albums={albums} />);
    const gallery = screen.getByRole("region", { name: "Galerie" });
    expect(within(gallery).getByText("En images")).toBeInTheDocument();
    expect(within(gallery).getByText("Nos événements.")).toBeInTheDocument();
    expect(within(gallery).getByRole("button", { name: "Tous" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(within(gallery).getByText("3 albums")).toBeInTheDocument();
    expect(
      within(gallery).getByRole("button", { name: /^10 photos.*Album 1$/ }),
    ).toBeInTheDocument();
    expect(within(gallery).queryByRole("button", { name: /Agrandir la photo/ })).toBeNull();
  });

  it("montre toutes les photos d'une catégorie en grille, 12 par page", async () => {
    await renderWithRouter(<GallerySection heading={heading} albums={albums} />);
    const gallery = screen.getByRole("region", { name: "Galerie" });
    fireEvent.click(within(gallery).getByRole("button", { name: "Graduation" }));

    // Les photos des deux albums « Graduation » : 15, donc 12 puis 3.
    expect(within(gallery).getByText("15 photos · Graduation")).toBeInTheDocument();
    expect(within(gallery).getAllByRole("button", { name: /Agrandir la photo/ })).toHaveLength(12);
    expect(within(gallery).queryByRole("button", { name: /^10 photos/ })).toBeNull();
    fireEvent.click(within(gallery).getByRole("button", { name: "Page suivante des photos" }));
    expect(within(gallery).getAllByRole("button", { name: /Agrandir la photo/ })).toHaveLength(3);

    // Changer de catégorie revient à la première page.
    fireEvent.click(within(gallery).getByRole("button", { name: "Atelier" }));
    expect(within(gallery).getByText("3 photos · Atelier")).toBeInTheDocument();
    expect(within(gallery).getAllByRole("button", { name: /Agrandir la photo/ })).toHaveLength(3);
  });

  it("ouvre la visionneuse sur la photo cliquée, parmi celles de la catégorie", async () => {
    await renderWithRouter(<GallerySection heading={heading} albums={albums} />);
    fireEvent.click(screen.getByRole("button", { name: "Graduation" }));
    // Chaque photo a son propre libellé : rang, total et album.
    fireEvent.click(screen.getByRole("button", { name: "Agrandir la photo 3 sur 15 : Album 1" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Graduation")).toBeInTheDocument();
    expect(within(dialog).getByText("Photo 3 sur 15")).toBeInTheDocument();
  });

  it("rend le focus à la photo quand on ferme la visionneuse", async () => {
    await renderWithRouter(<GallerySection heading={heading} albums={albums} />);
    fireEvent.click(screen.getByRole("button", { name: "Graduation" }));
    const photo = screen.getByRole("button", { name: "Agrandir la photo 3 sur 15 : Album 1" });
    photo.focus();
    fireEvent.click(photo);
    await screen.findByRole("dialog");
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    await waitFor(() => expect(photo).toHaveFocus());
  });

  it("montre les albums sans pastilles quand aucun n'a de catégorie", async () => {
    await renderWithRouter(
      <GallerySection heading={heading} albums={[album(0, "", 2), album(1, "", 1)]} />,
    );
    const gallery = screen.getByRole("region", { name: "Galerie" });
    expect(within(gallery).queryByRole("group")).toBeNull();
    expect(within(gallery).getByText("2 albums")).toBeInTheDocument();
  });

  it("ouvre un album dans la visionneuse sous « Tous »", async () => {
    await renderWithRouter(<GallerySection heading={heading} albums={albums} />);
    fireEvent.click(screen.getByRole("button", { name: /Album 3/ }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Photo 1 sur 3")).toBeInTheDocument();
  });

  it("ignore les albums sans photo et affiche un message s'il n'y en a aucun", async () => {
    await renderWithRouter(
      <GallerySection heading={undefined} albums={[album(0, "Atelier", 0)]} />,
    );
    const gallery = screen.getByRole("region", { name: "Galerie" });
    expect(within(gallery).getByText("Aucun album publié pour le moment")).toBeInTheDocument();
    expect(within(gallery).queryByRole("group")).toBeNull();
  });
});

describe("PressSection", () => {
  it("liste les articles en liens externes, et disparaît sans article", async () => {
    const { rerender } = await renderWithRouter(
      <PressSection heading={undefined} articles={[press(0), press(1)]} />,
    );
    const section = screen.getByRole("region", { name: "Revue de presse" });
    const links = within(section).getAllByRole("link");
    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAttribute("target", "_blank");
    expect(links[0]).toHaveTextContent("(nouvel onglet)");

    rerender(<PressSection heading={undefined} articles={[]} />);
    expect(screen.queryByRole("region", { name: "Revue de presse" })).toBeNull();
  });
});

describe("MediaPage", () => {
  it("assemble la bannière, la galerie et la presse, sans bandeau de contact", async () => {
    const page = {
      page: "media",
      sections: {
        hero: { eyebrow: "Simplon Mauritanie", title: "Médiathèque" },
        press: { title: "Ils parlent de nous" },
      },
    } as unknown as PublicPage;
    await renderWithRouter(<MediaPage page={page} albums={albums} press={[press(0)]} />);
    expect(screen.getByRole("heading", { level: 1, name: "Médiathèque" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Galerie" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Ils parlent de nous" })).toBeInTheDocument();
    expect(screen.queryByText("Parlons de votre projet")).toBeNull();
  });
});
