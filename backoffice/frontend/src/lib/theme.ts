export type Theme = "light" | "dark";

// Même clé que le script de index.html, qui pose le thème avant le premier affichage.
const STORAGE_KEY = "smr_admin_theme";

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
