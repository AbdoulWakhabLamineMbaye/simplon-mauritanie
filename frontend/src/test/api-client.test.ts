import { afterEach, describe, expect, it, vi } from "vitest";

import { ApiError, apiRequest } from "@/lib/api/client";
import { uploadAttachment } from "@/lib/api/public";

afterEach(() => {
  vi.restoreAllMocks();
});

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

describe("client de l'API publique", () => {
  it("envoie du JSON sans jamais transmettre de cookie", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(json({ received: true }, 201));

    await expect(
      apiRequest("/forms/contact", { method: "POST", body: JSON.stringify({ a: 1 }) }),
    ).resolves.toEqual({ received: true });

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(String(url)).toMatch(/\/api\/v1\/forms\/contact$/);
    expect(init?.credentials).toBe("omit");
    const headers = new Headers(init?.headers);
    expect(headers.get("accept")).toBe("application/json");
    expect(headers.get("content-type")).toBe("application/json");
  });

  it("transforme une réponse d'erreur de l'API en ApiError avec son code et son message", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      json(
        {
          error: {
            code: "INTAKE_CLOSED",
            message: "Les candidatures pour cette rentrée ne sont pas ouvertes.",
          },
        },
        409,
      ),
    );

    const error = await apiRequest("/forms/candidature-formation").catch((cause: unknown) => cause);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 409,
      code: "INTAKE_CLOSED",
      message: "Les candidatures pour cette rentrée ne sont pas ouvertes.",
    });
  });

  it("signale une coupure réseau par un message compréhensible", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(apiRequest("/trainings")).rejects.toMatchObject({
      code: "NETWORK_ERROR",
      status: 0,
    });
  });

  it("refuse d'envoyer une pièce jointe qui n'est pas un PDF de 2 Mo maximum", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch");
    const image = new File(["x"], "photo.png", { type: "image/png" });
    await expect(uploadAttachment(image)).rejects.toMatchObject({ code: "INVALID_ATTACHMENT" });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
