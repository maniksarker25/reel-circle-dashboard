import type { AdminNotification } from "@/types/notification";

export interface NotificationDeepLink {
  url: string;
  label: string;
}

export interface NotificationActor {
  name: string;
  username?: string | null;
  profilePicture?: string | null;
  initials: string;
  userId?: string | null;
}

export interface NotificationBadgeInfo {
  label: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
}

/** Actor = the notification `sender` card; falls back to the title. */
export function getNotificationActor(notification: AdminNotification): NotificationActor {
  const sender = notification.sender;
  const name =
    sender?.fullName?.trim() || notification.title.replace(/New\s+/i, "").trim() || "Angler";
  const username = sender?.username?.trim() ? `@${sender.username.trim()}` : null;

  const parts = name.split(/\s+/).filter(Boolean);
  let initials = "RC";
  if (parts.length >= 2) {
    initials = `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  } else if (name.length > 0) {
    initials = name.slice(0, 2).toUpperCase();
  }

  return {
    name,
    username,
    profilePicture: sender?.profileImage?.trim() || null,
    initials,
    userId: sender?._id ?? null,
  };
}

/**
 * Where an admin notification opens, from `data.entity` + `data.entityId`:
 * USER -> user profile, VERIFICATION -> review screen, REPORT -> report,
 * SUPPORT -> support inbox.
 */
export function resolveNotificationDeepLink(
  notification: AdminNotification
): NotificationDeepLink | null {
  const entity = (notification.data?.entity || "").toUpperCase();
  const entityId = notification.data?.entityId;
  const senderId = notification.sender?._id;

  switch (entity) {
    case "USER":
      if (entityId) return { url: `/users/${entityId}`, label: "View User Profile" };
      break;
    case "VERIFICATION":
      if (entityId) return { url: `/verification/${entityId}`, label: "Review Verification" };
      return { url: "/verification", label: "Open Review Queue" };
    case "REPORT":
      if (entityId) return { url: `/reported-posts/${entityId}`, label: "View Report Details" };
      return { url: "/reported-posts", label: "View Reports" };
    case "SUPPORT":
      return { url: "/help-support", label: "Open Support Inbox" };
    default:
      break;
  }
  if (senderId) return { url: `/users/${senderId}`, label: "View User Profile" };
  return null;
}

/** Badge per admin notification type. */
export function getNotificationTypeBadge(type?: string | null): NotificationBadgeInfo {
  const t = (type || "").toUpperCase();
  switch (t) {
    case "USER_ONBOARDED":
      return {
        label: "Onboarding",
        bgClass: "bg-[#0b2912]",
        textClass: "text-[#7ac925]",
        borderClass: "border-[#7ac925]/40",
      };
    case "VERIFICATION_SUBMITTED":
      return {
        label: "Verification",
        bgClass: "bg-[#2d220a]",
        textClass: "text-[#f59e0b]",
        borderClass: "border-[#f59e0b]/40",
      };
    case "REPORT_CREATED":
      return {
        label: "Report",
        bgClass: "bg-[#331114]",
        textClass: "text-[#f87171]",
        borderClass: "border-[#f87171]/40",
      };
    case "SUPPORT_TICKET_CREATED":
      return {
        label: "Support",
        bgClass: "bg-[#1e1b4b]",
        textClass: "text-[#a5b4fc]",
        borderClass: "border-[#a5b4fc]/40",
      };
    default:
      return {
        label: "Notification",
        bgClass: "bg-[#08233a]",
        textClass: "text-[#38bdf8]",
        borderClass: "border-[#38bdf8]/40",
      };
  }
}
