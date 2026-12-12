import type { PageMeta } from "@/types/admin";

export type AdminNotificationType =
  | "USER_ONBOARDED"
  | "VERIFICATION_SUBMITTED"
  | "REPORT_CREATED"
  | "SUPPORT_TICKET_CREATED";

export type AdminNotificationEntity = "USER" | "VERIFICATION" | "REPORT" | "SUPPORT";

export interface NotificationSender {
  _id: string;
  fullName?: string | null;
  username?: string | null;
  profileImage?: string | null;
}

export interface AdminNotification {
  _id: string;
  audience?: "ADMIN" | string;
  sender?: NotificationSender | null;
  type?: AdminNotificationType | string | null;
  title: string;
  message: string;
  data?: {
    entity?: AdminNotificationEntity | string;
    /** id to open (profile id for USER) */
    entityId?: string;
    deepLink?: string;
    meta?: Record<string, unknown>;
  } | null;
  isRead: boolean;
  readAt?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

/** GET /admin/notifications: `data` is `{ unreadCount, items }` next to `meta`. */
export interface PaginatedNotifications {
  items: AdminNotification[];
  meta: PageMeta;
  /** total unread across all pages (ignores the isRead filter) */
  unreadCount: number;
}

export interface NotificationListQuery {
  page?: number;
  limit?: number;
  isRead?: boolean;
}
