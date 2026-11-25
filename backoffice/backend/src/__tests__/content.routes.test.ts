import request from "supertest";
import { API, buildTestApp, loginAs, uploadImage, type Agent } from "../test-utils/testApp.js";

async function createTraining(agent: Agent, overrides: object = {}) {
  return agent
    .post(`${API}/admin/trainings`)
    .send({ title: "Développeur web et web mobile", summary: "Sept mois pour devenir développeur·se.", status: "draft", ...overrides })
    .expect(201);
}

describe("collections publiables — cycle de publication", () => {
  it("crée un brouillon invisible du public, puis le publie et le dépublie", async () => {
    const { app, editor } = await buildTestApp();
    const asEditor = await loginAs(app, editor.email);

    const { training } = (await createTraining(asEditor)).body;
    expect(training).toMatchObject({
      slug: "developpeur-web-et-web-mobile",
      status: "draft",
      publishedAt: null,
      publishedBy: null,
      createdBy: { id: editor.id, email: editor.email },
      format: "onsite",
      skills: [],
    });

    expect((await request(app).get(`${API}/trainings`).expect(200)).body).toEqual([]);
    await request(app).get(`${API}/trainings/${training.slug}`).expect(404);

    const published = (await asEditor.patch(`${API}/admin/trainings/${training.id}`).send({ status: "published" }).expect(200))
      .body.training;
    expect(published.publishedBy).toMatchObject({ id: editor.id });

    const publicList = (await request(app).get(`${API}/trainings`).expect(200)).body;
    expect(publicList).toHaveLength(1);
    // Le site public ne voit ni le statut, ni les auteurs, ni les dates internes.
    expect(publicList[0]).not.toHaveProperty("createdBy");
    expect(publicList[0]).not.toHaveProperty("publishedBy");
    expect(publicList[0]).not.toHaveProperty("status");
    expect((await request(app).get(`${API}/trainings/${training.slug}`).expect(200)).body.title).toBe(training.title);

    await asEditor.patch(`${API}/admin/trainings/${training.id}`).send({ status: "draft" }).expect(200);
    expect((await request(app).get(`${API}/trainings`).expect(200)).body).toEqual([]);
  });

  it("donne une adresse unique à deux contenus du même titre, et la garde quand le titre change", async () => {
    const { app, editor } = await buildTestApp();
    const asEditor = await loginAs(app, editor.email);

    const first = (await createTraining(asEditor)).body.training;
    const second = (await createTraining(asEditor)).body.training;
    expect(second.slug).toBe("developpeur-web-et-web-mobile-2");

    const renamed = await asEditor.patch(`${API}/admin/trainings/${first.id}`).send({ title: "Nouveau titre" }).expect(200);
    expect(renamed.body.training.slug).toBe(first.slug);
  });

  it("n'accepte que les images envoyées à l'API et renvoie leur adresse complète", async () => {
    const { app, editor } = await buildTestApp();
    const asEditor = await loginAs(app, editor.email);

    const refused = await asEditor
      .post(`${API}/admin/trainings`)
      .send({ title: "Data", status: "draft", imageUrl: "https://exemple.com/photo.png" })
      .expect(400);
    expect(refused.body.error.code).toBe("INVALID_INPUT");

    const imageUrl = await uploadImage(asEditor);
    const { training } = (await createTraining(asEditor, { title: "Data analyst", imageUrl, status: "published" })).body;
    expect(training.imageUrl).toBe(imageUrl);
    expect((await request(app).get(`${API}/trainings/${training.slug}`).expect(200)).body.imageUrl).toBe(imageUrl);
  });

  it("refuse les liens dangereux et les champs inconnus", async () => {
    const { app, editor } = await buildTestApp();
    const asEditor = await loginAs(app, editor.email);

    await asEditor.post(`${API}/admin/trainings`).send({ title: "X", status: "draft", applyUrl: "javascript:alert(1)" }).expect(400);
    await asEditor.post(`${API}/admin/trainings`).send({ title: "X", status: "draft", hack: true }).expect(400);
    await asEditor.post(`${API}/admin/trainings`).send({ title: "X", status: "draft", applyUrl: "/rentrees" }).expect(201);
  });

  it("laisse les éditeurs rédiger mais réserve la suppression aux administrateurs", async () => {
    const { app, editor, admin } = await buildTestApp();
    const asEditor = await loginAs(app, editor.email);
    const asAdmin = await loginAs(app, admin.email);
    const { testimonial } = (
      await asEditor.post(`${API}/admin/testimonials`).send({ fullName: "Aïcha", quote: "Une expérience unique.", status: "published" }).expect(201)
    ).body;

    await asEditor.delete(`${API}/admin/testimonials/${testimonial.id}`).expect(403);
    await asAdmin.delete(`${API}/admin/testimonials/${testimonial.id}`).expect(204);
    await asAdmin.delete(`${API}/admin/testimonials/${testimonial.id}`).expect(404);
  });

  it("sert les mêmes routes pour toutes les collections", async () => {
    const { app, admin } = await buildTestApp();
    const asAdmin = await loginAs(app, admin.email);
    const samples: [string, object][] = [
      ["projects", { title: "Numérique pour tous" }],
      ["articles", { title: "Cérémonie de remise des certificats" }],
      ["partners", { name: "Entreprise partenaire", category: "recruiter" }],
      ["albums", { title: "Hackathon 2026" }],
      ["press-articles", { title: "Simplon à Nouakchott", outlet: "Le Calame", url: "https://exemple.mr/article" }],
      ["faqs", { question: "La formation est-elle gratuite ?", answer: "Oui.", scope: "trainings" }],
      ["job-offers", { title: "Formateur·rice développement web", contractType: "cdd" }],
    ];

    for (const [path, body] of samples) {
      await asAdmin.post(`${API}/admin/${path}`).send({ ...body, status: "published" }).expect(201);
      expect((await request(app).get(`${API}/${path}`).expect(200)).body).toHaveLength(1);
    }
  });
});

describe("règles propres à certaines collections", () => {
  const DAY = 24 * 60 * 60 * 1000;

  it("n'affiche que les rentrées ouvertes ou à venir, avec leur phase", async () => {
    const { app, editor } = await buildTestApp();
    const asEditor = await loginAs(app, editor.email);
    const now = Date.now();
    const intake = (title: string, opens: number, closes: number) =>
      asEditor
        .post(`${API}/admin/intakes`)
        .send({
          title,
          status: "published",
          applicationOpensAt: new Date(now + opens).toISOString(),
          applicationClosesAt: new Date(now + closes).toISOString(),
        })
        .expect(201);

    await intake("Ouverte", -DAY, DAY);
    await intake("À venir", 2 * DAY, 10 * DAY);
    await intake("Fermée", -10 * DAY, -DAY);

    const list = (await request(app).get(`${API}/intakes`).expect(200)).body as { title: string; phase: string }[];
    expect(list.map(({ title, phase }) => [title, phase]).sort()).toEqual([
      ["Ouverte", "open"],
      ["À venir", "upcoming"],
    ]);
  });

  it("retire du site une offre d'emploi dont la date limite est passée", async () => {
    const { app, editor } = await buildTestApp();
    const asEditor = await loginAs(app, editor.email);
    const offer = (title: string, deadline: string) =>
      asEditor.post(`${API}/admin/job-offers`).send({ title, contractType: "cdi", deadline, status: "published" }).expect(201);

    await offer("Passée", "2020-01-01");
    await offer("En cours", new Date(Date.now() + 30 * DAY).toISOString().slice(0, 10));

    const titles = ((await request(app).get(`${API}/job-offers`).expect(200)).body as { title: string }[]).map((o) => o.title);
    expect(titles).toEqual(["En cours"]);
  });

  it("ne diffuse un pop-up que dans sa fenêtre, et réserve leur gestion aux administrateurs", async () => {
    const { app, editor, admin } = await buildTestApp();
    const asEditor = await loginAs(app, editor.email);
    const asAdmin = await loginAs(app, admin.email);

    await asEditor.post(`${API}/admin/promotions`).send({ title: "Rentrée", kind: "popup", status: "published" }).expect(403);
    await asAdmin.post(`${API}/admin/promotions`).send({ title: "En cours", kind: "popup", status: "published" }).expect(201);
    await asAdmin
      .post(`${API}/admin/promotions`)
      .send({ title: "Terminée", kind: "slide", status: "published", endsAt: "2020-01-01T00:00:00Z" })
      .expect(201);

    const titles = ((await request(app).get(`${API}/promotions`).expect(200)).body as { title: string }[]).map((p) => p.title);
    expect(titles).toEqual(["En cours"]);
  });

  it("accepte une vidéo YouTube sur une diapositive et refuse les autres sites", async () => {
    const { app, admin } = await buildTestApp();
    const asAdmin = await loginAs(app, admin.email);
    const youtube = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";

    await asAdmin
      .post(`${API}/admin/promotions`)
      .send({ title: "Bannière", kind: "slide", status: "published", videoUrl: youtube })
      .expect(201);
    await asAdmin
      .post(`${API}/admin/promotions`)
      .send({ title: "Piège", kind: "slide", videoUrl: "https://exemple.com/video.mp4" })
      .expect(400);

    const [slide] = (await request(app).get(`${API}/promotions`).expect(200)).body as { videoUrl: string | null }[];
    expect(slide?.videoUrl).toBe(youtube);
  });

  it("refuse de supprimer une catégorie encore utilisée par une formation", async () => {
    const { app, admin } = await buildTestApp();
    const asAdmin = await loginAs(app, admin.email);

    const { category } = (await asAdmin.post(`${API}/admin/training-categories`).send({ name: "Développement" }).expect(201)).body;
    expect(category.slug).toBe("developpement");
    const { training } = (
      await asAdmin.post(`${API}/admin/trainings`).send({ title: "Web", categoryId: category.id, status: "draft" }).expect(201)
    ).body;

    const refused = await asAdmin.delete(`${API}/admin/training-categories/${category.id}`).expect(409);
    expect(refused.body.error.code).toBe("CATEGORY_IN_USE");

    await asAdmin.patch(`${API}/admin/trainings/${training.id}`).send({ categoryId: null }).expect(200);
    await asAdmin.delete(`${API}/admin/training-categories/${category.id}`).expect(204);
    expect((await request(app).get(`${API}/training-categories`).expect(200)).body).toEqual([]);
  });
});
