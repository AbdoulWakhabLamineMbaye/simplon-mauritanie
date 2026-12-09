import { act, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FloatingActions } from "@/components/layout/FloatingActions";

import { renderWithRouter } from "./render";

/** Simule une page de 3 000 px dans une fenêtre de 1 000 px, défilée jusqu'à `y`. */
function scrollTo(y: number) {
  Object.defineProperty(document.documentElement, "scrollHeight", {
    configurable: true,
    value: 3000,
  });
  Object.defineProperty(window, "innerHeight", { configurable: true, value: 1000 });
  Object.defineProperty(window, "scrollY", { configurable: true, value: y });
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

    act(() => scrollTo(1000));
    expect(screen.getByRole("button", { name: "Revenir en haut de la page" })).toBeInTheDocument();
    // 1 000 px parcourus sur 2 000 possibles : la moitié du contour est remplie.
    expect(screen.getByTestId("scroll-progress")).toHaveAttribute("stroke-dashoffset", "50");

    act(() => scrollTo(2000));
    expect(screen.getByTestId("scroll-progress")).toHaveAttribute("stroke-dashoffset", "0");
  });
});
