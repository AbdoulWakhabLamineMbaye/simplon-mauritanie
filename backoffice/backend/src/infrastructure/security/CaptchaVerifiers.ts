import type { CaptchaVerifier } from "../../domain/services/security/CaptchaVerifier.js";
import { logger } from "../../utils/logger.js";

/** Aucune vérification : utilisé quand CAPTCHA_SECRET est vide (développement, tests). */
export class DisabledCaptchaVerifier implements CaptchaVerifier {
  async verify(): Promise<boolean> {
    return true;
  }
}

/**
 * Vérification auprès du service anti-robot (reCAPTCHA v3 ou Cloudflare Turnstile : même protocole
 * « siteverify »). Pour reCAPTCHA v3, un score inférieur à `minScore` est refusé.
 */
export class SiteverifyCaptchaVerifier implements CaptchaVerifier {
  private readonly secret: string;
  private readonly verifyUrl: string;
  private readonly minScore: number;

  constructor(secret: string, verifyUrl: string, minScore = 0.5) {
    this.secret = secret;
    this.verifyUrl = verifyUrl;
    this.minScore = minScore;
  }

  async verify(token: string | undefined, remoteIp: string | undefined): Promise<boolean> {
    if (!token) return false;
    try {
      const body = new URLSearchParams({ secret: this.secret, response: token });
      if (remoteIp) body.set("remoteip", remoteIp);
      const response = await fetch(this.verifyUrl, { method: "POST", body, signal: AbortSignal.timeout(5000) });
      const result = (await response.json()) as { success?: boolean; score?: number };
      return result.success === true && (result.score === undefined || result.score >= this.minScore);
    } catch (cause) {
      // Service injoignable : on refuse, sans laisser passer les robots en cas de panne.
      logger.error("Vérification anti-robot impossible :", cause);
      return false;
    }
  }
}
