import { CreateUserUseCase } from "../application/use-cases/users/CreateUserUseCase.js";
import { GetSessionUserUseCase } from "../application/use-cases/users/GetSessionUserUseCase.js";
import { LoginUseCase } from "../application/use-cases/users/LoginUseCase.js";
import { UpdateUserUseCase } from "../application/use-cases/users/UpdateUserUseCase.js";
import { isValidPassword } from "../domain/entities/users/Password.js";
import { normalizePhone } from "../domain/entities/users/Phone.js";
import { isAllowedEmail } from "../domain/entities/users/User.js";
import { buildUser, TEST_PASSWORD } from "../test-utils/factories/user.factory.js";
import { FakeMailer } from "../test-utils/FakeMailer.js";
import { InMemorySessionRepository, InMemoryUserRepository, InMemoryAccountActivationRepository } from "../test-utils/InMemoryRepositories.js";
import { buildAccountInvitationMessage } from "../infrastructure/mail/SmtpMailer.js";
import { generateTemporaryPassword } from "../utils/tokenGenerator.js";

const HOUR = 60 * 60 * 1000;

const newUser = {
  email: "fatou.diop@simplon.co",
  firstName: "Fatou",
  lastName: "Diop",
  phone: "+221 77 123 45 67",
  role: "editor" as const,
};

describe("adresses e-mail autorisées", () => {
  it("n'accepte que le domaine simplon.co exact", () => {
    expect(isAllowedEmail("fatou.diop@simplon.co")).toBe(true);
    expect(isAllowedEmail("  Fatou.Diop@SIMPLON.CO ")).toBe(true);

    for (const email of [
      "fatou@gmail.com",
      "fatou@simplon.com",
      "fatou@simplon.co.uk",
      "fatou@simplon.co.evil.com",
      "fatou@notsimplon.co",
      "fatou@sub.simplon.co",
      "simplon.co",
    ]) {
      expect(isAllowedEmail(email)).toBe(false);
    }
  });

  it("refuse de créer un compte ou de changer l'e-mail vers un autre domaine, sans envoyer d'e-mail", async () => {
    const admin = await buildUser({ role: "admin" });
    const editor = await buildUser();
    const users = new InMemoryUserRepository([admin, editor]);
    const mailer = new FakeMailer();

    await expect(
      new CreateUserUseCase(users, new InMemoryAccountActivationRepository(), mailer).execute(admin, { ...newUser, email: "fatou@gmail.com" }),
    ).rejects.toMatchObject({ code: "EMAIL_DOMAIN_NOT_ALLOWED" });
    await expect(
      new UpdateUserUseCase(users, new InMemorySessionRepository()).execute(admin, editor.id, {
        email: "fatou@gmail.com",
      }),
    ).rejects.toMatchObject({ code: "EMAIL_DOMAIN_NOT_ALLOWED" });

    expect(mailer.invitations).toHaveLength(0);
    expect(users.users.size).toBe(2);
  });

  it("refuse la connexion d'un compte existant hors domaine et coupe ses sessions ouvertes", async () => {
    // Compte créé avant la règle : son mot de passe est bon, mais il ne doit plus pouvoir entrer.
    const legacy = await buildUser({ role: "admin", email: "admin@simplon-mauritanie.org" });
    const users = new InMemoryUserRepository([legacy]);
    const sessions = new InMemorySessionRepository();

    await expect(
      new LoginUseCase(users, sessions, HOUR).execute({ email: legacy.email, password: TEST_PASSWORD }),
    ).rejects.toMatchObject({ code: "EMAIL_DOMAIN_NOT_ALLOWED" });

    // Une session ouverte avant la règle ne donne plus accès non plus.
    const colleague = await buildUser({ email: "awa@simplon.co" });
    users.users.set(colleague.id, colleague);
    const { token } = await new LoginUseCase(users, sessions, HOUR).execute({
      email: colleague.email,
      password: TEST_PASSWORD,
    });
    users.users.set(colleague.id, { ...colleague, email: "awa@gmail.com" });
    await expect(new GetSessionUserUseCase(users, sessions).execute(token)).resolves.toBeNull();
  });
});

describe("numéros de téléphone acceptés", () => {
  it("accepte la Mauritanie et les pays voisins, et retire les séparateurs", () => {
    expect(normalizePhone("+222 36 12 34 56")).toBe("+22236123456"); // Mauritanie, Mattel
    expect(normalizePhone("+222 22 12 34 56")).toBe("+22222123456"); // Mauritanie, Chinguitel
    expect(normalizePhone("+222 45 25 12 34")).toBe("+22245251234"); // Mauritanie, fixe
    expect(normalizePhone("+221 77 123 45 67")).toBe("+221771234567"); // Sénégal
    expect(normalizePhone("+223 70 12 34 56")).toBe("+22370123456"); // Mali
    expect(normalizePhone("+212 6 12 34 56 78")).toBe("+212612345678"); // Maroc
    expect(normalizePhone("+33 6 12 34 56 78")).toBe("+33612345678"); // France
    expect(normalizePhone("00221 77.123.45.67")).toBe("+221771234567");
    expect(normalizePhone("(+221) 77-123-45-67")).toBe("+221771234567");
  });

  it("refuse les autres pays, les numéros sans indicatif et les longueurs incorrectes", () => {
    for (const phone of [
      "+222 56 12 34 56", // Mauritanie : ne commence ni par 2, ni par 3, ni par 4
      "+222 36 12 34 5", // Mauritanie, trop court
      "+1 202 555 0123",
      "+229 01 97 12 34 56", // Bénin, hors des pays acceptés
      "77 123 45 67", // sans indicatif
      "+221 77 123 45", // trop court
      "+221 77 123 45 678", // trop long
      "+221 77 abc 45 67",
      "",
    ]) {
      expect(normalizePhone(phone)).toBeNull();
    }
  });

  it("refuse la création et la modification avec un numéro non accepté", async () => {
    const admin = await buildUser({ role: "admin" });
    const editor = await buildUser();
    const users = new InMemoryUserRepository([admin, editor]);
    const mailer = new FakeMailer();

    await expect(
      new CreateUserUseCase(users, new InMemoryAccountActivationRepository(), mailer).execute(admin, { ...newUser, phone: "+1 202 555 0123" }),
    ).rejects.toMatchObject({ code: "INVALID_PHONE" });
    await expect(
      new UpdateUserUseCase(users, new InMemorySessionRepository()).execute(admin, editor.id, {
        phone: "77 123 45 67",
      }),
    ).rejects.toMatchObject({ code: "INVALID_PHONE" });

    expect(mailer.invitations).toHaveLength(0);
  });
});

describe("règle des mots de passe", () => {
  it("exige 8 caractères, une majuscule, un chiffre et un caractère spécial", () => {
    expect(isValidPassword("Passer1@")).toBe(true);
    expect(isValidPassword("Un-mot-de-passe-plus-long-9")).toBe(true);

    expect(isValidPassword("Passe1@")).toBe(false); // 7 caractères
    expect(isValidPassword("passer1@")).toBe(false); // pas de majuscule
    expect(isValidPassword("Passer@@")).toBe(false); // pas de chiffre
    expect(isValidPassword("Passer12")).toBe(false); // pas de caractère spécial
    expect(isValidPassword("")).toBe(false);
  });

  it("génère des mots de passe temporaires de 8 caractères toujours conformes", () => {
    const passwords = Array.from({ length: 500 }, generateTemporaryPassword);

    for (const password of passwords) {
      expect(password).toHaveLength(8);
      expect(isValidPassword(password)).toBe(true);
      expect(password).toMatch(/[a-z]/);
    }
    expect(new Set(passwords).size).toBe(passwords.length);
  });

  it("refuse un changement de mot de passe non conforme et laisse l'ancien en place", async () => {
    const admin = await buildUser({ role: "admin" });
    const editor = await buildUser();
    const users = new InMemoryUserRepository([admin, editor]);
    const sessions = new InMemorySessionRepository();
    const update = new UpdateUserUseCase(users, sessions);

    await expect(update.execute(admin, editor.id, { password: "tropfaible" })).rejects.toMatchObject({
      code: "INVALID_PASSWORD",
    });
    await expect(
      new LoginUseCase(users, sessions, HOUR).execute({ email: editor.email, password: TEST_PASSWORD }),
    ).resolves.toMatchObject({ user: { id: editor.id } });

    await update.execute(admin, editor.id, { password: "Passer1@" });
    await expect(
      new LoginUseCase(users, sessions, HOUR).execute({ email: editor.email, password: "Passer1@" }),
    ).resolves.toMatchObject({ user: { id: editor.id } });
  });
});

describe("e-mail d'activation", () => {
  const message = buildAccountInvitationMessage(
    { to: "fatou.diop@simplon.co", firstName: "Fatou", role: "editor", token: "jeton+secret/42" },
    "https://admin.simplon.mr/activation",
  );

  it("contient le lien d'activation avec son jeton et sa durée de validité, sans aucun mot de passe", () => {
    for (const body of [message.html, message.text]) {
      expect(body).toContain("fatou.diop@simplon.co");
      expect(body).toContain("https://admin.simplon.mr/activation?token=jeton%2Bsecret%2F42");
      expect(body).toContain("48");
      // Plus de ligne « Mot de passe : … » : la personne choisit le sien.
      expect(body).not.toMatch(/^\s*Mot de passe\s*:/m);
    }
    expect(message.html).toContain("Bienvenue, Fatou");
    expect(message.html).toContain("Activer mon compte");
    expect(message.subject).toBe("Activez votre compte Simplon Mauritanie");
  });

  it("neutralise le HTML saisi dans le prénom", () => {
    const { html } = buildAccountInvitationMessage(
      { to: "x@simplon.co", firstName: '<img src=x onerror="alert(1)">', role: "admin", token: "t" },
      "https://admin.simplon.mr/activation",
    );
    expect(html).not.toContain("<img src=x");
    expect(html).toContain("&#60;img src=x");
  });
});
