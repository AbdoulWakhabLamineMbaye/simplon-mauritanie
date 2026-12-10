import request from "supertest";
import { buildTestApp, loginAs } from "../test-utils/testApp.js";

describe("messages d'erreur", () => {
  it("nomme le champ refusé et la raison quand les données sont invalides", async () => {
    const { app, admin } = await buildTestApp();
    const agent = await loginAs(app, admin.email);

    const response = await agent
      .post("/api/v1/admin/users")
      .send({ email: "pas-un-e-mail", firstName: "", lastName: "Diop", phone: "+221 77 123 45 67", role: "editor" })
      .expect(400);

    expect(response.body.error.code).toBe("INVALID_INPUT");
    expect(response.body.error.message).toMatch(/^Données invalides — /);
    expect(response.body.error.message).toContain("e-mail :");
    expect(response.body.error.message).toContain("prénom :");
    expect(response.body.error.fields).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: "email" }),
        expect.objectContaining({ field: "firstName" }),
      ]),
    );
    expect(
      response.body.error.fields.find(
        (field: { field: string }) => field.field === "email",
      )?.message,
    ).toEqual(expect.any(String));
  });

  it("distingue une session absente d'un rôle insuffisant", async () => {
    const { app, editor } = await buildTestApp();

    const anonymous = await request(app).get("/api/v1/admin/users").expect(401);
    expect(anonymous.body.error.message).toContain("Reconnectez-vous");

    const agent = await loginAs(app, editor.email);
    const forbidden = await agent.get("/api/v1/admin/users").expect(403);
    expect(forbidden.body.error.message).toBe("Votre rôle ne vous permet pas d'effectuer cette action.");
  });
});
