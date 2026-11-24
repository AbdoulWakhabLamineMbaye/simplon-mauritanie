import { Languages, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

import { applyTheme, currentTheme, type Theme } from "@/lib/theme";
import { initLanguage, LANGUAGES, setLanguage, type LanguageCode } from "@/lib/language";
import { cn } from "@/lib/utils";

/** Bascule thème clair / sombre. */
export function ThemeToggle({ className }: { className?: string }) {
  const [theme, setTheme] = useState<Theme | null>(null);
  useEffect(() => setTheme(currentTheme()), []);

  const next: Theme = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => {
        applyTheme(next);
        setTheme(next);
      }}
      aria-label={next === "dark" ? "Activer le thème sombre" : "Activer le thème clair"}
      className={cn(
        "inline-flex size-10 items-center justify-center rounded-xl text-foreground transition hover:bg-muted hover:text-brand-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      {theme === "dark" ? (
        <Sun aria-hidden="true" className="size-5" />
      ) : (
        <Moon aria-hidden="true" className="size-5" />
      )}
    </button>
  );
}

/** Choix de la langue d'affichage (traduction automatique, voir lib/language.ts). */
export function LanguageSwitcher({ className }: { className?: string }) {
  const [language, setCurrent] = useState<LanguageCode>("fr");
  useEffect(() => setCurrent(initLanguage()), []);

  return (
    <label className={cn("relative inline-flex items-center text-foreground", className)}>
      <span className="sr-only">Langue du site</span>
      <Languages aria-hidden="true" className="pointer-events-none absolute left-2.5 size-4" />
      <select
        value={language}
        onChange={(event) => setLanguage(event.target.value as LanguageCode)}
        className="h-10 cursor-pointer appearance-none rounded-xl bg-transparent pl-8 pr-3 text-sm font-semibold hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&>option]:bg-background [&>option]:text-foreground"
      >
        {LANGUAGES.map((option) => (
          // Seul le code est affiché ; le nom complet reste annoncé aux lecteurs d'écran.
          <option
            key={option.code}
            value={option.code}
            lang={option.code}
            aria-label={option.name}
            title={option.name}
          >
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
