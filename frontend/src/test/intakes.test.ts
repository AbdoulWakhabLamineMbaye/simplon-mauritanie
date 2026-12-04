import { describe, expect, it } from "vitest";

import type { Intake } from "@/lib/api/types";
import { hasStarted, splitIntakes } from "@/lib/intakes";

const now = new Date("2026-12-03T10:00:00Z");
const intake = (id: string, phase: Intake["phase"], startsAt: string | null) =>
  ({ id, phase, startsAt }) as Intake;

describe("classement des rentrées", () => {
  it("considère une session commencée dès son jour de début", () => {
    expect(hasStarted({ startsAt: "2026-12-03T08:00:00Z" }, now)).toBe(true);
    expect(hasStarted({ startsAt: "2026-12-04T08:00:00Z" }, now)).toBe(false);
    expect(hasStarted({ startsAt: null }, now)).toBe(false);
  });

  it("sépare les rentrées à venir (ouvertes d'abord) des sessions en cours", () => {
    const { upcoming, ongoing } = splitIntakes(
      [
        intake("a", "upcoming", "2027-03-01T08:00:00Z"),
        intake("b", "open", "2027-01-12T08:00:00Z"),
        intake("c", "open", "2026-10-01T08:00:00Z"),
        intake("d", "open", "2026-11-02T08:00:00Z"),
      ],
      now,
    );
    expect(upcoming.map((item) => item.id)).toEqual(["b", "a"]);
    expect(ongoing.map((item) => item.id)).toEqual(["d", "c"]);
  });
});
