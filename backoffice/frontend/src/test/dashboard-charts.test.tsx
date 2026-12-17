import { render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import {
  ContentStatusChart,
  SubmissionsStatusChart,
  SubmissionsTrendChart,
  WeeklySubmissionsChart,
} from "@/features/dashboard/DashboardCharts";
import { findCollection } from "@/lib/collections";
import type { SubmissionKind } from "@/lib/api/types";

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

  it("trace l’évolution hebdomadaire par type avec légende, infobulle et équivalent texte", () => {
    const labels: Record<SubmissionKind, string> = {
      contact: "Message de contact",
      training_application: "Candidature à une formation",
      job_application: "Candidature à une offre d’emploi",
      spontaneous_application: "Candidature spontanée",
      partnership_request: "Demande de partenariat",
    };
    const labelFor = (kind: SubmissionKind) => labels[kind];
    const { container } = render(
      <WeeklySubmissionsChart
        labelFor={labelFor}
        weeks={[
          {
            week: "2026-11-09",
            total: 1,
            byKind: [{ kind: "contact", count: 1 }],
          },
          {
            week: "2026-11-16",
            total: 3,
            byKind: [
              { kind: "contact", count: 2 },
              { kind: "training_application", count: 1 },
            ],
          },
        ]}
      />,
    );

    const legend = screen.getByRole("list", { name: "Légende des types de demandes" });
    expect(within(legend).getByText("Message de contact")).toBeInTheDocument();
    expect(within(legend).getByText("Candidature à une formation")).toBeInTheDocument();
    expect(legend).toHaveTextContent("3");
    expect(container.querySelector(".recharts-tooltip-wrapper")).not.toBeNull();
    expect(container.querySelectorAll(".recharts-bar-rectangle").length).toBeGreaterThan(0);
    expect(
      screen.getByText(
        /Semaine du 16 novembre 2026 : 3 demandes \(Message de contact : 2, Candidature à une formation : 1\)/,
      ),
    ).toBeInTheDocument();
  });

  it("annonce l’absence de demandes sur les 8 dernières semaines", () => {
    render(
      <WeeklySubmissionsChart
        weeks={[{ week: "2026-11-16", total: 0, byKind: [] }]}
        labelFor={(kind) => kind}
      />,
    );

    expect(
      screen.getByText("Aucune demande reçue sur les 8 dernières semaines."),
    ).toBeInTheDocument();
  });
});
