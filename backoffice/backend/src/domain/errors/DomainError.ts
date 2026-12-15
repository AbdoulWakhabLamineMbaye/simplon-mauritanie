import { MAX_ATTACHMENT_BYTES } from "../entities/media/Attachment.js";
import { MAX_DOCUMENT_BYTES } from "../entities/media/Document.js";
import { MAX_IMAGE_BYTES } from "../entities/media/Image.js";
import { MAX_VIDEO_BYTES } from "../entities/media/Video.js";
import { PASSWORD_RULE } from "../entities/users/Password.js";
import { DEFAULT_PHONE_COUNTRY, PHONE_COUNTRIES } from "../entities/users/Phone.js";
import { ALLOWED_EMAIL_DOMAIN } from "../entities/users/User.js";

export type DomainErrorKind =
  | "invalid"
  | "unauthorized"
  | "forbidden"
  | "not_found"
  | "conflict"
  | "delivery_failed";

// Erreur métier, indépendante de HTTP : la couche web la traduit en statut (voir errorHandler.ts).
export class DomainError extends Error {
  readonly kind: DomainErrorKind;
  readonly code: string;

  constructor(kind: DomainErrorKind, code: string, message: string) {
    super(message);
    this.name = "DomainError";
    this.kind = kind;
    this.code = code;
  }
}

/** Fabrique d'erreur « introuvable » pour un type d'élément : `notFound("TRAINING", "Formation introuvable.")`. */
export const notFound = (entity: string, message: string) => () =>
  new DomainError("not_found", `${entity}_NOT_FOUND`, message);

// --- Contenus -------------------------------------------------------------------------------

export const trainingNotFound = notFound("TRAINING", "Formation introuvable.");
export const trainingCategoryNotFound = notFound("TRAINING_CATEGORY", "Catégorie de formation introuvable.");
export const intakeNotFound = notFound("INTAKE", "Rentrée introuvable.");
export const projectNotFound = notFound("PROJECT", "Projet introuvable.");
export const articleNotFound = notFound("ARTICLE", "Actualité introuvable.");
export const testimonialNotFound = notFound("TESTIMONIAL", "Témoignage introuvable.");
export const partnerNotFound = notFound("PARTNER", "Partenaire introuvable.");
export const albumNotFound = notFound("ALBUM", "Album introuvable.");
export const pressArticleNotFound = notFound("PRESS_ARTICLE", "Article de presse introuvable.");
export const faqNotFound = notFound("FAQ", "Question introuvable.");
export const jobOfferNotFound = notFound("JOB_OFFER", "Offre d'emploi introuvable.");
export const promotionNotFound = notFound("PROMOTION", "Pop-up ou diapositive introuvable.");
export const pageNotFound = notFound("PAGE", "Page introuvable.");
export const sectionNotFound = notFound("SECTION", "Section introuvable.");

export const categoryInUse = () =>
  new DomainError(
    "conflict",
    "CATEGORY_IN_USE",
    "Cette catégorie est utilisée par des formations : déplacez-les vers une autre catégorie avant de la supprimer.",
  );

// --- Demandes reçues (candidatures, messages, partenariats) ---------------------------------

export const submissionNotFound = notFound("SUBMISSION", "Demande introuvable.");
export const attachmentNotFound = notFound("ATTACHMENT", "Pièce jointe introuvable.");

export const invalidAttachment = () =>
  new DomainError(
    "invalid",
    "INVALID_ATTACHMENT",
    `La pièce jointe doit être un document PDF de ${MAX_ATTACHMENT_BYTES / 1024 / 1024} Mo maximum.`,
  );

export const attachmentAlreadyUsed = () =>
  new DomainError(
    "conflict",
    "ATTACHMENT_ALREADY_USED",
    "Ce fichier a déjà été joint à une autre demande : envoyez-le de nouveau.",
  );

export const intakeClosed = () =>
  new DomainError("conflict", "INTAKE_CLOSED", "Les candidatures pour cette rentrée ne sont pas ouvertes.");

export const jobOfferClosed = () =>
  new DomainError("conflict", "JOB_OFFER_CLOSED", "Cette offre n'accepte plus de candidatures.");

export const captchaFailed = () =>
  new DomainError(
    "forbidden",
    "CAPTCHA_FAILED",
    "La vérification anti-robot a échoué. Rechargez la page, puis réessayez.",
  );

export const invalidSubmissionStatus = () =>
  new DomainError("invalid", "INVALID_STATUS", "Ce statut n'existe pas pour ce type de demande.");

// --- Médias -----------------------------------------------------------------------------------

export const invalidImage = () =>
  new DomainError(
    "invalid",
    "INVALID_IMAGE",
    `Le fichier doit être une image JPEG, PNG ou WebP de ${MAX_IMAGE_BYTES / 1024 / 1024} Mo maximum.`,
  );

export const invalidDocument = () =>
  new DomainError(
    "invalid",
    "INVALID_DOCUMENT",
    `Le fichier doit être un document PDF de ${MAX_DOCUMENT_BYTES / 1024 / 1024} Mo maximum.`,
  );

export const invalidVideo = () =>
  new DomainError(
    "invalid",
    "INVALID_VIDEO",
    `Le fichier doit être une vidéo MP4 ou WebM de ${MAX_VIDEO_BYTES / 1024 / 1024} Mo maximum.`,
  );

// --- Audience -----------------------------------------------------------------------------

export const alreadySubscribed = () =>
  new DomainError("conflict", "ALREADY_SUBSCRIBED", "Cette adresse e-mail est déjà inscrite à la newsletter.");

export const subscriberNotFound = notFound("SUBSCRIBER", "Abonné introuvable.");

// --- Comptes de l'équipe ----------------------------------------------------------------------

export const userNotFound = notFound("USER", "Utilisateur introuvable.");
export const notificationNotFound = notFound("NOTIFICATION", "Notification introuvable.");

export const emailAlreadyExists = () =>
  new DomainError("conflict", "EMAIL_ALREADY_EXISTS", "Un utilisateur avec cet e-mail existe déjà.");

export const lastSuperAdmin = () =>
  new DomainError(
    "conflict",
    "LAST_SUPER_ADMIN",
    "Le dernier super administrateur actif ne peut pas être supprimé, désactivé ou rétrogradé.",
  );

export const cannotModifySelf = () =>
  new DomainError(
    "forbidden",
    "CANNOT_MODIFY_SELF",
    "Vous ne pouvez pas supprimer, désactiver ou changer le rôle de votre propre compte.",
  );

export const cannotManageRole = () =>
  new DomainError(
    "forbidden",
    "CANNOT_MANAGE_ROLE",
    "Seul un super administrateur peut gérer un compte super administrateur.",
  );

export const emailDomainNotAllowed = () =>
  new DomainError(
    "invalid",
    "EMAIL_DOMAIN_NOT_ALLOWED",
    `Seules les adresses e-mail @${ALLOWED_EMAIL_DOMAIN} sont autorisées.`,
  );

export const invalidPassword = () =>
  new DomainError("invalid", "INVALID_PASSWORD", `Le mot de passe doit contenir ${PASSWORD_RULE}.`);

export const invalidPhone = () =>
  new DomainError(
    "invalid",
    "INVALID_PHONE",
    `Le numéro de téléphone doit commencer par l'indicatif d'un de ces pays : ${PHONE_COUNTRIES.map(
      ({ name, dialCode }) => `${name} (+${dialCode})`,
    ).join(", ")}. Exemple : ${PHONE_COUNTRIES.find(({ code }) => code === DEFAULT_PHONE_COUNTRY)?.example}.`,
  );

export const emailNotSent = () =>
  new DomainError(
    "delivery_failed",
    "EMAIL_NOT_SENT",
    "L'e-mail d'activation n'a pas pu être envoyé : le compte n'a pas été créé.",
  );

export const invitationNotSent = () =>
  new DomainError(
    "delivery_failed",
    "INVITATION_NOT_SENT",
    "L'e-mail d'activation n'a pas pu être envoyé. Réessayez dans quelques instants.",
  );

export const accountNotActivated = () =>
  new DomainError(
    "forbidden",
    "ACCOUNT_NOT_ACTIVATED",
    "Ce compte n'est pas encore activé : utilisez le lien reçu par e-mail, ou demandez-en un nouveau à un administrateur.",
  );

export const accountAlreadyActivated = () =>
  new DomainError("conflict", "ACCOUNT_ALREADY_ACTIVATED", "Ce compte est déjà activé.");

export const invalidActivationToken = () =>
  new DomainError(
    "invalid",
    "INVALID_ACTIVATION_TOKEN",
    "Ce lien d'activation n'est plus valable. Demandez-en un nouveau à un administrateur.",
  );

export const wrongCurrentPassword = () =>
  new DomainError("invalid", "WRONG_CURRENT_PASSWORD", "Le mot de passe actuel est incorrect.");

export const accountNotFound = () =>
  new DomainError("not_found", "ACCOUNT_NOT_FOUND", "Aucun compte n'existe avec cette adresse e-mail.");

export const accountDisabled = () =>
  new DomainError("forbidden", "ACCOUNT_DISABLED", "Ce compte est désactivé. Contactez un administrateur.");

export const passwordResetEmailNotSent = () =>
  new DomainError(
    "delivery_failed",
    "EMAIL_NOT_SENT",
    "L'e-mail de réinitialisation n'a pas pu être envoyé. Réessayez dans quelques minutes.",
  );

// Message volontairement identique que le lien soit inconnu, déjà utilisé ou expiré.
export const invalidResetToken = () =>
  new DomainError(
    "invalid",
    "INVALID_RESET_TOKEN",
    "Ce lien de réinitialisation n'est plus valable. Demandez-en un nouveau.",
  );

export const googleAccountNotAllowed = () =>
  new DomainError(
    "unauthorized",
    "GOOGLE_ACCOUNT_NOT_ALLOWED",
    "La connexion Google est réservée aux comptes @simplon.co existants et activés.",
  );

export const googleLoginUnavailable = () =>
  new DomainError("delivery_failed", "GOOGLE_LOGIN_UNAVAILABLE", "La connexion Google est momentanément indisponible.");

export const sessionExpired = () =>
  new DomainError("unauthorized", "UNAUTHENTICATED", "Vous n'êtes pas connecté ou votre session a expiré. Reconnectez-vous.");

// Message volontairement identique quel que soit le motif (e-mail inconnu, mot de passe faux, compte désactivé).
export const invalidCredentials = () =>
  new DomainError("unauthorized", "INVALID_CREDENTIALS", "E-mail ou mot de passe incorrect.");

/** Droit insuffisant pour une action vérifiée par un cas d'usage (en plus des gardes des routes). */
export const forbiddenAction = () =>
  new DomainError("forbidden", "FORBIDDEN", "Votre rôle ne vous permet pas d'effectuer cette action.");
