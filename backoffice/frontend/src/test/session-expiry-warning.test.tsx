import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SessionExpiryWarning } from "@/components/layout/SessionExpiryWarning";
import { ApiError } from "@/lib/api/client";
import { authApi } from "@/lib/api/endpoints";
import type { SessionUser } from "@/lib/api/types";
import { sessionQuery } from "@/lib/session";

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => vi.fn(),
}));

vi.mock("sonner", () => ({
  toast: { success: vi.fn() },
}));

const user: SessionUser = {
  id: "u1",
  email: "a@simplon.co",
  role: "admin",
  permissions: [],
  firstName: "Awa",
  lastName: "Diop",
  photo: null,
};

function renderWarning(expiresAt: string, children?: React.ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  client.setQueryData(sessionQuery.queryKey, { user, expiresAt, googleLoginEnabled: true });
  const view = render(
    <QueryClientProvider client={client}>
      {children ?? <SessionExpiryWarning />}
    </QueryClientProvider>,
  );
  return { client, ...view };
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("avertissement avant expiration de la session", () => {
  it("ne montre rien tant qu'il reste plus de 5 minutes", () => {
    renderWarning(new Date(Date.now() + 60 * 60 * 1000).toISOString());
    expect(screen.queryByRole("button", { name: "Se reconnecter" })).toBeNull();
  });

  it("affiche le compte à rebours dans les 5 dernières minutes", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-14T12:00:00Z"));
    renderWarning(new Date(Date.parse("2026-12-14T12:00:00Z") + 272_000).toISOString());

    expect(screen.getByText("04:32")).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(1_000);
    });
    expect(screen.getByText("04:31")).toBeInTheDocument();
  });

  it("prolonge la session sans toucher à la saisie en cours dans la page", async () => {
    const newExpiry = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    const refresh = vi.spyOn(authApi, "refreshSession").mockResolvedValue({ expiresAt: newExpiry });
    const { client } = renderWarning(
      new Date(Date.now() + 240_000).toISOString(),
      <>
        <input aria-label="Saisie en cours" />
        <SessionExpiryWarning />
      </>,
    );
    const input = screen.getByLabelText("Saisie en cours");
    fireEvent.change(input, { target: { value: "Mon brouillon" } });

    fireEvent.click(screen.getByRole("button", { name: "Se reconnecter" }));
    fireEvent.change(screen.getByLabelText("Mot de passe"), { target: { value: "secret1@" } });
    fireEvent.click(screen.getByRole("button", { name: "Prolonger la session" }));

    await waitFor(() => {
      expect(screen.queryByRole("button", { name: "Se reconnecter" })).toBeNull();
    });
    expect(refresh).toHaveBeenCalledWith("secret1@");
    expect(input).toHaveValue("Mon brouillon");
    expect(client.getQueryData<{ expiresAt: string }>(sessionQuery.queryKey)?.expiresAt).toBe(
      newExpiry,
    );
  });

  it("signale un mauvais mot de passe sans perdre la saisie", async () => {
    vi.spyOn(authApi, "refreshSession").mockRejectedValue(
      new ApiError("Mot de passe incorrect.", 401, "INVALID_CREDENTIALS"),
    );
    renderWarning(
      new Date(Date.now() + 240_000).toISOString(),
      <>
        <input aria-label="Saisie en cours" />
        <SessionExpiryWarning />
      </>,
    );
    const input = screen.getByLabelText("Saisie en cours");
    fireEvent.change(input, { target: { value: "Mon brouillon" } });

    fireEvent.click(screen.getByRole("button", { name: "Se reconnecter" }));
    fireEvent.change(screen.getByLabelText("Mot de passe"), { target: { value: "mauvais" } });
    fireEvent.click(screen.getByRole("button", { name: "Prolonger la session" }));

    expect(await screen.findByText("Mot de passe incorrect.")).toBeInTheDocument();
    expect(input).toHaveValue("Mon brouillon");
  });

  it("vide la session en cache avant de renvoyer une session expirée vers la connexion", async () => {
    const { client } = renderWarning(new Date(Date.now() - 1000).toISOString());
    fireEvent.click(screen.getByRole("button", { name: "Se reconnecter" }));
    await waitFor(() => {
      // La session est vidée, mais la disponibilité de Google (config API) est conservée.
      expect(client.getQueryData(sessionQuery.queryKey)).toEqual({
        user: null,
        expiresAt: null,
        googleLoginEnabled: true,
      });
    });
  });

  it("rend le focus au bouton à la fermeture de la fenêtre (Échap)", async () => {
    renderWarning(new Date(Date.now() + 240_000).toISOString());
    const button = screen.getByRole("button", { name: "Se reconnecter" });
    fireEvent.click(button);
    expect(screen.getByLabelText("Mot de passe")).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByLabelText("Mot de passe")).toBeNull();
    });
    expect(button).toHaveFocus();
  });
});
