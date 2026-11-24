// Thème clair ou sombre, comme sur le site de Simplon Sénégal. Le choix est gardé sur le navigateur ; sans
// choix, le site suit le réglage du système. Le script `THEME_BOOTSTRAP` est inséré dans <head> pour poser
// la classe avant le premier affichage (pas de flash de thème clair).

export type Theme = "light" | "dark";

const STORAGE_KEY = "smr_theme";

export const THEME_BOOTSTRAP = `(function(){try{var t=localStorage.getItem("${STORAGE_KEY}");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}if(t==="dark")document.documentElement.classList.add("dark")}catch(e){}})();`;

export function currentTheme(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

export function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Stockage indisponible : le thème vaut pour la page en cours.
  }
}
