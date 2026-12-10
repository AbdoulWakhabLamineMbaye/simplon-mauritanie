import { Link } from "@tanstack/react-router";
import { Cookie } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { startAnalytics, stopAnalytics } from "@/lib/analytics";
import { recordCookieConsent } from "@/lib/api/public";
import { filled } from "@/lib/content";
import {
  OPEN_COOKIE_SETTINGS_EVENT,
  readConsent,
  saveConsent,
  visitorId,
  type ConsentChoices,
} from "@/lib/cookie-consent";
import { useSiteSettings } from "@/lib/site-settings";

// La demande n'apparaît qu'après ce délai, pour ne pas masquer la page dès l'arrivée du visiteur.
const DISPLAY_DELAY_MS = 2500;

/**
 * Bandeau de consentement aux cookies (Paramètres › Bandeau cookies). Chaque choix est gardé sur le navigateur
 * et enregistré par l'API comme preuve ; la mesure d'audience ne démarre qu'avec l'accord du visiteur.
 */
export function CookieConsentBanner() {
  const { cookies } = useSiteSettings();
  const [visible, setVisible] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const [choices, setChoices] = useState<ConsentChoices>({ analytics: false, marketing: false });
  const dialog = useRef<HTMLElement>(null);
  // Élément qui a rouvert le bandeau (« Paramètres cookies ») : il retrouve le focus à la fermeture.
  const opener = useRef<HTMLElement | null>(null);
  const [focusRequest, setFocusRequest] = useState(0);

  useEffect(() => {
    const consent = readConsent(cookies.version);
    if (consent?.choices.analytics) startAnalytics();
    if (consent) return;
    const timer = window.setTimeout(() => setVisible(true), DISPLAY_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [cookies.version]);

  // « Paramètres cookies » (pied de page) : rouvre le bandeau sur le détail, avec les choix déjà faits.
  useEffect(() => {
    function reopen() {
      opener.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const consent = readConsent(cookies.version);
      if (consent) setChoices(consent.choices);
      setCustomizing(true);
      setVisible(true);
      setFocusRequest((count) => count + 1);
    }
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, reopen);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, reopen);
  }, [cookies.version]);

  // Ouvert à la demande du visiteur : le focus entre dans le bandeau (clavier, lecteurs d'écran). À l'arrivée
  // sur le site, il ne le prend pas : le visiteur n'a rien demandé.
  useEffect(() => {
    if (focusRequest > 0) dialog.current?.focus();
  }, [focusRequest]);

  if (!visible) return null;

  function decide(decision: ConsentChoices) {
    saveConsent(cookies.version, decision);
    if (decision.analytics) startAnalytics();
    else stopAnalytics();
    // La preuve du consentement ne doit pas gêner la navigation : un échec est sans conséquence visible.
    void recordCookieConsent(visitorId(), decision, cookies.version).catch(() => undefined);
    setVisible(false);
    opener.current?.focus();
    opener.current = null;
  }

  return (
    <section
      ref={dialog}
      tabIndex={-1}
      role="dialog"
      aria-labelledby="cookie-consent-title"
      aria-describedby="cookie-consent-description"
      className="fixed bottom-5 left-5 right-24 z-50 rounded-2xl border border-border bg-background p-5 shadow-2xl duration-500 animate-in fade-in slide-in-from-bottom-4 sm:right-auto sm:max-w-md"
    >
      <h2
        id="cookie-consent-title"
        className="flex items-center gap-2 text-base font-bold text-brand-blue dark:text-foreground"
      >
        <Cookie aria-hidden="true" className="size-5 text-brand-accent" />
        {cookies.title}
      </h2>
      <p id="cookie-consent-description" className="mt-2 text-sm leading-6 text-muted-foreground">
        {cookies.description}{" "}
        {filled(cookies.policyUrl) && (
          <Link
            to={cookies.policyUrl}
            className="font-semibold text-primary underline underline-offset-2 dark:text-foreground"
          >
            {cookies.policyLabel || "En savoir plus"}
          </Link>
        )}
      </p>

      {customizing && (
        <div className="mt-4 space-y-3 rounded-xl bg-muted p-4">
          {(
            [
              [
                "analytics",
                "Mesure d'audience",
                "Statistiques de visite anonymes (Google Analytics).",
              ],
              ["marketing", "Contenus tiers", "Vidéos et réseaux sociaux intégrés."],
            ] as const
          ).map(([key, label, help]) => (
            <label key={key} className="flex items-start justify-between gap-4">
              <span>
                <span className="block text-sm font-semibold text-foreground">{label}</span>
                <span className="block text-xs text-muted-foreground">{help}</span>
              </span>
              <Switch
                checked={choices[key]}
                onCheckedChange={(checked) => setChoices({ ...choices, [key]: checked })}
              />
            </label>
          ))}
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => decide({ analytics: true, marketing: true })}>
          {cookies.acceptLabel}
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => decide({ analytics: false, marketing: false })}
        >
          {cookies.refuseLabel}
        </Button>
        {customizing ? (
          <Button size="sm" variant="ghost" onClick={() => decide(choices)}>
            Enregistrer mes choix
          </Button>
        ) : (
          filled(cookies.customizeLabel) && (
            <Button size="sm" variant="ghost" onClick={() => setCustomizing(true)}>
              {cookies.customizeLabel}
            </Button>
          )
        )}
      </div>
    </section>
  );
}
