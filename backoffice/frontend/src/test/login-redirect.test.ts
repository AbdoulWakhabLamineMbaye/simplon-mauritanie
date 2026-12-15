import { describe, expect, it } from "vitest";

import type { SessionUser } from "@/lib/api/types";
import { safeInternalPath } from "@/lib/auth-redirect";
import { Route as ConnexionRoute } from "@/routes/connexion";

const user: SessionUser = {
  id: "u1",
  email: "a@simplon.co",
  role: "admin",
  permissions: [],
  firstName: "Awa",
  lastName: "Diop",
  photo: null,
};

type BeforeLoad = (args: {
  context: { queryClient: { ensureQueryData: () => Promise<unknown> } };
  search: { redirect?: string };
}) => Promise<unknown>;

const beforeLoad = (ConnexionRoute.options as unknown as { beforeLoad: BeforeLoad }).beforeLoad;

/** Destination de la redirection levée par la route, ou `null` si la page de connexion s'affiche. */
async function redirectTarget(session: unknown, redirect?: string): Promise<string | null> {
  try {
    await beforeLoad({
      context: { queryClient: { ensureQueryData: async () => session } },
      search: redirect === undefined ? {} : { redirect },
    });
    return null;
  } catch (error) {
    return (error as Response & { options?: { to?: string } }).options?.to ?? null;
  }
}

describe("redirection depuis /connexion", () => {
  it("envoie un utilisateur déjà connecté au tableau de bord, sans double connexion", async () => {
    await expect(redirectTarget({ user, expiresAt: null })).resolves.toBe("/");
  });

  it("rouvre la page demandée plutôt que le tableau de bord", async () => {
    await expect(redirectTarget({ user, expiresAt: null }, "/demandes?status=new")).resolves.toBe(
      "/demandes?status=new",
    );
  });

  it("laisse la page de connexion s'afficher sans session valide", async () => {
    await expect(redirectTarget({ user: null, expiresAt: null })).resolves.toBeNull();
    await expect(redirectTarget(null)).resolves.toBeNull();
  });

  it("remonte la disponibilité de Google depuis la session lue par beforeLoad", async () => {
    await expect(
      beforeLoad({
        context: {
          queryClient: {
            ensureQueryData: async () => ({
              user: null,
              expiresAt: null,
              googleLoginEnabled: true,
            }),
          },
        },
        search: {},
      }),
    ).resolves.toEqual({ googleEnabled: true });
  });
});

describe("safeInternalPath", () => {
  it("accepte les chemins internes et retombe sur le tableau de bord sinon", () => {
    expect(safeInternalPath("/contenus/formations")).toBe("/contenus/formations");
    expect(safeInternalPath(undefined)).toBe("/");
    expect(safeInternalPath("https://malicious.example")).toBe("/");
    expect(safeInternalPath("//evil.example")).toBe("/");
    expect(safeInternalPath("/connexion")).toBe("/");
    expect(safeInternalPath("/connexion?expired=true")).toBe("/");
  });
});
