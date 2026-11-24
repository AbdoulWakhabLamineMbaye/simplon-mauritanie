import request from "supertest";
import { API, buildTestApp, loginAs } from "../test-utils/testApp.js";

describe("newsletter", () => {
  it("inscrit une adresse, envoie le lien de désinscription et prévient les administrateurs", async () => {
    const { app, mailer, subscriberRepository, notificationRepository } = await buildTestApp();

    await request(app).post(`${API}/newsletter/subscriptions`).send({ email: " Fatimetou@Example.com ", source: "footer" }).expect(201);

    expect(await subscriberRepository.findByEmail("fatimetou@example.com")).toMatchObject({ isActive: true, source: "footer" });
    expect(mailer.newsletterWelcomes).toHaveLength(1);
    expect(notificationRepository.notifications.length).toBeGreaterThan(0);

    const duplicate = await request(app).post(`${API}/newsletter/subscriptions`).send({ email: "fatimetou@example.com" }).expect(409);
    expect(duplicate.body.error.code).toBe("ALREADY_SUBSCRIBED");
  });

  it("désinscrit avec le lien reçu, sans révéler si un lien est inconnu, et permet de se réinscrire", async () => {
    const { app, mailer, subscriberRepository } = await buildTestApp();
    await request(app).post(`${API}/newsletter/subscriptions`).send({ email: "awa@example.com" }).expect(201);
    const token = mailer.newsletterWelcomes[0]!.unsubscribeToken;

    await request(app).post(`${API}/newsletter/unsubscribe`).send({ token: "x".repeat(43) }).expect(204);
    expect(await subscriberRepository.findByEmail("awa@example.com")).toMatchObject({ isActive: true });

    await request(app).post(`${API}/newsletter/unsubscribe`).send({ token }).expect(204);
    expect(await subscriberRepository.findByEmail("awa@example.com")).toMatchObject({ isActive: false });

    await request(app).post(`${API}/newsletter/subscriptions`).send({ email: "awa@example.com" }).expect(201);
    expect(await subscriberRepository.findByEmail("awa@example.com")).toMatchObject({ isActive: true, unsubscribedAt: null });
  });

  it("donne la liste, l'export et la gestion des inscrits aux seuls administrateurs", async () => {
    const { app, admin, editor } = await buildTestApp();
    await request(app).post(`${API}/newsletter/subscriptions`).send({ email: "inscrit@example.com" }).expect(201);

    await (await loginAs(app, editor.email)).get(`${API}/admin/newsletter/subscribers`).expect(403);

    const asAdmin = await loginAs(app, admin.email);
    const [subscriber] = (await asAdmin.get(`${API}/admin/newsletter/subscribers`).expect(200)).body.subscribers;
    expect(subscriber).toMatchObject({ email: "inscrit@example.com" });
    expect(subscriber).not.toHaveProperty("unsubscribeTokenHash");

    const csv = await asAdmin.get(`${API}/admin/newsletter/subscribers/export?format=csv`).expect(200);
    expect(csv.text).toContain("inscrit@example.com");

    await asAdmin.patch(`${API}/admin/newsletter/subscribers/${subscriber.id}`).send({ isActive: false }).expect(200);
    await asAdmin.delete(`${API}/admin/newsletter/subscribers/${subscriber.id}`).expect(204);
  });
});

describe("consentements aux cookies", () => {
  it("enregistre chaque choix et en donne les statistiques aux administrateurs", async () => {
    const { app, admin } = await buildTestApp();
    const visitorId = "8f0b8b8e-5f43-4a8f-a2a4-1d1f3d1a7c11";

    await request(app)
      .post(`${API}/consents`)
      .send({ visitorId, choices: { analytics: true, marketing: false }, policyVersion: "2026-11" })
      .expect(201);
    await request(app)
      .post(`${API}/consents`)
      .send({ visitorId, choices: { analytics: false, marketing: false }, policyVersion: "2026-11" })
      .expect(201);
    await request(app).post(`${API}/consents`).send({ visitorId: "pas-un-uuid", choices: {}, policyVersion: "1" }).expect(400);

    const stats = (await (await loginAs(app, admin.email)).get(`${API}/admin/consents/stats`).expect(200)).body;
    expect(stats).toEqual({
      total: 2,
      acceptanceRate: { analytics: 0.5, marketing: 0 },
      byVersion: [{ version: "2026-11", count: 2 }],
    });
  });
});
