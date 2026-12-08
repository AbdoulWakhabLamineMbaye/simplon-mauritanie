import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Download, Mail, Plus, Save, Send, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { FilterBar, type FilterField } from "@/components/shared/filter-bar";
import { Pagination } from "@/components/shared/pagination";

import { MediaInput } from "@/components/forms/inputs";
import {
  Badge,
  ConfirmButton,
  EmptyState,
  ErrorState,
  Loading,
  PageHeader,
  Panel,
  StatTile,
} from "@/components/shared/ui-kit";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

import { isValidPassword, PASSWORD_RULE } from "@/lib/password";

import { ACTIVITY_ACTIONS } from "@/lib/activity";
import { downloadFile, errorMessage } from "@/lib/api/client";
import {
  activityApi,
  consentsApi,
  newsletterApi,
  profileApi,
  usersApi,
  type NewTeamUser,
} from "@/lib/api/endpoints";
import type { Role, TeamUser } from "@/lib/api/types";
import { applyFilterChange } from "@/lib/filters";
import { formatDate, formatDateTime, formatPercent } from "@/lib/format";
import { displayName, ROLE_LABELS, useCurrentUser } from "@/lib/session";

const PAGE_SIZE = 50;

const download = (path: string, name: string) =>
  void downloadFile(path, name).catch((cause: unknown) => toast.error(errorMessage(cause)));

// --- Newsletter et cookies ---------------------------------------------------------------------

export interface NewsletterSearch {
  search?: string | undefined;
}

export function NewsletterPage({ filters }: { filters: NewsletterSearch }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const subscribers = useQuery({ queryKey: ["subscribers"], queryFn: newsletterApi.list });
  const search = (filters.search ?? "").trim().toLowerCase();
  const setFilters = (changes: Partial<NewsletterSearch>, options?: { replace?: boolean }) =>
    void navigate({
      to: "/audience/newsletter",
      search: applyFilterChange(filters, changes),
      ...(options?.replace ? { replace: true } : {}),
    });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["subscribers"] });
  const visible = (subscribers.data ?? []).filter((subscriber) =>
    subscriber.email.toLowerCase().includes(search),
  );
  const active = (subscribers.data ?? []).filter((subscriber) => subscriber.isActive).length;
  const fields: FilterField<NewsletterSearch>[] = [
    {
      type: "search",
      key: "search",
      label: "Rechercher",
      placeholder: "Rechercher une adresse…",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Abonnés à la newsletter"
        description="Inscriptions faites depuis le site. Chaque abonné reçoit un lien de désinscription."
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => download(newsletterApi.exportPath("xlsx"), "abonnes.xlsx")}
            >
              <Download className="size-4" /> Excel
            </Button>
            <Button
              variant="outline"
              onClick={() => download(newsletterApi.exportPath("csv"), "abonnes.csv")}
            >
              <Download className="size-4" /> CSV
            </Button>
          </>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <StatTile label="Abonnés actifs" value={active} Icon={Mail} />
        <StatTile label="Désinscrits" value={(subscribers.data?.length ?? 0) - active} />
      </div>
      <Panel>
        <FilterBar fields={fields} values={{ search: filters.search }} onChange={setFilters} />
        {subscribers.isPending && <Loading />}
        {subscribers.isError && <ErrorState message={errorMessage(subscribers.error)} />}
        {subscribers.data?.length === 0 && <EmptyState title="Aucun abonné pour le moment" />}
        {visible.length > 0 && (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th className="py-2 font-medium">E-mail</th>
                <th className="py-2 font-medium">Origine</th>
                <th className="py-2 font-medium">Inscription</th>
                <th className="py-2 font-medium">Abonné</th>
                <th className="py-2" />
              </tr>
            </thead>
            <tbody>
              {visible.map((subscriber) => (
                <tr key={subscriber.id} className="border-b border-border last:border-0">
                  <td className="py-2 font-medium">{subscriber.email}</td>
                  <td className="py-2 text-muted-foreground">{subscriber.source}</td>
                  <td className="py-2 text-muted-foreground">{formatDate(subscriber.createdAt)}</td>
                  <td className="py-2">
                    <Switch
                      checked={subscriber.isActive}
                      aria-label={`Abonnement de ${subscriber.email}`}
                      onCheckedChange={async (checked) => {
                        try {
                          await newsletterApi.update(subscriber.id, checked);
                          await refresh();
                        } catch (cause) {
                          toast.error(errorMessage(cause));
                        }
                      }}
                    />
                  </td>
                  <td className="py-2 text-right">
                    <ConfirmButton
                      title={`Effacer ${subscriber.email} ?`}
                      description="L’adresse est supprimée définitivement (droit à l’effacement)."
                      size="icon"
                      variant="ghost"
                      onConfirm={async () => {
                        try {
                          await newsletterApi.delete(subscriber.id);
                          await refresh();
                        } catch (cause) {
                          toast.error(errorMessage(cause));
                        }
                      }}
                    >
                      <Trash2 className="size-4" />
                    </ConfirmButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Panel>
    </div>
  );
}

export interface CookiesSearch {
  search?: string | undefined;
}

export function CookiesPage({ filters }: { filters: CookiesSearch }) {
  const navigate = useNavigate();
  const stats = useQuery({ queryKey: ["consent-stats"], queryFn: consentsApi.stats });
  const search = (filters.search ?? "").trim().toLowerCase();
  const setFilters = (changes: Partial<CookiesSearch>, options?: { replace?: boolean }) =>
    void navigate({
      to: "/audience/cookies",
      search: applyFilterChange(filters, changes),
      ...(options?.replace ? { replace: true } : {}),
    });
  const visibleVersions = (stats.data?.byVersion ?? []).filter((row) =>
    `version ${row.version}`.toLowerCase().includes(search),
  );
  const fields: FilterField<CookiesSearch>[] = [
    { type: "search", key: "search", label: "Rechercher", placeholder: "Numéro de version…" },
  ];
  return (
    <div className="space-y-6">
      <PageHeader
        title="Consentements aux cookies"
        description="Preuves des choix exprimés dans le bandeau cookies du site. Le texte du bandeau se modifie dans Pages › Paramètres du site."
      />
      {stats.isPending && <Loading />}
      {stats.isError && <ErrorState message={errorMessage(stats.error)} />}
      {stats.data && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatTile label="Choix enregistrés" value={stats.data.total} />
            <StatTile
              label="Acceptent la mesure d’audience"
              value={formatPercent(stats.data.acceptanceRate.analytics)}
            />
            <StatTile
              label="Acceptent les contenus tiers"
              value={formatPercent(stats.data.acceptanceRate.marketing)}
            />
          </div>
          <Panel title="Par version du bandeau">
            <FilterBar fields={fields} values={{ search: filters.search }} onChange={setFilters} />
            {visibleVersions.length === 0 ? (
              <EmptyState title="Aucun résultat" />
            ) : (
              <table className="w-full text-sm">
                <tbody>
                  {visibleVersions.map((row) => (
                    <tr key={row.version} className="border-b border-border last:border-0">
                      <td className="py-2">Version {row.version}</td>
                      <td className="py-2 text-right tabular-nums">{row.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Panel>
        </>
      )}
    </div>
  );
}

// --- Équipe ----------------------------------------------------------------------------------------

const ROLES: Role[] = ["editor", "admin", "super_admin"];

function InviteDialog() {
  const queryClient = useQueryClient();
  const me = useCurrentUser();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<NewTeamUser>({
    email: "",
    firstName: "",
    lastName: "",
    phone: "+222 ",
    role: "editor",
  });
  const invite = useMutation({
    mutationFn: () => usersApi.create(user),
    onSuccess: () => {
      toast.success("Compte créé : un lien d’activation a été envoyé par e-mail.");
      setOpen(false);
      setUser({ email: "", firstName: "", lastName: "", phone: "+222 ", role: "editor" });
      void queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (cause) => toast.error(errorMessage(cause)),
  });
  const field = (key: keyof NewTeamUser, label: string, type = "text") => (
    <div className="space-y-2">
      <Label htmlFor={`invite-${key}`}>{label}</Label>
      <Input
        id={`invite-${key}`}
        type={type}
        required
        value={user[key]}
        onChange={(event) => setUser({ ...user, [key]: event.target.value })}
      />
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-brand-accent text-white hover:bg-brand-accent/90">
          <Plus className="size-4" /> Inviter un membre
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Inviter un membre de l’équipe</DialogTitle>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            invite.mutate();
          }}
        >
          {field("email", "E-mail (@simplon.co)", "email")}
          <div className="grid gap-4 sm:grid-cols-2">
            {field("firstName", "Prénom")}
            {field("lastName", "Nom")}
          </div>
          {field("phone", "Téléphone", "tel")}
          <div className="space-y-2">
            <Label htmlFor="invite-role">Rôle</Label>
            <select
              id="invite-role"
              value={user.role}
              onChange={(event) => setUser({ ...user, role: event.target.value as Role })}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              {ROLES.filter((role) => role !== "super_admin" || me.role === "super_admin").map(
                (role) => (
                  <option key={role} value={role}>
                    {ROLE_LABELS[role]}
                  </option>
                ),
              )}
            </select>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={invite.isPending}>
              <Send className="size-4" /> Envoyer l’invitation
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function UserRow({ user }: { user: TeamUser }) {
  const queryClient = useQueryClient();
  const me = useCurrentUser();
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["users"] });
  const manageable = me.role === "super_admin" || user.role !== "super_admin";
  const self = me.id === user.id;

  const run = async (action: () => Promise<unknown>, success: string) => {
    try {
      await action();
      toast.success(success);
      await refresh();
    } catch (cause) {
      toast.error(errorMessage(cause));
    }
  };

  return (
    <tr className="border-b border-border last:border-0">
      <td className="py-3 pr-4">
        <p className="font-semibold">{displayName(user)}</p>
        <p className="text-xs text-muted-foreground">{user.email}</p>
      </td>
      <td className="py-3 pr-4">
        <select
          value={user.role}
          disabled={!manageable || self}
          aria-label={`Rôle de ${displayName(user)}`}
          onChange={(event) =>
            void run(
              () => usersApi.update(user.id, { role: event.target.value as Role }),
              "Rôle modifié.",
            )
          }
          className="h-9 rounded-md border border-input bg-background px-2 text-sm"
        >
          {ROLES.filter(
            (role) =>
              role !== "super_admin" || me.role === "super_admin" || user.role === "super_admin",
          ).map((role) => (
            <option key={role} value={role}>
              {ROLE_LABELS[role]}
            </option>
          ))}
        </select>
      </td>
      <td className="py-3 pr-4">
        {user.activatedAt ? (
          <Switch
            checked={user.isActive}
            disabled={!manageable || self}
            aria-label={`Accès de ${displayName(user)}`}
            onCheckedChange={(checked) =>
              void run(
                () => usersApi.update(user.id, { isActive: checked }),
                checked ? "Accès rétabli." : "Accès suspendu.",
              )
            }
          />
        ) : (
          <Badge tone="pending">Invitation envoyée</Badge>
        )}
      </td>
      <td className="py-3 text-right">
        <div className="flex justify-end gap-1">
          {!user.activatedAt && manageable && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() =>
                void run(() => usersApi.resendInvitation(user.id), "Nouveau lien envoyé.")
              }
            >
              <Send className="size-4" /> Relancer
            </Button>
          )}
          {manageable && !self && (
            <ConfirmButton
              title={`Supprimer le compte de ${displayName(user)} ?`}
              description="Le compte et ses sessions sont supprimés. Ses contenus restent publiés."
              size="icon"
              variant="ghost"
              onConfirm={() => run(() => usersApi.delete(user.id), "Compte supprimé.")}
            >
              <Trash2 className="size-4" />
            </ConfirmButton>
          )}
        </div>
      </td>
    </tr>
  );
}

export interface TeamSearch {
  search?: string | undefined;
}

export function TeamPage({ filters }: { filters: TeamSearch }) {
  const navigate = useNavigate();
  const users = useQuery({ queryKey: ["users"], queryFn: usersApi.list });
  const search = (filters.search ?? "").trim().toLowerCase();
  const setFilters = (changes: Partial<TeamSearch>, options?: { replace?: boolean }) =>
    void navigate({
      to: "/equipe",
      search: applyFilterChange(filters, changes),
      ...(options?.replace ? { replace: true } : {}),
    });
  const visible = (users.data ?? []).filter((user) =>
    `${displayName(user)} ${user.email} ${ROLE_LABELS[user.role]}`.toLowerCase().includes(search),
  );
  const fields: FilterField<TeamSearch>[] = [
    { type: "search", key: "search", label: "Rechercher", placeholder: "Nom, e-mail, rôle…" },
  ];
  return (
    <div className="space-y-6">
      <PageHeader
        title="Équipe"
        description="Comptes du back-office. Super administrateur : tout ; administrateur : tout sauf les comptes super administrateur ; éditeur : contenus du site."
        actions={<InviteDialog />}
      />
      <Panel>
        <FilterBar fields={fields} values={{ search: filters.search }} onChange={setFilters} />
        {users.isPending && <Loading />}
        {users.isError && <ErrorState message={errorMessage(users.error)} />}
        {users.data && visible.length === 0 && <EmptyState title="Aucun résultat" />}
        {visible.length > 0 && (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th className="py-2 font-medium">Membre</th>
                <th className="py-2 font-medium">Rôle</th>
                <th className="py-2 font-medium">Accès</th>
                <th className="py-2" />
              </tr>
            </thead>
            <tbody>
              {visible.map((user) => (
                <UserRow key={user.id} user={user} />
              ))}
            </tbody>
          </table>
        )}
      </Panel>
    </div>
  );
}

// --- Journal d'activité ------------------------------------------------------------------------

export interface ActivitySearch {
  action?: string | undefined;
  page?: number | undefined;
}

export function ActivityPage({ filters }: { filters: ActivitySearch }) {
  const navigate = useNavigate();
  const page = filters.page ?? 1;
  const query = { action: filters.action, offset: (page - 1) * PAGE_SIZE };
  const entries = useQuery({
    queryKey: ["activity", query],
    queryFn: () => activityApi.list(query),
    placeholderData: keepPreviousData,
  });
  const setFilters = useCallback(
    (changes: Partial<ActivitySearch>, options?: { replace?: boolean }) =>
      void navigate({
        to: "/journal",
        search: applyFilterChange(filters, changes),
        ...(options?.replace ? { replace: true } : {}),
      }),
    [filters, navigate],
  );

  const totalPages = entries.data ? Math.max(1, Math.ceil(entries.data.total / PAGE_SIZE)) : 1;
  const currentPage = Math.min(page, totalPages);

  useEffect(() => {
    if (!entries.data || entries.isPlaceholderData) return;
    if (page !== currentPage) {
      setFilters({ page: currentPage }, { replace: true });
    }
  }, [currentPage, entries.data, entries.isPlaceholderData, page, setFilters]);
  const fields: FilterField<ActivitySearch>[] = [
    {
      type: "select",
      key: "action",
      label: "Filtrer par action",
      allLabel: "Toutes les actions",
      options: Object.entries(ACTIVITY_ACTIONS).map(([value, label]) => ({ value, label })),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Journal d’activité"
        description="Qui a fait quoi, et quand : modifications des contenus, connexions et déconnexions."
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => download(activityApi.exportPath("xlsx", query), "journal.xlsx")}
            >
              <Download className="size-4" /> Excel
            </Button>
            <Button
              variant="outline"
              onClick={() => download(activityApi.exportPath("csv", query), "journal.csv")}
            >
              <Download className="size-4" /> CSV
            </Button>
          </>
        }
      />
      <Panel>
        <FilterBar fields={fields} values={{ action: filters.action }} onChange={setFilters} />
        {entries.isPending && <Loading />}
        {entries.isError && <ErrorState message={errorMessage(entries.error)} />}
        {entries.data && (
          <>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="py-2 font-medium">Date</th>
                  <th className="py-2 font-medium">Auteur</th>
                  <th className="py-2 font-medium">Action</th>
                  <th className="py-2 font-medium">Élément</th>
                </tr>
              </thead>
              <tbody>
                {entries.data.items.map((entry) => (
                  <tr key={entry.id} className="border-b border-border last:border-0">
                    <td className="whitespace-nowrap py-2 pr-4 text-muted-foreground">
                      {formatDateTime(entry.createdAt)}
                    </td>
                    <td className="py-2 pr-4">{entry.actorName}</td>
                    <td className="py-2 pr-4">
                      <Badge>{ACTIVITY_ACTIONS[entry.action] ?? entry.action}</Badge>
                    </td>
                    <td className="py-2">
                      {entry.entityLabel}
                      {entry.ipAddress && (
                        <span className="ml-2 text-xs text-muted-foreground">
                          ({entry.ipAddress})
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={(next) => setFilters({ page: next })}
            />
          </>
        )}
      </Panel>
    </div>
  );
}

// --- Profil ------------------------------------------------------------------------------------------

export function ProfilePage() {
  const queryClient = useQueryClient();
  const profile = useQuery({ queryKey: ["profile"], queryFn: profileApi.get });
  const [values, setValues] = useState({ firstName: "", lastName: "", phone: "", photo: "" });
  const [passwords, setPasswords] = useState({ current: "", next: "" });

  useEffect(() => {
    if (profile.data) {
      setValues({
        firstName: profile.data.firstName,
        lastName: profile.data.lastName,
        phone: profile.data.phone,
        photo: profile.data.photo ?? "",
      });
    }
  }, [profile.data]);

  const save = useMutation({
    mutationFn: () => profileApi.update({ ...values, photo: values.photo || null }),
    onSuccess: () => {
      toast.success("Profil enregistré.");
      void queryClient.invalidateQueries({ queryKey: ["session"] });
      void queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
    onError: (cause) => toast.error(errorMessage(cause)),
  });

  async function changePassword(event: FormEvent) {
    event.preventDefault();
    if (!isValidPassword(passwords.next)) {
      toast.error(`Le mot de passe doit contenir ${PASSWORD_RULE}.`);
      return;
    }
    try {
      await profileApi.changePassword(passwords.current, passwords.next);
      setPasswords({ current: "", next: "" });
      toast.success("Mot de passe modifié. Vos autres sessions ont été fermées.");
    } catch (cause) {
      toast.error(errorMessage(cause));
    }
  }

  if (profile.isPending) return <Loading />;
  if (profile.isError) return <ErrorState message={errorMessage(profile.error)} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mon profil"
        description={`${profile.data.email} · ${ROLE_LABELS[profile.data.role]}`}
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Informations">
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              save.mutate();
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              {(["firstName", "lastName"] as const).map((key) => (
                <div key={key} className="space-y-2">
                  <Label htmlFor={`profile-${key}`}>{key === "firstName" ? "Prénom" : "Nom"}</Label>
                  <Input
                    id={`profile-${key}`}
                    value={values[key]}
                    onChange={(event) => setValues({ ...values, [key]: event.target.value })}
                  />
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <Label htmlFor="profile-phone">Téléphone</Label>
              <Input
                id="profile-phone"
                type="tel"
                value={values.phone}
                onChange={(event) => setValues({ ...values, phone: event.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="profile-photo">Photo</Label>
              <MediaInput
                id="profile-photo"
                kind="images"
                value={values.photo}
                onChange={(photo) => setValues({ ...values, photo })}
              />
            </div>
            <Button type="submit" disabled={save.isPending}>
              <Save className="size-4" /> Enregistrer
            </Button>
          </form>
        </Panel>
        <Panel title="Mot de passe">
          <form className="space-y-4" onSubmit={(event) => void changePassword(event)}>
            <div className="space-y-2">
              <Label htmlFor="current-password">Mot de passe actuel</Label>
              <Input
                id="current-password"
                type="password"
                autoComplete="current-password"
                required
                value={passwords.current}
                onChange={(event) => setPasswords({ ...passwords, current: event.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-password">Nouveau mot de passe</Label>
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                required
                value={passwords.next}
                onChange={(event) => setPasswords({ ...passwords, next: event.target.value })}
              />
              <p className="text-xs text-muted-foreground">{PASSWORD_RULE}.</p>
            </div>
            <Button type="submit">Changer le mot de passe</Button>
          </form>
        </Panel>
      </div>
    </div>
  );
}
