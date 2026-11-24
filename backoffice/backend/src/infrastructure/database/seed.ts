// Données initiales : `npm run db:seed`. Idempotent, il peut être relancé sans risque :
//  1. crée le super administrateur (ADMIN_EMAIL, ADMIN_PASSWORD), ou réinitialise son mot de passe ;
//  2. insère le contenu initial des sections de pages qui n'existent pas encore (jamais d'écrasement) ;
//  3. crée les catégories de formations par défaut si aucune n'existe.
import { z } from "zod";
import { PAGE_BLUEPRINTS } from "../../domain/entities/sections/SectionCatalog.js";
import { slugify } from "../../domain/entities/shared/slug.js";
import { isValidPassword, PASSWORD_RULE } from "../../domain/entities/users/Password.js";
import { normalizePhone } from "../../domain/entities/users/Phone.js";
import { ALLOWED_EMAIL_DOMAIN, isAllowedEmail, normalizeEmail } from "../../domain/entities/users/User.js";
import { hashPassword } from "../../utils/crypto.js";
import { sectionContentSchema } from "../web/validators/sections/sectionSchemas.js";
import { MysqlTrainingCategoryRepository } from "./content/MysqlTrainingCategoryRepository.js";
import { applyPendingMigrations } from "./migrator.js";
import { closeDb, pool } from "./mysql.js";
import { MysqlPageSectionRepository } from "./sections/MysqlPageSectionRepository.js";
import { SECTION_DEFAULTS } from "./seeds/sectionDefaults.js";
import { MysqlSessionRepository } from "./users/MysqlSessionRepository.js";
import { MysqlUserRepository } from "./users/MysqlUserRepository.js";

const DEFAULT_CATEGORIES = [
  { name: "Développement", description: "Développement web, mobile et logiciel." },
  { name: "Data et intelligence artificielle", description: "Analyse de données, data engineering, IA." },
  { name: "Cybersécurité et réseaux", description: "Sécurité des systèmes, administration réseau." },
  { name: "Design et marketing digital", description: "UX/UI, communication et marketing numériques." },
  { name: "Inclusion numérique", description: "Initiation au numérique et acculturation." },
];

const input = z
  .object({
    ADMIN_EMAIL: z.string().trim().pipe(z.email()),
    ADMIN_PASSWORD: z.string().min(1),
    ADMIN_FIRST_NAME: z.string().trim().max(100).default(""),
    ADMIN_LAST_NAME: z.string().trim().max(100).default(""),
    ADMIN_PHONE: z.string().trim().max(30).default(""),
  })
  .safeParse(process.env);

if (!input.success) {
  console.error("ADMIN_EMAIL (e-mail valide) et ADMIN_PASSWORD sont requis :\n" + z.prettifyError(input.error));
  process.exit(1);
}

const email = normalizeEmail(input.data.ADMIN_EMAIL);
if (!isAllowedEmail(email)) {
  console.error(`ADMIN_EMAIL doit être une adresse @${ALLOWED_EMAIL_DOMAIN} : les autres ne peuvent pas se connecter.`);
  process.exit(1);
}
if (!isValidPassword(input.data.ADMIN_PASSWORD)) {
  console.error(`ADMIN_PASSWORD ne respecte pas la règle : ${PASSWORD_RULE}.`);
  process.exit(1);
}
const phone = input.data.ADMIN_PHONE ? normalizePhone(input.data.ADMIN_PHONE) : "";
if (phone === null) {
  console.error("ADMIN_PHONE n'est pas un numéro valide d'un pays accepté (exemple : +222 36 12 34 56).");
  process.exit(1);
}

async function seedSuperAdmin(): Promise<void> {
  const users = new MysqlUserRepository(pool);
  const passwordHash = await hashPassword(input.data!.ADMIN_PASSWORD);
  const existing = await users.findByEmail(email);

  if (existing) {
    // Le compte redevient un super administrateur actif avec ce mot de passe ; ses sessions sont fermées.
    await users.update(existing.id, {
      passwordHash,
      role: "super_admin",
      isActive: true,
      activatedAt: existing.activatedAt ?? new Date(),
    });
    await new MysqlSessionRepository(pool).deleteByUserId(existing.id);
    console.log(`Super administrateur mis à jour : ${email}`);
    return;
  }

  await users.create({
    email,
    firstName: input.data!.ADMIN_FIRST_NAME,
    lastName: input.data!.ADMIN_LAST_NAME,
    phone: phone ?? "",
    photo: null,
    passwordHash,
    role: "super_admin",
    isActive: true,
    activatedAt: new Date(),
  });
  console.log(`Super administrateur créé : ${email}`);
}

async function seedSections(): Promise<void> {
  const sections = new MysqlPageSectionRepository(pool);
  const existing = new Set((await sections.findAll()).map((section) => `${section.page}.${section.key}`));
  let created = 0;

  for (const page of PAGE_BLUEPRINTS) {
    for (const blueprint of page.sections) {
      if (existing.has(`${page.id}.${blueprint.key}`)) continue;
      const defaults = SECTION_DEFAULTS[page.id]?.[blueprint.key] ?? {};
      // Le contenu initial passe par la même validation que le back-office.
      const content = sectionContentSchema(blueprint).parse(defaults);
      await sections.save({ page: page.id, key: blueprint.key, content, status: "published", updatedById: null });
      created += 1;
    }
  }
  console.log(created > 0 ? `${created} section(s) de page créée(s).` : "Sections de pages déjà présentes.");
}

async function seedCategories(): Promise<void> {
  const categories = new MysqlTrainingCategoryRepository(pool);
  if ((await categories.findAll()).length > 0) return;
  for (const [index, category] of DEFAULT_CATEGORIES.entries()) {
    const slug = category.name
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    await categories.create({ ...category, slug, displayOrder: index + 1 });
  }
  console.log(`${DEFAULT_CATEGORIES.length} catégories de formations créées.`);
}

try {
  for (const file of await applyPendingMigrations()) console.log(`Migration appliquée : ${file}`);
  await seedSuperAdmin();
  await seedSections();
  await seedCategories();
} catch (err) {
  console.error("Initialisation des données impossible :", err);
  process.exitCode = 1;
} finally {
  await closeDb();
}
