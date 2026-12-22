import { api, query } from "./client";
import type {
  ActivityEntry,
  ActivityFilters,
  AppNotification,
  AudienceReport,
  ConsentStats,
  ContentItem,
  ContentWriteRequest,
  Dashboard,
  NewTeamUser,
  PageSectionVersion,
  PageSummary,
  Paginated,
  ProfileUpdateRequest,
  PublicationStatus,
  SectionDetail,
  SessionUser,
  Submission,
  SubmissionFilters,
  SubmissionKind,
  SubmissionsMeta,
  SubmissionStats,
  Subscriber,
  TeamUser,
  TeamUserUpdateRequest,
  TrainingCategory,
  TrainingCategoryRequest,
} from "./types";

export type { ActivityFilters, NewTeamUser, SubmissionFilters };

// Un objet par domaine : les écrans n'écrivent jamais d'adresse d'API eux-mêmes.

const id = (value: string) => encodeURIComponent(value);

export const authApi = {
  session: () =>
    api.get<{ user: SessionUser | null; expiresAt: string | null; googleLoginEnabled: boolean }>(
      "/auth/session",
    ),
  login: (email: string, password: string) =>
    api.post<{ user: SessionUser; expiresAt: string }>("/auth/login", { email, password }),
  refreshSession: (password: string) =>
    api.post<{ expiresAt: string }>("/auth/session/refresh", { password }),
  logout: () => api.post<void>("/auth/logout"),
  forgotPassword: (email: string) => api.post<void>("/auth/password/forgot", { email }),
  resetPassword: (token: string, password: string) =>
    api.post<void>("/auth/password/reset", { token, password }),
  resetPasswordInfo: (token: string) =>
    api.get<{ expiresAt: string }>(`/auth/password/reset${query({ token })}`),
  activation: (token: string) =>
    api.get<{ email: string; firstName: string; expiresAt: string }>(
      `/auth/activation${query({ token })}`,
    ),
  activate: (token: string, password: string) =>
    api.post<{ user: SessionUser; expiresAt: string }>("/auth/activate", { token, password }),
};

export const profileApi = {
  get: () => api.get<{ user: TeamUser }>("/me").then(({ user }) => user),
  update: (changes: ProfileUpdateRequest) =>
    api.patch<{ user: TeamUser }>("/me", changes).then(({ user }) => user),
  changePassword: (currentPassword: string, newPassword: string) =>
    api.post<{ expiresAt: string }>("/me/password", { currentPassword, newPassword }),
};

export const dashboardApi = {
  get: () => api.get<Dashboard>("/admin/dashboard"),
  audience: () =>
    api
      .get<{ analytics: AudienceReport | null }>("/admin/dashboard/audience")
      .then(({ analytics }) => analytics),
};

export const pagesApi = {
  list: () => api.get<{ pages: PageSummary[] }>("/admin/pages").then(({ pages }) => pages),
  section: (page: string, key: string) =>
    api.get<{ section: SectionDetail; icons: string[] }>(
      `/admin/pages/${id(page)}/sections/${id(key)}`,
    ),
  save: (page: string, key: string, content: Record<string, unknown>, status: PublicationStatus) =>
    api.put<{ section: SectionDetail }>(`/admin/pages/${id(page)}/sections/${id(key)}`, {
      content,
      status,
    }),
  versions: (page: string, key: string) =>
    api
      .get<{ versions: PageSectionVersion[] }>(
        `/admin/pages/${id(page)}/sections/${id(key)}/versions`,
      )
      .then(({ versions }) => versions),
};

/** Collections publiables : mêmes routes pour toutes (voir lib/collections.ts). */
export const contentApi = {
  list: (path: string, many: string) =>
    api.get<Record<string, ContentItem[]>>(`/admin/${path}`).then((body) => body[many] ?? []),
  get: (path: string, one: string, itemId: string) =>
    api.get<Record<string, ContentItem>>(`/admin/${path}/${id(itemId)}`).then((body) => body[one]!),
  create: (path: string, one: string, values: ContentWriteRequest) =>
    api.post<Record<string, ContentItem>>(`/admin/${path}`, values).then((body) => body[one]!),
  update: (path: string, one: string, itemId: string, values: ContentWriteRequest) =>
    api
      .patch<Record<string, ContentItem>>(`/admin/${path}/${id(itemId)}`, values)
      .then((body) => body[one]!),
  delete: (path: string, itemId: string) => api.delete(`/admin/${path}/${id(itemId)}`),
};

export const categoriesApi = {
  list: () =>
    api
      .get<{ categories: TrainingCategory[] }>("/admin/training-categories")
      .then(({ categories }) => categories),
  create: (values: TrainingCategoryRequest) =>
    api.post<{ category: TrainingCategory }>("/admin/training-categories", values),
  update: (categoryId: string, values: Partial<TrainingCategoryRequest>) =>
    api.patch<{ category: TrainingCategory }>(
      `/admin/training-categories/${id(categoryId)}`,
      values,
    ),
  delete: (categoryId: string) => api.delete(`/admin/training-categories/${id(categoryId)}`),
};

export const submissionsApi = {
  meta: () => api.get<SubmissionsMeta>("/admin/submissions/meta"),
  list: (filters: SubmissionFilters) =>
    api.get<Paginated<Submission>>(`/admin/submissions${query({ pageSize: 25, ...filters })}`),
  get: (submissionId: string) =>
    api
      .get<{ submission: Submission }>(`/admin/submissions/${id(submissionId)}`)
      .then((body) => body.submission),
  update: (submissionId: string, changes: { status?: string; notes?: string }) =>
    api
      .patch<{ submission: Submission }>(`/admin/submissions/${id(submissionId)}`, changes)
      .then((body) => body.submission),
  trash: (ids: string[]) => api.post<{ trashed: number }>("/admin/submissions/trash", { ids }),
  restore: (submissionId: string) =>
    api.post<{ submission: Submission }>(`/admin/submissions/${id(submissionId)}/restore`),
  delete: (submissionId: string) => api.delete(`/admin/submissions/${id(submissionId)}`),
  stats: (kind?: SubmissionKind) =>
    api.get<SubmissionStats>(`/admin/submissions/stats${query({ kind })}`),
  exportPath: (kind: SubmissionKind, format: "csv" | "xlsx", filters: SubmissionFilters) =>
    `/admin/submissions/export${query({ ...filters, kind, format, page: undefined })}`,
  attachmentPath: (submissionId: string, attachmentId: string) =>
    `/admin/submissions/${id(submissionId)}/attachments/${id(attachmentId)}`,
};

export const newsletterApi = {
  list: () =>
    api
      .get<{ subscribers: Subscriber[] }>("/admin/newsletter/subscribers")
      .then((body) => body.subscribers),
  update: (subscriberId: string, isActive: boolean) =>
    api.patch(`/admin/newsletter/subscribers/${id(subscriberId)}`, { isActive }),
  delete: (subscriberId: string) => api.delete(`/admin/newsletter/subscribers/${id(subscriberId)}`),
  exportPath: (format: "csv" | "xlsx") =>
    `/admin/newsletter/subscribers/export${query({ format })}`,
};

export const consentsApi = {
  stats: () => api.get<ConsentStats>("/admin/consents/stats"),
};

export const usersApi = {
  list: () => api.get<{ users: TeamUser[] }>("/admin/users").then((body) => body.users),
  create: (user: NewTeamUser) => api.post<{ user: TeamUser }>("/admin/users", user),
  update: (userId: string, changes: TeamUserUpdateRequest) =>
    api.patch<{ user: TeamUser }>(`/admin/users/${id(userId)}`, changes),
  resendInvitation: (userId: string) => api.post(`/admin/users/${id(userId)}/invitation`),
  delete: (userId: string) => api.delete(`/admin/users/${id(userId)}`),
};

export const activityApi = {
  list: (filters: ActivityFilters) =>
    api.get<{ items: ActivityEntry[]; total: number }>(
      `/admin/activity${query({ limit: 50, ...filters })}`,
    ),
  exportPath: (format: "csv" | "xlsx", filters: ActivityFilters) =>
    `/admin/activity/export${query({ ...filters, offset: undefined, format })}`,
};

export const notificationsApi = {
  list: () =>
    api.get<{ notifications: AppNotification[]; unreadCount: number }>("/admin/notifications"),
  markRead: (notificationId: string) =>
    api.patch(`/admin/notifications/${id(notificationId)}/read`, {}),
  markAllRead: () => api.post("/admin/notifications/read-all"),
};
