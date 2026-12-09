import { act, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FloatingActions } from "@/components/layout/FloatingActions";

import { renderWithRouter } from "./render";

/** Simule une page de 3 000 px dans une fenêtre de 1 000 px, défilée jusqu'à `y`. */
// Des espions plutôt que `Object.defineProperty` : `vi.restoreAllMocks()` rend les vraies valeurs après le test.
function scrollPageTo(y: number) {
  vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(3000);
  vi.spyOn(window, "innerHeight", "get").mockReturnValue(1000);
  vi.spyOn(window, "scrollY", "get").mockReturnValue(y);
  fireEvent.scroll(window);
}

describe("FloatingActions", () => {
  afterEach(() => vi.restoreAllMocks());

  it("affiche le retour en haut après défilement, avec un contour rouge qui suit la page", async () => {
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      // Exécutée tout de suite ; 0 = aucune image en attente.
      callback(0);
      return 0;
    });
    await renderWithRouter(<FloatingActions />);
    expect(screen.queryByRole("button", { name: "Revenir en haut de la page" })).toBeNull();

    act(() => scrollPageTo(1000));
    expect(screen.getByRole("button", { name: "Revenir en haut de la page" })).toBeInTheDocument();
    // 1 000 px parcourus sur 2 000 possibles : la moitié du contour est remplie.
    expect(screen.getByTestId("scroll-progress")).toHaveAttribute("stroke-dashoffset", "50");

    act(() => scrollPageTo(2000));
    expect(screen.getByTestId("scroll-progress")).toHaveAttribute("stroke-dashoffset", "0");
  });
});
