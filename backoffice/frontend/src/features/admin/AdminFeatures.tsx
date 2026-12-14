import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, Mail, Plus, Save, Send, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { FilterBar, type FilterField } from "@/components/shared/filter-bar";

import { MediaInput } from "@/components/forms/inputs";
import { PasswordStrength } from "@/components/forms/PasswordStrength";
import {
  Badge,
  ConfirmButton,
  EmptyState,
  ErrorState,
  FieldError,
  Loading,
  PageHeader,
  Panel,
  StatTile,
} from "@/components/shared/ui-kit";
import { useFieldErrors } from "@/lib/api/use-field-errors";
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
import { apiFieldErrors, downloadFile, errorMessage } from "@/lib/api/client";
import {
  activityApi,
  newsletterApi,
  profileApi,
  usersApi,
  type NewTeamUser,
} from "@/lib/api/endpoints";
import type { ActivityEntry, Role, Subscriber, TeamUser } from "@/lib/api/types";
import { useFilterNavigation } from "@/lib/filters";
import { formatDate, formatDateTime, formatPercent } from "@/lib/format";
import { queryKeys } from "@/lib/query-keys";
import {
  activityListQuery,
  consentStatsQuery,
  newsletterSubscribersQuery,
  profileQuery,
  usersQuery,
} from "@/lib/queries";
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
  const subscribers = useQuery(newsletterSubscribersQuery());
  const search = (filters.search ?? "").trim().toLowerCase();
  const setFilters = useFilterNavigation("/audience/newsletter", filters);
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.newsletter.subscribers() }),
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.current() }),
    ]);
  const toggleSubscriber = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      newsletterApi.update(id, isActive),
    onMutate: async ({ id, isActive }) => {
      const queryKey = newsletterSubscribersQuery().queryKey;
      await queryClient.cancelQueries({ queryKey });
      const previousSubscribers = queryClient.getQueryData<Subscriber[]>(queryKey);
      if (previousSubscribers) {
        queryClient.setQueryData<Subscriber[]>(
          queryKey,
          previousSubscribers.map((subscriber) =>
            subscriber.id === id ? { ...subscriber, isActive } : subscriber,
          ),
        );
      }
      return { previousSubscribers };
    },
    onError: (cause, _variables, context) => {
      if (context?.previousSubscribers) {
        queryClient.setQueryData(
          newsletterSubscribersQuery().queryKey,
          context.previousSubscribers,
        );
      }
      toast.error(errorMessage(cause));
    },
    onSettled: () => {
      void refresh();
    },
  });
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
  const columns: DataTableColumn<Subscriber>[] = [
    {
      key: "email",
      header: "E-mail",
      cell: (subscriber) => <span className="font-medium">{subscriber.email}</span>,
      sortValue: (subscriber) => subscriber.email,
    },
    {
      key: "source",
      header: "Origine",
      cell: (subscriber) => <span className="text-muted-foreground">{subscriber.source}</span>,
      sortValue: (subscriber) => subscriber.source,
    },
    {
      key: "createdAt",
      header: "Inscription",
      cell: (subscriber) => (
        <span className="text-muted-foreground">{formatDate(subscriber.createdAt)}</span>
      ),
      sortValue: (subscriber) => subscriber.createdAt,
    },
    {
      key: "isActive",
      header: "Abonné",
      cell: (subscriber) => (
        <Switch
          checked={subscriber.isActive}
          aria-label={`Abonnement de ${subscriber.email}`}
          onCheckedChange={(checked) =>
            toggleSubscriber.mutate({ id: subscriber.id, isActive: checked })
          }
        />
      ),
      sortValue: (subscriber) => (subscriber.isActive ? 1 : 0),
    },
    {
      key: "actions",
      header: "",
      cell: (subscriber) => (
        <div className="flex justify-end">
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
        </div>
      ),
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
          <DataTable<Subscriber>
            columns={columns}
            data={visible}
            getRowId={(subscriber) => subscriber.id}
            caption="Abonnés à la newsletter"
          />
        )}
      </Panel>
    </div>
  );
}

export interface CookiesSearch {
  search?: string | undefined;
}

export function CookiesPage({ filters }: { filters: CookiesSearch }) {
  const stats = useQuery(consentStatsQuery());
  const search = (filters.search ?? "").trim().toLowerCase();
  const setFilters = useFilterNavigation("/audience/cookies", filters);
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
  const inviteErrors = useFieldErrors("invite");
  const [user, setUser] = useState<NewTeamUser>({
    email: "",
    firstName: "",
    lastName: "",
    phone: "+222 ",
    role: "editor",
  });
  const invite = useMutation({
    mutationFn: () => usersApi.create(user),
    onMutate: () => inviteErrors.reset(),
    onSuccess: () => {
      toast.success("Compte créé : un lien d’activation a été envoyé par e-mail.");
      setOpen(false);
      setUser({ email: "", firstName: "", lastName: "", phone: "+222 ", role: "editor" });
      void queryClient.invalidateQueries({ queryKey: queryKeys.users.all() });
    },
    onError: (cause) => {
      inviteErrors.fromError(cause);
      toast.error(errorMessage(cause));
    },
  });
  const field = (key: keyof NewTeamUser, label: string, type = "text") => (
    <div className="space-y-2">
      <Label
        htmlFor={`invite-${key}`}
        className={inviteErrors.errors[key] ? "text-destructive" : undefined}
      >
        {label}
      </Label>
      <Input
        id={`invite-${key}`}
        type={type}
        required
        value={user[key]}
        onChange={(event) => {
          setUser({ ...user, [key]: event.target.value });
          inviteErrors.clear(key);
        }}
        {...inviteErrors.props(key)}
        className={inviteErrors.errors[key] ? "border-destructive" : undefined}
      />
      <FieldError id={inviteErrors.errorId(key)} message={inviteErrors.errors[key]} />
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
            <Label
              htmlFor="invite-role"
              className={inviteErrors.errors["role"] ? "text-destructive" : undefined}
            >
              Rôle
            </Label>
            <select
              id="invite-role"
              value={user.role}
              onChange={(event) => {
                setUser({ ...user, role: event.target.value as Role });
                inviteErrors.clear("role");
              }}
              {...inviteErrors.props("role")}
              className={`h-10 w-full rounded-md border bg-background px-3 text-sm ${inviteErrors.errors["role"] ? "border-destructive" : "border-input"}`}
            >
              {ROLES.filter((role) => role !== "super_admin" || me.role === "super_admin").map(
                (role) => (
                  <option key={role} value={role}>
                    {ROLE_LABELS[role]}
                  </option>
                ),
              )}
            </select>
            <FieldError id={inviteErrors.errorId("role")} message={inviteErrors.errors["role"]} />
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

function useTeamUserActions(user: TeamUser) {
  const queryClient = useQueryClient();
  const me = useCurrentUser();
  const refresh = () => queryClient.invalidateQueries({ queryKey: queryKeys.users.all() });
  const manageable = me.role === "super_admin" || user.role !== "super_admin";
  const self = me.id === user.id;

  const run = async (
    action: () => Promise<unknown>,
    success: string,
    optimisticUser?: TeamUser,
  ) => {
    const queryKey = usersQuery().queryKey;
    await queryClient.cancelQueries({ queryKey });
    const previousUsers = queryClient.getQueryData<TeamUser[]>(queryKey);
    if (optimisticUser && previousUsers) {
      queryClient.setQueryData<TeamUser[]>(
        queryKey,
        previousUsers.map((currentUser) =>
          currentUser.id === optimisticUser.id ? optimisticUser : currentUser,
        ),
      );
    }

    try {
      await action();
      toast.success(success);
      await refresh();
    } catch (cause) {
      if (previousUsers) queryClient.setQueryData(queryKey, previousUsers);
      toast.error(errorMessage(cause));
    }
  };

  return { manageable, me, run, self };
}

function TeamRoleCell({ user }: { user: TeamUser }) {
  const { manageable, me, run, self } = useTeamUserActions(user);
  return (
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
  );
}

function TeamAccessCell({ user }: { user: TeamUser }) {
  const { manageable, run, self } = useTeamUserActions(user);
  return user.activatedAt ? (
    <Switch
      checked={user.isActive}
      disabled={!manageable || self}
      aria-label={`Accès de ${displayName(user)}`}
      onCheckedChange={(checked) =>
        void run(
          () => usersApi.update(user.id, { isActive: checked }),
          checked ? "Accès rétabli." : "Accès suspendu.",
          { ...user, isActive: checked },
        )
      }
    />
  ) : (
    <Badge tone="pending">Invitation envoyée</Badge>
  );
}

function TeamActionsCell({ user }: { user: TeamUser }) {
  const { manageable, run, self } = useTeamUserActions(user);
  return (
    <div className="flex justify-end gap-1">
      {!user.activatedAt && manageable && (
        <Button
          size="sm"
          variant="ghost"
          onClick={() => void run(() => usersApi.resendInvitation(user.id), "Nouveau lien envoyé.")}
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
  );
}

export interface TeamSearch {
  search?: string | undefined;
}

export function TeamPage({ filters }: { filters: TeamSearch }) {
  const users = useQuery(usersQuery());
  const search = (filters.search ?? "").trim().toLowerCase();
  const setFilters = useFilterNavigation("/equipe", filters);
  const visible = (users.data ?? []).filter((user) =>
    `${displayName(user)} ${user.email} ${ROLE_LABELS[user.role]}`.toLowerCase().includes(search),
  );
  const fields: FilterField<TeamSearch>[] = [
    { type: "search", key: "search", label: "Rechercher", placeholder: "Nom, e-mail, rôle…" },
  ];
  const columns: DataTableColumn<TeamUser>[] = [
    {
      key: "member",
      header: "Membre",
      cell: (user) => (
        <>
          <p className="font-semibold">{displayName(user)}</p>
          <p className="text-xs text-muted-foreground">{user.email}</p>
        </>
      ),
      sortValue: (user) => displayName(user),
    },
    {
      key: "role",
      header: "Rôle",
      cell: (user) => <TeamRoleCell user={user} />,
      sortValue: (user) => ROLE_LABELS[user.role],
    },
    {
      key: "access",
      header: "Accès",
      cell: (user) => <TeamAccessCell user={user} />,
    },
    {
      key: "actions",
      header: "",
      cell: (user) => <TeamActionsCell user={user} />,
    },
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
          <DataTable<TeamUser>
            columns={columns}
            data={visible}
            getRowId={(user) => user.id}
            caption="Équipe"
          />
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
  const page = filters.page ?? 1;
  const query = { action: filters.action, offset: (page - 1) * PAGE_SIZE };
  const entries = useQuery({
    ...activityListQuery(query),
    placeholderData: keepPreviousData,
  });
  const setFilters = useFilterNavigation("/journal", filters);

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
  const columns: DataTableColumn<ActivityEntry>[] = [
    {
      key: "date",
      header: "Date",
      cell: (entry) => (
        <span className="whitespace-nowrap text-muted-foreground">
          {formatDateTime(entry.createdAt)}
        </span>
      ),
    },
    { key: "actor", header: "Auteur", cell: (entry) => entry.actorName },
    {
      key: "action",
      header: "Action",
      cell: (entry) => <Badge>{ACTIVITY_ACTIONS[entry.action] ?? entry.action}</Badge>,
    },
    {
      key: "entity",
      header: "Élément",
      cell: (entry) => (
        <>
          {entry.entityLabel}
          {entry.ipAddress && (
            <span className="ml-2 text-xs text-muted-foreground">({entry.ipAddress})</span>
          )}
        </>
      ),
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
          <DataTable<ActivityEntry>
            columns={columns}
            data={entries.data.items}
            getRowId={(entry) => entry.id}
            caption="Journal d’activité"
            emptyState="Aucun résultat"
            pagination={{
              currentPage,
              totalPages,
              onPageChange: (next) => setFilters({ page: next }),
            }}
          />
        )}
      </Panel>
    </div>
  );
}

// --- Profil ------------------------------------------------------------------------------------------

export function ProfilePage() {
  const queryClient = useQueryClient();
  const profile = useQuery(profileQuery());
  const [values, setValues] = useState({ firstName: "", lastName: "", phone: "", photo: "" });
  const [passwords, setPasswords] = useState({ current: "", next: "" });
  const profileErrors = useFieldErrors("profile");
  const passwordErrors = useFieldErrors();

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
    onMutate: () => profileErrors.reset(),
    onSuccess: () => {
      toast.success("Profil enregistré.");
      void queryClient.invalidateQueries({ queryKey: queryKeys.session.current() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.profile.current() });
    },
    onError: (cause) => {
      profileErrors.fromError(cause);
      toast.error(errorMessage(cause));
    },
  });

  async function changePassword(event: FormEvent) {
    event.preventDefault();
    passwordErrors.reset();
    if (!isValidPassword(passwords.next)) {
      passwordErrors.replace({
        "new-password": `Le mot de passe doit contenir ${PASSWORD_RULE}.`,
      });
      return;
    }
    try {
      await profileApi.changePassword(passwords.current, passwords.next);
      setPasswords({ current: "", next: "" });
      // La session a été rouverte par l'API : relire son expiration pour le compte à rebours.
      void queryClient.invalidateQueries({ queryKey: queryKeys.session.current() });
      toast.success("Mot de passe modifié. Vos autres sessions ont été fermées.");
    } catch (cause) {
      const errors = apiFieldErrors(cause);
      passwordErrors.replace({
        ...(errors["currentPassword"] ? { "current-password": errors["currentPassword"] } : {}),
        ...(errors["newPassword"] ? { "new-password": errors["newPassword"] } : {}),
      });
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
                  <Label
                    htmlFor={`profile-${key}`}
                    className={profileErrors.errors[key] ? "text-destructive" : undefined}
                  >
                    {key === "firstName" ? "Prénom" : "Nom"}
                  </Label>
                  <Input
                    id={`profile-${key}`}
                    value={values[key]}
                    onChange={(event) => {
                      setValues({ ...values, [key]: event.target.value });
                      profileErrors.clear(key);
                    }}
                    {...profileErrors.props(key)}
                    className={profileErrors.errors[key] ? "border-destructive" : undefined}
                  />
                  <FieldError id={profileErrors.errorId(key)} message={profileErrors.errors[key]} />
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="profile-phone"
                className={profileErrors.errors["phone"] ? "text-destructive" : undefined}
              >
                Téléphone
              </Label>
              <Input
                id="profile-phone"
                type="tel"
                value={values.phone}
                onChange={(event) => {
                  setValues({ ...values, phone: event.target.value });
                  profileErrors.clear("phone");
                }}
                {...profileErrors.props("phone")}
                className={profileErrors.errors["phone"] ? "border-destructive" : undefined}
              />
              <FieldError
                id={profileErrors.errorId("phone")}
                message={profileErrors.errors["phone"]}
              />
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="profile-photo"
                className={profileErrors.errors["photo"] ? "text-destructive" : undefined}
              >
                Photo
              </Label>
              <div
                className={
                  profileErrors.errors["photo"]
                    ? "rounded-xl ring-2 ring-destructive ring-offset-2"
                    : undefined
                }
              >
                <MediaInput
                  id="profile-photo"
                  kind="images"
                  value={values.photo}
                  invalid={Boolean(profileErrors.errors["photo"])}
                  describedBy={
                    profileErrors.errors["photo"] ? profileErrors.errorId("photo") : undefined
                  }
                  onChange={(photo) => {
                    setValues({ ...values, photo });
                    profileErrors.clear("photo");
                  }}
                />
              </div>
              <FieldError
                id={profileErrors.errorId("photo")}
                message={profileErrors.errors["photo"]}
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
              <Label
                htmlFor="current-password"
                className={
                  passwordErrors.errors["current-password"] ? "text-destructive" : undefined
                }
              >
                Mot de passe actuel
              </Label>
              <Input
                id="current-password"
                type="password"
                autoComplete="current-password"
                required
                value={passwords.current}
                onChange={(event) => {
                  setPasswords({ ...passwords, current: event.target.value });
                  passwordErrors.clear("current-password");
                }}
                {...passwordErrors.props("current-password")}
                className={
                  passwordErrors.errors["current-password"] ? "border-destructive" : undefined
                }
              />
              <FieldError
                id={passwordErrors.errorId("current-password")}
                message={passwordErrors.errors["current-password"]}
              />
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="new-password"
                className={passwordErrors.errors["new-password"] ? "text-destructive" : undefined}
              >
                Nouveau mot de passe
              </Label>
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                required
                value={passwords.next}
                onChange={(event) => {
                  setPasswords({ ...passwords, next: event.target.value });
                  passwordErrors.clear("new-password");
                }}
                {...passwordErrors.props("new-password")}
                aria-describedby={
                  [
                    passwordErrors.errors["new-password"]
                      ? passwordErrors.errorId("new-password")
                      : undefined,
                    "new-password-strength",
                  ]
                    .filter(Boolean)
                    .join(" ") || undefined
                }
                className={passwordErrors.errors["new-password"] ? "border-destructive" : undefined}
              />
              <PasswordStrength id="new-password-strength" password={passwords.next} />
              <FieldError
                id={passwordErrors.errorId("new-password")}
                message={passwordErrors.errors["new-password"]}
              />
            </div>
            <Button type="submit">Changer le mot de passe</Button>
          </form>
        </Panel>
      </div>
    </div>
  );
}
