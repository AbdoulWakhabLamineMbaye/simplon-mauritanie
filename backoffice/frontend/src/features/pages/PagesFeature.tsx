import { Breadcrumb } from "@/components/shared/breadcrumb";
import { UnsavedChangesGuard } from "@/components/shared/UnsavedChangesGuard";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, linkOptions } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, ExternalLink, Lock, RotateCcw, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { FieldsForm } from "@/components/forms/FieldsForm";
import {
  ErrorState,
  Loading,
  PageHeader,
  Panel,
  PublicationBadge,
} from "@/components/shared/ui-kit";
import { useFieldErrors } from "@/lib/api/use-field-errors";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { errorMessage } from "@/lib/api/client";
import { SectionPreview } from "@/features/pages/SectionPreview";
import { SectionVersionHistory } from "@/features/pages/SectionVersions";
import { pagesApi } from "@/lib/api/endpoints";
import type { PageSectionVersion, PageSummary, PublicationStatus } from "@/lib/api/types";
import type { FormField, FormValues } from "@/lib/fields";
import { emptyValues, formStateSnapshot, validateFields } from "@/lib/fields";
import { formatDateTime, SITE_URL } from "@/lib/format";
import { queryKeys } from "@/lib/query-keys";
import { pageSectionQuery, pagesQuery } from "@/lib/queries";
import { displayName } from "@/lib/session";
import { useSaveShortcut } from "@/lib/use-save-shortcut";

/** Catalogue des pages du site et de leurs sections, avec l'état de chacune. */
export function PagesCatalog() {
  const pages = useQuery(pagesQuery());
  if (pages.isPending) return <Loading />;
  if (pages.isError)
    return <ErrorState message={errorMessage(pages.error)} onRetry={() => void pages.refetch()} />;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Pages et sections"
        description="Chaque page du site est une suite de sections. Modifiez une section, enregistrez : le site est mis à jour aussitôt."
      />
      {pages.data.map((page) => (
        <Panel
          key={page.id}
          title={page.label}
          actions={
            <div className="flex items-center gap-3 text-sm">
              {!page.editable && (
                <span className="flex items-center gap-1 text-muted-foreground">
                  <Lock className="size-4" /> Réservé aux administrateurs
                </span>
              )}
              {page.path && SITE_URL && (
                <a
                  href={`${SITE_URL}${page.path}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 font-semibold text-primary hover:underline dark:text-brand-green"
                >
                  Voir la page <ExternalLink className="size-4" />
                </a>
              )}
            </div>
          }
        >
          <ul className="divide-y divide-border">
            {page.sections.map((section) => (
              <li
                key={section.key}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <p className="font-semibold">{section.label}</p>
                  <p
                    className="line-clamp-2 max-w-[50ch] text-sm text-muted-foreground"
                    title={section.description}
                  >
                    {section.description}
                  </p>
                  {section.updatedAt && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Modifiée le {formatDateTime(section.updatedAt)}
                      {section.updatedBy && ` par ${displayName(section.updatedBy)}`}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <PublicationBadge status={section.status} />
                  {page.editable && (
                    <Button asChild size="sm" variant="outline">
                      <Link
                        to="/pages/$page/$section"
                        params={{ page: page.id, section: section.key }}
                      >
                        Modifier
                      </Link>
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      ))}
    </div>
  );
}

/** Édition d'une section : le formulaire est construit à partir du modèle envoyé par l'API. */
export function SectionEditor({ pageId, sectionKey }: { pageId: string; sectionKey: string }) {
  const queryClient = useQueryClient();
  const detail = useQuery(pageSectionQuery(pageId, sectionKey));
  const pages = useQuery(pagesQuery());
  const [values, setValues] = useState<FormValues>({});
  const [status, setStatus] = useState<PublicationStatus>("published");
  // Empreinte de l'état chargé (puis enregistré) : toute différence signale une saisie non enregistrée.
  const [savedSnapshot, setSavedSnapshot] = useState<string | null>(null);
  // Dernière version chargée ou enregistrée : celle que « Rétablir le contenu enregistré » restaure.
  const [savedState, setSavedState] = useState<{
    values: FormValues;
    status: PublicationStatus;
  } | null>(null);
  const sectionErrors = useFieldErrors("", "content.");

  const updateValues = (next: FormValues) => {
    sectionErrors.clear(...Object.keys(next).filter((key) => next[key] !== values[key]));
    setValues(next);
  };

  useEffect(() => {
    if (!detail.data) return;
    const { section } = detail.data;
    const nextValues = { ...emptyValues(section.fields as FormField[]), ...section.content };
    const nextStatus = section.updatedAt ? section.status : "published";
    setValues(nextValues);
    setStatus(nextStatus);
    setSavedSnapshot(formStateSnapshot(nextValues, nextStatus));
    setSavedState({ values: structuredClone(nextValues), status: nextStatus });
  }, [detail.data]);

  const save = useMutation({
    mutationFn: ({
      values: nextValues,
      status: nextStatus,
    }: {
      values: FormValues;
      status: PublicationStatus;
    }) => pagesApi.save(pageId, sectionKey, nextValues, nextStatus),
    onMutate: async ({ status: nextStatus }) => {
      sectionErrors.reset();
      const queryKey = pagesQuery().queryKey;
      await queryClient.cancelQueries({ queryKey });
      const previousPages = queryClient.getQueryData<PageSummary[]>(queryKey);
      if (previousPages) {
        queryClient.setQueryData<PageSummary[]>(
          queryKey,
          previousPages.map((page) =>
            page.id !== pageId
              ? page
              : {
                  ...page,
                  sections: page.sections.map((pageSection) =>
                    pageSection.key === sectionKey
                      ? { ...pageSection, status: nextStatus }
                      : pageSection,
                  ),
                },
          ),
        );
      }
      return { previousPages };
    },
    onSuccess: (_data, { values: savedValues, status: savedStatus }) => {
      setSavedSnapshot(formStateSnapshot(savedValues, savedStatus));
      setSavedState({ values: structuredClone(savedValues), status: savedStatus });
      toast.success("Section enregistrée : le site est à jour.");
      void queryClient.invalidateQueries({ queryKey: queryKeys.pages.all() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.pages.section(pageId, sectionKey) });
      // L'enregistrement a conservé l'ancienne version : l'historique doit la montrer aussitôt.
      void queryClient.invalidateQueries({
        queryKey: queryKeys.pages.versions(pageId, sectionKey),
      });
    },
    onError: (cause, _variables, context) => {
      if (context?.previousPages)
        queryClient.setQueryData(pagesQuery().queryKey, context.previousPages);
      sectionErrors.fromError(cause);
      toast.error(errorMessage(cause));
    },
  });

  // Même sauvegarde pour le bouton et pour Ctrl+S, avec les mêmes gardes et validations.
  const submit = () => {
    const currentSection = detail.data?.section;
    if (!currentSection?.editable || save.isPending) return;
    const errors = validateFields(currentSection.fields as FormField[], values);
    sectionErrors.replace(errors);
    if (Object.keys(errors).length > 0) {
      toast.error("Corrigez les champs signalés avant d’enregistrer.");
      return;
    }
    save.mutate({ values, status });
  };
  useSaveShortcut(submit);

  const isDirty = savedSnapshot !== null && formStateSnapshot(values, status) !== savedSnapshot;

  // Annule les modifications locales : le formulaire revient à la dernière version chargée ou
  // enregistrée (valeurs et statut), et les erreurs de validation sont effacées.
  const restoreSavedContent = () => {
    if (!savedState) return;
    setValues(structuredClone(savedState.values));
    setStatus(savedState.status);
    sectionErrors.reset();
  };

  if (detail.isPending) return <Loading />;
  if (detail.isError)
    return (
      <ErrorState message={errorMessage(detail.error)} onRetry={() => void detail.refetch()} />
    );
  const { section } = detail.data;
  // Sections de la même page, dans l'ordre du catalogue : elles permettent de passer à la
  // section précédente/suivante sans revenir au catalogue. Sans liste chargée (ou si cette
  // section n'y figure pas), aucune navigation n'est proposée plutôt que de tromper.
  const pageSections = pages.data?.find((page) => page.id === pageId)?.sections ?? [];
  const sectionIndex = pageSections.findIndex((candidate) => candidate.key === sectionKey);
  const previousSection = sectionIndex > 0 ? pageSections[sectionIndex - 1] : undefined;
  const nextSection =
    sectionIndex >= 0 && sectionIndex < pageSections.length - 1
      ? pageSections[sectionIndex + 1]
      : undefined;

  // Restauration en un clic depuis l'historique : la version choisie remplit le formulaire
  // (valeurs et statut) ; elle ne devient actuelle qu'à l'enregistrement, qui conserve alors
  // la version remplacée.
  const restoreVersion = (version: PageSectionVersion) => {
    setValues({
      ...emptyValues(section.fields as FormField[]),
      ...structuredClone(version.content),
    });
    setStatus(version.status);
    sectionErrors.reset();
    toast.success("Version restaurée dans le formulaire : enregistrez pour la rendre actuelle.");
  };

  return (
    <form
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <UnsavedChangesGuard enabled={isDirty} />
      <Breadcrumb
        items={[
          { label: "Pages", link: linkOptions({ to: "/pages" }) },
          { label: section.pageLabel },
          { label: section.label },
        ]}
      />
      <PageHeader
        title={section.label}
        description={section.description}
        actions={
          <>
            {isDirty && (
              <Button
                type="button"
                variant="outline"
                disabled={save.isPending}
                onClick={restoreSavedContent}
              >
                <RotateCcw className="size-4" /> Rétablir le contenu enregistré
              </Button>
            )}
            <Button
              type="submit"
              disabled={save.isPending || !section.editable}
              aria-keyshortcuts="Control+S"
              className="bg-brand-accent text-white hover:bg-brand-accent/90"
            >
              <Save className="size-4" /> Enregistrer
            </Button>
          </>
        }
      />
      <Panel>
        <label className="mb-6 flex items-center justify-between gap-4 rounded-xl bg-muted p-4">
          <span>
            <span className="block font-semibold">Afficher cette section sur le site</span>
            <span className="block text-sm text-muted-foreground">
              Masquée, la page s’affiche sans elle.
            </span>
          </span>
          <Switch
            checked={status === "published"}
            onCheckedChange={(checked) => setStatus(checked ? "published" : "draft")}
          />
        </label>
        <FieldsForm
          fields={section.fields as FormField[]}
          values={values}
          errors={sectionErrors.errors}
          onChange={updateValues}
        />
      </Panel>
      <SectionPreview pageId={pageId} sectionKey={sectionKey} values={values} />
      <SectionVersionHistory
        pageId={pageId}
        sectionKey={sectionKey}
        editable={section.editable}
        onRestore={restoreVersion}
      />
      {sectionIndex >= 0 && section.editable && (
        <nav
          aria-label="Sections de la page"
          className="flex items-center justify-between gap-3 border-t border-border pt-4"
        >
          {previousSection ? (
            <Button asChild variant="outline" className="h-auto py-2">
              <Link
                to="/pages/$page/$section"
                params={{ page: pageId, section: previousSection.key }}
              >
                <ChevronLeft className="size-4 shrink-0" />
                <span className="leading-tight">
                  Section précédente
                  <span className="block text-xs font-normal text-muted-foreground">
                    {previousSection.label}
                  </span>
                </span>
              </Link>
            </Button>
          ) : (
            <Button variant="outline" className="h-auto py-2" disabled>
              <ChevronLeft className="size-4 shrink-0" />
              Section précédente
            </Button>
          )}
          <p className="hidden text-sm text-muted-foreground sm:block">
            Section {sectionIndex + 1} sur {pageSections.length}
          </p>
          {nextSection ? (
            <Button asChild variant="outline" className="h-auto py-2">
              <Link to="/pages/$page/$section" params={{ page: pageId, section: nextSection.key }}>
                <span className="text-right leading-tight">
                  Section suivante
                  <span className="block text-xs font-normal text-muted-foreground">
                    {nextSection.label}
                  </span>
                </span>
                <ChevronRight className="size-4 shrink-0" />
              </Link>
            </Button>
          ) : (
            <Button variant="outline" className="h-auto py-2" disabled>
              Section suivante
              <ChevronRight className="size-4 shrink-0" />
            </Button>
          )}
        </nav>
      )}
    </form>
  );
}
