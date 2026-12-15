import { describe, expect, it } from "vitest";

import { formatCountdown, formatRemaining, linkExpiry } from "@/lib/link-expiry";

const NOW = Date.parse("2026-12-14T12:00:00Z");
const inMs = (ms: number) => new Date(NOW + ms).toISOString();

describe("expiration d'un lien reçu par e-mail", () => {
  it("ne signale rien quand l'expiration est inconnue ou invalide", () => {
    const expected = { remainingMs: null, expired: false, expiringSoon: false };
    expect(linkExpiry(undefined, NOW)).toEqual(expected);
    expect(linkExpiry("pas une date", NOW)).toEqual(expected);
  });

  it("reste silencieuse tant qu'il reste plus de 5 minutes", () => {
    const expiry = linkExpiry(inMs(60 * 60 * 1000), NOW);
    expect(expiry.expired).toBe(false);
    expect(expiry.expiringSoon).toBe(false);
  });

  it("avertit dans les 5 dernières minutes, puis signale l'expiration", () => {
    expect(linkExpiry(inMs(4 * 60 * 1000), NOW)).toMatchObject({
      expired: false,
      expiringSoon: true,
    });
    expect(linkExpiry(inMs(0), NOW)).toMatchObject({ expired: true, expiringSoon: false });
    expect(linkExpiry(inMs(-1000), NOW)).toMatchObject({ expired: true, expiringSoon: false });
  });
});

describe("compte à rebours", () => {
  it("formate le temps restant en mm:ss, à la seconde supérieure", () => {
    expect(formatCountdown(4 * 60_000 + 32_000)).toBe("04:32");
    expect(formatCountdown(30_500)).toBe("00:31");
    expect(formatCountdown(0)).toBe("00:00");
  });
});

describe("temps restant avant expiration", () => {
  it("formate les minutes restantes", () => {
    expect(formatRemaining(30_000)).toBe("moins d’une minute");
    expect(formatRemaining(61_000)).toBe("2 minutes");
    expect(formatRemaining(4 * 60_000)).toBe("4 minutes");
  });
});
