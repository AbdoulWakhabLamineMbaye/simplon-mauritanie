import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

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

describe("mesure d'audience", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    document.head.querySelectorAll("script[src*='googletagmanager']").forEach((s) => s.remove());
  });

  it("se coupe au retrait du consentement et se réactive sans recharger le script", async () => {
    vi.stubEnv("VITE_GA_MEASUREMENT_ID", "G-TEST");
    vi.resetModules();
    const { startAnalytics, stopAnalytics } = await import("@/lib/analytics");
    const flag = () => (window as unknown as Record<string, unknown>)["ga-disable-G-TEST"];

    startAnalytics();
    expect(flag()).toBe(false);
    stopAnalytics();
    expect(flag()).toBe(true);
    startAnalytics();
    expect(flag()).toBe(false);
    expect(document.head.querySelectorAll("script[src*='googletagmanager']")).toHaveLength(1);
  });
});
