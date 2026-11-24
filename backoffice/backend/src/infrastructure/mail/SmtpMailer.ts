import nodemailer from "nodemailer";
import { ACCOUNT_ACTIVATION_TTL_MS } from "../../domain/entities/users/AccountActivation.js";
import { PASSWORD_RESET_TTL_MS } from "../../domain/entities/users/PasswordReset.js";
import type { SubmissionKind } from "../../domain/entities/submissions/Submission.js";
import type { UserRole } from "../../domain/entities/users/User.js";
import type { NewsletterMailer, NewsletterWelcomeEmail } from "../../domain/services/newsletter/NewsletterMailer.js";
import type { AdminNotificationEmail, NotificationMailer } from "../../domain/services/notifications/NotificationMailer.js";
import type {
  SubmissionAcknowledgementEmail,
  SubmissionMailer,
} from "../../domain/services/submissions/SubmissionMailer.js";
import type {
  AccountInvitationEmail,
  AccountMailer,
  PasswordResetEmail,
} from "../../domain/services/users/AccountMailer.js";

export interface SmtpConfig {
  host: string;
  port: number;
  /** Exige une connexion chiffrée par STARTTLS : l'envoi échoue si le serveur ne la propose pas. */
  startTls: boolean;
  /** Identifiants SMTP ; absents pour un serveur sans authentification. */
  auth?: { user: string; pass: string } | undefined;
  from: string;
  /** Page du back-office où activer un nouveau compte ; le jeton y est ajouté en paramètre. */
  activationUrl: string;
  /** Page du back-office où choisir un nouveau mot de passe ; le jeton y est ajouté en paramètre. */
  passwordResetUrl: string;
  /** Page du site vitrine où se désinscrire de la newsletter ; le jeton y est ajouté en paramètre. */
  unsubscribeUrl: string;
}

export type AppMailer = AccountMailer & NotificationMailer & SubmissionMailer & NewsletterMailer;

const BRAND = "Simplon Mauritanie";

// Charte graphique Simplon (mêmes teintes que les styles.css des frontends, converties en hexadécimal
// parce que les messageries ne comprennent pas oklch).
const COLORS = {
  primary: "#00313c",
  accent: "#e40146",
  green: "#64ccc9",
  ice: "#f4f9fb",
  text: "#00313c",
  muted: "#62748e",
  border: "#e2e8f0",
} as const;

const FONT = "'Poppins', 'Segoe UI', Arial, Helvetica, sans-serif";

const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: "super administrateur",
  admin: "administrateur",
  editor: "éditeur",
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

const paragraph = `margin: 0 0 16px; font-family: ${FONT}; font-size: 15px; line-height: 24px; color: ${COLORS.text};`;

function eyebrowAndTitle(eyebrow: string, title: string): string {
  return `<p style="margin: 0 0 12px; font-family: ${FONT}; font-size: 12px; line-height: 18px; font-weight: bold; color: ${COLORS.accent}; text-transform: uppercase; letter-spacing: 1px;">${escapeHtml(eyebrow)}</p>
              <h1 style="margin: 0 0 20px; font-family: ${FONT}; font-size: 26px; line-height: 34px; font-weight: bold; color: ${COLORS.primary};">${title}</h1>`;
}

function button(label: string, url: string): string {
  return `<tr>
            <td style="padding: 28px 40px 0;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td bgcolor="${COLORS.accent}" style="background-color: ${COLORS.accent}; border-radius: 8px;">
                    <a href="${escapeHtml(url)}" style="display: inline-block; padding: 14px 28px; font-family: ${FONT}; font-size: 15px; line-height: 20px; font-weight: bold; color: #ffffff; text-decoration: none;">${escapeHtml(label)}</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
`;
}

function fallbackLink(url: string, before = ""): string {
  return `<tr>
            <td style="padding: 28px 40px 40px;">
              <p style="margin: 0; font-family: ${FONT}; font-size: 13px; line-height: 21px; color: ${COLORS.muted};">${before}Si le bouton ne fonctionne pas, copiez cette adresse dans votre navigateur&nbsp;: <a href="${escapeHtml(url)}" style="color: ${COLORS.primary}; word-break: break-all;">${escapeHtml(url)}</a></p>
            </td>
          </tr>
`;
}

// Mise en page en tableaux et styles en ligne : c'est ce que les messageries (Gmail, Outlook…) affichent fidèlement.
// L'en-tête porte le nom de la marque en texte : rien à télécharger, il s'affiche partout.
function renderLayout(layout: { title: string; preheader: string; rows: string; footerNote: string }): string {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <title>${escapeHtml(layout.title)}</title>
</head>
<body style="margin: 0; padding: 0; background-color: ${COLORS.ice};">
  <div style="display: none; max-height: 0; overflow: hidden; opacity: 0;">${escapeHtml(layout.preheader)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${COLORS.ice}" style="background-color: ${COLORS.ice};">
    <tr>
      <td align="center" style="padding: 32px 16px;">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width: 100%; max-width: 600px; background-color: #ffffff; border: 1px solid ${COLORS.border}; border-radius: 12px; overflow: hidden;">
          <tr>
            <td bgcolor="${COLORS.primary}" style="background-color: ${COLORS.primary}; padding: 26px 40px; font-family: ${FONT}; font-size: 22px; line-height: 28px; font-weight: bold; color: #ffffff;">
              simplon<span style="color: ${COLORS.accent};">.</span> <span style="font-weight: normal; color: ${COLORS.green};">Mauritanie</span>
            </td>
          </tr>
          <tr>
            <td bgcolor="${COLORS.accent}" style="background-color: ${COLORS.accent}; height: 4px; font-size: 0; line-height: 0;">&nbsp;</td>
          </tr>
${layout.rows}          <tr>
            <td bgcolor="${COLORS.ice}" style="background-color: ${COLORS.ice}; border-top: 1px solid ${COLORS.border}; padding: 24px 40px;">
              <p style="margin: 0; font-family: ${FONT}; font-size: 13px; line-height: 20px; font-weight: bold; color: ${COLORS.primary};">${BRAND}</p>
              <p style="margin: 4px 0 0; font-family: ${FONT}; font-size: 12px; line-height: 18px; color: ${COLORS.muted};">${escapeHtml(layout.footerNote)}</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

const ACTIVATION_TTL_HOURS = ACCOUNT_ACTIVATION_TTL_MS / 3_600_000;
const RESET_TTL_MINUTES = PASSWORD_RESET_TTL_MS / 60_000;

export function buildAccountInvitationMessage(email: AccountInvitationEmail, activationPageUrl: string) {
  const activationUrl = `${activationPageUrl}?token=${encodeURIComponent(email.token)}`;
  const greeting = email.firstName ? `Bienvenue, ${email.firstName} !` : "Bienvenue !";
  const rows = `<tr>
            <td style="padding: 40px 40px 0;">
              ${eyebrowAndTitle("Back-office", escapeHtml(greeting).replace(" !", "&nbsp;!"))}
              <p style="${paragraph}">Un compte <strong>${ROLE_LABELS[email.role]}</strong> vient d'être créé pour vous sur le back-office de ${BRAND}, avec l'adresse <strong>${escapeHtml(email.to)}</strong>.</p>
              <p style="${paragraph} margin: 0;">Pour l'activer, choisissez votre mot de passe. Ce lien est personnel, valable <strong>${ACTIVATION_TTL_HOURS}&nbsp;heures</strong> et ne peut servir qu'une fois.</p>
            </td>
          </tr>
${button("Activer mon compte", activationUrl)}${fallbackLink(activationUrl, "Passé ce délai, demandez un nouveau lien à un administrateur. ")}`;

  return {
    subject: `Activez votre compte ${BRAND}`,
    text: [
      greeting,
      "",
      `Un compte ${ROLE_LABELS[email.role]} vient d'être créé pour vous sur le back-office de ${BRAND}, avec l'adresse ${email.to}.`,
      "",
      `Activez-le en choisissant votre mot de passe : ${activationUrl}`,
      "",
      `Ce lien est personnel, valable ${ACTIVATION_TTL_HOURS} heures et ne peut servir qu'une fois.`,
      "",
      BRAND,
    ].join("\n"),
    html: renderLayout({
      title: `Activez votre compte ${BRAND}`,
      preheader: `Choisissez votre mot de passe pour accéder au back-office de ${BRAND}.`,
      rows,
      footerNote: "Message automatique envoyé à la création de votre compte. Si vous n'attendiez pas cet e-mail, ignorez-le.",
    }),
  };
}

export function buildPasswordResetMessage(email: PasswordResetEmail, passwordResetPageUrl: string) {
  const resetUrl = `${passwordResetPageUrl}?token=${encodeURIComponent(email.token)}`;
  const greeting = email.firstName ? `Bonjour ${email.firstName},` : "Bonjour,";
  const rows = `<tr>
            <td style="padding: 40px 40px 0;">
              ${eyebrowAndTitle("Back-office", escapeHtml(greeting))}
              <p style="${paragraph} margin: 0;">Vous avez demandé à réinitialiser le mot de passe de votre compte ${BRAND}. Ce lien est valable <strong>${RESET_TTL_MINUTES}&nbsp;minutes</strong> et ne peut servir qu'une fois.</p>
            </td>
          </tr>
${button("Choisir un nouveau mot de passe", resetUrl)}${fallbackLink(resetUrl)}`;

  return {
    subject: `Réinitialisation de votre mot de passe ${BRAND}`,
    text: [
      greeting,
      "",
      `Vous avez demandé à réinitialiser le mot de passe de votre compte ${BRAND}.`,
      `Choisissez un nouveau mot de passe : ${resetUrl}`,
      "",
      `Ce lien est valable ${RESET_TTL_MINUTES} minutes et ne peut servir qu'une fois.`,
      "Si vous n'avez pas fait cette demande, ignorez cet e-mail : votre mot de passe reste inchangé.",
      "",
      BRAND,
    ].join("\n"),
    html: renderLayout({
      title: `Réinitialisation de votre mot de passe ${BRAND}`,
      preheader: "Choisissez un nouveau mot de passe pour le back-office.",
      rows,
      footerNote: "Si vous n'avez pas demandé cette réinitialisation, ignorez cet e-mail : votre mot de passe reste inchangé.",
    }),
  };
}

export function buildAdminNotificationMessage(email: AdminNotificationEmail) {
  const greeting = email.firstName ? `Bonjour ${email.firstName},` : "Bonjour,";
  const rows = `<tr>
            <td style="padding: 40px 40px 0;">
              ${eyebrowAndTitle("Notification", escapeHtml(email.title))}
              <p style="${paragraph}">${escapeHtml(greeting)}</p>
              <p style="${paragraph} margin: 0;">${escapeHtml(email.body)}</p>
            </td>
          </tr>
${button("Voir dans le back-office", email.url)}          <tr><td style="padding: 0 0 40px;">&nbsp;</td></tr>
`;

  return {
    subject: `${email.title} — ${BRAND}`,
    text: [greeting, "", email.body, "", `Voir dans le back-office : ${email.url}`, "", BRAND].join("\n"),
    html: renderLayout({
      title: email.title,
      preheader: email.body,
      rows,
      footerNote: `Vous recevez cet e-mail en tant qu'administrateur du back-office ${BRAND}.`,
    }),
  };
}

const ACKNOWLEDGEMENTS: Record<SubmissionKind, { eyebrow: string; subject: string; intro: (subject: string) => string }> = {
  contact: {
    eyebrow: "Message bien reçu",
    subject: "Nous avons bien reçu votre message",
    intro: () => "Nous avons bien reçu votre message. Notre équipe en prend connaissance et vous répondra rapidement.",
  },
  training_application: {
    eyebrow: "Candidature enregistrée",
    subject: "Votre candidature est bien enregistrée",
    intro: (subject) =>
      `Votre candidature pour « ${subject} » est bien enregistrée. Notre équipe pédagogique l'étudie et vous recontactera pour la suite du recrutement.`,
  },
  job_application: {
    eyebrow: "Candidature enregistrée",
    subject: "Votre candidature est bien enregistrée",
    intro: (subject) =>
      `Votre candidature au poste « ${subject} » est bien enregistrée. Nous reviendrons vers vous si votre profil correspond.`,
  },
  spontaneous_application: {
    eyebrow: "Candidature enregistrée",
    subject: "Votre candidature spontanée est bien enregistrée",
    intro: () => "Votre candidature spontanée est bien enregistrée. Nous la conservons et vous contacterons si un poste vous correspond.",
  },
  partnership_request: {
    eyebrow: "Demande bien reçue",
    subject: "Nous avons bien reçu votre demande de partenariat",
    intro: () => "Merci de l'intérêt que vous portez à nos programmes. Un membre de l'équipe partenariats vous contactera rapidement.",
  },
};

export function buildSubmissionAcknowledgementMessage(email: SubmissionAcknowledgementEmail) {
  const copy = ACKNOWLEDGEMENTS[email.kind];
  const intro = copy.intro(email.subject);
  const rows = `<tr>
            <td style="padding: 40px 40px 40px;">
              ${eyebrowAndTitle(copy.eyebrow, `Merci, ${escapeHtml(email.fullName)}&nbsp;!`)}
              <p style="${paragraph} margin: 0;">${escapeHtml(intro)}</p>
            </td>
          </tr>
`;

  return {
    subject: `${copy.subject} — ${BRAND}`,
    text: [`Merci, ${email.fullName} !`, "", intro, "", "Message automatique : merci de ne pas y répondre.", "", BRAND].join(
      "\n",
    ),
    html: renderLayout({
      title: copy.subject,
      preheader: intro,
      rows,
      footerNote: "Message automatique : merci de ne pas y répondre. Si vous n'êtes pas à l'origine de cette demande, ignorez-le.",
    }),
  };
}

export function buildNewsletterWelcomeMessage(email: NewsletterWelcomeEmail, unsubscribePageUrl: string) {
  const unsubscribeUrl = `${unsubscribePageUrl}?token=${encodeURIComponent(email.unsubscribeToken)}`;
  const rows = `<tr>
            <td style="padding: 40px 40px 0;">
              ${eyebrowAndTitle("Newsletter", "Bienvenue dans la communauté&nbsp;!")}
              <p style="${paragraph} margin: 0;">Votre inscription à la newsletter de ${BRAND} est confirmée : formations, rentrées, événements et opportunités vous arriveront directement.</p>
            </td>
          </tr>
${fallbackLink(unsubscribeUrl, "Vous pouvez vous désinscrire à tout moment. ").replace("Si le bouton ne fonctionne pas, copiez cette adresse dans votre navigateur", "Lien de désinscription")}`;

  return {
    subject: `Inscription confirmée — ${BRAND}`,
    text: [
      "Bienvenue dans la communauté !",
      "",
      `Votre inscription à la newsletter de ${BRAND} est confirmée.`,
      `Pour vous désinscrire à tout moment : ${unsubscribeUrl}`,
      "",
      BRAND,
    ].join("\n"),
    html: renderLayout({
      title: "Inscription à la newsletter confirmée",
      preheader: `Vous êtes inscrit·e à la newsletter de ${BRAND}.`,
      rows,
      footerNote: "Vous recevez cet e-mail parce que votre adresse a été inscrite sur notre site.",
    }),
    headers: { "List-Unsubscribe": `<${unsubscribeUrl}>` },
  };
}

export function createSmtpMailer(config: SmtpConfig): AppMailer {
  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    // Port 465 : TLS dès la connexion. Sinon la connexion démarre en clair puis passe en STARTTLS.
    secure: config.port === 465,
    requireTLS: config.startTls && config.port !== 465,
    ...(config.auth ? { auth: config.auth } : {}),
  });

  const send = async (to: string, message: { subject: string; text: string; html: string; headers?: Record<string, string> }) => {
    await transporter.sendMail({ from: config.from, to, ...message });
  };

  return {
    sendAccountInvitation: (email) => send(email.to, buildAccountInvitationMessage(email, config.activationUrl)),
    sendPasswordReset: (email) => send(email.to, buildPasswordResetMessage(email, config.passwordResetUrl)),
    sendAdminNotification: (email) => send(email.to, buildAdminNotificationMessage(email)),
    sendSubmissionAcknowledgement: (email) => send(email.to, buildSubmissionAcknowledgementMessage(email)),
    sendNewsletterWelcome: (email) => send(email.to, buildNewsletterWelcomeMessage(email, config.unsubscribeUrl)),
  };
}
