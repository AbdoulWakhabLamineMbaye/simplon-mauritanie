import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

const { navigateMock, listMock } = vi.hoisted(() => ({
  navigateMock: vi.fn(),
  listMock: vi.fn(),
}));

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => navigateMock,
  Link: ({ children }: { children: ReactNode }) => <a>{children}</a>,
  linkOptions: (options: unknown) => options,
}));

vi.mock("@/lib/api/endpoints", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/endpoints")>();
  return {
    ...actual,
    submissionsApi: {
      ...actual.submissionsApi,
      list: listMock,
      meta: vi.fn().mockResolvedValue({ kinds: [] }),
    },
  };
});

import { InboxPage } from "@/features/inbox/InboxFeature";

describe("InboxPage", () => {
  it("ramène une page vidée à la dernière page", async () => {
    listMock.mockResolvedValue({ items: [], total: 40, page: 3, pageSize: 20 });
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <InboxPage filters={{ page: 3 }} />
      </QueryClientProvider>,
    );
    await waitFor(() =>
      expect(navigateMock).toHaveBeenCalledWith({
        to: "/demandes",
        search: { page: 2 },
        replace: true,
      }),
    );
  });
});
