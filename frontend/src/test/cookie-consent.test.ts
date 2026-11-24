import { beforeEach, describe, expect, it } from "vitest";

import { readConsent, saveConsent, visitorId } from "@/lib/cookie-consent";

beforeEach(() => localStorage.clear());

describe("consentement aux cookies", () => {
  it("retient le choix pour la version du bandeau, et le redemande quand la version change", () => {
    expect(readConsent("2026-11")).toBeNull();
    saveConsent("2026-11", { analytics: true, marketing: false });

    expect(readConsent("2026-11")?.choices).toEqual({ analytics: true, marketing: false });
    expect(readConsent("2027-01")).toBeNull();
  });

  it("garde le même identifiant anonyme de visiteur d'une visite à l'autre", () => {
    const first = visitorId();
    expect(first).toMatch(/^[0-9a-f-]{36}$/);
    expect(visitorId()).toBe(first);
  });
});
