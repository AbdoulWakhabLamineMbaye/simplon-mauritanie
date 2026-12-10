import { onlineManager } from "@tanstack/react-query";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ConnectionBanner } from "@/components/layout/ConnectionBanner";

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
});
