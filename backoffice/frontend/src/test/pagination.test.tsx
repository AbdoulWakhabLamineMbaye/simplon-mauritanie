import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Pagination } from "@/components/shared/pagination";

describe("Pagination", () => {
  it("n'affiche rien lorsqu'il n'y a qu'une page", () => {
    const { container } = render(
      <Pagination currentPage={1} totalPages={1} onPageChange={vi.fn()} />,
    );

    expect(container.firstChild).toBeNull();
  });

  it("désactive le bouton Précédent en page 1", () => {
    render(<Pagination currentPage={1} totalPages={3} onPageChange={vi.fn()} />);

    expect(screen.getByRole("button", { name: /précédent/i })).toBeDisabled();
  });

  it("appelle onPageChange(3) en cliquant sur Suivant depuis la page 2", () => {
    const onPageChange = vi.fn();

    render(<Pagination currentPage={2} totalPages={3} onPageChange={onPageChange} />);

    fireEvent.click(screen.getByRole("button", { name: /suivant/i }));

    expect(onPageChange).toHaveBeenCalledWith(3);
  });
});
