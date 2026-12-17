import { generateKeyPairSync, verify } from "node:crypto";

import type { AudienceAnalytics } from "../domain/services/audience/AudienceAnalytics.js";
import {
  DisabledGa4AudienceAnalytics,
  Ga4AudienceAnalytics,
} from "../infrastructure/analytics/Ga4AudienceAnalytics.js";
import { logger } from "../utils/logger.js";
import { API, buildTestApp, loginAs } from "../test-utils/testApp.js";

describe("rapport d'audience GA4 (tableau de bord)", () => {
  it("affiche les chiffres des 30 derniers jours aux profils qui gèrent l'audience", async () => {
    const calls: number[] = [];
    const report = {
      visits: 128,
      pageViews: 420,
      sources: [{ source: "google / organic", visits: 80 }],
    };
    const audienceAnalytics: AudienceAnalytics = {
      async report(days) {
        calls.push(days);
        return report;
      },
    };
    const { app, admin, editor } = await buildTestApp(undefined, audienceAnalytics);

    const forAdmin = (await (await loginAs(app, admin.email)).get(`${API}/admin/dashboard`).expect(200)).body;
    expect(forAdmin.analytics).toEqual(report);
    expect(calls).toEqual([30]);

    const forEditor = (await (await loginAs(app, editor.email)).get(`${API}/admin/dashboard`).expect(200)).body;
    expect(forEditor.analytics).toBeNull();
    expect(calls).toEqual([30]);
  });

  it("ne bloque pas le tableau de bord si GA4 est en panne ou non configuré", async () => {
    const failing: AudienceAnalytics = {
      async report() {
        throw new Error("GA4 indisponible");
      },
    };
    const { app, admin } = await buildTestApp(undefined, failing);
    const dashboard = await (await loginAs(app, admin.email)).get(`${API}/admin/dashboard`).expect(200);
    expect(dashboard.body.analytics).toBeNull();
    expect(dashboard.body.content).toBeDefined();

    const unconfigured = await buildTestApp();
    const withoutGa4 = await (await loginAs(unconfigured.app, unconfigured.admin.email))
      .get(`${API}/admin/dashboard`)
      .expect(200);
    expect(withoutGa4.body.analytics).toBeNull();
  });

  it("sans configuration, l'adaptateur ne renvoie aucun rapport", async () => {
    await expect(new DisabledGa4AudienceAnalytics().report(30)).resolves.toBeNull();
  });
});

describe("Ga4AudienceAnalytics", () => {
  const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const pem = privateKey.export({ type: "pkcs8", format: "pem" }).toString();
  const now = new Date("2026-12-17T12:00:00.000Z");
  const originalLogError = logger.error;
  let logs: string[] = [];

  beforeEach(() => {
    logs = [];
    logger.error = (...args: unknown[]) => {
      logs.push(args.join(" "));
    };
  });

  afterEach(() => {
    logger.error = originalLogError;
  });

  function stubGa4(options: { tokenStatus?: number; reportStatus?: number } = {}) {
    const requests: { url: string; init: RequestInit | undefined }[] = [];
    const tokenStatus = options.tokenStatus ?? 200;
    const reportStatus = options.reportStatus ?? 200;
    const fetchStub = async (input: string | URL | Request, init?: RequestInit) => {
      const url = String(input);
      requests.push({ url, init });
      if (url === "https://oauth2.googleapis.com/token") {
        return {
          ok: tokenStatus >= 200 && tokenStatus < 300,
          status: tokenStatus,
          json: async () =>
            tokenStatus === 200
              ? { access_token: "jeton-ga4", expires_in: 3600 }
              : { error: "invalid_grant" },
        } as Response;
      }
      if (url === "https://analyticsdata.googleapis.com/v1beta/properties/123456789:runReport") {
        const body = JSON.parse(String(init?.body)) as { dimensions?: unknown[] };
        return {
          ok: reportStatus >= 200 && reportStatus < 300,
          status: reportStatus,
          json: async () =>
            reportStatus !== 200
              ? { error: { status: "PERMISSION_DENIED" } }
              : body.dimensions
                ? {
                    rows: [
                      { dimensionValues: [{ value: "google / organic" }], metricValues: [{ value: "80" }] },
                      { dimensionValues: [{ value: "(direct) / (none)" }], metricValues: [{ value: "48" }] },
                    ],
                  }
                : { rows: [{ metricValues: [{ value: "128" }, { value: "420" }] }] },
        } as Response;
      }
      throw new Error(`URL inattendue : ${url}`);
    };
    return { requests, fetchStub: fetchStub as unknown as typeof fetch };
  }

  function build(fetchStub: typeof fetch, extra?: Partial<ConstructorParameters<typeof Ga4AudienceAnalytics>[0]>) {
    return new Ga4AudienceAnalytics({
      propertyId: "123456789",
      clientEmail: "ga4@simplon-mauritanie.iam.gserviceaccount.com",
      // Comme dans un .env, la clé peut contenir des \n littéraux.
      privateKey: pem.replaceAll("\n", "\\n"),
      fetch: fetchStub,
      now: () => now,
      ...extra,
    });
  }

  it("obtient un jeton par compte de service puis lit les totaux et les sources sur 30 jours", async () => {
    const { requests, fetchStub } = stubGa4();
    const analytics = build(fetchStub);

    await expect(analytics.report(30)).resolves.toEqual({
      visits: 128,
      pageViews: 420,
      sources: [
        { source: "google / organic", visits: 80 },
        { source: "(direct) / (none)", visits: 48 },
      ],
    });

    expect(requests).toHaveLength(3);
    const tokenRequest = requests[0]!;
    expect(tokenRequest.url).toBe("https://oauth2.googleapis.com/token");
    const tokenBody = new URLSearchParams(String(tokenRequest.init?.body));
    expect(tokenBody.get("grant_type")).toBe("urn:ietf:params:oauth:grant-type:jwt-bearer");
    const assertion = tokenBody.get("assertion")!;
    const [header, payload, signature] = assertion.split(".") as [string, string, string];
    expect(JSON.parse(Buffer.from(header, "base64url").toString())).toEqual({ alg: "RS256", typ: "JWT" });
    const claims = JSON.parse(Buffer.from(payload, "base64url").toString()) as {
      iss: string;
      scope: string;
      aud: string;
      iat: number;
      exp: number;
    };
    expect(claims).toMatchObject({
      iss: "ga4@simplon-mauritanie.iam.gserviceaccount.com",
      scope: "https://www.googleapis.com/auth/analytics.readonly",
      aud: "https://oauth2.googleapis.com/token",
      iat: Math.floor(now.getTime() / 1000),
      exp: Math.floor(now.getTime() / 1000) + 3600,
    });
    expect(
      verify("RSA-SHA256", Buffer.from(`${header}.${payload}`), publicKey, Buffer.from(signature, "base64url")),
    ).toBe(true);

    const totals = requests[1]!;
    expect(totals.url).toBe(
      "https://analyticsdata.googleapis.com/v1beta/properties/123456789:runReport",
    );
    expect((totals.init?.headers as Record<string, string>)["Authorization"]).toBe("Bearer jeton-ga4");
    expect(JSON.parse(String(totals.init?.body))).toEqual({
      dateRanges: [{ startDate: "2026-11-18", endDate: "2026-12-17" }],
      metrics: [{ name: "sessions" }, { name: "screenPageViews" }],
    });

    const sources = requests[2]!;
    expect(JSON.parse(String(sources.init?.body))).toEqual({
      dateRanges: [{ startDate: "2026-11-18", endDate: "2026-12-17" }],
      dimensions: [{ name: "sessionSourceMedium" }],
      metrics: [{ name: "sessions" }],
      orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
      limit: "5",
    });
  });

  it("réutilise le jeton en cache entre deux chargements du tableau de bord", async () => {
    const { requests, fetchStub } = stubGa4();
    const analytics = build(fetchStub);

    await analytics.report(30);
    await analytics.report(30);

    expect(requests.filter((request) => request.url === "https://oauth2.googleapis.com/token")).toHaveLength(1);
    expect(requests).toHaveLength(5);
  });

  it("signale un jeton refusé et une requête GA4 refusée sans exposer la clé", async () => {
    const refusedToken = build(stubGa4({ tokenStatus: 400 }).fetchStub);
    await expect(refusedToken.report(30)).rejects.toThrow("Jeton Google Analytics refusé (HTTP 400)");
    expect(logs.join("\n")).toContain("invalid_grant");
    expect(logs.join("\n")).not.toContain("BEGIN PRIVATE KEY");

    logs = [];
    const refusedReport = build(stubGa4({ reportStatus: 403 }).fetchStub);
    await expect(refusedReport.report(30)).rejects.toThrow("Requête Google Analytics refusée (HTTP 403)");
    expect(logs.join("\n")).toContain("PERMISSION_DENIED");
    expect(logs.join("\n")).not.toContain("BEGIN PRIVATE KEY");
  });
});
