import request from "supertest";
import { permissionsOf } from "../domain/entities/users/Permissions.js";
import { TEST_PASSWORD } from "../test-utils/factories/user.factory.js";
import { API, buildTestApp, loginAs } from "../test-utils/testApp.js";

const newUser = {
  email: "mariem.ba@simplon.co",
  firstName: "Mariem",
  lastName: "Ba",
  phone: "+222 36 12 34 56",
  role: "editor",
};

describe("authentification", () => {
  it("pose un cookie de session HttpOnly et renvoie l'identité et les permissions, sans rien de secret", async () => {
    const { app, admin } = await buildTestApp();

    const response = await request(app)
      .post(`${API}/auth/login`)
      .send({ email: admin.email, password: TEST_PASSWORD })
      .expect(200);

    const cookie = String(response.headers["set-cookie"]);
    expect(cookie).toMatch(/^smr_session=/);
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("SameSite=Lax");
    expect(response.body.user).toEqual({
      id: admin.id,
      email: admin.email,
      role: "admin",
      permissions: permissionsOf("admin"),
      firstName: admin.firstName,
      lastName: admin.lastName,
      photo: null,
    });
    expect(JSON.stringify(response.body)).not.toContain("passwordHash");
    expect(response.headers["cache-control"]).toBe("no-store");
  });

  it("renvoie l'expiration de la session et prolonge la session sur reconnexion par mot de passe", async () => {
    const { app, editor } = await buildTestApp();
    const asEditor = await loginAs(app, editor.email);

    const before = await asEditor.get(`${API}/auth/session`).expect(200);
    const firstExpiry = new Date(before.body.expiresAt).getTime();
    expect(Number.isNaN(firstExpiry)).toBe(false);
    expect(firstExpiry).toBeGreaterThan(Date.now());

    const wrong = await asEditor
      .post(`${API}/auth/session/refresh`)
      .send({ password: "mauvais" })
      .expect(400);
    expect(wrong.body.error.code).toBe("WRONG_CURRENT_PASSWORD");
    await asEditor.get(`${API}/auth/session`).expect(200);

    const refreshed = await asEditor
      .post(`${API}/auth/session/refresh`)
      .send({ password: TEST_PASSWORD })
      .expect(200);
    expect(new Date(refreshed.body.expiresAt).getTime()).toBeGreaterThanOrEqual(firstExpiry);
  });

  it("indique le délai d'attente après 10 tentatives de connexion (429)", async () => {
    const { app, editor } = await buildTestApp();

    for (let attempt = 0; attempt < 10; attempt++) {
      await request(app)
        .post(`${API}/auth/login`)
        .send({ email: editor.email, password: "mauvais" })
        .expect(401);
    }

    const limited = await request(app)
      .post(`${API}/auth/login`)
      .send({ email: editor.email, password: "mauvais" })
      .expect(429);
    expect(limited.body.error.code).toBe("TOO_MANY_REQUESTS");
    expect(limited.body.error.message).toMatch(
      /^Trop de tentatives\. Réessayez dans environ \d+ minutes?\.$/,
    );
    const retryAfter = Number(limited.headers["retry-after"]);
    expect(retryAfter).toBeGreaterThan(0);
    expect(retryAfter).toBeLessThanOrEqual(15 * 60);
    // Onze vérifications scrypt réelles : prévoir la charge des suites parallèles.
  }, 60_000);

  it("refuse un mauvais mot de passe avec un message qui ne dit pas lequel des deux est faux", async () => {
    const { app, editor } = await buildTestApp();
    const response = await request(app).post(`${API}/auth/login`).send({ email: editor.email, password: "faux" }).expect(401);
    expect(response.body.error).toEqual({ code: "INVALID_CREDENTIALS", message: "E-mail ou mot de passe incorrect." });
  });

  it("ferme la session à la déconnexion", async () => {
    const { app, editor } = await buildTestApp();
    const agent = await loginAs(app, editor.email);

    expect((await agent.get(`${API}/auth/session`).expect(200)).body.user.id).toBe(editor.id);
    await agent.post(`${API}/auth/logout`).expect(204);
    expect((await agent.get(`${API}/auth/session`).expect(200)).body.user).toBeNull();
  });

  it("refuse une requête de modification venant d'une autre origine que le back-office", async () => {
    const { app, admin } = await buildTestApp();
    const agent = await loginAs(app, admin.email);

    // Même le site vitrine, origine autorisée pour les formulaires publics, ne peut pas agir sur /admin.
    for (const origin of ["https://site-malveillant.example", "http://localhost:5173"]) {
      const response = await agent.post(`${API}/admin/users`).set("Origin", origin).send(newUser).expect(403);
      expect(response.body.error.code).toBe("FORBIDDEN_ORIGIN");
    }
    await agent.post(`${API}/admin/users`).set("Origin", "http://localhost:5174").send(newUser).expect(201);
  });
});

describe("comptes de l'équipe", () => {
  it("permet à un administrateur de créer, lister, modifier et supprimer un éditeur", async () => {
    const { app, admin, mailer } = await buildTestApp();
    const asAdmin = await loginAs(app, admin.email);

    const created = (await asAdmin.post(`${API}/admin/users`).send(newUser).expect(201)).body.user;
    expect(created).toMatchObject({ email: newUser.email, phone: "+22236123456", role: "editor", activatedAt: null });
    expect(mailer.invitations).toHaveLength(1);

    const list = (await asAdmin.get(`${API}/admin/users`).expect(200)).body.users as { id: string }[];
    expect(list.map((user) => user.id)).toContain(created.id);

    const updated = await asAdmin.patch(`${API}/admin/users/${created.id}`).send({ role: "admin" }).expect(200);
    expect(updated.body.user.role).toBe("admin");

    await asAdmin.delete(`${API}/admin/users/${created.id}`).expect(204);
    await asAdmin.get(`${API}/admin/users/${created.id}`).expect(404);
  });

  it("ne laisse qu'un super administrateur créer ou gérer un super administrateur", async () => {
    const { app, admin, superAdmin } = await buildTestApp();
    const asAdmin = await loginAs(app, admin.email);
    const asSuperAdmin = await loginAs(app, superAdmin.email);

    const refused = await asAdmin.post(`${API}/admin/users`).send({ ...newUser, role: "super_admin" }).expect(403);
    expect(refused.body.error.code).toBe("CANNOT_MANAGE_ROLE");
    await asAdmin.patch(`${API}/admin/users/${superAdmin.id}`).send({ firstName: "X" }).expect(403);

    await asSuperAdmin.post(`${API}/admin/users`).send({ ...newUser, role: "super_admin" }).expect(201);
  });

  it("réserve la gestion des comptes aux administrateurs", async () => {
    const { app, editor } = await buildTestApp();
    const asEditor = await loginAs(app, editor.email);
    await request(app).get(`${API}/admin/users`).expect(401);
    await asEditor.get(`${API}/admin/users`).expect(403);
    await asEditor.post(`${API}/admin/users`).send(newUser).expect(403);
  });

  it("répond 502 EMAIL_NOT_SENT et ne crée pas le compte si l'e-mail d'activation ne part pas", async () => {
    const { app, admin, mailer, userRepository } = await buildTestApp();
    const asAdmin = await loginAs(app, admin.email);
    mailer.failing = true;

    const response = await asAdmin.post(`${API}/admin/users`).send(newUser).expect(502);
    expect(response.body.error.code).toBe("EMAIL_NOT_SENT");
    expect(await userRepository.findByEmail(newUser.email)).toBeNull();
  });

  it("valide les données et signale les conflits", async () => {
    const { app, admin, editor } = await buildTestApp();
    const asAdmin = await loginAs(app, admin.email);

    await asAdmin.post(`${API}/admin/users`).send({ ...newUser, role: "superadmin" }).expect(400);
    await asAdmin.post(`${API}/admin/users`).send({ ...newUser, email: "mariem@gmail.com" }).expect(400);
    await asAdmin.post(`${API}/admin/users`).send({ ...newUser, phone: "+222 56 12 34 56" }).expect(400);
    const duplicate = await asAdmin.post(`${API}/admin/users`).send({ ...newUser, email: editor.email }).expect(409);
    expect(duplicate.body.error.code).toBe("EMAIL_ALREADY_EXISTS");
  });
});

describe("mot de passe oublié", () => {
  it("envoie un lien qui permet de choisir un nouveau mot de passe, une seule fois", async () => {
    const { app, editor, mailer } = await buildTestApp();

    await request(app).post(`${API}/auth/password/forgot`).send({ email: editor.email }).expect(204);
    const [mail] = mailer.passwordResets;
    expect(mail?.to).toBe(editor.email);

    // L'expiration du lien est lisible avant de choisir le mot de passe (avertissement avant coupure).
    const info = await request(app).get(`${API}/auth/password/reset?token=${mail!.token}`).expect(200);
    const expiresAt = new Date(info.body.expiresAt).getTime();
    expect(Number.isNaN(expiresAt)).toBe(false);
    expect(expiresAt).toBeGreaterThan(Date.now());
    expect(expiresAt).toBeLessThanOrEqual(Date.now() + 60 * 60 * 1000);
    const invalid = await request(app).get(`${API}/auth/password/reset?token=invalide`).expect(400);
    expect(invalid.body.error.code).toBe("INVALID_RESET_TOKEN");

    await request(app).post(`${API}/auth/password/reset`).send({ token: mail!.token, password: "Nouveau1@" }).expect(204);
    await request(app).get(`${API}/auth/password/reset?token=${mail!.token}`).expect(400);
    await request(app).post(`${API}/auth/password/reset`).send({ token: mail!.token, password: "Encore1@" }).expect(400);
    await loginAs(app, editor.email, "Nouveau1@");
  });
});
