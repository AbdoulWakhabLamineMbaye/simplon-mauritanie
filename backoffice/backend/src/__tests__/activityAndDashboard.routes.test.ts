import request from "supertest";
import { API, buildTestApp, loginAs } from "../test-utils/testApp.js";

/** Le journal est écrit à la fin de la réponse : on laisse la boucle d'événements le terminer. */
const settle = () => new Promise((resolve) => setImmediate(resolve));

describe("journal d'activité", () => {
  it("inscrit qui a créé, modifié ou supprimé quoi, avec le nom de l'élément", async () => {
    const { app, admin, activityLogRepository } = await buildTestApp();
    const asAdmin = await loginAs(app, admin.email);

    const { project } = (await asAdmin.post(`${API}/admin/projects`).send({ title: "Numérique pour tous", summary: "Un projet d'inclusion numérique.", description: "Présentation du projet.", objectives: ["Former les jeunes"], partnerNames: "Mauritel", period: "2026", location: "Nouakchott", status: "draft" }).expect(201)).body;
    await asAdmin.patch(`${API}/admin/projects/${project.id}`).send({ title: "Numérique pour toutes et tous" }).expect(200);
    await asAdmin.delete(`${API}/admin/projects/${project.id}`).expect(204);
    await asAdmin
      .put(`${API}/admin/pages/home/sections/news`)
      .send({ content: { title: "Actualités" }, status: "published" })
      .expect(200);
    await settle();

    const entries = activityLogRepository.entries.filter((entry) => entry.entityType !== "session");
    expect(entries.map(({ action, entityType, entityLabel }) => [action, entityType, entityLabel])).toEqual([
      ["create", "project", "Numérique pour tous"],
      ["update", "project", "Numérique pour toutes et tous"],
      ["delete", "project", "Numérique pour toutes et tous"],
      ["update", "page_section", "home › Actualités"],
    ]);
    expect(entries.every((entry) => entry.actorId === admin.id)).toBe(true);
  });

  it("inscrit les connexions et déconnexions avec l'adresse IP, mais ni les lectures ni les refus", async () => {
    const { app, editor, activityLogRepository } = await buildTestApp();
    const asEditor = await loginAs(app, editor.email);
    await asEditor.get(`${API}/admin/trainings`).expect(200);
    await asEditor.delete(`${API}/admin/trainings/00000000-0000-4000-8000-000000000000`).expect(403);
    await asEditor.post(`${API}/auth/logout`).expect(204);
    await settle();

    expect(activityLogRepository.entries.map((entry) => entry.action)).toEqual(["login", "logout"]);
    expect(activityLogRepository.entries[0]?.ipAddress).toBeTruthy();
  });

  it("est réservé aux administrateurs, filtrable et exportable", async () => {
    const { app, admin, editor } = await buildTestApp();
    const asAdmin = await loginAs(app, admin.email);
    await (await loginAs(app, editor.email)).get(`${API}/admin/activity`).expect(403);
    await settle();

    const page = (await asAdmin.get(`${API}/admin/activity?action=login&limit=1`).expect(200)).body;
    expect(page.total).toBe(2);
    expect(page.items).toHaveLength(1);

    const csv = await asAdmin.get(`${API}/admin/activity/export?format=csv`).expect(200);
    expect(csv.text).toContain("Connexion");
  });
});

describe("tableau de bord", () => {
  it("compte les contenus pour tous, et ne montre demandes et newsletter qu'aux administrateurs", async () => {
    const { app, admin, editor } = await buildTestApp();
    const asEditor = await loginAs(app, editor.email);
    await asEditor.post(`${API}/admin/trainings`).send({ title: "Web", categoryId: "00000000-0000-4000-8000-000000000001", tag: "Certifiante", summary: "Une formation web.", content: [{ type: "paragraph", lead: "", text: "Présentation de la formation." }], duration: "7 mois", location: "Nouakchott", status: "published" }).expect(201);
    await request(app).post(`${API}/forms/contact`).send({
      fullName: "Aïssata",
      email: "aissata@example.com",
      subject: "Formations",
      message: "Bonjour",
      consent: true,
    });

    const forEditor = (await asEditor.get(`${API}/admin/dashboard`).expect(200)).body;
    expect(forEditor.content.trainings).toEqual({ draft: 0, published: 1 });
    expect(forEditor.submissions).toBeNull();
    expect(forEditor.newsletter).toBeNull();

    const forAdmin = (await (await loginAs(app, admin.email)).get(`${API}/admin/dashboard`).expect(200)).body;
    expect(forAdmin.submissions).toMatchObject({ total: 1, unread: 1 });
    expect(forAdmin.submissions.latest).toHaveLength(1);
    // Série continue sur 30 jours : la demande d'aujourd'hui est le dernier point.
    expect(forAdmin.submissions.trend).toHaveLength(30);
    expect(forAdmin.submissions.trend.at(-1).count).toBe(1);
    expect(forAdmin.submissions.trend.reduce((sum: number, day: { count: number }) => sum + day.count, 0)).toBe(1);
    expect(forAdmin.newsletter).toEqual({ activeSubscribers: 0 });
  });

  it("regroupe les demandes actives par semaine et par type sur les 8 dernières semaines", async () => {
    const DAY_MS = 24 * 60 * 60 * 1000;
    const startOfUtcWeek = (date: Date) => {
      const mondayOffset = (date.getUTCDay() + 6) % 7;
      return new Date(
        Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) -
          mondayOffset * DAY_MS,
      );
    };
    const currentWeek = startOfUtcWeek(new Date());
    const previousWeek = new Date(currentWeek.getTime() - 7 * DAY_MS);
    const twoWeeksAgo = new Date(currentWeek.getTime() - 14 * DAY_MS);
    const tooOld = new Date(currentWeek.getTime() - 8 * 7 * DAY_MS);

    const { app, admin, submissionRepository } = await buildTestApp();
    const add = async (
      kind: "contact" | "training_application" | "job_application" | "partnership_request",
      createdAt: Date,
      trashed = false,
    ) => {
      const created = await submissionRepository.create({
        kind,
        status: "new",
        fullName: "Aïssata Diallo",
        email: "aissata@example.com",
        phone: null,
        subject: "Demande de test",
        targetId: null,
        data: {},
        attachments: [],
      });
      submissionRepository.submissions.get(created.id)!.createdAt = createdAt;
      if (trashed) await submissionRepository.trash([created.id]);
    };

    await add("contact", new Date(previousWeek.getTime() + 2 * DAY_MS));
    await add("contact", new Date(previousWeek.getTime() + 3 * DAY_MS));
    await add("partnership_request", new Date(previousWeek.getTime() + 4 * DAY_MS));
    await add("contact", currentWeek);
    await add("training_application", currentWeek);
    await add("job_application", twoWeeksAgo, true);
    await add("contact", tooOld);

    const weekly = (
      await (await loginAs(app, admin.email)).get(`${API}/admin/dashboard`).expect(200)
    ).body.submissions.weekly as {
      week: string;
      total: number;
      byKind: { kind: string; count: number }[];
    }[];

    expect(weekly).toHaveLength(8);
    expect(weekly.map((week) => week.week)).toEqual(
      Array.from({ length: 8 }, (_, index) =>
        new Date(currentWeek.getTime() - (7 - index) * 7 * DAY_MS).toISOString().slice(0, 10),
      ),
    );
    expect(weekly.map((week) => week.total)).toEqual([0, 0, 0, 0, 0, 0, 3, 2]);
    expect(weekly[6]).toEqual({
      week: previousWeek.toISOString().slice(0, 10),
      total: 3,
      byKind: [
        { kind: "contact", count: 2 },
        { kind: "partnership_request", count: 1 },
      ],
    });
    expect(weekly[7]).toEqual({
      week: currentWeek.toISOString().slice(0, 10),
      total: 2,
      byKind: [
        { kind: "contact", count: 1 },
        { kind: "training_application", count: 1 },
      ],
    });
  });

  it("exige une session", async () => {
    const { app } = await buildTestApp();
    await request(app).get(`${API}/admin/dashboard`).expect(401);
    await request(app).get(`${API}/admin/dashboard/audience`).expect(401);
  });
});
