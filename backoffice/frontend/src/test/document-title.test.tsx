import { render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { locationMock } = vi.hoisted(() => ({ locationMock: vi.fn() }));

vi.mock("@tanstack/react-router", () => ({
  useLocation: () => locationMock(),
}));

import { DocumentTitle } from "@/components/layout/DocumentTitle";

beforeEach(() => {
  vi.clearAllMocks();
  document.title = "Back-office Simplon Mauritanie";
});

afterEach(() => {
  document.title = "Back-office Simplon Mauritanie";
});

describe("DocumentTitle", () => {
  it("pose le titre de l'écran dès le montage", () => {
    locationMock.mockReturnValue({ pathname: "/contenus/formations", searchStr: "" });
    render(<DocumentTitle />);

    expect(document.title).toBe("Formations — Back-office Simplon Mauritanie");
  });

  it("met à jour le titre à chaque navigation, y compris la corbeille", () => {
    locationMock.mockReturnValue({ pathname: "/demandes", searchStr: "" });
    const { rerender } = render(<DocumentTitle />);
    expect(document.title).toBe("Boîte de réception — Back-office Simplon Mauritanie");

    locationMock.mockReturnValue({ pathname: "/demandes", searchStr: "?trashed=true" });
    rerender(<DocumentTitle />);
    expect(document.title).toBe("Corbeille — Back-office Simplon Mauritanie");

    locationMock.mockReturnValue({ pathname: "/connexion", searchStr: "" });
    rerender(<DocumentTitle />);
    expect(document.title).toBe("Connexion — Back-office Simplon Mauritanie");
  });
});
