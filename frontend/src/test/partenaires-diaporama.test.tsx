import { act, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { useEffect } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PartnersSection } from "@/features/partnerships/sections";
import type { Partner } from "@/lib/api/types";

// Dans jsdom, le carrousel ne défile pas vraiment : on le remplace par une version simple dont l'API est
// espionnée (`scrollNext`, `scrollPrev`).
const scrollNext = vi.fn();
const scrollPrev = vi.fn();
const fakeApi = {
  scrollNext,
  scrollPrev,
  canScrollPrev: () => true,
  canScrollNext: () => true,
  on: () => fakeApi,
  off: () => fakeApi,
};
vi.mock("@/components/ui/carousel", () => ({
  Carousel: ({
    setApi,
    children,
    ...props
  }: {
    setApi?: (api: unknown) => void;
    children: ReactNode;
    "aria-label"?: string;
  }) => {
    useEffect(() => setApi?.(fakeApi), [setApi]);
    return (
      <div role="region" aria-label={props["aria-label"]}>
        {children}
      </div>
    );
  },
  CarouselContent: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  CarouselItem: ({ children, ...props }: { children: ReactNode; "aria-label"?: string }) => (
    <div role="group" aria-label={props["aria-label"]}>
      {children}
    </div>
  ),
}));

const partner = (index: number) =>
  ({
    id: `r-${index}`,
    name: `Recruteur ${index + 1}`,
    logoUrl: null,
    websiteUrl: null,
    category: "recruiter",
  }) as unknown as Partner;

const content = {
  title: "Nos partenaires",
  groups: [{ category: "recruiter" as const, title: "Ils recrutent nos talents" }],
};

/** Simule le réglage « réduire les animations » du système. */
function reduceMotion(reduce: boolean) {
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query: string) =>
      ({
        matches: reduce && query.includes("prefers-reduced-motion"),
        media: query,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
      }) as MediaQueryList,
  );
}

beforeEach(() => {
  scrollNext.mockReset();
  scrollPrev.mockReset();
  reduceMotion(false);
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("PartnersSection › défilement automatique", () => {
  it("passe à la diapositive suivante toutes les 4 secondes", () => {
    render(
      <PartnersSection
        partners={Array.from({ length: 8 }, (_, i) => partner(i))}
        content={content}
      />,
    );
    act(() => vi.advanceTimersByTime(3999));
    expect(scrollNext).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(scrollNext).toHaveBeenCalledTimes(1);
    act(() => vi.advanceTimersByTime(8000));
    expect(scrollNext).toHaveBeenCalledTimes(3);
  });

  it("se met en pause sous la souris, puis reprend", () => {
    render(
      <PartnersSection
        partners={Array.from({ length: 8 }, (_, i) => partner(i))}
        content={content}
      />,
    );
    const slides = screen.getByRole("region", { name: "Ils recrutent nos talents" }).parentElement!;
    fireEvent.mouseEnter(slides);
    act(() => vi.advanceTimersByTime(12000));
    expect(scrollNext).not.toHaveBeenCalled();
    fireEvent.mouseLeave(slides);
    act(() => vi.advanceTimersByTime(4000));
    expect(scrollNext).toHaveBeenCalledTimes(1);
  });

  it("s'arrête avec le bouton pause, puis reprend (écrans tactiles)", () => {
    render(
      <PartnersSection
        partners={Array.from({ length: 8 }, (_, i) => partner(i))}
        content={content}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Mettre le défilement .* en pause/ }));
    act(() => vi.advanceTimersByTime(12000));
    expect(scrollNext).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /Reprendre le défilement/ }));
    act(() => vi.advanceTimersByTime(4000));
    expect(scrollNext).toHaveBeenCalledTimes(1);
  });

  it("ne défile pas quand une seule diapositive suffit", () => {
    render(<PartnersSection partners={[partner(0), partner(1)]} content={content} />);
    act(() => vi.advanceTimersByTime(12000));
    expect(scrollNext).not.toHaveBeenCalled();
  });
});

describe("PartnersSection › réduire les animations, sans flèches", () => {
  const eight = () => Array.from({ length: 8 }, (_, i) => partner(i));

  it("ne défile pas seul quand l'utilisateur réduit les animations", () => {
    reduceMotion(true);
    render(<PartnersSection partners={eight()} content={content} />);
    act(() => vi.advanceTimersByTime(12000));
    expect(scrollNext).not.toHaveBeenCalled();
  });

  it("affiche alors tous les logos d'un coup, sans diapositives", () => {
    reduceMotion(true);
    render(<PartnersSection partners={eight()} content={content} />);
    expect(screen.getAllByRole("group")).toHaveLength(1);
    expect(screen.getAllByRole("listitem")).toHaveLength(8);
    // Rien ne défile : pas de bouton pause non plus.
    expect(screen.queryByRole("button", { name: /en pause/ })).not.toBeInTheDocument();
  });

  it("n'affiche aucune flèche : le diaporama avance seul", () => {
    render(<PartnersSection partners={eight()} content={content} />);
    expect(screen.queryByRole("button", { name: /Faire défiler/ })).not.toBeInTheDocument();
  });
});
