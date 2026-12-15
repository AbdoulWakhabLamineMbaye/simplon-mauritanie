import { ActivateAccountUseCase } from "../application/use-cases/users/ActivateAccountUseCase.js";
import { ChangePasswordUseCase } from "../application/use-cases/users/ChangePasswordUseCase.js";
import { CreateUserUseCase } from "../application/use-cases/users/CreateUserUseCase.js";
import { DeleteUserUseCase } from "../application/use-cases/users/DeleteUserUseCase.js";
import { GetSessionUserUseCase } from "../application/use-cases/users/GetSessionUserUseCase.js";
import { LoginUseCase } from "../application/use-cases/users/LoginUseCase.js";
import { RefreshSessionUseCase } from "../application/use-cases/users/RefreshSessionUseCase.js";
import { RequestPasswordResetUseCase } from "../application/use-cases/users/RequestPasswordResetUseCase.js";
import { ResendInvitationUseCase } from "../application/use-cases/users/ResendInvitationUseCase.js";
import { ResetPasswordUseCase } from "../application/use-cases/users/ResetPasswordUseCase.js";
import { UpdateProfileUseCase } from "../application/use-cases/users/UpdateProfileUseCase.js";
import { UpdateUserUseCase } from "../application/use-cases/users/UpdateUserUseCase.js";
import { isValidPassword } from "../domain/entities/users/Password.js";
import type { User } from "../domain/entities/users/User.js";
import { buildUser, TEST_PASSWORD } from "../test-utils/factories/user.factory.js";
import { FakeMailer } from "../test-utils/FakeMailer.js";
import {
  InMemoryAccountActivationRepository,
  InMemoryPasswordResetRepository,
  InMemorySessionRepository,
  InMemoryUserRepository,
} from "../test-utils/InMemoryRepositories.js";

const HOUR = 60 * 60 * 1000;

// Auteur des créations de comptes : seuls ses droits comptent pour CreateUserUseCase.
const creator = { id: "createur", role: "super_admin" } as User;

const newUser = {
  email: "  Awa.Ndiaye@simplon.co ",
  firstName: " Awa ",
  lastName: "Ndiaye",
  phone: "+221 77 123 45 67",
  role: "editor" as const,
};

describe("CreateUserUseCase", () => {
  it("crée le compte en attente d'activation et envoie un lien, sans mot de passe connu de quiconque", async () => {
    const users = new InMemoryUserRepository();
    const activations = new InMemoryAccountActivationRepository();
    const mailer = new FakeMailer();

    const user = await new CreateUserUseCase(users, activations, mailer).execute(creator, newUser);

    expect(user).toMatchObject({
      email: "awa.ndiaye@simplon.co",
      firstName: "Awa",
      lastName: "Ndiaye",
      phone: "+221771234567",
      role: "editor",
      isActive: true,
      activatedAt: null,
    });

    expect(mailer.invitations).toHaveLength(1);
    const [mail] = mailer.invitations;
    expect(mail).toMatchObject({ to: "awa.ndiaye@simplon.co", firstName: "Awa", role: "editor" });
    expect(mail!.token.length).toBeGreaterThanOrEqual(32);
    // Seule l'empreinte du jeton est enregistrée.
    expect([...activations.activations.keys()]).not.toContain(mail!.token);
  });

  it("envoie un lien différent pour chaque compte", async () => {
    const mailer = new FakeMailer();
    const create = new CreateUserUseCase(new InMemoryUserRepository(), new InMemoryAccountActivationRepository(), mailer);

    await create.execute(creator, newUser);
    await create.execute(creator, { ...newUser, email: "autre@simplon.co" });

    expect(mailer.invitations[0]!.token).not.toBe(mailer.invitations[1]!.token);
  });

  it("refuse un e-mail déjà utilisé, même avec une casse différente, sans envoyer d'e-mail", async () => {
    const users = new InMemoryUserRepository([await buildUser({ email: "awa@simplon.co" })]);
    const mailer = new FakeMailer();

    await expect(
      new CreateUserUseCase(users, new InMemoryAccountActivationRepository(), mailer).execute(creator, {
        ...newUser,
        email: "AWA@simplon.co",
      }),
    ).rejects.toMatchObject({ code: "EMAIL_ALREADY_EXISTS" });
    expect(mailer.invitations).toHaveLength(0);
  });

  it("ne garde ni le compte ni le lien si l'e-mail ne part pas", async () => {
    const users = new InMemoryUserRepository();
    const activations = new InMemoryAccountActivationRepository();
    const mailer = new FakeMailer();
    mailer.failing = true;

    await expect(new CreateUserUseCase(users, activations, mailer).execute(creator, newUser)).rejects.toMatchObject({
      code: "EMAIL_NOT_SENT",
    });
    expect(users.users.size).toBe(0);
    expect(activations.activations.size).toBe(0);
  });
});

describe("activation du compte", () => {
  async function createPending() {
    const users = new InMemoryUserRepository();
    const activations = new InMemoryAccountActivationRepository();
    const sessions = new InMemorySessionRepository();
    const mailer = new FakeMailer();
    const user = await new CreateUserUseCase(users, activations, mailer).execute(creator, newUser);
    const activate = new ActivateAccountUseCase(users, activations, sessions, HOUR);
    return { users, activations, sessions, mailer, user, activate, token: mailer.invitations[0]!.token };
  }

  it("refuse la connexion tant que le compte n'est pas activé", async () => {
    const { users, sessions, user } = await createPending();

    await expect(
      new LoginUseCase(users, sessions, HOUR).execute({ email: user.email, password: TEST_PASSWORD }),
    ).rejects.toMatchObject({ code: "INVALID_CREDENTIALS" });
  });

  it("enregistre le mot de passe choisi, active le compte et ouvre une session ; le lien ne sert qu'une fois", async () => {
    const { users, sessions, user, activate, token } = await createPending();

    expect((await activate.findPendingUser(token))?.id).toBe(user.id);
    const result = await activate.execute({ token, password: "Passer1@" });

    expect(result.user.activatedAt).toBeInstanceOf(Date);
    expect(await new GetSessionUserUseCase(users, sessions).execute(result.token)).toMatchObject({ id: user.id });
    await expect(
      new LoginUseCase(users, sessions, HOUR).execute({ email: user.email, password: "Passer1@" }),
    ).resolves.toMatchObject({ user: { id: user.id } });

    expect(await activate.findPendingUser(token)).toBeNull();
    await expect(activate.execute({ token, password: "Passer1@" })).rejects.toMatchObject({
      code: "INVALID_ACTIVATION_TOKEN",
    });
  });

  it("refuse un mot de passe trop faible, un lien expiré ou un compte désactivé entre-temps", async () => {
    const { users, activations, user, activate, token } = await createPending();

    await expect(activate.execute({ token, password: "faible" })).rejects.toMatchObject({ code: "INVALID_PASSWORD" });

    for (const activation of activations.activations.values()) activation.expiresAt = new Date(Date.now() - 1000);
    await expect(activate.execute({ token, password: "Passer1@" })).rejects.toMatchObject({
      code: "INVALID_ACTIVATION_TOKEN",
    });

    for (const activation of activations.activations.values()) activation.expiresAt = new Date(Date.now() + HOUR);
    await users.update(user.id, { isActive: false });
    await expect(activate.execute({ token, password: "Passer1@" })).rejects.toMatchObject({
      code: "INVALID_ACTIVATION_TOKEN",
    });
  });

  it("renvoie un nouveau lien qui annule l'ancien, et refuse pour un compte déjà activé", async () => {
    const { users, activations, mailer, user, activate, token } = await createPending();
    const resend = new ResendInvitationUseCase(users, activations, mailer);

    await resend.execute(user.id);
    const newToken = mailer.invitations[1]!.token;
    expect(await activate.findPendingUser(token)).toBeNull();
    await activate.execute({ token: newToken, password: "Passer1@" });

    await expect(resend.execute(user.id)).rejects.toMatchObject({ code: "ACCOUNT_ALREADY_ACTIVATED" });
  });

  it("refuse une demande de réinitialisation tant que le compte n'est pas activé", async () => {
    const { users, mailer, user } = await createPending();

    await expect(
      new RequestPasswordResetUseCase(users, new InMemoryPasswordResetRepository(), mailer).execute(user.email),
    ).rejects.toMatchObject({ code: "ACCOUNT_NOT_ACTIVATED" });
  });
});

describe("profil de l'utilisateur connecté", () => {
  it("modifie le nom, le téléphone et la photo, sans toucher à l'e-mail ni au rôle", async () => {
    const user = await buildUser();
    const users = new InMemoryUserRepository([user]);
    const update = new UpdateProfileUseCase(users);

    const updated = await update.execute(user.id, {
      firstName: "Fatou",
      lastName: "Sow",
      phone: "+221 70 111 22 33",
      photo: "/uploads/00000000-0000-4000-8000-000000000001.png",
    });
    expect(updated).toMatchObject({
      firstName: "Fatou",
      lastName: "Sow",
      phone: "+221701112233",
      photo: "/uploads/00000000-0000-4000-8000-000000000001.png",
      email: user.email,
      role: user.role,
    });

    expect((await update.execute(user.id, { photo: null })).photo).toBeNull();
    await expect(update.execute(user.id, { phone: "77 123" })).rejects.toMatchObject({ code: "INVALID_PHONE" });
  });

  it("change le mot de passe après vérification de l'actuel et ferme les autres sessions", async () => {
    const user = await buildUser();
    const users = new InMemoryUserRepository([user]);
    const sessions = new InMemorySessionRepository();
    const login = new LoginUseCase(users, sessions, HOUR);
    const other = await login.execute({ email: user.email, password: TEST_PASSWORD });
    const change = new ChangePasswordUseCase(users, sessions, HOUR);

    await expect(
      change.execute(user.id, { currentPassword: "mauvais", newPassword: "Passer1@" }),
    ).rejects.toMatchObject({ code: "WRONG_CURRENT_PASSWORD" });
    await expect(
      change.execute(user.id, { currentPassword: TEST_PASSWORD, newPassword: "faible" }),
    ).rejects.toMatchObject({ code: "INVALID_PASSWORD" });

    const session = await change.execute(user.id, { currentPassword: TEST_PASSWORD, newPassword: "Passer1@" });
    const getSessionUser = new GetSessionUserUseCase(users, sessions);
    expect(await getSessionUser.execute(other.token)).toBeNull();
    expect(await getSessionUser.execute(session.token)).toMatchObject({ id: user.id });
    await expect(login.execute({ email: user.email, password: "Passer1@" })).resolves.toBeDefined();
  });
});

describe("UpdateUserUseCase", () => {
  it("refuse de rétrograder ou désactiver le dernier super administrateur actif", async () => {
    const owner = await buildUser({ role: "super_admin" });
    const other = await buildUser({ role: "super_admin", isActive: false });
    const users = new InMemoryUserRepository([owner, other]);
    const update = new UpdateUserUseCase(users, new InMemorySessionRepository());

    await expect(update.execute(other, owner.id, { role: "admin" })).rejects.toMatchObject({ code: "LAST_SUPER_ADMIN" });
    await expect(update.execute(other, owner.id, { isActive: false })).rejects.toMatchObject({
      code: "LAST_SUPER_ADMIN",
    });
    expect(users.users.get(owner.id)).toMatchObject({ role: "super_admin", isActive: true });
  });

  it("empêche de changer son propre rôle ou de désactiver son propre compte", async () => {
    const owner = await buildUser({ role: "super_admin" });
    const users = new InMemoryUserRepository([owner, await buildUser({ role: "super_admin" })]);
    const update = new UpdateUserUseCase(users, new InMemorySessionRepository());

    await expect(update.execute(owner, owner.id, { role: "editor" })).rejects.toMatchObject({ code: "CANNOT_MODIFY_SELF" });
    await expect(update.execute(owner, owner.id, { isActive: false })).rejects.toMatchObject({
      code: "CANNOT_MODIFY_SELF",
    });
  });

  it("réserve la gestion des comptes super administrateur aux super administrateurs", async () => {
    const owner = await buildUser({ role: "super_admin" });
    const admin = await buildUser({ role: "admin" });
    const editor = await buildUser();
    const users = new InMemoryUserRepository([owner, admin, editor]);
    const update = new UpdateUserUseCase(users, new InMemorySessionRepository());

    await expect(update.execute(admin, owner.id, { firstName: "Pirate" })).rejects.toMatchObject({
      code: "CANNOT_MANAGE_ROLE",
    });
    await expect(update.execute(admin, editor.id, { role: "super_admin" })).rejects.toMatchObject({
      code: "CANNOT_MANAGE_ROLE",
    });
    await expect(update.execute(admin, editor.id, { role: "admin" })).resolves.toMatchObject({ role: "admin" });
    await expect(update.execute(owner, editor.id, { role: "super_admin" })).resolves.toMatchObject({
      role: "super_admin",
    });
  });

  it("ferme les sessions de l'utilisateur quand il est désactivé ou que son mot de passe change", async () => {
    const admin = await buildUser({ role: "admin" });
    const editor = await buildUser();
    const users = new InMemoryUserRepository([admin, editor]);
    const sessions = new InMemorySessionRepository();
    const login = new LoginUseCase(users, sessions, HOUR);
    const getSessionUser = new GetSessionUserUseCase(users, sessions);
    const update = new UpdateUserUseCase(users, sessions);

    const first = await login.execute({ email: editor.email, password: TEST_PASSWORD });
    await update.execute(admin, editor.id, { password: "Nouveau1@" });
    await expect(getSessionUser.execute(first.token)).resolves.toBeNull();

    const second = await login.execute({ email: editor.email, password: "Nouveau1@" });
    await update.execute(admin, editor.id, { isActive: false });
    await expect(getSessionUser.execute(second.token)).resolves.toBeNull();
  });
});

describe("DeleteUserUseCase", () => {
  it("refuse de supprimer son propre compte, un super administrateur sans en être un, ou le dernier", async () => {
    const owner = await buildUser({ role: "super_admin" });
    const admin = await buildUser({ role: "admin" });
    const editor = await buildUser();
    const users = new InMemoryUserRepository([owner, admin, editor]);
    const remove = new DeleteUserUseCase(users);
    const otherOwner = { ...owner, id: "autre-super-admin" };

    await expect(remove.execute(admin, admin.id)).rejects.toMatchObject({ code: "CANNOT_MODIFY_SELF" });
    await expect(remove.execute(admin, owner.id)).rejects.toMatchObject({ code: "CANNOT_MANAGE_ROLE" });
    await expect(remove.execute(otherOwner, owner.id)).rejects.toMatchObject({ code: "LAST_SUPER_ADMIN" });

    await remove.execute(admin, editor.id);
    expect(users.users.has(editor.id)).toBe(false);
  });
});

describe("LoginUseCase", () => {
  it("donne la même erreur pour un e-mail inconnu, un mot de passe faux et un compte désactivé", async () => {
    const active = await buildUser();
    const inactive = await buildUser({ isActive: false });
    const login = new LoginUseCase(new InMemoryUserRepository([active, inactive]), new InMemorySessionRepository(), HOUR);

    for (const credentials of [
      { email: "inconnu@simplon.co", password: TEST_PASSWORD },
      { email: active.email, password: "mauvais-mot-de-passe" },
      { email: inactive.email, password: TEST_PASSWORD },
    ]) {
      await expect(login.execute(credentials)).rejects.toMatchObject({ code: "INVALID_CREDENTIALS" });
    }
  });

  it("n'enregistre que l'empreinte du jeton et refuse une session expirée", async () => {
    const user = await buildUser();
    const users = new InMemoryUserRepository([user]);
    const sessions = new InMemorySessionRepository();

    const { token } = await new LoginUseCase(users, sessions, HOUR).execute({
      email: user.email,
      password: TEST_PASSWORD,
    });
    const [session] = [...sessions.sessions.values()];

    expect(session?.tokenHash).not.toBe(token);
    await expect(new GetSessionUserUseCase(users, sessions).execute(token)).resolves.toMatchObject({ id: user.id });

    session!.expiresAt = new Date(Date.now() - 1);
    await expect(new GetSessionUserUseCase(users, sessions).execute(token)).resolves.toBeNull();
  });
});

describe("RefreshSessionUseCase", () => {
  it("prolonge la session si le mot de passe est bon, la refuse sinon ou si elle a expiré", async () => {
    const user = await buildUser();
    const users = new InMemoryUserRepository([user]);
    const sessions = new InMemorySessionRepository();
    const { token } = await new LoginUseCase(users, sessions, HOUR).execute({
      email: user.email,
      password: TEST_PASSWORD,
    });
    const [session] = [...sessions.sessions.values()];
    // Session sur le point d'expirer : le prolongement doit la reculer d'une durée pleine.
    session!.expiresAt = new Date(Date.now() + 60 * 1000);
    const refresh = new RefreshSessionUseCase(users, sessions, HOUR);

    await expect(refresh.execute(token, "mauvais")).rejects.toMatchObject({ code: "WRONG_CURRENT_PASSWORD" });
    expect(session!.expiresAt.getTime()).toBeLessThan(Date.now() + 2 * 60 * 1000);

    const { expiresAt } = await refresh.execute(token, TEST_PASSWORD);
    expect(expiresAt.getTime()).toBeGreaterThan(Date.now() + 59 * 60 * 1000);
    expect(expiresAt.getTime()).toBeLessThanOrEqual(Date.now() + HOUR);
    await expect(new GetSessionUserUseCase(users, sessions).findSession(token)).resolves.toMatchObject({
      expiresAt,
    });

    const [stored] = [...sessions.sessions.values()];
    stored!.expiresAt = new Date(Date.now() - 1000);
    await expect(refresh.execute(token, TEST_PASSWORD)).rejects.toMatchObject({ code: "UNAUTHENTICATED" });
  });
});

describe("ResetPasswordUseCase", () => {
  it("refuse un lien expiré", async () => {
    const user = await buildUser();
    const users = new InMemoryUserRepository([user]);
    const resets = new InMemoryPasswordResetRepository();
    const mailer = new FakeMailer();

    await new RequestPasswordResetUseCase(users, resets, mailer).execute(user.email);
    const { token } = mailer.passwordResets[0]!;
    for (const reset of resets.resets.values()) reset.expiresAt = new Date(Date.now() - 1000);

    const reset = new ResetPasswordUseCase(users, resets, new InMemorySessionRepository());
    await expect(reset.execute({ token, password: "Nouveau-mot2passe!" })).rejects.toMatchObject({
      code: "INVALID_RESET_TOKEN",
    });
  });

  it("ne garde aucun lien quand l'e-mail ne part pas", async () => {
    const user = await buildUser();
    const resets = new InMemoryPasswordResetRepository();
    const mailer = new FakeMailer();
    mailer.failing = true;

    const request = new RequestPasswordResetUseCase(new InMemoryUserRepository([user]), resets, mailer);
    await expect(request.execute(user.email)).rejects.toMatchObject({ code: "EMAIL_NOT_SENT" });

    expect(resets.resets.size).toBe(0);
  });
});
