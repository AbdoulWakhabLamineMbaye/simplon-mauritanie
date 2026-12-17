import {
  BarChart3,
  Cookie,
  FileText,
  History,
  Inbox,
  LayoutDashboard,
  Mail,
  Tags,
  UserCircle,
  Users,
  type LucideIcon,
} from "lucide-react";

import type { Permission } from "@/lib/api/types";
import { COLLECTIONS } from "@/lib/collections";

export interface NavItem {
  to: string;
  label: string;
  Icon: LucideIcon;
  /** Masqué si l'utilisateur n'a pas cette permission (le serveur refuse de toute façon). */
  permission?: Permission;
  /** Pastille du nombre de demandes non lues dans la coquille (boîte de réception uniquement). */
  showUnreadBadge?: boolean;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

/** Menu du back-office, organisé comme celui de Simplon Sénégal : pages du site, contenus, demandes, réglages. */
export const NAVIGATION: NavGroup[] = [
  {
    label: "Pilotage",
    items: [{ to: "/", label: "Tableau de bord", Icon: LayoutDashboard }],
  },
  {
    label: "Site vitrine",
    items: [
      { to: "/pages", label: "Pages et sections", Icon: FileText, permission: "content.edit" },
      ...COLLECTIONS.filter((collection) => collection.key !== "promotions").map((collection) => ({
        to: `/contenus/${collection.key}`,
        label: collection.label,
        Icon: collection.Icon,
        permission: collection.editPermission,
      })),
      {
        to: "/categories",
        label: "Catégories de formations",
        Icon: Tags,
        permission: "content.edit",
      },
    ],
  },
  {
    label: "Demandes reçues",
    items: [
      {
        to: "/demandes",
        label: "Boîte de réception",
        Icon: Inbox,
        permission: "inbox.manage",
        showUnreadBadge: true,
      },
      {
        to: "/demandes/statistiques",
        label: "Statistiques",
        Icon: BarChart3,
        permission: "inbox.manage",
      },
    ],
  },
  {
    label: "Audience",
    items: [
      {
        to: "/audience/newsletter",
        label: "Abonnés newsletter",
        Icon: Mail,
        permission: "audience.manage",
      },
      {
        to: "/audience/cookies",
        label: "Consentements cookies",
        Icon: Cookie,
        permission: "audience.manage",
      },
      {
        to: "/contenus/promotions",
        label: "Pop-up et diaporama",
        Icon: COLLECTIONS.find((collection) => collection.key === "promotions")!.Icon,
        permission: "settings.manage",
      },
    ],
  },
  {
    label: "Administration",
    items: [
      { to: "/equipe", label: "Équipe", Icon: Users, permission: "users.manage" },
      { to: "/journal", label: "Journal d’activité", Icon: History, permission: "audit.read" },
      { to: "/profil", label: "Mon profil", Icon: UserCircle },
    ],
  },
];
