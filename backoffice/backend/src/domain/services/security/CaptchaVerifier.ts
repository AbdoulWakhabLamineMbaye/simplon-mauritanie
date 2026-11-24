/** Vérification anti-robot des formulaires publics (reCAPTCHA, Turnstile…). */
export interface CaptchaVerifier {
  /** `true` si le jeton fourni par le navigateur est valide. Ne rejette jamais. */
  verify(token: string | undefined, remoteIp: string | undefined): Promise<boolean>;
}
