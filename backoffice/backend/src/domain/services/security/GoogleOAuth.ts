/** Identité lue dans un id-token Google vérifié. */
export interface GoogleIdentity {
  /** Sujet Google (identifiant stable de l'utilisateur chez Google). */
  sub: string;
  email: string;
  emailVerified: boolean;
  /** Domaine Google Workspace (`hd`) quand Google le fournit : seul lui atteste l'organisation. */
  hostedDomain?: string | undefined;
  /** Nonce renvoyé tel quel par Google si l'autorisation en a demandé un. */
  nonce?: string | undefined;
}

/** Échange du code d'autorisation contre les jetons Google (appel HTTP, en infrastructure). */
export interface GoogleOAuthClient {
  /**
   * Id-token obtenu en échange du code, ou `null` si Google refuse le code.
   * Rejette avec `googleLoginUnavailable` si l'échange échoue techniquement (réseau, 5xx Google).
   */
  exchangeCode(code: string, redirectUri: string): Promise<string | null>;
}

/** Vérification d'un id-token Google : signature, audience, dates et e-mail vérifié. */
export interface GoogleIdTokenVerifier {
  /** Identité du jeton, ou `null` si le jeton est invalide ou son nonce ne correspond pas. */
  verify(idToken: string, expectedNonce?: string | undefined): Promise<GoogleIdentity | null>;
}
