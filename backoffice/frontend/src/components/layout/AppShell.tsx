import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Bell,
  ChevronsLeft,
  ChevronsRight,
  ExternalLink,
  LogOut,
  Menu,
  Moon,
  Sun,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { SessionExpiryWarning } from "@/components/layout/SessionExpiryWarning";
import { SkipLink } from "@/components/layout/SkipLink";
import { authApi, notificationsApi } from "@/lib/api/endpoints";
import { formatRelative, SITE_URL } from "@/lib/format";
import { NAVIGATION } from "@/lib/navigation";
import { queryKeys } from "@/lib/query-keys";
import { notificationsQuery, unreadSubmissionsQuery } from "@/lib/queries";
import { storeSidebarCollapsed, storedSidebarCollapsed } from "@/lib/sidebar";
import { displayName, hasPermission, ROLE_LABELS, useCurrentUser } from "@/lib/session";
import { applyTheme, currentTheme, type Theme } from "@/lib/theme";
import { cn } from "@/lib/utils";

function Brand({ collapsed = false }: { collapsed?: boolean }) {
  if (collapsed) {
    return (
      <span className="font-heading text-xl font-extrabold leading-none text-white">
        s<span className="text-brand-accent">.</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-baseline gap-1.5 font-heading leading-none">
      <span className="text-xl font-extrabold text-white">
        simplon<span className="text-brand-accent">.</span>
      </span>
      <span className="text-sm font-semibold text-brand-green">Mauritanie</span>
    </span>
  );
}

function SidebarNav({
  onNavigate,
  collapsed = false,
}: {
  onNavigate?: () => void;
  /** Mode icônes (grand écran uniquement) : libellés masqués visuellement mais gardés pour les lecteurs d'écran et en infobulle. */
  collapsed?: boolean;
}) {
  const user = useCurrentUser();
  // Sans `inbox.manage`, l'entrée est masquée et l'API refuserait le compteur : pas d'appel.
  const unreadSubmissions = useQuery(unreadSubmissionsQuery(hasPermission(user, "inbox.manage")));
  const unreadCount = unreadSubmissions.data?.unread ?? 0;
  return (
    <nav aria-label="Menu du back-office" className="space-y-6">
      {NAVIGATION.map((group) => {
        const items = group.items.filter(
          (item) => !item.permission || hasPermission(user, item.permission),
        );
        if (items.length === 0) return null;
        return (
          <div key={group.label}>
            {collapsed ? (
              <p className="sr-only">{group.label}</p>
            ) : (
              <p className="px-3 text-xs font-bold uppercase tracking-wider text-white/45">
                {group.label}
              </p>
            )}
            <ul className="mt-2 space-y-1">
              {items.map(({ to, label, Icon, showUnreadBadge }) => {
                const badge = showUnreadBadge ? unreadCount : 0;
                return (
                  <li key={to}>
                    {(() => {
                      const link = (
                        <Link
                          to={to}
                          onClick={onNavigate}
                          activeOptions={{ exact: to === "/" }}
                          aria-label={
                            badge > 0 ? `${label}, ${badge} demande(s) non lue(s)` : undefined
                          }
                          className={cn(
                            "relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-white/75 transition hover:bg-white/10 hover:text-white data-[status=active]:bg-brand-green/20 data-[status=active]:text-brand-green",
                            collapsed && "justify-center px-2",
                          )}
                        >
                          <Icon
                            aria-hidden="true"
                            className={cn("shrink-0", collapsed ? "size-5" : "size-4")}
                          />
                          <span className={collapsed ? "sr-only" : "min-w-0 flex-1 truncate"}>
                            {label}
                          </span>
                          {badge > 0 && (
                            <span
                              aria-hidden="true"
                              className={cn(
                                "flex items-center justify-center rounded-full bg-brand-accent font-bold text-white tabular-nums",
                                collapsed
                                  ? "absolute right-1 top-1 min-w-5 px-1 text-[10px] leading-4"
                                  : "ml-auto min-w-6 px-1.5 text-[11px] leading-5",
                              )}
                            >
                              {badge > 99 ? "99+" : badge}
                            </span>
                          )}
                        </Link>
                      );

                      if (!collapsed) return link;

                      return (
                        <Tooltip>
                          <TooltipTrigger asChild>{link}</TooltipTrigger>
                          <TooltipContent side="right" sideOffset={8}>
                            {label}
                          </TooltipContent>
                        </Tooltip>
                      );
                    })()}
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

function NotificationBell() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { data } = useQuery(notificationsQuery());
  const markAll = useMutation({
    mutationFn: notificationsApi.markAllRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all() }),
  });
  const unread = data?.unreadCount ?? 0;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={unread > 0 ? `${unread} notification(s) non lue(s)` : "Notifications"}
        >
          <Bell className="size-5" />
          {unread > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex min-w-5 items-center justify-center rounded-full bg-brand-accent px-1 text-[10px] font-bold text-white">
              {unread > 99 ? "99+" : unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-96 p-0">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <p className="font-bold">Notifications</p>
          {unread > 0 && (
            <Button variant="ghost" size="sm" onClick={() => markAll.mutate()}>
              Tout marquer comme lu
            </Button>
          )}
        </div>
        <ul className="max-h-96 overflow-y-auto">
          {(data?.notifications ?? []).length === 0 && (
            <li className="p-6 text-center text-sm text-muted-foreground">Aucune notification.</li>
          )}
          {(data?.notifications ?? []).map((notification) => (
            <li key={notification.id}>
              <button
                type="button"
                className={cn(
                  "block w-full px-4 py-3 text-left hover:bg-muted",
                  !notification.readAt && "bg-brand-green/5",
                )}
                onClick={() => {
                  void notificationsApi
                    .markRead(notification.id)
                    .then(() =>
                      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all() }),
                    );
                  if (notification.type === "submission" && notification.entityId) {
                    void navigate({ to: "/demandes/$id", params: { id: notification.entityId } });
                  } else {
                    void navigate({ to: "/audience/newsletter" });
                  }
                }}
              >
                <span className="flex items-center gap-2 text-sm font-semibold">
                  {!notification.readAt && (
                    <span className="size-2 rounded-full bg-brand-accent" aria-label="Non lue" />
                  )}
                  {notification.title}
                </span>
                <span className="mt-0.5 block text-sm text-muted-foreground">
                  {notification.body}
                </span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  {formatRelative(notification.createdAt)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

function ThemeButton() {
  const [theme, setTheme] = useState<Theme>("light");
  useEffect(() => setTheme(currentTheme()), []);
  const next: Theme = theme === "dark" ? "light" : "dark";
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={next === "dark" ? "Thème sombre" : "Thème clair"}
      onClick={() => {
        applyTheme(next);
        setTheme(next);
      }}
    >
      {theme === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}
    </Button>
  );
}

function UserMenu() {
  const user = useCurrentUser();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const initials =
    `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase() ||
    user.email[0]!.toUpperCase();

  async function signOut() {
    await authApi.logout().catch(() => undefined);
    queryClient.clear();
    await navigate({ to: "/connexion" });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-muted"
          aria-label="Menu du compte"
        >
          {user.photo ? (
            <img src={user.photo} alt="" className="size-9 rounded-full object-cover" />
          ) : (
            <span className="grid size-9 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground dark:bg-brand-green dark:text-primary">
              {initials}
            </span>
          )}
          <span className="hidden text-left text-sm md:block">
            <span className="block font-semibold">{displayName(user)}</span>
            <span className="block text-xs text-muted-foreground">{ROLE_LABELS[user.role]}</span>
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="truncate">{user.email}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/profil">Mon profil</Link>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => void signOut()}>
          <LogOut className="size-4" /> Se déconnecter
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Gabarit de l'espace connecté : menu latéral, barre supérieure et contenu de la page. */
export function AppShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  // Repli du menu latéral (grand écran), relu dès le premier rendu puis mémorisé entre les visites.
  const [sidebarCollapsed, setSidebarCollapsed] = useState(storedSidebarCollapsed);
  const user = useCurrentUser();

  function toggleSidebar() {
    const next = !sidebarCollapsed;
    setSidebarCollapsed(next);
    storeSidebarCollapsed(next);
  }

  return (
    <TooltipProvider delayDuration={0}>
      <div className="min-h-screen bg-muted/40 dark:bg-background">
        <SkipLink />
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-30 hidden flex-col overflow-y-auto bg-primary py-6 transition-[width] duration-200 lg:flex dark:bg-sidebar",
            sidebarCollapsed ? "w-20 px-2" : "w-72 px-4",
          )}
        >
          {(() => {
            const brandLink = (
              <Link
                to="/"
                className={cn("mb-8", sidebarCollapsed ? "flex justify-center px-0" : "block px-3")}
                aria-label="Tableau de bord"
              >
                <Brand collapsed={sidebarCollapsed} />
              </Link>
            );

            if (!sidebarCollapsed) return brandLink;

            return (
              <Tooltip>
                <TooltipTrigger asChild>{brandLink}</TooltipTrigger>
                <TooltipContent side="right" sideOffset={8}>
                  Tableau de bord
                </TooltipContent>
              </Tooltip>
            );
          })()}
          <div className="flex-1">
            <SidebarNav collapsed={sidebarCollapsed} />
          </div>
          <div className="mt-6 border-t border-white/10 pt-4">
            {(() => {
              const label = sidebarCollapsed ? "Déplier le menu" : "Replier le menu";
              const button = (
                <button
                  type="button"
                  onClick={toggleSidebar}
                  aria-expanded={!sidebarCollapsed}
                  aria-label={label}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-white/75 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60",
                    sidebarCollapsed && "justify-center px-2",
                  )}
                >
                  {sidebarCollapsed ? (
                    <ChevronsRight aria-hidden="true" className="size-5 shrink-0" />
                  ) : (
                    <ChevronsLeft aria-hidden="true" className="size-5 shrink-0" />
                  )}
                  <span className={sidebarCollapsed ? "sr-only" : undefined}>{label}</span>
                </button>
              );

              // Même arbre, menu replié ou non : React garde le bouton, et le focus avec lui.
              return (
                <Tooltip>
                  <TooltipTrigger asChild>{button}</TooltipTrigger>
                  {sidebarCollapsed && (
                    <TooltipContent side="right" sideOffset={8}>
                      {label}
                    </TooltipContent>
                  )}
                </Tooltip>
              );
            })()}
          </div>
        </aside>
        <div
          className={cn(
            "transition-[padding] duration-200",
            sidebarCollapsed ? "lg:pl-20" : "lg:pl-72",
          )}
        >
          <header className="sticky top-0 z-20 flex h-16 items-center justify-end gap-3 border-b border-border bg-background/95 px-4 backdrop-blur lg:px-8">
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="mr-auto lg:hidden"
                  aria-label="Ouvrir le menu"
                >
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="w-80 overflow-y-auto bg-primary px-4 py-6 text-white"
              >
                <SheetTitle className="mb-8 px-3">
                  <Brand />
                </SheetTitle>
                <SidebarNav onNavigate={() => setMenuOpen(false)} />
              </SheetContent>
            </Sheet>

            <CommandPalette />

            <div className="flex items-center gap-1">
              {SITE_URL && (
                <Button variant="ghost" size="sm" asChild>
                  <a href={SITE_URL} target="_blank" rel="noreferrer">
                    <ExternalLink className="size-4" />
                    <span className="max-sm:sr-only">Voir le site</span>
                  </a>
                </Button>
              )}
              <ThemeButton />
              {hasPermission(user, "inbox.manage") && <NotificationBell />}
              <UserMenu />
            </div>
          </header>

          <SessionExpiryWarning />

          <main
            id="contenu"
            tabIndex={-1}
            className="mx-auto max-w-7xl px-4 py-8 outline-none lg:px-8"
          >
            {children}
          </main>
        </div>
      </div>
    </TooltipProvider>
  );
}
