// Données de démonstration : `npm run db:seed:demo`.
// Remplit le tableau de bord (demandes sur 30 jours, audience, contenus) pour vérifier les graphiques.
// Réservé au développement. Idempotent :
//  - les demandes et abonnés marqués @demo.simplon.mr sont recréés à chaque exécution (dates relatives à aujourd'hui) ;
//  - les contenus déjà présents (même slug, titre ou nom) sont laissés tels quels.
import { createHash, randomUUID } from "node:crypto";
import {
  ENGAGEMENT_TYPE_LABELS,
  ENGAGEMENT_TYPES,
  SUBMISSION_STATUSES,
  type SubmissionKind,
  type SubmissionStatus,
  type SubmissionValue,
} from "../../domain/entities/submissions/Submission.js";
import { normalizeEmail } from "../../domain/entities/users/User.js";
import { slugify } from "../../domain/entities/shared/slug.js";
import type { ContentItem } from "../../domain/entities/shared/Publication.js";
import type {
  ContentRepository,
  SluggedContentRepository,
} from "../../domain/repositories/shared/ContentRepository.js";
import { createMysqlContentRepositories } from "./content/MysqlContentRepositories.js";
import { MysqlTrainingCategoryRepository } from "./content/MysqlTrainingCategoryRepository.js";
import { applyPendingMigrations } from "./migrator.js";
import { closeDb, pool } from "./mysql.js";
import { createDemoContent, type DemoContent } from "./seeds/demoContent.js";
import { MysqlUserRepository } from "./users/MysqlUserRepository.js";

const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const DEMO_EMAIL_DOMAIN = "demo.simplon.mr";

/** Personne fictive utilisée pour les demandes et les abonnés. */
interface DemoPerson {
  firstName: string;
  lastName: string;
  city: string;
}

const PEOPLE: readonly DemoPerson[] = [
  { firstName: "Aïssata", lastName: "Diallo", city: "Nouakchott" },
  { firstName: "Mohamed Salem", lastName: "Ould Ahmed", city: "Nouadhibou" },
  { firstName: "Fatimetou", lastName: "Mint Brahim", city: "Nouakchott" },
  { firstName: "Cheikh Sidi", lastName: "Mohamed", city: "Rosso" },
  { firstName: "Mariem", lastName: "Ba", city: "Nouakchott" },
  { firstName: "Oumar", lastName: "Sy", city: "Kaédi" },
  { firstName: "Khadijetou", lastName: "Mint Abdallahi", city: "Nouakchott" },
  { firstName: "Abdellahi", lastName: "Ahmed Salem", city: "Atar" },
  { firstName: "Aminetou", lastName: "Mint Cheikh", city: "Nouakchott" },
  { firstName: "Sidi Mohamed", lastName: "Ould Ely", city: "Zouérate" },
  { firstName: "Mouna", lastName: "Mint Moctar", city: "Nouakchott" },
  { firstName: "Ahmedou", lastName: "Hamoud", city: "Nouadhibou" },
  { firstName: "Zeinabou", lastName: "Mint Sidi", city: "Nouakchott" },
  { firstName: "Brahim", lastName: "Ould Mohamed", city: "Aleg" },
  { firstName: "Nana", lastName: "Mint Cheikh", city: "Nouakchott" },
  { firstName: "Moctar", lastName: "Sidi Ahmed", city: "Rosso" },
  { firstName: "Toutou", lastName: "Mint Ely", city: "Nouakchott" },
  { firstName: "El Houssein", lastName: "Ould Ahmed", city: "Kiffa" },
  { firstName: "Selma", lastName: "Mint Abdel", city: "Nouakchott" },
  { firstName: "Isselmou", lastName: "Ould Sidi", city: "Nouadhibou" },
];

/** Nombre de demandes reçues chaque jour, du plus ancien (il y a 29 jours) à aujourd'hui. */
const DAILY_SUBMISSIONS = [0, 1, 0, 2, 1, 0, 1, 3, 1, 0, 2, 1, 1, 0, 2, 1, 2, 0, 1, 1, 2, 1, 0, 2, 1, 1, 0, 2, 1, 3];

/** Répartition des types, pour que chaque part du graphique soit représentée. */
const KIND_CYCLE: readonly SubmissionKind[] = [
  "contact",
  "training_application",
  "job_application",
  "contact",
  "partnership_request",
  "training_application",
  "spontaneous_application",
  "contact",
  "training_application",
  "job_application",
  "partnership_request",
  "training_application",
];

const CONTACT_SUBJECTS = [
  "Demande d'information sur les formations",
  "Question sur les candidatures",
  "Proposition de partenariat",
  "Demande de rendez-vous",
  "Informations sur la formation Data analyst",
  "Recrutement de stagiaires",
];

const CONTACT_MESSAGES = [
  "Bonjour, je souhaiterais connaître les prochaines dates de candidature et les conditions d'admission. Merci.",
  "Bonjour, mon entreprise aimerait accueillir des stagiaires. À qui puis-je m'adresser ?",
  "Bonjour, est-il possible de visiter vos locaux et d'échanger avec l'équipe pédagogique ?",
  "Bonjour, je souhaite obtenir des informations sur le financement de la formation. Merci d'avance.",
];

const ORGANIZATIONS = [
  "Mauritel",
  "Université de Nouakchott",
  "Tech Hub Sahara",
  "Chambre de commerce de Nouakchott",
  "Banque Al Wava",
];

const NOTES = [
  "Échange téléphonique effectué ; dossier en cours d'examen.",
  "Relancé·e par e-mail, en attente de réponse.",
  "Entretien programmé avec l'équipe pédagogique.",
  "Document complémentaire demandé.",
];

const SPONTANEOUS_POSITIONS = [
  "Développeur web full-stack",
  "Chargée de communication digitale",
  "Data analyst junior",
  "Administrateur systèmes et réseaux",
];

interface DemoSubmission {
  kind: SubmissionKind;
  status: SubmissionStatus;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  targetId: string | null;
  data: Record<string, SubmissionValue>;
  notes: string;
  readAt: Date | null;
  createdAt: Date;
}

interface DemoTarget {
  id: string;
  title: string;
}

const fullName = (person: DemoPerson) => `${person.firstName} ${person.lastName}`;

function demoStatus(kind: SubmissionKind, age: number, index: number): SubmissionStatus {
  const statuses = SUBMISSION_STATUSES[kind];
  if (age <= 1) return statuses[0];
  if (age === 2 && index % 2 === 0) return statuses[0];
  return statuses[1 + (index % (statuses.length - 1))] ?? statuses[0];
}

function submissionDetails(
  kind: SubmissionKind,
  person: DemoPerson,
  index: number,
  trainings: readonly DemoTarget[],
  jobOffers: readonly DemoTarget[],
): Pick<DemoSubmission, "subject" | "targetId" | "data"> {
  switch (kind) {
    case "contact":
      return {
        subject: CONTACT_SUBJECTS[index % CONTACT_SUBJECTS.length] ?? "Message de contact",
        targetId: null,
        data: { message: CONTACT_MESSAGES[index % CONTACT_MESSAGES.length] ?? "Bonjour," },
      };

    case "training_application": {
      const training = trainings[index % trainings.length];
      return {
        subject: training?.title ?? "Candidature à une formation",
        targetId: training?.id ?? null,
        data: {
          civility: index % 2 === 0 ? "mme" : "m",
          firstName: person.firstName,
          lastName: person.lastName,
          birthDate: `${1994 + (index % 10)}-${String(1 + (index % 12)).padStart(2, "0")}-${String(1 + (index % 28)).padStart(2, "0")}`,
          city: person.city,
          country: "Mauritanie",
          currentStatus: ["student", "job_seeker", "employee", "intern"][index % 4] ?? "student",
          educationLevel: ["bac", "bac_2", "licence", "master"][index % 4] ?? "bac",
          school: index % 3 === 0 ? "Université de Nouakchott" : "Lycée de Nouakchott",
          experience: "Stages et projets personnels dans le numérique.",
          previousTrainings: index % 2 === 0 ? "Initiation à la bureautique et au web." : "",
          available: index % 3 !== 0,
          constraints: index % 3 === 0 ? "Disponible uniquement en présentiel." : "",
          motivation: "Je souhaite acquérir des compétences solides pour travailler dans le numérique.",
          project: "Devenir développeur professionnel et contribuer à des projets locaux.",
          skills: "HTML, CSS, JavaScript, travail en équipe",
          interests: [
            ["web", "mobile"],
            ["data", "intelligence artificielle"],
            ["cybersécurité", "réseaux"],
            ["design", "communication"],
          ][index % 4] ?? [],
        },
      };
    }

    case "job_application": {
      const offer = jobOffers[index % jobOffers.length];
      return {
        subject: offer?.title ?? "Candidature à une offre d'emploi",
        targetId: offer?.id ?? null,
        data: {
          address: `${person.city}, Mauritanie`,
          motivation: "Votre projet et les missions proposées correspondent à mon parcours et à mes ambitions.",
        },
      };
    }

    case "spontaneous_application": {
      const position = SPONTANEOUS_POSITIONS[index % SPONTANEOUS_POSITIONS.length] ?? "Candidature spontanée";
      return {
        subject: position,
        targetId: null,
        data: {
          desiredPosition: position,
          address: `${person.city}, Mauritanie`,
          message: "Je vous adresse ma candidature spontanée pour rejoindre vos équipes ou vos programmes.",
        },
      };
    }

    case "partnership_request": {
      const engagementType = ENGAGEMENT_TYPES[index % ENGAGEMENT_TYPES.length] ?? "recruitment";
      const organization = ORGANIZATIONS[index % ORGANIZATIONS.length] ?? "Tech Hub Sahara";
      return {
        subject: `${ENGAGEMENT_TYPE_LABELS[engagementType]} — ${organization}`,
        targetId: null,
        data: {
          engagementType,
          organization,
          firstName: person.firstName,
          lastName: person.lastName,
          position: "Responsable partenariats",
          sector: "Numérique et télécommunications",
          message: "Nous souhaitons construire un partenariat durable autour de la formation et de l'emploi.",
          profilesSought: "Développeurs, data analysts, techniciens réseaux",
          headcount: 2 + (index % 6),
          region: person.city,
          newsletterOptIn: index % 2 === 0,
        },
      };
    }
  }
}

function buildDemoSubmissions(
  trainings: readonly DemoTarget[],
  jobOffers: readonly DemoTarget[],
  now: Date,
): DemoSubmission[] {
  const startOfToday = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const submissions: DemoSubmission[] = [];
  let index = 0;

  for (const [dayIndex, count] of DAILY_SUBMISSIONS.entries()) {
    const age = DAILY_SUBMISSIONS.length - 1 - dayIndex;
    for (let occurrence = 0; occurrence < count; occurrence += 1) {
      const kind = KIND_CYCLE[index % KIND_CYCLE.length] ?? "contact";
      const person = PEOPLE[index % PEOPLE.length] ?? PEOPLE[0]!;
      const status = demoStatus(kind, age, index);
      const createdAt =
        age === 0
          ? new Date(Math.max(startOfToday + 60_000, now.getTime() - (5 + (index % 20)) * 60_000))
          : new Date(startOfToday - age * DAY_MS + (8 + (index % 10)) * HOUR_MS + (index % 4) * 15 * 60_000);

      // Les demandes récentes restent souvent à lire ; quelques anciennes aussi, pour l'indicateur « à lire ».
      const unread = age === 0 || (age <= 2 && index % 2 === 0) || index % 9 === 0;
      const readAt = unread
        ? null
        : new Date(Math.min(now.getTime(), createdAt.getTime() + (3 + (index % 20)) * HOUR_MS));

      submissions.push({
        kind,
        status,
        fullName: fullName(person),
        email: `demande.${String(index + 1).padStart(2, "0")}@${DEMO_EMAIL_DOMAIN}`,
        phone: `+222 36 12 34 ${String(10 + (index % 90)).padStart(2, "0")}`,
        notes: status === "new" ? "" : (NOTES[index % NOTES.length] ?? ""),
        readAt,
        createdAt,
        ...submissionDetails(kind, person, index, trainings, jobOffers),
      });

      index += 1;
    }
  }

  return submissions;
}

async function seedPlainCollection<F>(
  label: string,
  repository: ContentRepository<F>,
  specs: readonly DemoContent<F>[],
  keyOf: (fields: F) => string,
  adminId: string,
  now: Date,
): Promise<number> {
  const existing = new Set((await repository.findAll()).map((item: ContentItem<F>) => keyOf(item)));
  let created = 0;

  for (const spec of specs) {
    if (existing.has(keyOf(spec.fields))) continue;
    await repository.create({
      ...spec.fields,
      status: spec.status,
      publishedAt: spec.status === "published" ? now : null,
      publishedById: spec.status === "published" ? adminId : null,
      createdById: adminId,
    });
    existing.add(keyOf(spec.fields));
    created += 1;
  }

  console.log(`${label} : ${created} ajout(s).`);
  return created;
}

async function seedSluggedCollection<F>(
  label: string,
  repository: SluggedContentRepository<F>,
  specs: readonly DemoContent<F>[],
  titleOf: (fields: F) => string,
  adminId: string,
  now: Date,
): Promise<number> {
  const existing = new Set((await repository.findAll()).map((item) => item.slug));
  let created = 0;

  for (const spec of specs) {
    const slug = slugify(titleOf(spec.fields), "contenu");
    if (existing.has(slug)) continue;
    await repository.create({
      ...spec.fields,
      slug,
      status: spec.status,
      publishedAt: spec.status === "published" ? now : null,
      publishedById: spec.status === "published" ? adminId : null,
      createdById: adminId,
    });
    existing.add(slug);
    created += 1;
  }

  console.log(`${label} : ${created} ajout(s).`);
  return created;
}

async function seedContent(adminId: string, now: Date): Promise<void> {
  const content = createMysqlContentRepositories(pool);
  const demo = createDemoContent(now);

  // Formations : la catégorie est retrouvée par son nom, comme le fait le formulaire du back-office.
  const categoryIds = new Map(
    (await new MysqlTrainingCategoryRepository(pool).findAll()).map((category) => [category.name, category.id]),
  );
  const existingTrainingSlugs = new Set((await content.trainings.findAll()).map((training) => training.slug));
  let trainings = 0;
  for (const spec of demo.trainings) {
    const slug = slugify(spec.fields.title, "formation");
    if (existingTrainingSlugs.has(slug)) continue;
    await content.trainings.create({
      ...spec.fields,
      categoryId: spec.category ? (categoryIds.get(spec.category) ?? null) : null,
      slug,
      status: spec.status,
      publishedAt: spec.status === "published" ? now : null,
      publishedById: spec.status === "published" ? adminId : null,
      createdById: adminId,
    });
    existingTrainingSlugs.add(slug);
    trainings += 1;
  }
  console.log(`Formations : ${trainings} ajout(s).`);

  // Rentrées : rattachées à une formation de démonstration quand elle existe.
  const trainingIdsByTitle = new Map(
    (await content.trainings.findAll()).map((training) => [training.title, training.id]),
  );
  const existingIntakeTitles = new Set((await content.intakes.findAll()).map((intake) => intake.title));
  let intakes = 0;
  for (const spec of demo.intakes) {
    if (existingIntakeTitles.has(spec.fields.title)) continue;
    await content.intakes.create({
      ...spec.fields,
      trainingId: spec.trainingTitle ? (trainingIdsByTitle.get(spec.trainingTitle) ?? null) : null,
      status: spec.status,
      publishedAt: spec.status === "published" ? now : null,
      publishedById: spec.status === "published" ? adminId : null,
      createdById: adminId,
    });
    existingIntakeTitles.add(spec.fields.title);
    intakes += 1;
  }
  console.log(`Rentrées : ${intakes} ajout(s).`);

  await seedSluggedCollection(
    "Projets",
    content.projects,
    demo.projects,
    (fields) => fields.title,
    adminId,
    now,
  );
  await seedSluggedCollection(
    "Actualités",
    content.articles,
    demo.articles,
    (fields) => fields.title,
    adminId,
    now,
  );
  await seedPlainCollection(
    "Témoignages",
    content.testimonials,
    demo.testimonials,
    (fields) => fields.fullName,
    adminId,
    now,
  );
  await seedPlainCollection(
    "Partenaires",
    content.partners,
    demo.partners,
    (fields) => fields.name,
    adminId,
    now,
  );
  await seedSluggedCollection(
    "Offres d'emploi",
    content.jobOffers,
    demo.jobOffers,
    (fields) => fields.title,
    adminId,
    now,
  );
}

async function seedSubmissions(
  trainings: readonly DemoTarget[],
  jobOffers: readonly DemoTarget[],
  now: Date,
): Promise<number> {
  // Seules les données marquées @demo.simplon.mr sont remplacées : les saisies réelles restent intactes.
  await pool.execute("DELETE FROM submissions WHERE email LIKE :pattern", { pattern: `%@${DEMO_EMAIL_DOMAIN}` });

  const submissions = buildDemoSubmissions(trainings, jobOffers, now);
  for (const submission of submissions) {
    await pool.execute(
      `INSERT INTO submissions
         (id, kind, status, full_name, email, phone, subject, target_id, data, attachments, notes,
          read_at, deleted_at, created_at, updated_at)
       VALUES
         (:id, :kind, :status, :fullName, :email, :phone, :subject, :targetId, :data, :attachments, :notes,
          :readAt, NULL, :createdAt, :createdAt)`,
      {
        id: randomUUID(),
        kind: submission.kind,
        status: submission.status,
        fullName: submission.fullName,
        email: submission.email,
        phone: submission.phone,
        subject: submission.subject,
        targetId: submission.targetId,
        data: JSON.stringify(submission.data),
        attachments: "[]",
        notes: submission.notes,
        readAt: submission.readAt,
        createdAt: submission.createdAt,
      },
    );
  }

  console.log(`Demandes : ${submissions.length} ajout(s) sur 30 jours.`);
  return submissions.length;
}

async function seedSubscribers(now: Date): Promise<{ total: number; active: number }> {
  await pool.execute("DELETE FROM newsletter_subscribers WHERE email LIKE :pattern", {
    pattern: `%@${DEMO_EMAIL_DOMAIN}`,
  });

  const total = 14;
  let active = 0;
  for (let index = 0; index < total; index += 1) {
    const email = `abonne.${String(index + 1).padStart(2, "0")}@${DEMO_EMAIL_DOMAIN}`;
    const isActive = index % 5 !== 3;
    const createdAt = new Date(now.getTime() - (55 - index * 3) * DAY_MS);
    const unsubscribedAt = isActive ? null : new Date(createdAt.getTime() + 10 * DAY_MS);
    const unsubscribeTokenHash = createHash("sha256").update(`demo-subscriber-${email}`).digest("hex");
    if (isActive) active += 1;

    await pool.execute(
      `INSERT INTO newsletter_subscribers
         (id, email, is_active, source, unsubscribe_token_hash, unsubscribed_at, created_at)
       VALUES
         (:id, :email, :isActive, :source, :unsubscribeTokenHash, :unsubscribedAt, :createdAt)`,
      {
        id: randomUUID(),
        email,
        isActive,
        source: index % 3 === 0 ? "footer" : index % 3 === 1 ? "partnership-form" : "training-form",
        unsubscribeTokenHash,
        unsubscribedAt,
        createdAt,
      },
    );
  }

  console.log(`Abonnés newsletter : ${total} ajout(s), dont ${active} actif(s).`);
  return { total, active };
}

async function main(): Promise<void> {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Les données de démonstration ne s'insèrent jamais en production (NODE_ENV=production).");
  }

  for (const file of await applyPendingMigrations()) console.log(`Migration appliquée : ${file}`);

  const email = process.env.ADMIN_EMAIL?.trim();
  if (!email) throw new Error("ADMIN_EMAIL est requis pour retrouver le compte auteur des contenus.");
  const admin = await new MysqlUserRepository(pool).findByEmail(normalizeEmail(email));
  if (!admin) {
    throw new Error(`Compte ${email} introuvable : lancez d'abord « npm run db:seed ».`);
  }

  const now = new Date();
  await seedContent(admin.id, now);

  // Les demandes visent des contenus publiés créés ci-dessus (ou déjà présents) pour rester cohérentes.
  const content = createMysqlContentRepositories(pool);
  const trainings = (await content.trainings.findAll())
    .filter((training) => training.status === "published")
    .map((training) => ({ id: training.id, title: training.title }));
  const jobOffers = (await content.jobOffers.findAll())
    .filter((offer) => offer.status === "published")
    .map((offer) => ({ id: offer.id, title: offer.title }));

  await seedSubmissions(trainings, jobOffers, now);
  await seedSubscribers(now);

  console.log("Données de démonstration prêtes : ouvrez le tableau de bord du back-office.");
}

try {
  await main();
} catch (error) {
  console.error("Données de démonstration impossibles :", error);
  process.exitCode = 1;
} finally {
  await closeDb();
}
