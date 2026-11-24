// reCAPTCHA v3 (invisible) des formulaires publics. Sans clé (VITE_RECAPTCHA_SITE_KEY vide), aucun script
// n'est chargé et aucun jeton n'est envoyé : l'API doit alors avoir désactivé la vérification (CAPTCHA_SECRET vide).
const SITE_KEY = (import.meta.env["VITE_RECAPTCHA_SITE_KEY"] ?? "").trim();

declare global {
  interface Window {
    grecaptcha?: {
      ready: (callback: () => void) => void;
      execute: (key: string, options: { action: string }) => Promise<string>;
    };
  }
}

let loading: Promise<void> | undefined;

function load(): Promise<void> {
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(SITE_KEY)}`;
    script.async = true;
    script.onload = () => window.grecaptcha?.ready(() => resolve());
    script.onerror = () => reject(new Error("reCAPTCHA indisponible"));
    document.head.appendChild(script);
  });
  return loading;
}

/** Jeton à joindre à l'envoi d'un formulaire, ou `undefined` si la vérification est désactivée. */
export async function captchaToken(action: string): Promise<string | undefined> {
  if (!SITE_KEY || typeof window === "undefined") return undefined;
  await load();
  return window.grecaptcha?.execute(SITE_KEY, { action: action.replace(/[^A-Za-z_]/g, "_") });
}
