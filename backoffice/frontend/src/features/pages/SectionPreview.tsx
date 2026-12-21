import { useEffect, useRef, useState } from "react";

import { Panel } from "@/components/shared/ui-kit";
import type { FormValues } from "@/lib/fields";
import { SITE_URL } from "@/lib/format";
import { SECTION_PREVIEW_READY, sectionPreviewMessage } from "@/lib/section-preview";

/**
 * Aperçu de la section en cours d'édition, rendu par le site vitrine dans un cadre :
 * la saisie est envoyée à la route d'aperçu du site, qui la rend telle quelle, sans publier.
 */
export function SectionPreview({
  pageId,
  sectionKey,
  values,
}: {
  pageId: string;
  sectionKey: string;
  values: FormValues;
}) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);

  // Le cadre se recharge pour chaque section : attendre qu'il écoute avant le premier envoi.
  // Son événement `load` ne suffit pas : la page d'aperçu installe son écoute après l'hydratation,
  // donc un premier message envoyé dès le chargement serait perdu sur une machine lente.
  useEffect(() => {
    setReady(false);
    const onMessage = (event: MessageEvent) => {
      if (event.source !== frameRef.current?.contentWindow) return;
      const data: unknown = event.data;
      if (
        typeof data === "object" &&
        data !== null &&
        "type" in data &&
        data.type === SECTION_PREVIEW_READY
      )
        setReady(true);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [pageId, sectionKey]);

  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => {
      frameRef.current?.contentWindow?.postMessage(
        sectionPreviewMessage(pageId, sectionKey, values),
        SITE_URL,
      );
    }, 300);
    return () => clearTimeout(timer);
  }, [ready, values, pageId, sectionKey]);

  return (
    <Panel
      title="Aperçu de la section"
      actions={
        <span className="text-sm text-muted-foreground">
          Rendu du site avec votre saisie en cours, sans enregistrer ni publier
        </span>
      }
    >
      {SITE_URL ? (
        <iframe
          key={`${pageId}:${sectionKey}`}
          ref={frameRef}
          title="Aperçu de la section sur le site"
          src={`${SITE_URL}/apercu-section?page=${encodeURIComponent(pageId)}&section=${encodeURIComponent(sectionKey)}`}
          className="h-[600px] w-full rounded-xl border border-border bg-white"
        />
      ) : (
        <p className="text-sm text-muted-foreground">
          Aperçu indisponible : l’adresse du site n’est pas configurée dans ce back-office
          (`VITE_SITE_URL`).
        </p>
      )}
    </Panel>
  );
}
