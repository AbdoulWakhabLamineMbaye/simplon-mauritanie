// Langue d'affichage. Le site est rédigé en français ; l'arabe et l'anglais sont proposés par la traduction
// automatique de Google, comme sur le site de Simplon Sénégal : elle couvre aussi les contenus saisis dans le
// back-office. Le script de Google n'est chargé que si le visiteur choisit une autre langue.

export const LANGUAGES = [
  { code: "fr", label: "FR", name: "Français" },
  { code: "ar", label: "AR", name: "العربية" },
  { code: "en", label: "EN", name: "English" },
] as const;

export type LanguageCode = (typeof LANGUAGES)[number]["code"];

const SOURCE: LanguageCode = "fr";
const COOKIE = "googtrans";

declare global {
  interface Window {
    smrTranslateInit?: () => void;
    google?: {
      translate?: { TranslateElement: new (options: object, element: string) => unknown };
    };
  }
}

function readCookieLanguage(): LanguageCode {
  const match = document.cookie.match(/(?:^|;\s*)googtrans=\/[a-z-]+\/([a-z-]+)/i);
  const code = match?.[1] as LanguageCode | undefined;
  return LANGUAGES.some((language) => language.code === code) ? code! : SOURCE;
}

function writeCookie(code: LanguageCode) {
  const value = code === SOURCE ? "" : `/${SOURCE}/${code}`;
  const expiry = code === SOURCE ? "expires=Thu, 01 Jan 1970 00:00:00 GMT" : "max-age=31536000";
  document.cookie = `${COOKIE}=${value}; path=/; ${expiry}; SameSite=Lax`;
}

function loadTranslator() {
  if (document.getElementById("google-translate-script")) return;
  window.smrTranslateInit = () => {
    const TranslateElement = window.google?.translate?.TranslateElement;
    if (TranslateElement)
      new TranslateElement(
        { pageLanguage: SOURCE, autoDisplay: false },
        "google-translate-element",
      );
  };
  const script = document.createElement("script");
  script.id = "google-translate-script";
  script.src = "https://translate.google.com/translate_a/element.js?cb=smrTranslateInit";
  script.async = true;
  document.body.appendChild(script);
}

/** Langue en cours ; rétablit la traduction choisie lors d'une visite précédente. */
export function initLanguage(): LanguageCode {
  const code = readCookieLanguage();
  document.documentElement.lang = code;
  if (code !== SOURCE) loadTranslator();
  return code;
}

/** Change de langue : la page est rechargée pour que la traduction s'applique à tout son contenu. */
export function setLanguage(code: LanguageCode) {
  writeCookie(code);
  window.location.reload();
}
