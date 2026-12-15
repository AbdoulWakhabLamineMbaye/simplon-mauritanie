import { describe, expect, it } from "vitest";

import { isGoogleError } from "@/lib/google-errors";

describe("isGoogleError", () => {
  it("accepte les motifs Google connus", () => {
    expect(isGoogleError("google")).toBe(true);
    expect(isGoogleError("google-account")).toBe(true);
    expect(isGoogleError("google-unavailable")).toBe(true);
    expect(isGoogleError("google-rate")).toBe(true);
  });

  it("refuse les clés héritées de Object.prototype et le reste", () => {
    expect(isGoogleError("toString")).toBe(false);
    expect(isGoogleError("__proto__")).toBe(false);
    expect(isGoogleError("autre")).toBe(false);
    expect(isGoogleError(undefined)).toBe(false);
    expect(isGoogleError(42)).toBe(false);
  });
});
