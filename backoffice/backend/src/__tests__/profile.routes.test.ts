import request from "supertest";
import { TEST_PASSWORD } from "../test-utils/factories/user.factory.js";
import { buildTestApp, loginAs } from "../test-utils/testApp.js";

const API = "/api/v1";
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);

describe("profil de l'utilisateur connecté", () => {
  it("exige une session", async () => {
    const { app } = await buildTestApp();
    await request(app).get(`${API}/me`).expect(401);
    await request(app).patch(`${API}/me`).send({ firstName: "X" }).expect(401);
    await request(app).post(`${API}/me/password`).send({ currentPassword: "a", newPassword: "b" }).expect(401);
  });

  it("affiche toutes les informations du compte, sans empreinte de mot de passe", async () => {
    const { app, editor } = await buildTestApp();
    const asEditor = await loginAs(app, editor.email);

    const { user } = (await asEditor.get(`${API}/me`).expect(200)).body;
    expect(user).toMatchObject({
      id: editor.id,
      email: editor.email,
      firstName: editor.firstName,
      lastName: editor.lastName,
      phone: editor.phone,
      role: "editor",
      isActive: true,
      photo: null,
    });
    expect(user.activatedAt).toEqual(expect.any(String));
    expect(JSON.stringify(user)).not.toMatch(/password/i);
  });

  it("modifie le nom, le téléphone et la photo, mais jamais l'e-mail ni le rôle", async () => {
    const { app, editor } = await buildTestApp();
    const asEditor = await loginAs(app, editor.email);
    const photo = (
      await asEditor.post(`${API}/admin/uploads/images`).set("Content-Type", "image/png").send(PNG).expect(201)
    ).body.url as string;

    const { user } = (
      await asEditor
        .patch(`${API}/me`)
        .send({ firstName: "Fatou", lastName: "Sow", phone: "+221 70 111 22 33", photo })
        .expect(200)
    ).body;
    expect(user).toMatchObject({ firstName: "Fatou", lastName: "Sow", phone: "+221701112233", photo });

    // La photo et le nom apparaissent aussi dans la session (menu du site).
    expect((await asEditor.get(`${API}/auth/session`).expect(200)).body.user).toMatchObject({ firstName: "Fatou", photo });

    await asEditor.patch(`${API}/me`).send({ email: "autre@simplon.co" }).expect(400);
    await asEditor.patch(`${API}/me`).send({ role: "admin" }).expect(400);
    await asEditor.patch(`${API}/me`).send({ photo: "https://exemple.com/photo.png" }).expect(400);
    expect((await asEditor.get(`${API}/me`).expect(200)).body.user).toMatchObject({ email: editor.email, role: "editor" });

    expect((await asEditor.patch(`${API}/me`).send({ photo: null }).expect(200)).body.user.photo).toBeNull();
  });

  it("change le mot de passe en restant connecté, après vérification de l'actuel", async () => {
    const { app, editor } = await buildTestApp();
    const asEditor = await loginAs(app, editor.email);
    const elsewhere = await loginAs(app, editor.email);

    const wrong = await asEditor
      .post(`${API}/me/password`)
      .send({ currentPassword: "mauvais", newPassword: "Passer1@" })
      .expect(400);
    expect(wrong.body.error.code).toBe("WRONG_CURRENT_PASSWORD");

    await asEditor.post(`${API}/me/password`).send({ currentPassword: TEST_PASSWORD, newPassword: "Passer1@" }).expect(200);
    await asEditor.get(`${API}/me`).expect(200);
    // L'autre appareil, connecté avec l'ancien mot de passe, perd l'accès.
    await elsewhere.get(`${API}/me`).expect(401);
    await loginAs(app, editor.email, "Passer1@");
  });
});

describe("invitation d'un compte par un administrateur", () => {
  it("renvoie un nouveau lien à un compte en attente, et refuse pour un compte déjà activé", async () => {
    const { app, admin, editor, mailer } = await buildTestApp();
    const asAdmin = await loginAs(app, admin.email);
    const created = await asAdmin
      .post(`${API}/admin/users`)
      .send({ email: "fatou@simplon.co", firstName: "Fatou", lastName: "Diop", phone: "+221 77 123 45 67", role: "editor" })
      .expect(201);

    await asAdmin.post(`${API}/admin/users/${created.body.user.id}/invitation`).expect(200);
    expect(mailer.invitations).toHaveLength(2);
    // Le premier lien ne vaut plus.
    await request(app).get(`${API}/auth/activation?token=${mailer.invitations[0]!.token}`).expect(400);
    const pending = await request(app)
      .get(`${API}/auth/activation?token=${mailer.invitations[1]!.token}`)
      .expect(200);
    // L'expiration du lien d'activation est renvoyée avec les informations du compte.
    const activationExpiresAt = new Date(pending.body.expiresAt).getTime();
    expect(Number.isNaN(activationExpiresAt)).toBe(false);
    expect(activationExpiresAt).toBeGreaterThan(Date.now());

    const already = await asAdmin.post(`${API}/admin/users/${editor.id}/invitation`).expect(409);
    expect(already.body.error.code).toBe("ACCOUNT_ALREADY_ACTIVATED");
  });

  it("permet à l'administrateur de corriger l'e-mail d'un utilisateur", async () => {
    const { app, admin, editor } = await buildTestApp();
    const asAdmin = await loginAs(app, admin.email);

    const { user } = (
      await asAdmin.patch(`${API}/admin/users/${editor.id}`).send({ email: "Corrige@simplon.co" }).expect(200)
    ).body;
    expect(user.email).toBe("corrige@simplon.co");
  });
});
