import { useEffect, useRef, useState } from "react";

import { Panel } from "@/components/shared/ui-kit";
import type { FormValues } from "@/lib/fields";
import { SITE_URL } from "@/lib/format";
import { sectionPreviewMessage } from "@/lib/section-preview";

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

  // Le cadre se recharge pour chaque section : attendre son chargement avant le premier envoi.
  useEffect(() => {
    setReady(false);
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
          onLoad={() => setReady(true)}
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
