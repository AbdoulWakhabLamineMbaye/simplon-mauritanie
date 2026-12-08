import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const { navigateMock, listMock } = vi.hoisted(() => ({
  navigateMock: vi.fn(),
  listMock: vi.fn(),
}));

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => navigateMock,
}));

vi.mock("@/lib/api/endpoints", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/endpoints")>();
  return {
    ...actual,
    activityApi: { ...actual.activityApi, list: listMock, exportPath: () => "/export" },
  };
});

import { ActivityPage } from "@/features/admin/AdminFeatures";

describe("ActivityPage", () => {
  it("ramène une page hors limites à la dernière page", async () => {
    navigateMock.mockReset();
    listMock.mockResolvedValue({
      items: [
        {
          id: "1",
          action: "login",
          actorName: "Admin",
          actorEmail: "admin@example.com",
          entityType: "session",
          entityId: "s1",
          entityLabel: "Connexion",
          ipAddress: null,
          createdAt: "2026-01-01T00:00:00Z",
        },
      ],
      total: 60,
      page: 99,
      pageSize: 50,
    });

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <ActivityPage filters={{ page: 99 }} />
      </QueryClientProvider>,
    );

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith({
        to: "/journal",
        search: { page: 2 },
        replace: true,
      });
    });
  });
});
