import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { Ajv2020 } from "ajv/dist/2020.js";
import request from "supertest";
import { parse } from "yaml";

import { TEST_PASSWORD } from "../test-utils/factories/user.factory.js";
import { API, buildTestApp, loginAs } from "../test-utils/testApp.js";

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
};

const ajv = new Ajv2020({ allErrors: true, strict: false, validateFormats: false });

function expectConformsTo(schemaName: string, data: unknown) {
  const validate = ajv.compile({
    $ref: `#/components/schemas/${schemaName}`,
    components: contract.components,
  });
  if (!validate(data)) {
    throw new Error(
      `Réponse non conforme au schéma ${schemaName} de openapi.yaml :\n` +
        JSON.stringify(validate.errors, null, 2),
    );
  }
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
  it("valide la session anonyme et connects contre SessionResponse et UserResponse", async () => {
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
