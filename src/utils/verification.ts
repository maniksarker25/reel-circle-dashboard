import type { ProfileCard } from "@/types/admin";
import type { UserStatus } from "@/types";
import type { VerificationRequest } from "@/types/verification";

/** Human label for each API status value. */
const STATUS_LABELS: Record<string, string> = {
  draft: "Draft",
  pending_admin_approval: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

/** Colour key handed to StatusBadge; `draft` and `pending` share the amber look. */
const STATUS_TONES: Record<string, UserStatus> = {
  draft: "Pending",
  pending_admin_approval: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

export function verificationStatusLabel(status?: string | null): string {
  if (!status) return "Unknown";
  return STATUS_LABELS[status] ?? status.replace(/_/g, " ");
}

export function verificationStatusTone(status?: string | null): UserStatus {
  if (!status) return "Pending";
  return STATUS_TONES[status] ?? "Pending";
}

/** Only a submitted request can still be approved or rejected. */
export function isAwaitingReview(status?: string | null): boolean {
  return status === "pending_admin_approval" || status === "draft";
}

/** The joined profile card (list/detail responses), or null when only an id is present. */
export function applicantCard(request?: VerificationRequest | null): ProfileCard | null {
  const user = request?.user;
  return user && typeof user === "object" ? user : null;
}

/** Profile id of the applicant whether `user` is a card or an id. */
export function applicantId(request?: VerificationRequest | null): string | null {
  const user = request?.user;
  if (!user) return null;
  return typeof user === "string" ? user : user._id;
}

export function applicantName(request?: VerificationRequest | null): string {
  const card = applicantCard(request);
  return (
    card?.fullName?.trim() ||
    card?.username?.replace(/^@/, "").trim() ||
    request?.account?.email?.split("@")[0] ||
    "Unknown applicant"
  );
}

/** Uppercases short document codes (nid) and title-cases longer ones. */
export function formatIdType(idType?: string | null): string {
  if (!idType) return "—";
  const clean = idType.replace(/_/g, " ").trim();
  if (clean.length <= 4) return clean.toUpperCase();
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

/** The reason worth surfacing on the detail screen, if any. */
export function verificationNote(request?: VerificationRequest | null): string | null {
  if (!request?.rejectionReason) return null;
  if (request.status === "rejected") return `Rejection reason: ${request.rejectionReason}`;
  if (request.isHidden) return `Hidden reason: ${request.rejectionReason}`;
  return null;
}
