import type { AdminUserListItem } from "@/types/admin";
import type { UserStatus } from "@/types";

type NameLike = {
  fullName?: string | null;
  username?: string | null;
  account?: { email?: string | null } | null;
};

/** Best available human name for a user record, never empty. */
export function getUserDisplayName(user: NameLike | null | undefined): string {
  if (!user) return "Unknown user";
  return (
    user.fullName?.trim() ||
    user.username?.trim() ||
    user.account?.email?.split("@")[0] ||
    "Unknown user"
  );
}

/** "@handle" form, falling back to the email local-part. */
export function getUserHandle(user: NameLike | null | undefined): string {
  const handle = user?.username?.trim() || user?.account?.email?.split("@")[0];
  if (!handle) return "—";
  return handle.startsWith("@") ? handle : `@${handle}`;
}

/**
 * v2 returns flags, not a status string: blocked > hidden / not email-verified
 * (shown as Pending) > Active.
 */
export function toUserStatus(
  user: Pick<AdminUserListItem, "isHidden" | "account"> | null | undefined
): UserStatus {
  if (!user) return "Pending";
  if (user.account?.isBlocked) return "Blocked";
  if (user.isHidden || user.account?.isVerified === false) return "Pending";
  return "Active";
}

export function formatJoinedOn(user: { createdAt?: string | null } | null | undefined): string {
  return formatDate(user?.createdAt);
}

export function formatDate(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

/** "Until 16 December 2026" for timed blocks, "Permanent" otherwise. */
export function formatBlockedUntil(value?: string | null): string {
  return value ? `Until ${formatDate(value)}` : "Permanent";
}

/** "Miami, FL" or "—". */
export function formatLocation(city?: string | null, state?: string | null): string {
  const parts = [city, state].filter(Boolean);
  return parts.length ? parts.join(", ") : "—";
}

/** "intermediate" -> "Intermediate", "land-based" -> "Land based". */
export function humanize(value?: string | null): string {
  if (!value) return "—";
  const clean = value.replace(/[_-]+/g, " ").trim();
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}
