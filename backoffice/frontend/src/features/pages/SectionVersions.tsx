import { useQuery } from "@tanstack/react-query";
import { RotateCcw } from "lucide-react";

import { Panel, PublicationBadge } from "@/components/shared/ui-kit";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/api/client";
import type { PageSectionVersion } from "@/lib/api/types";
import { formatDateTime } from "@/lib/format";
import { sectionVersionsQuery } from "@/lib/queries";
import { displayName } from "@/lib/session";

/**
 * Historique des versions précédentes d'une section, conservées à chaque enregistrement
 * qui remplace un contenu différent. « Restaurer » charge la version dans le formulaire
 * en un clic ; rien n'est publié ni enregistré avant le bouton « Enregistrer » de l'éditeur.
 */
export function SectionVersionHistory({
  pageId,
  sectionKey,
  editable,
  onRestore,
}: {
  pageId: string;
  sectionKey: string;
  editable: boolean;
  onRestore: (version: PageSectionVersion) => void;
}) {
  const versions = useQuery(sectionVersionsQuery(pageId, sectionKey));

  return (
    <Panel title="Historique des versions">
      {versions.isPending ? (
        <p className="text-sm text-muted-foreground">Chargement de l’historique…</p>
      ) : versions.isError ? (
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-sm text-destructive">{errorMessage(versions.error)}</p>
          <Button type="button" variant="outline" size="sm" onClick={() => void versions.refetch()}>
            Réessayer
          </Button>
        </div>
      ) : versions.data.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Aucune version précédente : chaque enregistrement qui modifie la section conserve ici
          l’état remplacé.
        </p>
      ) : (
        <ul className="divide-y divide-border">
          {versions.data.map((version) => (
            <li key={version.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="font-semibold">{formatDateTime(version.createdAt)}</p>
                <p className="text-sm text-muted-foreground">
                  {version.updatedBy ? `par ${displayName(version.updatedBy)}` : "Auteur inconnu"}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <PublicationBadge status={version.status} />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={!editable}
                  onClick={() => onRestore(version)}
                >
                  <RotateCcw className="size-4" /> Restaurer
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
