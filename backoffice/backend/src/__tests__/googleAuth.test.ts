import { generateKeyPairSync, sign } from "node:crypto";
import request from "supertest";
import { LoginWithGoogleUseCase } from "../application/use-cases/users/LoginWithGoogleUseCase.js";
import { googleLoginUnavailable } from "../domain/errors/DomainError.js";
import { env } from "../infrastructure/config/index.js";
import {
  GoogleJwksIdTokenVerifier,
  HttpGoogleOAuthClient,
} from "../infrastructure/security/GoogleVerifiers.js";
import { logger } from "../utils/logger.js";
import { buildUser } from "../test-utils/factories/user.factory.js";
import { InMemorySessionRepository, InMemoryUserRepository } from "../test-utils/InMemoryRepositories.js";
import { API, buildTestApp } from "../test-utils/testApp.js";

const HOUR = 60 * 60 * 1000;

describe("LoginWithGoogleUseCase", () => {
  async function setup(
    identity: {
      email?: string | undefined;
      emailVerified: boolean;
      hostedDomain?: string | undefined;
    },
    userOverrides = {},
  ) {
    const user = await buildUser(userOverrides);
    const users = new InMemoryUserRepository([user]);
    const sessions = new InMemorySessionRepository();
    const verifier = {
      verify: async () => ({
        sub: "google-1",
        email: identity.email ?? user.email,
        emailVerified: identity.emailVerified,
        hostedDomain: identity.hostedDomain ?? "simplon.co",
      }),
    };
    const login = new LoginWithGoogleUseCase(users, sessions, verifier, HOUR);
    return { user, sessions, login };
  }

  it("ouvre une session pour un compte existant, actif et @simplon.co", async () => {
    const { user, sessions, login } = await setup({ emailVerified: true });
    const result = await login.execute("id-token");
    expect(result.user.id).toBe(user.id);
    expect(sessions.sessions.size).toBe(1);
  });

  it("refuse un e-mail non vérifié, hors domaine, inconnu, désactivé ou non activé, sans créer de compte", async () => {
    // Sans `email`, l'identité Google reprend l'adresse du compte créé par setup : seul le motif change.
    const cases = [
      { identity: { emailVerified: false }, overrides: {} },
      { identity: { email: "awa@gmail.com", emailVerified: true }, overrides: {} },
      { identity: { emailVerified: true, hostedDomain: "" }, overrides: {} },
      { identity: { emailVerified: true, hostedDomain: "autre.co" }, overrides: {} },
      { identity: { email: "inconnu@simplon.co", emailVerified: true }, overrides: {} },
      { identity: { emailVerified: true }, overrides: { isActive: false } },
      { identity: { emailVerified: true }, overrides: { activatedAt: null } },
    ];

    for (const { identity, overrides } of cases) {
      const { sessions, login } = await setup(identity, overrides);
      await expect(login.execute("id-token")).rejects.toMatchObject({
        code: "GOOGLE_ACCOUNT_NOT_ALLOWED",
      });
      expect(sessions.sessions.size).toBe(0);
    }
  });
});

describe("HttpGoogleOAuthClient (échange du code)", () => {
  const originalFetch = globalThis.fetch;
  const originalLogError = logger.error;
  let logs: string[] = [];

  beforeEach(() => {
    logs = [];
    logger.error = (...args: unknown[]) => {
      logs.push(args.join(" "));
    };
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    logger.error = originalLogError;
  });

  function stubExchange(status: number, body: unknown) {
    globalThis.fetch = (async () => ({
      ok: status >= 200 && status < 300,
      status,
      json: async () => body,
    })) as unknown as typeof fetch;
  }

  it("journalise un refus de Google (sans le code) et rend null", async () => {
    stubExchange(400, { error: "invalid_grant" });
    const client = new HttpGoogleOAuthClient("client-id", "client-secret");
    await expect(client.exchangeCode("code-secret-xyz", "http://localhost/callback")).resolves.toBeNull();
    expect(logs.join("\n")).toContain("HTTP 400");
    expect(logs.join("\n")).toContain("invalid_grant");
    expect(logs.join("\n")).not.toContain("code-secret-xyz");
  });

  it("journalise et signale l'indisponibilité sur une panne de Google", async () => {
    stubExchange(503, { error: "backend unavailable" });
    const client = new HttpGoogleOAuthClient("client-id", "client-secret");
    await expect(client.exchangeCode("code-secret-xyz", "http://localhost/callback")).rejects.toMatchObject({
      code: "GOOGLE_LOGIN_UNAVAILABLE",
    });
    expect(logs.join("\n")).toContain("HTTP 503");
    expect(logs.join("\n")).not.toContain("code-secret-xyz");
  });
});

describe("GoogleJwksIdTokenVerifier", () => {
  const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const jwk = {
    ...(publicKey.export({ format: "jwk" }) as { kty: string; n: string; e: string }),
    kid: "test-key",
    alg: "RS256",
    use: "sig",
  };
  const clientId = "test-client.apps.googleusercontent.com";

  function signToken(claims: Record<string, unknown>, key = privateKey): string {
    const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
    const data = `${encode({ alg: "RS256", typ: "JWT", kid: "test-key" })}.${encode(claims)}`;
    return `${data}.${sign("RSA-SHA256", Buffer.from(data), key).toString("base64url")}`;
  }

  function validClaims(overrides: Record<string, unknown> = {}) {
    const now = Math.floor(Date.now() / 1000);
    return {
      iss: "https://accounts.google.com",
      aud: clientId,
      sub: "google-1",
      email: "awa@simplon.co",
      email_verified: true,
      hd: "simplon.co",
      iat: now,
      exp: now + 3600,
      ...overrides,
    };
  }

  let verifier: GoogleJwksIdTokenVerifier;
  const originalFetch = globalThis.fetch;

  beforeAll(() => {
    const fetchMock = async () => ({
      ok: true,
      headers: new Headers({ "cache-control": "public, max-age=3600" }),
      json: async () => ({ keys: [jwk] }),
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    verifier = new GoogleJwksIdTokenVerifier(clientId);
  });

  afterAll(() => {
    globalThis.fetch = originalFetch;
  });

  it("accepte un jeton signé par Google avec la bonne audience", async () => {
    await expect(verifier.verify(signToken(validClaims()))).resolves.toMatchObject({
      sub: "google-1",
      email: "awa@simplon.co",
      emailVerified: true,
      hostedDomain: "simplon.co",
    });
  });

  it("refuse une signature d'un autre émetteur, une mauvaise audience et un jeton expiré", async () => {
    const other = generateKeyPairSync("rsa", { modulusLength: 2048 });
    await expect(verifier.verify(signToken(validClaims(), other.privateKey))).resolves.toBeNull();
    await expect(
      verifier.verify(signToken(validClaims({ aud: "autre-client" }))),
    ).resolves.toBeNull();
    await expect(
      verifier.verify(signToken(validClaims({ exp: Math.floor(Date.now() / 1000) - 10 }))),
    ).resolves.toBeNull();
  });

  it("impose le nonce demandé", async () => {
    const token = signToken(validClaims({ nonce: "nonce-attendu" }));
    await expect(verifier.verify(token, "nonce-attendu")).resolves.toMatchObject({ email: "awa@simplon.co" });
    await expect(verifier.verify(token, "autre-nonce")).resolves.toBeNull();
  });
});

/** Faux Google pour les routes : l'échange reçoit « bon-code », le vérifieur rend l'identité réglée. */
function fakeGoogleOAuth() {
  const state = { email: "", token: "valid-token", exchangeFails: false };
  return {
    state,
    config: {
      clientId: "test-client",
      clientSecret: "test-secret",
      client: {
        exchangeCode: async (code: string) => {
          if (state.exchangeFails) throw googleLoginUnavailable();
          return code === "bon-code" ? state.token : null;
        },
      },
      verifier: {
        verify: async (token: string, nonce?: string) =>
          token === state.token
            ? {
                sub: "google-1",
                email: state.email,
                emailVerified: true,
                hostedDomain: "simplon.co",
                nonce,
              }
            : null,
      },
    },
  };
}

describe("routes Google (connexion et callback)", () => {
  it("redirige vers Google avec un état, puis ouvre la session d'un compte existant @simplon.co", async () => {
    const fake = fakeGoogleOAuth();
    const { app, editor, activityLogRepository } = await buildTestApp(fake.config);
    fake.state.email = editor.email;
    const agent = request.agent(app);

    const login = await agent.get(`${API}/auth/google/login?redirect=/demandes`).expect(302);
    const authorizationUrl = new URL(login.headers.location as string);
    expect(authorizationUrl.origin + authorizationUrl.pathname).toBe(
      "https://accounts.google.com/o/oauth2/v2/auth",
    );
    expect(authorizationUrl.searchParams.get("client_id")).toBe("test-client");
    const state = authorizationUrl.searchParams.get("state");
    expect(state).toBeTruthy();

    const callback = await agent
      .get(`${API}/auth/google/callback?code=bon-code&state=${state}`)
      .expect(302);
    expect(callback.headers.location).toBe(`${env.BACKOFFICE_URL}/demandes`);

    const session = await agent.get(`${API}/auth/session`).expect(200);
    expect(session.body.user.email).toBe(editor.email);
    expect(session.body.googleLoginEnabled).toBe(true);
    // L'inscription au journal part sur l'événement « finish » : laisser un court délai au cas où.
    for (let attempt = 0; attempt < 40 && activityLogRepository.entries.length === 0; attempt++) {
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    expect(activityLogRepository.entries.map((entry) => entry.action)).toEqual(["login"]);
    expect(activityLogRepository.entries[0]?.ipAddress).toBeTruthy();
  });

  it("refuse un compte Google inconnu du domaine sans ouvrir de session ni en créer", async () => {
    const fake = fakeGoogleOAuth();
    const { app, activityLogRepository } = await buildTestApp(fake.config);
    fake.state.email = "inconnu@simplon.co";
    const agent = request.agent(app);

    const login = await agent.get(`${API}/auth/google/login`).expect(302);
    const state = new URL(login.headers.location as string).searchParams.get("state");
    const callback = await agent
      .get(`${API}/auth/google/callback?code=bon-code&state=${state}`)
      .expect(302);
    expect(callback.headers.location).toBe(`${env.BACKOFFICE_URL}/connexion?error=google-account`);

    const session = await agent.get(`${API}/auth/session`).expect(200);
    expect(session.body.user).toBeNull();
    expect(activityLogRepository.entries).toHaveLength(0);
  });

  it("refuse un callback sans état valide, et signale l'indisponibilité sans configuration", async () => {
    const fake = fakeGoogleOAuth();
    const { app } = await buildTestApp(fake.config);
    const refused = await request(app)
      .get(`${API}/auth/google/callback?code=bon-code&state=fabrique`)
      .expect(302);
    expect(refused.headers.location).toBe(`${env.BACKOFFICE_URL}/connexion?error=google`);

    const unconfigured = await buildTestApp();
    const unavailable = await request(unconfigured.app).get(`${API}/auth/google/login`).expect(302);
    expect(unavailable.headers.location).toBe(
      `${env.BACKOFFICE_URL}/connexion?error=google-unavailable`,
    );
    const anonymousSession = await request(unconfigured.app).get(`${API}/auth/session`).expect(200);
    expect(anonymousSession.body.googleLoginEnabled).toBe(false);
  });

  it("ramène à la connexion quand l'échange avec Google échoue techniquement", async () => {
    const fake = fakeGoogleOAuth();
    const { app, editor } = await buildTestApp(fake.config);
    fake.state.email = editor.email;
    fake.state.exchangeFails = true;
    const agent = request.agent(app);

    const login = await agent.get(`${API}/auth/google/login`).expect(302);
    const state = new URL(login.headers.location as string).searchParams.get("state");
    const callback = await agent
      .get(`${API}/auth/google/callback?code=bon-code&state=${state}`)
      .expect(302);
    expect(callback.headers.location).toBe(
      `${env.BACKOFFICE_URL}/connexion?error=google-unavailable`,
    );
  });

  it("redirige proprement plutôt que de répondre en JSON quand le callback dépasse le quota", async () => {
    const fake = fakeGoogleOAuth();
    const { app } = await buildTestApp(fake.config);

    for (let attempt = 0; attempt < 30; attempt++) {
      const refused = await request(app)
        .get(`${API}/auth/google/callback?code=bon-code&state=fabrique`)
        .expect(302);
      expect(refused.headers.location).toBe(`${env.BACKOFFICE_URL}/connexion?error=google`);
    }

    const limited = await request(app)
      .get(`${API}/auth/google/callback?code=bon-code&state=fabrique`)
      .expect(302);
    expect(limited.headers.location).toBe(`${env.BACKOFFICE_URL}/connexion?error=google-rate`);
  });
});
