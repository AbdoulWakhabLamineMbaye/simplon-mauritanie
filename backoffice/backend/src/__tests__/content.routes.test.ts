import request from "supertest";
import { API, buildTestApp, loginAs, uploadImage, type Agent } from "../test-utils/testApp.js";

const TRAINING_CATEGORY_ID = "00000000-0000-4000-8000-000000000001";

const TRAINING_BODY = {
  title: "Développeur web et web mobile",
  categoryId: TRAINING_CATEGORY_ID,
  tag: "Certifiante",
  summary: "Sept mois pour devenir développeur·se.",
  content: [
    { type: "paragraph", lead: "", text: "Une formation intensive et professionnalisante." },
  ],
  duration: "7 mois",
  location: "Nouakchott",
};

function trainingBody(overrides: object = {}) {
  return { ...TRAINING_BODY, status: "draft", ...overrides };
}

async function createTraining(agent: Agent, overrides: object = {}) {
  return agent.post(`${API}/admin/trainings`).send(trainingBody(overrides)).expect(201);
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
      .send(trainingBody({ title: "Data", imageUrl: "https://exemple.com/photo.png" }))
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

    await asEditor.post(`${API}/admin/trainings`).send(trainingBody({ title: "X", applyUrl: "javascript:alert(1)" })).expect(400);
    await asEditor.post(`${API}/admin/trainings`).send(trainingBody({ title: "X", hack: true })).expect(400);
    await asEditor.post(`${API}/admin/trainings`).send(trainingBody({ title: "X", applyUrl: "/rentrees" })).expect(201);
  });

  it("exige les informations essentielles d'une formation", async () => {
    const { app, editor } = await buildTestApp();
    const asEditor = await loginAs(app, editor.email);

    const refused = await asEditor
      .post(`${API}/admin/trainings`)
      .send({ title: "Formation incomplète" })
      .expect(400);

    const fields = (refused.body.error.fields as { field: string }[]).map(({ field }) => field);
    expect(fields).toEqual(
      expect.arrayContaining(["categoryId", "tag", "summary", "content", "duration", "location"]),
    );
  });

  it("refuse un contenu incomplet et nomme les informations manquantes de chaque collection", async () => {
    const { app, editor } = await buildTestApp();
    const asEditor = await loginAs(app, editor.email);

    const samples: [string, object, string[]][] = [
      [
        "intakes",
        { title: "Rentrée 2027" },
        ["description", "campus", "duration", "applicationOpensAt", "applicationClosesAt", "startsAt"],
      ],
      [
        "projects",
        { title: "Projet" },
        ["summary", "description", "objectives", "partnerNames", "period", "location"],
      ],
      ["articles", { title: "Article" }, ["excerpt", "content", "category"]],
      ["testimonials", { fullName: "Aïcha" }, ["position", "quote"]],
      ["partners", { name: "Partenaire" }, ["category"]],
      ["albums", { title: "Album" }, ["category", "photos"]],
      [
        "press-articles",
        { title: "Article de presse", outlet: "Le Calame", url: "https://exemple.mr/article" },
        ["excerpt", "publishedOn"],
      ],
      ["job-offers", { title: "Offre", contractType: "cdi" }, ["summary", "description", "location", "deadline", "missions", "profile"]],
    ];

    for (const [path, payload, required] of samples) {
      const refused = await asEditor.post(`${API}/admin/${path}`).send(payload).expect(400);
      const fields = (refused.body.error.fields as { field: string }[]).map(({ field }) => field);
      expect({ path, fields }).toEqual({ path, fields: expect.arrayContaining(required) });
    }
  });

  it("laisse les éditeurs rédiger mais réserve la suppression aux administrateurs", async () => {
    const { app, editor, admin } = await buildTestApp();
    const asEditor = await loginAs(app, editor.email);
    const asAdmin = await loginAs(app, admin.email);
    const { testimonial } = (
      await asEditor.post(`${API}/admin/testimonials`).send({ fullName: "Aïcha", position: "Développeuse web, promo 2025", quote: "Une expérience unique.", status: "published" }).expect(201)
    ).body;

    await asEditor.delete(`${API}/admin/testimonials/${testimonial.id}`).expect(403);
    await asAdmin.delete(`${API}/admin/testimonials/${testimonial.id}`).expect(204);
    await asAdmin.delete(`${API}/admin/testimonials/${testimonial.id}`).expect(404);
  });

  it("sert les mêmes routes pour toutes les collections", async () => {
    const { app, admin } = await buildTestApp();
    const asAdmin = await loginAs(app, admin.email);
    const samples: [string, object][] = [
      [
        "projects",
        {
          title: "Numérique pour tous",
          summary: "Un projet d'inclusion numérique.",
          description: "Présentation détaillée du projet.",
          objectives: ["Former les jeunes"],
          partnerNames: "Mauritel",
          period: "2026 – 2027",
          location: "Nouakchott",
        },
      ],
      [
        "articles",
        {
          title: "Cérémonie de remise des certificats",
          excerpt: "Une nouvelle promotion diplômée.",
          content: [{ type: "paragraph", lead: "", text: "Compte rendu de la cérémonie." }],
          category: "Événement",
        },
      ],
      ["partners", { name: "Entreprise partenaire", category: "recruiter" }],
      [
        "albums",
        {
          title: "Hackathon 2026",
          category: "Ateliers",
          photos: ["/uploads/00000000-0000-4000-8000-000000000000.jpg"],
        },
      ],
      [
        "press-articles",
        {
          title: "Simplon à Nouakchott",
          outlet: "Le Calame",
          url: "https://exemple.mr/article",
          excerpt: "Le média revient sur le programme.",
          publishedOn: "2026-01-01",
        },
      ],
      ["faqs", { question: "La formation est-elle gratuite ?", answer: "Oui.", scope: "trainings" }],
      [
        "job-offers",
        {
          title: "Formateur·rice développement web",
          summary: "Accompagnez une promotion de développeurs.",
          description: "Animation des modules techniques et suivi des projets.",
          contractType: "cdd",
          location: "Nouakchott",
          deadline: "2026-12-31",
          missions: ["Animer les modules techniques"],
          profile: ["Expérience en développement web"],
        },
      ],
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
          description: "Session de formation.",
          campus: "Nouakchott",
          duration: "7 mois",
          status: "published",
          applicationOpensAt: new Date(now + opens).toISOString(),
          applicationClosesAt: new Date(now + closes).toISOString(),
          startsAt: new Date(now + closes + DAY).toISOString(),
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
      asEditor
        .post(`${API}/admin/job-offers`)
        .send({
          title,
          summary: "Rejoignez l'équipe.",
          description: "Description du poste.",
          contractType: "cdi",
          location: "Nouakchott",
          deadline,
          missions: ["Accompagner les apprenants"],
          profile: ["Expérience pédagogique"],
          status: "published",
        })
        .expect(201);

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
      await asAdmin.post(`${API}/admin/trainings`).send(trainingBody({ title: "Web", categoryId: category.id })).expect(201)
    ).body;

    const refused = await asAdmin.delete(`${API}/admin/training-categories/${category.id}`).expect(409);
    expect(refused.body.error.code).toBe("CATEGORY_IN_USE");

    // La catégorie est désormais obligatoire : on ne peut pas détacher la formation pour libérer la catégorie.
    await asAdmin.patch(`${API}/admin/trainings/${training.id}`).send({ categoryId: null }).expect(400);

    await asAdmin.delete(`${API}/admin/trainings/${training.id}`).expect(204);
    await asAdmin.delete(`${API}/admin/training-categories/${category.id}`).expect(204);
    expect((await request(app).get(`${API}/training-categories`).expect(200)).body).toEqual([]);
  });
});
