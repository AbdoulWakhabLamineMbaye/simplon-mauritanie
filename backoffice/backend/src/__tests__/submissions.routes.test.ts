import request from "supertest";
import { API, buildTestApp, loginAs, PDF, PNG } from "../test-utils/testApp.js";

const DAY = 24 * 60 * 60 * 1000;

const contact = {
  fullName: "Mohamed Lemine",
  email: "Mohamed.Lemine@Example.com",
  phone: "+222 46 12 34 56",
  subject: "Formations et rentrées",
  message: "Bonjour, quand commence la prochaine rentrée ?",
  consent: true,
};

const application = (intakeId: string) => ({
  intakeId,
  civility: "mme",
  firstName: "Khadijetou",
  lastName: "Sall",
  birthDate: "2001-04-12",
  email: "khadijetou@example.com",
  phone: "+222 36 00 00 00",
  city: "Nouakchott",
  country: "Mauritanie",
  currentStatus: "job_seeker",
  educationLevel: "licence",
  available: true,
  motivation: "Je veux devenir développeuse.",
  consent: true,
});

async function setup() {
  const context = await buildTestApp();
  const asAdmin = await loginAs(context.app, context.admin.email);
  const asEditor = await loginAs(context.app, context.editor.email);
  return { ...context, asAdmin, asEditor };
}

async function uploadCv(app: Parameters<typeof request>[0], name = "Mon CV.pdf") {
  const response = await request(app)
    .post(`${API}/forms/attachments`)
    .set("Content-Type", "application/pdf")
    .set("X-File-Name", encodeURIComponent(name))
    .send(PDF)
    .expect(201);
  return response.body as { id: string; fileName: string };
}

describe("formulaires publics", () => {
  it("enregistre un message de contact, accuse réception et prévient les administrateurs", async () => {
    const { app, mailer, notificationRepository, submissionRepository } = await setup();

    const response = await request(app).post(`${API}/forms/contact`).set("Origin", "http://localhost:5173").send(contact).expect(201);
    expect(response.body).toMatchObject({ received: true, reference: expect.stringMatching(/^[0-9A-F-]{8}$/) });

    const [saved] = [...submissionRepository.submissions.values()];
    expect(saved).toMatchObject({
      kind: "contact",
      status: "new",
      email: "mohamed.lemine@example.com",
      phone: "+22246123456",
      data: { message: contact.message },
    });
    expect(mailer.acknowledgements).toEqual([
      { to: "mohamed.lemine@example.com", fullName: "Mohamed Lemine", kind: "contact", subject: contact.subject },
    ]);
    // Super administrateur et administrateur sont prévenus, pas l'éditeur.
    expect(notificationRepository.notifications).toHaveLength(2);
    expect(mailer.adminNotifications[0]?.url).toBe(`http://localhost:5174/demandes/${saved!.id}`);
  });

  it("ignore en silence un envoi de robot (piège rempli) et refuse un captcha invalide", async () => {
    const { app, captcha, submissionRepository } = await setup();

    await request(app).post(`${API}/forms/contact`).send({ ...contact, website: "http://spam" }).expect(201);
    expect(submissionRepository.submissions.size).toBe(0);

    captcha.accepts = false;
    const refused = await request(app).post(`${API}/forms/contact`).send({ ...contact, captchaToken: "x" }).expect(403);
    expect(refused.body.error.code).toBe("CAPTCHA_FAILED");
  });

  it("exige le consentement au traitement des données", async () => {
    const { app } = await setup();
    await request(app).post(`${API}/forms/contact`).send({ ...contact, consent: false }).expect(400);
    await request(app).post(`${API}/forms/contact`).send({ ...contact, consent: undefined }).expect(400);
  });

  it("accepte une candidature pour une rentrée ouverte et la refuse pour une rentrée fermée", async () => {
    const { app, asEditor, submissionRepository } = await setup();
    const now = Date.now();
    const intake = async (title: string, opens: number, closes: number) =>
      (
        await asEditor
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
          .expect(201)
      ).body.intake.id as string;

    const open = await intake("Développeur web — mars 2027", -DAY, DAY);
    const closed = await intake("Data — 2025", -10 * DAY, -DAY);

    await request(app).post(`${API}/forms/candidature-formation`).send(application(open)).expect(201);
    const refused = await request(app).post(`${API}/forms/candidature-formation`).send(application(closed)).expect(409);
    expect(refused.body.error.code).toBe("INTAKE_CLOSED");

    const [saved] = [...submissionRepository.submissions.values()];
    expect(saved).toMatchObject({
      kind: "training_application",
      fullName: "Khadijetou Sall",
      subject: "Développeur web — mars 2027",
      targetId: open,
      data: { educationLevel: "licence", available: true, city: "Nouakchott" },
    });
  });

  it("rattache un CV PDF à une candidature et refuse de le réutiliser", async () => {
    const { app, asEditor, attachmentRepository } = await setup();
    const { jobOffer } = (
      await asEditor.post(`${API}/admin/job-offers`).send({ title: "Formateur·rice", summary: "Rejoignez l'équipe.", description: "Animation des formations.", contractType: "cdd", location: "Nouakchott", deadline: new Date(Date.now() + 30 * DAY).toISOString().slice(0, 10), missions: ["Animer les formations"], profile: ["Expérience pédagogique"], status: "published" }).expect(201)
    ).body;

    // Seul un vrai PDF est accepté, quel que soit le type annoncé.
    await request(app).post(`${API}/forms/attachments`).set("Content-Type", "application/pdf").send(PNG).expect(400);

    const cv = await uploadCv(app, "CV Aminata.pdf");
    expect(cv.fileName).toBe("CV Aminata.pdf");
    const body = {
      jobOfferId: jobOffer.id,
      fullName: "Aminata Kane",
      email: "aminata@example.com",
      phone: "+222 22 00 00 00",
      cvAttachmentId: cv.id,
      consent: true,
    };
    await request(app).post(`${API}/forms/candidature-emploi`).send(body).expect(201);
    expect((await attachmentRepository.findById(cv.id))?.submissionId).not.toBeNull();

    const reused = await request(app).post(`${API}/forms/candidature-emploi`).send(body).expect(409);
    expect(reused.body.error.code).toBe("ATTACHMENT_ALREADY_USED");
  });

  it("inscrit à la newsletter la personne qui le demande dans une demande de partenariat", async () => {
    const { app, subscriberRepository } = await setup();
    await request(app)
      .post(`${API}/forms/partenariat`)
      .send({
        engagementType: "recruitment",
        organization: "Entreprise SA",
        firstName: "Sidi",
        lastName: "Ould Ahmed",
        email: "sidi@entreprise.mr",
        phone: "+222 45 00 00 00",
        message: "Nous recrutons deux développeurs.",
        newsletterOptIn: true,
        consent: true,
      })
      .expect(201);

    expect(await subscriberRepository.findByEmail("sidi@entreprise.mr")).toMatchObject({ isActive: true });
  });
});

describe("boîte de réception du back-office", () => {
  it("liste, ouvre (marque lu), qualifie et annote une demande", async () => {
    const { app, asAdmin } = await setup();
    await request(app).post(`${API}/forms/contact`).send(contact).expect(201);

    const page = (await asAdmin.get(`${API}/admin/submissions?kind=contact&unread=true`).expect(200)).body;
    expect(page).toMatchObject({ total: 1, page: 1 });
    const id = page.items[0].id as string;

    expect((await asAdmin.get(`${API}/admin/submissions/${id}`).expect(200)).body.submission.readAt).not.toBeNull();
    expect((await asAdmin.get(`${API}/admin/submissions?unread=true`).expect(200)).body.total).toBe(0);

    const invalid = await asAdmin.patch(`${API}/admin/submissions/${id}`).send({ status: "shortlisted" }).expect(400);
    expect(invalid.body.error.code).toBe("INVALID_STATUS");
    const updated = await asAdmin.patch(`${API}/admin/submissions/${id}`).send({ status: "answered", notes: "Rappelé le 12/11." });
    expect(updated.body.submission).toMatchObject({ status: "answered", notes: "Rappelé le 12/11." });

    expect((await asAdmin.get(`${API}/admin/submissions?search=lemine`).expect(200)).body.total).toBe(1);
    expect((await asAdmin.get(`${API}/admin/submissions?search=inconnu`).expect(200)).body.total).toBe(0);
  });

  it("met à la corbeille, restaure, puis supprime définitivement avec les pièces jointes", async () => {
    const { app, asAdmin, attachmentStorage } = await setup();
    const cv = await uploadCv(app);
    await request(app)
      .post(`${API}/forms/candidature-spontanee`)
      .send({ fullName: "Ousmane Diallo", email: "ousmane@example.com", phone: "+222 36 11 11 11", cvAttachmentId: cv.id, consent: true })
      .expect(201);
    const id = (await asAdmin.get(`${API}/admin/submissions`).expect(200)).body.items[0].id as string;

    const download = await asAdmin.get(`${API}/admin/submissions/${id}/attachments/${cv.id}`).expect(200);
    expect(download.headers["content-type"]).toBe("application/pdf");
    expect(download.headers["cache-control"]).toBe("no-store");

    expect((await asAdmin.post(`${API}/admin/submissions/trash`).send({ ids: [id] }).expect(200)).body.trashed).toBe(1);
    expect((await asAdmin.get(`${API}/admin/submissions`).expect(200)).body.total).toBe(0);
    expect((await asAdmin.get(`${API}/admin/submissions?trashed=true`).expect(200)).body.total).toBe(1);

    await asAdmin.post(`${API}/admin/submissions/${id}/restore`).expect(200);
    await asAdmin.delete(`${API}/admin/submissions/${id}`).expect(204);
    expect(attachmentStorage.files.has(cv.id)).toBe(false);
  });

  it("exporte les demandes d'un type en Excel ou CSV, avec une colonne par réponse", async () => {
    const { app, asAdmin } = await setup();
    await request(app).post(`${API}/forms/contact`).send(contact).expect(201);

    const csv = await asAdmin.get(`${API}/admin/submissions/export?kind=contact&format=csv`).expect(200);
    expect(csv.headers["content-disposition"]).toMatch(/attachment; filename="messages-contact-\d{4}-\d{2}-\d{2}\.csv"/);
    expect(csv.text).toContain('"Message"');
    expect(csv.text).toContain("quand commence la prochaine rentrée");

    const xlsx = await asAdmin.get(`${API}/admin/submissions/export?kind=contact`).expect(200);
    expect(xlsx.headers["content-type"]).toContain("spreadsheetml");
  });

  it("donne des statistiques par type, statut et regroupement", async () => {
    const { app, asAdmin } = await setup();
    await request(app).post(`${API}/forms/contact`).send(contact).expect(201);
    await request(app).post(`${API}/forms/contact`).send({ ...contact, subject: "Partenariat" }).expect(201);

    const stats = (await asAdmin.get(`${API}/admin/submissions/stats?kind=contact`).expect(200)).body;
    expect(stats).toMatchObject({ total: 2, unread: 2, byKind: [{ kind: "contact", total: 2, unread: 2 }] });
    expect(stats.breakdowns.subject).toHaveLength(2);

    const meta = (await asAdmin.get(`${API}/admin/submissions/meta`).expect(200)).body;
    expect(meta.kinds.map((kind: { kind: string }) => kind.kind)).toContain("training_application");
  });

  it("réserve les demandes (données personnelles) aux administrateurs", async () => {
    const { app, asEditor } = await setup();
    await request(app).get(`${API}/admin/submissions`).expect(401);
    await asEditor.get(`${API}/admin/submissions`).expect(403);
  });
});
