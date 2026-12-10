import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ConnectionBanner } from "@/components/layout/ConnectionBanner";

function setOnline(value: boolean) {
  Object.defineProperty(window.navigator, "onLine", { configurable: true, value });
}

describe("ConnectionBanner", () => {
  afterEach(() => {
    cleanup();
    setOnline(true);
  });

  it("s’affiche hors ligne, réessaie à la demande et se masque au retour du réseau", async () => {
    setOnline(true);
    const client = new QueryClient();
    const refetch = vi.spyOn(client, "refetchQueries").mockResolvedValue(undefined);
    render(
      <QueryClientProvider client={client}>
        <ConnectionBanner />
      </QueryClientProvider>,
    );
    expect(screen.queryByRole("alert")).toBeNull();

    setOnline(false);
    fireEvent(window, new Event("offline"));
    expect(await screen.findByRole("alert")).toHaveTextContent(/Hors ligne/);

    fireEvent.click(screen.getByRole("button", { name: /Nouvelle tentative/ }));
    await waitFor(() => expect(refetch).toHaveBeenCalledWith({ type: "active" }));

    setOnline(true);
    fireEvent(window, new Event("online"));
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
    expect(refetch).toHaveBeenCalledTimes(2);
  });
});
