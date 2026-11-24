export interface NewsletterWelcomeEmail {
  to: string;
  /** Jeton en clair du lien de désinscription : seule son empreinte est enregistrée. */
  unsubscribeToken: string;
}

export interface NewsletterMailer {
  /** Confirme l'inscription et donne le lien de désinscription. Rejette si l'e-mail n'a pas pu être remis. */
  sendNewsletterWelcome(email: NewsletterWelcomeEmail): Promise<void>;
}
