// Mesure d'audience Google Analytics 4. Elle ne démarre que si un identifiant de mesure est fourni au build
// (VITE_GA_MEASUREMENT_ID, de la forme « G-XXXXXXXXXX ») et que le visiteur a accepté les cookies.
// Les changements de page faits sans rechargement sont comptés par Google Analytics lui-même (mesure
// améliorée, « modifications de l'historique du navigateur », active par défaut).
const MEASUREMENT_ID = (import.meta.env["VITE_GA_MEASUREMENT_ID"] ?? "").trim();

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let started = false;

/** Charge Google Analytics une seule fois. À n'appeler qu'après le consentement du visiteur. */
export function startAnalytics() {
  if (started || !MEASUREMENT_ID || typeof window === "undefined") return;
  started = true;

  window.dataLayer = window.dataLayer ?? [];
  // Google Analytics attend l'objet `arguments` lui-même dans sa file, pas un tableau.
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer?.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", MEASUREMENT_ID);

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(MEASUREMENT_ID)}`;
  document.head.appendChild(script);
}
