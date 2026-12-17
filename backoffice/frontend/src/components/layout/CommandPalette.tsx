import { keepPreviousData, useQueries, useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Mail, Search } from "lucide-react";
import { useEffect, useState } from "react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { PUBLICATION_STATUS_LABELS, type ContentItem } from "@/lib/api/types";
import { COLLECTIONS, type CollectionDefinition } from "@/lib/collections";
import { formatRelative } from "@/lib/format";
import { NAVIGATION } from "@/lib/navigation";
import { contentListQuery, submissionsListQuery } from "@/lib/queries";
import { hasPermission, useCurrentUser } from "@/lib/session";

/** En dessous, seuls les écrans sont proposés : les listes distantes ne sont interrogées qu'à partir de 2 caractères. */
const MIN_REMOTE_SEARCH_LENGTH = 2;
/** Résultats affichés par collection dans la palette. */
const MAX_CONTENT_RESULTS_PER_COLLECTION = 3;

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

function matchesText(value: string, normalizedNeedle: string): boolean {
  return normalizeText(value).includes(normalizedNeedle);
}

interface ContentSearchGroup {
  collection: CollectionDefinition;
  items: ContentItem[];
}

/**
 * Palette de commandes de la coquille (Ctrl+K / ⌘K) : aller à un écran, retrouver un
 * contenu ou une demande, au clavier, sans quitter la page. Le filtrage est fait ici
 * (`shouldFilter={false}` sur cmdk) pour ignorer les accents — « equipe » trouve « Équipe ».
 * Les listes de contenus réutilisent le cache des écrans de collection ; les demandes sont
 * cherchées côté serveur comme dans la boîte de réception. Seules les entrées permises sont
 * proposées, et aucun appel distant n'est fait sans le droit correspondant.
 */
export function CommandPalette() {
  const user = useCurrentUser();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return;
      if (event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      if (event.repeat || document.querySelector('[role="alertdialog"][data-state="open"]')) return;
      setOpen((previous) => {
        if (!previous) setSearch("");
        return !previous;
      });
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const needle = normalizeText(search.trim());
  const remoteEnabled = open && needle.length >= MIN_REMOTE_SEARCH_LENGTH;

  const screens = NAVIGATION.flatMap((group) =>
    group.items
      .filter(
        (item) =>
          (!item.permission || hasPermission(user, item.permission)) &&
          matchesText(item.label, needle),
      )
      .map((item) => ({ ...item, group: group.label })),
  );

  const permittedCollections = COLLECTIONS.filter((collection) =>
    hasPermission(user, collection.editPermission),
  );
  const contentQueries = useQueries({
    queries: permittedCollections.map((collection) => ({
      ...contentListQuery(collection),
      enabled: remoteEnabled,
    })),
  });
  const contentGroups: ContentSearchGroup[] = permittedCollections.flatMap((collection, index) => {
    // Le cache et `keepPreviousData` gardent des données même quand la recherche est désactivée.
    if (!remoteEnabled) return [];
    const items = (contentQueries[index]?.data ?? [])
      .map((item) => ({ item, title: String(item[collection.titleField] ?? "").trim() }))
      .filter(({ title }) => title !== "" && matchesText(title, needle))
      .slice(0, MAX_CONTENT_RESULTS_PER_COLLECTION)
      .map(({ item }) => item);
    return items.length > 0 ? [{ collection, items }] : [];
  });
  const [remoteSearch, setRemoteSearch] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setRemoteSearch(search.trim()), 300);

    return () => window.clearTimeout(timer);
  }, [search]);

  const typing = remoteSearch !== search.trim();
  const canSearchSubmissions = hasPermission(user, "inbox.manage");
  const submissionsQuery = useQuery({
    ...submissionsListQuery({ search: remoteSearch, pageSize: 5 }),
    enabled: remoteEnabled && !typing && canSearchSubmissions,
    placeholderData: keepPreviousData,
  });
  const submissionResults = remoteEnabled ? (submissionsQuery.data?.items ?? []) : [];

  const noRemoteResults = contentGroups.length === 0 && submissionResults.length === 0;
  const isSearching =
    remoteEnabled &&
    noRemoteResults &&
    (typing || submissionsQuery.isFetching || contentQueries.some((query) => query.isFetching));

  const searchFailed =
    remoteEnabled && (submissionsQuery.isError || contentQueries.some((query) => query.isError));

  function closePalette() {
    setOpen(false);
    setSearch("");
  }

  function goToScreen(to: string) {
    closePalette();
    void navigate({ to });
  }

  function onOpenChange(next: boolean) {
    setOpen(next);
    if (!next) setSearch("");
  }

  const shortcutLabel = /mac/i.test(navigator.platform) ? "⌘K" : "Ctrl+K";

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setSearch("");
          setOpen(true);
        }}
        aria-label="Rechercher un écran, un contenu, une demande"
        className="inline-flex h-9 items-center gap-2 rounded-md border border-input bg-background px-2.5 text-sm text-muted-foreground shadow-sm transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-44 lg:mr-auto lg:w-64"
      >
        <Search className="size-4 shrink-0" aria-hidden="true" />
        <span className="hidden truncate sm:inline">
          Rechercher un écran, un contenu, une demande…
        </span>
        <kbd className="ml-auto hidden shrink-0 rounded border border-border bg-muted px-1.5 font-sans text-[10px] font-semibold text-foreground md:inline-flex">
          {shortcutLabel}
        </kbd>
      </button>

      <CommandDialog open={open} onOpenChange={onOpenChange} shouldFilter={false}>
        <CommandInput
          placeholder="Rechercher un écran, un contenu, une demande…"
          value={search}
          onValueChange={setSearch}
        />
        <CommandList>
          {screens.length > 0 && (
            <CommandGroup heading="Écrans">
              {screens.map(({ to, label, Icon, group }) => (
                <CommandItem key={to} value={`ecran-${to}`} onSelect={() => goToScreen(to)}>
                  <Icon aria-hidden="true" />
                  <span className="flex-1 truncate">{label}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">{group}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}

          {contentGroups.map(({ collection, items }) => (
            <CommandGroup key={collection.key} heading={collection.label}>
              {items.map((item) => {
                const title = String(item[collection.titleField] ?? "").trim();
                const Icon = collection.Icon;
                return (
                  <CommandItem
                    key={`${collection.key}-${item.id}`}
                    value={`contenu-${collection.key}-${item.id}`}
                    onSelect={() => {
                      closePalette();
                      void navigate({
                        to: "/contenus/$collection/$id",
                        params: { collection: collection.key, id: item.id },
                      });
                    }}
                  >
                    <Icon aria-hidden="true" />
                    <span className="flex-1 truncate">{title}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {PUBLICATION_STATUS_LABELS[item.status]}
                    </span>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          ))}

          {submissionResults.length > 0 && (
            <CommandGroup heading="Demandes">
              {submissionResults.map((submission) => (
                <CommandItem
                  key={submission.id}
                  value={`demande-${submission.id}`}
                  onSelect={() => {
                    closePalette();
                    void navigate({
                      to: "/demandes/$id",
                      params: { id: submission.id },
                    });
                  }}
                >
                  <Mail aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate">
                    <span className="font-medium">{submission.fullName}</span>{" "}
                    <span className="text-muted-foreground">
                      · {submission.subject || submission.email}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {formatRelative(submission.createdAt)}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}

          {needle.length !== 1 && !isSearching && !searchFailed && (
            <CommandEmpty>Aucun résultat.</CommandEmpty>
          )}
        </CommandList>
        {/* Hors de la liste : un `listbox` ne peut contenir que des options et des groupes. */}
        {needle.length === 1 && (
          <div className="px-3 py-2 text-sm text-muted-foreground" role="status">
            Saisissez au moins {MIN_REMOTE_SEARCH_LENGTH} caractères pour chercher un contenu ou une
            demande.
          </div>
        )}
        {isSearching && (
          <div className="px-3 py-2 text-sm text-muted-foreground" role="status">
            Recherche en cours…
          </div>
        )}
        {searchFailed && (
          <div className="px-3 py-2 text-sm text-destructive" role="alert">
            La recherche n’a pas pu aboutir : certains résultats peuvent manquer.
          </div>
        )}
        <div className="flex items-center gap-4 border-t border-border px-3 py-2 text-xs text-muted-foreground">
          <span>
            <kbd className="font-sans font-semibold">↑↓</kbd> naviguer
          </span>
          <span>
            <kbd className="font-sans font-semibold">↵</kbd> sélectionner
          </span>
          <span>
            <kbd className="font-sans font-semibold">esc</kbd> fermer
          </span>
        </div>
      </CommandDialog>
    </>
  );
}
