import { ACCOUNT_ACTIVATION_TTL_MS } from "../../../domain/entities/users/AccountActivation.js";
import type { User } from "../../../domain/entities/users/User.js";
import type { AccountActivationRepository } from "../../../domain/repositories/users/AccountActivationRepository.js";
import type { AccountMailer } from "../../../domain/services/users/AccountMailer.js";
import { sha256Hex } from "../../../utils/crypto.js";
import { generateSessionToken } from "../../../utils/tokenGenerator.js";

/**
 * Crée un lien d'activation pour le compte et l'envoie par e-mail. Un seul lien est valable à la fois : un
 * nouvel envoi annule le précédent. Rejette si l'e-mail n'a pas pu partir ; le lien est alors supprimé.
 */
export async function issueInvitation(
  user: User,
  activations: AccountActivationRepository,
  mailer: AccountMailer,
): Promise<void> {
  const now = new Date();
  await activations.deleteExpired(now);
  await activations.deleteByUserId(user.id);

  const token = generateSessionToken();
  await activations.create({
    tokenHash: sha256Hex(token),
    userId: user.id,
    expiresAt: new Date(now.getTime() + ACCOUNT_ACTIVATION_TTL_MS),
  });

  try {
    await mailer.sendAccountInvitation({ to: user.email, firstName: user.firstName, role: user.role, token });
  } catch (cause) {
    // Sans e-mail, personne ne connaît le jeton : inutile de le garder en base.
    await activations.deleteByUserId(user.id);
    throw cause;
  }
}
