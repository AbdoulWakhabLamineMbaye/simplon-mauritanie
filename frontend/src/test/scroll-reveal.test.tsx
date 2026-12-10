import { act, render, screen } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useScrollReveal } from "@/hooks/use-scroll-reveal";

const original = window.IntersectionObserver;

/** Observateur simulé : `show(element)` le fait entrer à l'écran. */
let observed: Element[] = [];
let callback: IntersectionObserverCallback = () => undefined;
function show(element: Element) {
  act(() =>
    callback(
      [{ target: element, isIntersecting: true } as IntersectionObserverEntry],
      {} as IntersectionObserver,
    ),
  );
}

function Page() {
  const main = useRef<HTMLElement>(null);
  useScrollReveal(main, "/");
  return (
    <main ref={main}>
      <section data-testid="haut">Bannière</section>
      <section data-testid="bas">Plus bas</section>
    </main>
  );
}

/** Le premier bloc est à l'écran au chargement, le second plus bas. */
function placeBlocks() {
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
    this: HTMLElement,
  ) {
    return { top: this.dataset["testid"] === "haut" ? 0 : 2000 } as DOMRect;
  });
}

describe("animation au défilement", () => {
  beforeEach(() => {
    observed = [];
    // Le setup déclare un observateur inerte, modifiable mais pas redéfinissable : on le remplace ici.
    window.IntersectionObserver = class {
      constructor(cb: IntersectionObserverCallback) {
        callback = cb;
      }
      observe(element: Element) {
        observed.push(element);
      }
      unobserve() {}
      disconnect() {}
    } as unknown as typeof IntersectionObserver;
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: false } as MediaQueryList);
  });
  afterEach(() => {
    window.IntersectionObserver = original;
    vi.restoreAllMocks();
  });

  it("anime seulement les blocs hors de l'écran, quand ils y entrent", () => {
    placeBlocks();
    render(<Page />);
    const bas = screen.getByTestId("bas");
    expect(screen.getByTestId("haut")).not.toHaveClass("scroll-reveal-pending");
    expect(bas).toHaveClass("scroll-reveal-pending");
    expect(observed).toEqual([bas]);

    show(bas);
    expect(bas).toHaveClass("scroll-reveal-in");
    expect(bas).not.toHaveClass("scroll-reveal-pending");
  });

  it("ne cache rien si le visiteur réduit les animations", () => {
    placeBlocks();
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
    render(<Page />);
    expect(screen.getByTestId("bas")).not.toHaveClass("scroll-reveal-pending");
  });

  it("garde l'animation du bloc quand celle d'un enfant finit avant", () => {
    placeBlocks();
    render(<Page />);
    const bas = screen.getByTestId("bas");
    const carte = bas.appendChild(document.createElement("div"));
    show(bas);
    // `animationend` remonte : la fin de l'animation d'une carte ne doit pas couper celle du bloc.
    carte.dispatchEvent(new Event("animationend", { bubbles: true }));
    expect(bas).toHaveClass("scroll-reveal-in");
    bas.dispatchEvent(new Event("animationend", { bubbles: true }));
    expect(bas).not.toHaveClass("scroll-reveal-in");
  });
});
