import request from "supertest";
import { PAGE_BLUEPRINTS } from "../domain/entities/sections/SectionCatalog.js";
import { SECTION_DEFAULTS } from "../infrastructure/database/seeds/sectionDefaults.js";
import { sectionContentSchema } from "../infrastructure/web/validators/sections/sectionSchemas.js";
import { API, buildTestApp, loginAs, uploadImage } from "../test-utils/testApp.js";

describe("catalogue des sections", () => {
  it("donne à chaque section un contenu initial conforme à son modèle", () => {
    for (const page of PAGE_BLUEPRINTS) {
      for (const section of page.sections) {
        const defaults = SECTION_DEFAULTS[page.id]?.[section.key];
        expect({ section: `${page.id}.${section.key}`, defined: defaults !== undefined }).toEqual({
          section: `${page.id}.${section.key}`,
          defined: true,
        });
        expect(() => sectionContentSchema(section).parse(defaults)).not.toThrow();
      }
    }
  });

  it("n'a ni page ni section en double", () => {
    const pages = PAGE_BLUEPRINTS.map((page) => page.id);
    expect(new Set(pages).size).toBe(pages.length);
    for (const page of PAGE_BLUEPRINTS) {
      const keys = page.sections.map((section) => section.key);
      expect(new Set(keys).size).toBe(keys.length);
    }
  });
});

describe("sections de pages", () => {
  const hero = {
    eyebrow: "Fabrique numérique",
    title: "Le numérique, un métier pour toutes et tous",
    description: "Formations gratuites.",
    primaryCtaLabel: "Candidater",
    primaryCtaUrl: "/rentrees",
  };

  it("publie une section sur le site et masque une section en brouillon", async () => {
    const { app, editor } = await buildTestApp();
    const asEditor = await loginAs(app, editor.email);

    await asEditor.put(`${API}/admin/pages/home/sections/hero`).send({ content: hero, status: "published" }).expect(200);
    const page = (await request(app).get(`${API}/pages/home`).expect(200)).body;
    // Les champs facultatifs absents reçoivent leur valeur vide : le site n'a pas à les deviner.
    expect(page.sections.hero).toMatchObject({ ...hero, highlight: "", images: [], videoUrl: "" });

    await asEditor.put(`${API}/admin/pages/home/sections/hero`).send({ content: hero, status: "draft" }).expect(200);
    expect((await request(app).get(`${API}/pages/home`).expect(200)).body.sections).toEqual({});
  });

  it("valide le contenu d'après le modèle : champ obligatoire, champ inconnu, lien, image", async () => {
    const { app, editor } = await buildTestApp();
    const asEditor = await loginAs(app, editor.email);
    const save = (content: object) =>
      asEditor.put(`${API}/admin/pages/home/sections/hero`).send({ content, status: "published" });

    await save({ ...hero, title: "" }).expect(400);
    await save({ ...hero, inconnu: "x" }).expect(400);
    await save({ ...hero, primaryCtaUrl: "javascript:alert(1)" }).expect(400);
    await save({ ...hero, images: [{ imageUrl: "https://exemple.com/x.png" }] }).expect(400);

    const imageUrl = await uploadImage(asEditor);
    const saved = await save({ ...hero, images: [{ imageUrl, alt: "Promotion 2026" }] }).expect(200);
    expect(saved.body.section.content.images[0].imageUrl).toBe(imageUrl);
  });

  it("accepte une image propre à chaque carte de « Notre pédagogie » (La Fabrique)", async () => {
    const { app, editor } = await buildTestApp();
    const asEditor = await loginAs(app, editor.email);
    const save = (items: object[]) =>
      asEditor
        .put(`${API}/admin/pages/fabrique/sections/pedagogy`)
        .send({ content: { title: "Notre pédagogie", items }, status: "published" });

    await save([{ title: "Pair programming", imageUrl: "https://exemple.com/x.png" }]).expect(400);

    const imageUrl = await uploadImage(asEditor);
    const saved = await save([
      { title: "Pair programming", text: "On code à deux.", imageUrl },
      { title: "Coaching et mentorat" },
    ]).expect(200);
    expect(saved.body.section.content.items[0].imageUrl).toBe(imageUrl);
    // Une carte sans image reste valide : le site affiche alors l'image par défaut de la section.
    expect(saved.body.section.content.items[1].imageUrl).toBe("");
  });

  it("valide les familles de « Nos partenaires » (Partenariats) : catégorie connue, titre obligatoire", async () => {
    const { app, editor } = await buildTestApp();
    const asEditor = await loginAs(app, editor.email);
    const save = (groups: object[]) =>
      asEditor
        .put(`${API}/admin/pages/partnerships/sections/partners`)
        .send({ content: { title: "Nos partenaires", groups }, status: "published" });

    await save([{ category: "inconnue", title: "Ils recrutent" }]).expect(400);
    await save([{ category: "recruiter", title: "" }]).expect(400);
    const saved = await save([{ category: "recruiter", title: "Ils recrutent nos talents" }]).expect(200);
    expect(saved.body.section.content.groups).toEqual([
      { category: "recruiter", title: "Ils recrutent nos talents", text: "" },
    ]);
  });

  it("accepte les nouveaux contenus de Nos solutions : logo, légende, texte des services, « Passons à l'action »", async () => {
    const { app, editor } = await buildTestApp();
    const asEditor = await loginAs(app, editor.email);
    const save = (key: string, content: object) =>
      asEditor.put(`${API}/admin/pages/solutions/sections/${key}`).send({ content, status: "published" });

    const logoUrl = await uploadImage(asEditor);
    const services = await save("services", {
      title: "Simplon Solutions",
      logoUrl,
      logoCaption: "Agence IT & marketing digital",
      items: [{ title: "Bootcamps", text: "Formation intensive et pratique." }],
      ctaLabel: "Voir nos réalisations",
      ctaUrl: "https://www.simplonsolution.com/",
    }).expect(200);
    expect(services.body.section.content.items[0].text).toBe("Formation intensive et pratique.");
    expect(services.body.section.content.logoCaption).toBe("Agence IT & marketing digital");

    await save("action", { title: "Passons à l'action", ctaLabel: "Contactez-nous", ctaUrl: "/contact" }).expect(200);
    await save("action", { title: "" }).expect(400);
  });

  it("conserve les versions précédentes à chaque enregistrement différent, sans doublon si rien ne change", async () => {
    const { app, editor } = await buildTestApp();
    const asEditor = await loginAs(app, editor.email);
    const save = (title: string, status: string) =>
      asEditor.put(`${API}/admin/pages/home/sections/hero`).send({ content: { ...hero, title }, status });
    const versions = async () =>
      (await asEditor.get(`${API}/admin/pages/home/sections/hero/versions`).expect(200)).body.versions;

    // Premier enregistrement : rien à archiver encore.
    await save("Premier titre", "published").expect(200);
    expect(await versions()).toEqual([]);

    // Deuxième enregistrement différent : le premier devient la version précédente.
    await save("Deuxième titre", "published").expect(200);
    const afterSecond = await versions();
    expect(afterSecond).toHaveLength(1);
    expect(afterSecond[0]).toMatchObject({
      content: { title: "Premier titre" },
      status: "published",
    });
    expect(afterSecond[0].updatedBy.email).toBe(editor.email);

    // Réenregistrement à l'identique : pas de version en double. Le double en mémoire trie les
    // clés JSON comme MySQL, donc le contenu relu arrive dans un autre ordre que le contenu
    // envoyé : la déduplication doit comparer les valeurs, pas leur texte.
    await save("Deuxième titre", "published").expect(200);
    expect(await versions()).toHaveLength(1);

    // Troisième enregistrement : le deuxième est archivé au-dessus du premier.
    await save("Troisième titre", "draft").expect(200);
    const afterThird = await versions();
    expect(afterThird.map((version: { content: { title: string } }) => version.content.title)).toEqual([
      "Deuxième titre",
      "Premier titre",
    ]);
    expect(afterThird[0].status).toBe("published");
    // La section actuelle est bien la troisième, en brouillon : invisible sur le site public.
    expect((await request(app).get(`${API}/pages/home`).expect(200)).body.sections).toEqual({});
  });

  it("répond 404 pour les versions d'une page ou d'une section inconnue", async () => {
    const { app, editor } = await buildTestApp();
    const asEditor = await loginAs(app, editor.email);
    await asEditor.get(`${API}/admin/pages/home/sections/inconnue/versions`).expect(404);
    await asEditor.get(`${API}/admin/pages/inconnue/sections/hero/versions`).expect(404);
  });

  it("répond 404 pour une page ou une section inconnue", async () => {
    const { app, editor } = await buildTestApp();
    const asEditor = await loginAs(app, editor.email);
    await request(app).get(`${API}/pages/inconnue`).expect(404);
    await asEditor.put(`${API}/admin/pages/home/sections/inconnue`).send({ content: {}, status: "draft" }).expect(404);
  });

  it("réserve les paramètres du site aux administrateurs", async () => {
    const { app, editor, admin } = await buildTestApp();
    const content = { siteName: "Simplon Mauritanie" };

    const asEditor = await loginAs(app, editor.email);
    await asEditor.put(`${API}/admin/pages/global/sections/identity`).send({ content, status: "published" }).expect(403);
    const catalog = (await asEditor.get(`${API}/admin/pages`).expect(200)).body.pages as { id: string; editable: boolean }[];
    expect(catalog.find((page) => page.id === "global")?.editable).toBe(false);
    expect(catalog.find((page) => page.id === "home")?.editable).toBe(true);

    const asAdmin = await loginAs(app, admin.email);
    await asAdmin.put(`${API}/admin/pages/global/sections/identity`).send({ content, status: "published" }).expect(200);
  });

  it("donne au back-office le modèle de la section pour construire son formulaire", async () => {
    const { app, editor } = await buildTestApp();
    const asEditor = await loginAs(app, editor.email);

    const { section, icons } = (await asEditor.get(`${API}/admin/pages/home/sections/impact`).expect(200)).body;
    expect(section).toMatchObject({ page: "home", key: "impact", status: "draft", content: {} });
    expect(section.fields.find((field: { name: string }) => field.name === "figures")).toMatchObject({ type: "list" });
    expect(icons).toContain("graduation-cap");
  });
});
