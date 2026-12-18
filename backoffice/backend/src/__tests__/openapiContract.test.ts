import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { Ajv2020 } from "ajv/dist/2020.js";
import request from "supertest";
import { parse } from "yaml";

import { TEST_PASSWORD } from "../test-utils/factories/user.factory.js";
import { API, buildTestApp, loginAs, type Agent } from "../test-utils/testApp.js";

/**
 * Le contrat servi aux frontends est `openapi.yaml`, écrit à la main : ces tests
 * valident des réponses réelles contre ses schémas, pour qu'une divergence entre
 * l'API et le YAML fasse échouer la CI plutôt que de fausser les types générés.
 */
const contractPath = [
  path.resolve(process.cwd(), "openapi.yaml"),
  path.resolve(process.cwd(), "backoffice/backend/openapi.yaml"),
].find((candidate) => existsSync(candidate));
if (!contractPath) throw new Error("openapi.yaml introuvable depuis " + process.cwd());

const contract = parse(readFileSync(contractPath, "utf8")) as {
  components: { schemas: Record<string, unknown> };
  paths: Record<
    string,
    {
      get?: {
        responses?: Record<
          string,
          { content?: Record<string, { schema?: unknown } | undefined> | undefined }
        >;
      };
    }
  >;
};

const ajv = new Ajv2020({ allErrors: true, strict: false, validateFormats: false });

function assertConforms(schema: Record<string, unknown>, label: string, data: unknown) {
  const validate = ajv.compile({ ...schema, components: contract.components });
  if (!validate(data)) {
    throw new Error(
      `Réponse non conforme au schéma ${label} de openapi.yaml :\n` +
        JSON.stringify(validate.errors, null, 2),
    );
  }
}

function expectConformsTo(schemaName: string, data: unknown) {
  assertConforms({ $ref: `#/components/schemas/${schemaName}` }, schemaName, data);
}

/** Valide une réponse contre le schéma que le YAML déclare pour cette route : impossible de le lire au mauvais endroit. */
function expectRouteConforms(pathTemplate: string, data: unknown) {
  const schema =
    contract.paths[pathTemplate]?.get?.responses?.["200"]?.content?.["application/json"]?.schema;
  if (!schema || typeof schema !== "object" || Array.isArray(schema)) {
    throw new Error(`Schéma de réponse introuvable pour GET ${pathTemplate} dans openapi.yaml`);
  }
  assertConforms(schema as Record<string, unknown>, `GET ${pathTemplate}`, data);
}

const hero = {
  eyebrow: "Fabrique numérique",
  title: "Le numérique, un métier pour toutes et tous",
  description: "Formations gratuites.",
  primaryCtaLabel: "Candidater",
  primaryCtaUrl: "/rentrees",
};

const contact = {
  fullName: "Mohamed Lemine",
  email: "mohamed.lemine@example.com",
  phone: "+222 46 12 34 56",
  subject: "Formations et rentrées",
  message: "Bonjour, quand commence la prochaine rentrée ?",
  consent: true,
};

describe("contrat OpenAPI (openapi.yaml)", () => {
  it("valide la session anonyme et connectée contre SessionResponse et UserResponse", async () => {
    const { app, editor } = await buildTestApp();

    const anonymous = await request(app).get(`${API}/auth/session`).expect(200);
    expectConformsTo("SessionResponse", anonymous.body);

    const login = await request(app)
      .post(`${API}/auth/login`)
      .send({ email: editor.email, password: TEST_PASSWORD })
      .expect(200);
    expectConformsTo("UserResponse", login.body);

    const agent = await loginAs(app, editor.email);
    const session = await agent.get(`${API}/auth/session`).expect(200);
    expectConformsTo("SessionResponse", session.body);
  });

  it("valide la page publique contre PublicPage", async () => {
    const { app, editor } = await buildTestApp();
    const asEditor = await loginAs(app, editor.email);
    await asEditor
      .put(`${API}/admin/pages/home/sections/hero`)
      .send({ content: hero, status: "published" })
      .expect(200);

    const page = await request(app).get(`${API}/pages/home`).expect(200);
    expect(Object.keys(page.body.sections)).toEqual(["hero"]);
    expectConformsTo("PublicPage", page.body);
  });

  it("valide les demandes contre PaginatedSubmission et SubmissionResponse", async () => {
    const { app, admin } = await buildTestApp();

    await request(app)
      .post(`${API}/forms/contact`)
      .set("Origin", "http://localhost:5173")
      .send(contact)
      .expect(201);

    const asAdmin = await loginAs(app, admin.email);
    const list = await asAdmin.get(`${API}/admin/submissions`).expect(200);
    expect(list.body.items).toHaveLength(1);
    expectConformsTo("PaginatedSubmission", list.body);

    const detail = await asAdmin.get(`${API}/admin/submissions/${list.body.items[0].id}`).expect(200);
    expectConformsTo("SubmissionResponse", detail.body);
  });

  it("valide le tableau de bord contre Dashboard et le rapport d'audience à part contre AudienceReportResponse", async () => {
    const analytics = {
      visits: 128,
      pageViews: 420,
      sources: [{ source: "google / organic", visits: 80 }],
    };
    const { app, admin } = await buildTestApp(undefined, {
      async report() {
        return analytics;
      },
    });
    const asAdmin = await loginAs(app, admin.email);
    const dashboard = await asAdmin.get(`${API}/admin/dashboard`).expect(200);
    expect(dashboard.body).not.toHaveProperty("analytics");
    expectConformsTo("Dashboard", dashboard.body);
    expectRouteConforms("/admin/dashboard", dashboard.body);

    const audience = await asAdmin.get(`${API}/admin/dashboard/audience`).expect(200);
    expect(audience.body).toEqual({ analytics });
    expectConformsTo("AudienceReportResponse", audience.body);
    expectRouteConforms("/admin/dashboard/audience", audience.body);
  });

  it("valide une erreur de validation contre Error et FieldError", async () => {
    const { app, admin } = await buildTestApp();
    const asAdmin = await loginAs(app, admin.email);

    const refused = await asAdmin
      .post(`${API}/admin/users`)
      .send({
        email: "mariem.ba@simplon.co",
        firstName: "Mariem",
        lastName: "Ba",
        phone: "+222 36 12 34 56",
        role: "superadmin",
      })
      .expect(400);
    expect(refused.body.error.fields?.length).toBeGreaterThan(0);
    expectConformsTo("Error", refused.body);
  });
});

/**
 * Collections lues par le site vitrine (`frontend/src/lib/api/public.ts`) : chacune est
 * créée publiée via l'admin, puis sa liste publique — et sa fiche par slug quand elle
 * existe — est confrontée au schéma que le YAML déclare pour sa route. Une colonne qui
 * disparaît ou devient facultative côté API sans suivre le YAML fait échouer ce test.
 */
const DAY = 24 * 60 * 60 * 1000;

const publicCollections: {
  label: string;
  path: string;
  detail?: boolean;
  payload: () => Record<string, unknown>;
}[] = [
  {
    label: "trainings",
    path: "trainings",
    detail: true,
    payload: () => ({
      title: "Développeur web et web mobile",
      categoryId: "00000000-0000-4000-8000-000000000001",
      tag: "Certifiante",
      summary: "Sept mois pour devenir développeur·se.",
      content: [
        { type: "paragraph", lead: "", text: "Une formation intensive et professionnalisante." },
      ],
      duration: "7 mois",
      location: "Nouakchott",
      status: "published",
    }),
  },
  {
    label: "training-categories",
    path: "training-categories",
    payload: () => ({ name: "Développement" }),
  },
  {
    label: "intakes",
    path: "intakes",
    payload: () => ({
      title: "Rentrée — mars 2027",
      description: "Candidatures ouvertes pour la prochaine promotion.",
      campus: "Nouakchott",
      duration: "7 mois",
      status: "published",
      applicationOpensAt: new Date(Date.now() - DAY).toISOString(),
      applicationClosesAt: new Date(Date.now() + DAY).toISOString(),
      startsAt: new Date(Date.now() + 2 * DAY).toISOString(),
    }),
  },
  {
    label: "projects",
    path: "projects",
    detail: true,
    payload: () => ({
      title: "Numérique pour tous",
      summary: "Un projet d'inclusion numérique.",
      description: "Présentation détaillée du projet.",
      objectives: ["Former les jeunes"],
      partnerNames: "Mauritel",
      period: "2026 – 2027",
      location: "Nouakchott",
      status: "published",
    }),
  },
  {
    label: "articles",
    path: "articles",
    detail: true,
    payload: () => ({
      title: "Cérémonie de remise des certificats",
      excerpt: "Une nouvelle promotion diplômée.",
      content: [{ type: "paragraph", lead: "", text: "Compte rendu de la cérémonie." }],
      category: "Événement",
      status: "published",
    }),
  },
  {
    label: "testimonials",
    path: "testimonials",
    payload: () => ({
      fullName: "Aïcha",
      position: "Développeuse web, promo 2025",
      quote: "Une expérience unique.",
      status: "published",
    }),
  },
  {
    label: "partners",
    path: "partners",
    payload: () => ({
      name: "Entreprise partenaire",
      category: "recruiter",
      status: "published",
    }),
  },
  {
    label: "albums",
    path: "albums",
    payload: () => ({
      title: "Hackathon 2026",
      category: "Ateliers",
      photos: ["/uploads/00000000-0000-4000-8000-000000000000.jpg"],
      status: "published",
    }),
  },
  {
    label: "press-articles",
    path: "press-articles",
    payload: () => ({
      title: "Simplon à Nouakchott",
      outlet: "Le Calame",
      url: "https://exemple.mr/article",
      excerpt: "Le média revient sur le programme.",
      publishedOn: "2026-01-01",
      status: "published",
    }),
  },
  {
    label: "faqs",
    path: "faqs",
    payload: () => ({
      question: "La formation est-elle gratuite ?",
      answer: "Oui.",
      scope: "trainings",
      status: "published",
    }),
  },
  {
    label: "job-offers",
    path: "job-offers",
    detail: true,
    payload: () => ({
      title: "Formateur·rice développement web",
      summary: "Accompagnez une promotion de développeurs.",
      description: "Animation des modules techniques et suivi des projets.",
      contractType: "cdi",
      location: "Nouakchott",
      deadline: new Date(Date.now() + 30 * DAY).toISOString().slice(0, 10),
      missions: ["Animer les modules techniques"],
      profile: ["Expérience en développement web"],
      status: "published",
    }),
  },
  {
    label: "promotions",
    path: "promotions",
    payload: () => ({ title: "Bannière", kind: "slide", status: "published" }),
  },
];

describe("contrat OpenAPI — collections publiques du site", () => {
  let app: Awaited<ReturnType<typeof buildTestApp>>["app"];
  let asAdmin: Agent;

  beforeAll(async () => {
    const context = await buildTestApp();
    app = context.app;
    asAdmin = await loginAs(app, context.admin.email);
  });

  it.each(publicCollections)(
    "valide $label contre le schéma de GET /$path (et sa fiche)",
    async ({ path: collectionPath, detail, payload }) => {
      const created = await asAdmin
        .post(`${API}/admin/${collectionPath}`)
        .send(payload())
        .expect(201);
      const item = Object.values(created.body)[0] as { slug?: string };

      // JSON brut du fil plutôt que `body` : supertest peut transformer les dates ISO en objets.
      const list = await request(app).get(`${API}/${collectionPath}`).expect(200);
      const listBody = JSON.parse(list.text) as unknown[];
      expect(listBody).toHaveLength(1);
      expectRouteConforms(`/${collectionPath}`, listBody);

      if (detail) {
        const one = await request(app).get(`${API}/${collectionPath}/${item.slug}`).expect(200);
        expectRouteConforms(`/${collectionPath}/{slug}`, JSON.parse(one.text) as unknown);
      }
    },
  );
});
