import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

const { getMock, metaMock } = vi.hoisted(() => ({ getMock: vi.fn(), metaMock: vi.fn() }));

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => vi.fn(),
  Link: ({ children }: { children: ReactNode }) => <a>{children}</a>,
  linkOptions: (options: unknown) => options,
}));

vi.mock("@/lib/api/endpoints", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/endpoints")>();
  return { ...actual, submissionsApi: { ...actual.submissionsApi, get: getMock, meta: metaMock } };
});

import { SubmissionDetail } from "@/features/inbox/InboxFeature";

describe("SubmissionDetail", () => {
  it("ne recharge pas la demande qu'il vient d'ouvrir", async () => {
    metaMock.mockResolvedValue({ kinds: [] });
    getMock.mockResolvedValue({
      id: "d-1",
      kind: "contact",
      status: "new",
      fullName: "Aïcha Diallo",
      email: "aicha@example.com",
      phone: null,
      subject: "Question",
      targetId: null,
      notes: "",
      data: {},
      attachments: [],
      readAt: "2026-12-10T08:00:00.000Z",
      createdAt: "2026-12-10T07:00:00.000Z",
      updatedAt: "2026-12-10T08:00:00.000Z",
      deletedAt: null,
    });
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <SubmissionDetail id="d-1" />
      </QueryClientProvider>,
    );
    await screen.findByText(/Enregistrer/);
    await new Promise((resolve) => setTimeout(resolve, 200));
    await waitFor(() => expect(getMock).toHaveBeenCalledTimes(1));
    expect(metaMock).toHaveBeenCalledTimes(1);
  });
});
