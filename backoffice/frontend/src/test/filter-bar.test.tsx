import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { FilterBar, type FilterField } from "@/components/shared/filter-bar";

type TestFilters = {
  search?: string;
  status?: string;
  unread?: boolean;
};

const FIELDS: FilterField<TestFilters>[] = [
  { type: "search", key: "search", label: "Rechercher", placeholder: "Nom, e-mail…" },
  {
    type: "select",
    key: "status",
    label: "Statut",
    allLabel: "Tous les statuts",
    options: [
      { value: "new", label: "Nouvelle" },
      { value: "processed", label: "Traitée" },
    ],
  },
  { type: "checkbox", key: "unread", label: "Non lues" },
];

describe("FilterBar", () => {
  it("émet la recherche seulement après le délai, en remplaçant l'historique", () => {
    vi.useFakeTimers();
    const onChange = vi.fn();
    render(<FilterBar fields={FIELDS} values={{}} onChange={onChange} />);

    fireEvent.change(screen.getByRole("textbox", { name: "Rechercher" }), {
      target: { value: "contact" },
    });

    expect(onChange).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(onChange).toHaveBeenCalledWith({ search: "contact" }, { replace: true });
    vi.useRealTimers();
  });

  it("réaligne la recherche quand l'adresse change", () => {
    const { rerender } = render(
      <FilterBar fields={FIELDS} values={{ search: "ancien" }} onChange={vi.fn()} />,
    );

    expect(screen.getByRole("textbox", { name: "Rechercher" })).toHaveValue("ancien");

    rerender(<FilterBar fields={FIELDS} values={{}} onChange={vi.fn()} />);

    expect(screen.getByRole("textbox", { name: "Rechercher" })).toHaveValue("");
  });

  it("émet une case à cocher cochée puis décochée", () => {
    const onChange = vi.fn();
    const { rerender } = render(<FilterBar fields={FIELDS} values={{}} onChange={onChange} />);

    fireEvent.click(screen.getByRole("checkbox", { name: "Non lues" }));
    expect(onChange).toHaveBeenCalledWith({ unread: true });

    rerender(<FilterBar fields={FIELDS} values={{ unread: true }} onChange={onChange} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Non lues" }));
    expect(onChange).toHaveBeenLastCalledWith({ unread: undefined });
  });

  it("émet la valeur choisie dans la liste", async () => {
    const onChange = vi.fn();
    render(<FilterBar fields={FIELDS} values={{}} onChange={onChange} />);

    fireEvent.keyDown(screen.getByRole("combobox", { name: "Statut" }), { key: "ArrowDown" });
    fireEvent.click(await screen.findByRole("option", { name: "Traitée" }));

    expect(onChange).toHaveBeenCalledWith({ status: "processed" });
  });

  it("réinitialise tous les filtres actifs", () => {
    const onChange = vi.fn();
    render(
      <FilterBar
        fields={FIELDS}
        values={{ search: "Aminata", status: "new", unread: true }}
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /réinitialiser/i }));

    expect(onChange).toHaveBeenCalledWith({
      search: undefined,
      status: undefined,
      unread: undefined,
    });
  });

  it("n'affiche pas le bouton de réinitialisation sans filtre actif", () => {
    render(<FilterBar fields={FIELDS} values={{}} onChange={vi.fn()} />);

    expect(screen.queryByRole("button", { name: /réinitialiser/i })).not.toBeInTheDocument();
  });
});
