import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { LoginPage } from "@/features/auth/AuthPages";
import type { GoogleError } from "@/lib/google-errors";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: ReactNode }) => <a>{children}</a>,
  useNavigate: () => vi.fn(),
}));

function renderLogin(googleError?: GoogleError, googleEnabled = true) {
  const client = new QueryClient();
  return render(
    <QueryClientProvider client={client}>
      <LoginPage
        redirect="/demandes"
        expired={false}
        googleError={googleError}
        googleEnabled={googleEnabled}
      />
    </QueryClientProvider>,
  );
}

describe("page de connexion Google", () => {
  it("propose la connexion Google vers le callback de l'API avec la page demandée", () => {
    renderLogin();
    const link = screen.getByRole("link", { name: "Continuer avec Google" });
    expect(link).toHaveAttribute(
      "href",
      expect.stringContaining("/api/v1/auth/google/login?redirect=%2Fdemandes"),
    );
  });

  it("n'affiche pas le bouton Google quand il n'est pas configuré côté API", () => {
    renderLogin(undefined, false);
    expect(screen.queryByRole("link", { name: "Continuer avec Google" })).toBeNull();
  });

  it("explique un refus lié au compte réservé aux adresses existantes @simplon.co", () => {
    renderLogin("google-account");
    expect(
      screen.getByText(/réservée aux comptes @simplon\.co existants et activés/),
    ).toBeInTheDocument();
    expect(screen.getByText(/aucun compte n’a été créé automatiquement/)).toBeInTheDocument();
  });
});
