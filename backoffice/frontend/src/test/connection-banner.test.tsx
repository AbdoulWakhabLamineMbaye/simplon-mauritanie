import { onlineManager, QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ConnectionBanner } from "@/components/layout/ConnectionBanner";
import { queryKeys } from "@/lib/query-keys";

function QueryProbe({ queryFn }: { queryFn: () => Promise<{ n: number }> }) {
  // Client isolé du test : la clé exacte importe peu, seule la fabrique est imposée par le lint.
  const query = useQuery({ queryKey: queryKeys.dashboard.current(), queryFn });
  return (
    <div>
      <p>{query.data ? `Valeur ${query.data.n}` : "Chargement"}</p>
      <button type="button" onClick={() => void query.refetch()}>
        Relancer la requête
      </button>
    </div>
  );
}

describe("ConnectionBanner", () => {
  afterEach(() => {
    cleanup();
    act(() => onlineManager.setOnline(true));
  });

  it("s’affiche hors ligne, sans bouton, et se masque au retour du réseau", async () => {
    render(<ConnectionBanner />);
    expect(screen.queryByRole("alert")).toBeNull();

    act(() => onlineManager.setOnline(false));
    expect(await screen.findByRole("alert")).toHaveTextContent(/Hors ligne/);
    expect(screen.queryByRole("button")).toBeNull();

    act(() => onlineManager.setOnline(true));
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
  });

  it("ne lance aucune requête hors ligne et une seule au retour du réseau", async () => {
    let n = 0;
    const queryFn = vi.fn(async () => ({ n: ++n }));
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <ConnectionBanner />
        <QueryProbe queryFn={queryFn} />
      </QueryClientProvider>,
    );

    expect(await screen.findByText("Valeur 1")).toBeInTheDocument();
    expect(queryFn).toHaveBeenCalledTimes(1);

    act(() => onlineManager.setOnline(false));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Nouvelle tentative/ })).toBeNull();

    // Hors ligne, relancer la requête ne doit rien envoyer : TanStack la met en pause.
    fireEvent.click(screen.getByRole("button", { name: /Relancer/ }));
    const status = () => client.getQueryState(queryKeys.dashboard.current())?.fetchStatus;
    await waitFor(() => expect(status()).toBe("paused"));
    expect(queryFn).toHaveBeenCalledTimes(1);

    act(() => onlineManager.setOnline(true));
    expect(await screen.findByText("Valeur 2")).toBeInTheDocument();
    await waitFor(() => expect(status()).toBe("idle"));
    expect(queryFn).toHaveBeenCalledTimes(2);
  });
});
