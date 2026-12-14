import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import {
  ContentStatusChart,
  SubmissionsStatusChart,
  SubmissionsTrendChart,
} from "@/features/dashboard/DashboardCharts";
import { findCollection } from "@/lib/collections";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: ReactNode }) => <a>{children}</a>,
}));

beforeAll(() => {
  // jsdom ne mesure rien : sans taille, Recharts ne dessine pas le graphique.
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
    x: 0,
    y: 0,
    top: 0,
    left: 0,
    right: 600,
    bottom: 300,
    width: 600,
    height: 300,
    toJSON: () => ({}),
  });
});

afterAll(() => {
  vi.restoreAllMocks();
});

describe("graphiques du tableau de bord", () => {
  it("garde l’infobulle de Recharts sur la courbe des demandes", () => {
    const { container } = render(
      <SubmissionsTrendChart
        trend={[
          { date: "2026-12-13", count: 2 },
          { date: "2026-12-14", count: 3 },
        ]}
      />,
    );

    // Recharts ignore un <Tooltip> enveloppé dans un autre composant : il n'y aurait plus d'infobulle.
    expect(container.querySelector(".recharts-tooltip-wrapper")).not.toBeNull();
  });

  it("donne aussi en texte les valeurs des barres", () => {
    render(
      <ContentStatusChart
        rows={[{ collection: findCollection("formations")!, published: 13, draft: 7 }]}
      />,
    );
    render(
      <SubmissionsStatusChart rows={[{ value: "new", count: 17 }]} labelFor={() => "Nouvelle"} />,
    );

    expect(screen.getByText("Formations : 13 publié(s), 7 brouillon(s)")).toBeInTheDocument();
    expect(screen.getByText("Nouvelle : 17 demandes")).toBeInTheDocument();
  });
});
