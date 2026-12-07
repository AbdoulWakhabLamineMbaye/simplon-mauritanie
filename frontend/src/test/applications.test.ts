import { describe, expect, it } from "vitest";

import type { Intake, Training } from "@/lib/api/types";
import { applicationTargets, preselectedTarget } from "@/lib/applications";

const training = (id: string, slug: string) => ({ id, slug, title: slug }) as Training;
const intake = (id: string, trainingId: string, extra: Partial<Intake> = {}) =>
  ({
    id,
    trainingId,
    title: `Rentrée ${id}`,
    phase: "open",
    applyUrl: null,
    startsAt: null,
    ...extra,
  }) as Intake;

const trainings = [training("t1", "devops"), training("t2", "data")];

describe("choix de la candidature", () => {
  it("propose les rentrées ouvertes sans lien externe", () => {
    const intakes = [
      intake("i1", "t1"),
      intake("i2", "t2", { applyUrl: "https://exemple.com" }),
      intake("i3", "t2", { phase: "upcoming" }),
    ];
    expect(applicationTargets(intakes, trainings).map((target) => target.value)).toEqual([
      "intake:i1",
    ]);
  });

  it("propose les formations quand aucune rentrée n'est ouverte", () => {
    expect(applicationTargets([], trainings).map((target) => target.value)).toEqual([
      "training:t1",
      "training:t2",
    ]);
  });

  it("présélectionne la rentrée demandée, sinon celle de la formation, sinon la formation", () => {
    const intakes = [intake("i1", "t1")];
    const targets = applicationTargets(intakes, trainings);
    expect(preselectedTarget(targets, intakes, trainings, { rentree: "i1" })).toBe("intake:i1");
    expect(preselectedTarget(targets, intakes, trainings, { formation: "devops" })).toBe(
      "intake:i1",
    );
    expect(preselectedTarget(targets, intakes, trainings, { formation: "inconnue" })).toBe("");

    const noIntake = applicationTargets([], trainings);
    expect(preselectedTarget(noIntake, [], trainings, { formation: "data" })).toBe("training:t2");
  });
});
