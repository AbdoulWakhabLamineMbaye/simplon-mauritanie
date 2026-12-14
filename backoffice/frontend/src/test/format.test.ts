import { describe, expect, it } from "vitest";

import { truncateText } from "@/lib/format";

describe("troncature des textes", () => {
  it("laisse intact un texte qui tient dans la limite", () => {
    expect(truncateText("Texte court", 20)).toBe("Texte court");
  });

  it("coupe au nombre de caractères demandé, points de suspension compris", () => {
    const result = truncateText("Un texte beaucoup trop long", 10);
    expect(result).toBe("Un texte…");
    expect(result.length).toBeLessThanOrEqual(10);
  });

  it("utilise la limite par défaut pour les descriptions longues", () => {
    const result = truncateText("a".repeat(200));
    expect(result).toHaveLength(160);
    expect(result.endsWith("…")).toBe(true);
  });
});
