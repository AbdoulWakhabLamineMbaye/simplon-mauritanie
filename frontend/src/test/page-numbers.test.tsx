import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { PageNumbers } from "@/components/shared/PageNumbers";

import { renderWithRouter } from "./render";

describe("PageNumbers", () => {
  it("garde les flèches focalisables en bout de liste et n'affiche rien avec une page", async () => {
    const { rerender } = await renderWithRouter(
      <PageNumbers page={1} pages={3} onChange={() => {}} label="Pages" />,
    );
    expect(screen.getByRole("button", { name: "Page précédente" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    expect(screen.getByRole("button", { name: "Page suivante" })).toHaveAttribute(
      "aria-disabled",
      "false",
    );
    // Le changement de page est annoncé aux lecteurs d'écran.
    expect(screen.getByRole("status")).toHaveTextContent("Page 1 sur 3");
    rerender(<PageNumbers page={1} pages={1} onChange={() => {}} label="Pages" />);
    expect(screen.queryByRole("navigation")).toBeNull();
  });
});

describe("PageNumbers › navigation", () => {
  it("signale la page choisie, sans réagir aux flèches en bout de liste", async () => {
    const onChange = vi.fn();
    await renderWithRouter(<PageNumbers page={3} pages={3} onChange={onChange} label="Pages" />);
    fireEvent.click(screen.getByRole("button", { name: "Page 2" }));
    expect(onChange).toHaveBeenLastCalledWith(2);
    fireEvent.click(screen.getByRole("button", { name: "Page suivante" }));
    expect(onChange).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Page précédente" }));
    expect(onChange).toHaveBeenLastCalledWith(2);
  });
});
