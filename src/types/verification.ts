import type { PageMeta, ProfileCard } from "@/types/admin";

export const VERIFICATION_STATUSES = [
  "draft",
  "pending_admin_approval",
  "approved",
  "rejected",
] as const;

export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

export type VerificationStatusFilter = "all" | VerificationStatus | "hidden";

export interface VerificationAccount {
  _id: string;
  email: string;
  isBlocked: boolean;
  blockedReason?: string | null;
  blockedUntil?: string | null;
}

/**
 * Verification item of the list, detail and by-user endpoints. Mutations
 * return the raw document instead: `user` is then the profile id string and
 * `account` is absent.
 */
export interface VerificationRequest {
  _id: string;
  user: ProfileCard | string | null;
  idType?: "nid" | "passport" | "driving_license" | string | null;
  idFrontUrl?: string | null;
  idBackUrl?: string | null;
  selfieUrl?: string | null;
  isAgreeAccurate?: boolean;
  status: VerificationStatus | string;
  submittedAt?: string | null;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  rejectedAt?: string | null;
  rejectionReason?: string | null;
  filesPurged?: boolean;
  filesPurgedAt?: string | null;
  isHidden?: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
  account?: VerificationAccount | null;
}

/** GET /admin/verifications: `data` is `{ counts, items }` next to `meta`. */
export interface VerificationList {
  items: VerificationRequest[];
  meta: PageMeta;
  /** status -> count over the same filtered set */
  counts: Partial<Record<VerificationStatus, number>>;
}

export interface VerificationListQuery {
  page?: number;
  limit?: number;
  /** `pending` is accepted as a shortcut for pending_admin_approval */
  status?: VerificationStatus | "pending" | "";
}

export interface RejectVerificationPayload {
  verificationId: string;
  reason: string;
}

export interface HideVerificationPayload {
  verificationId: string;
  isHidden: boolean;
  /** when given it overwrites rejectionReason */
  reason?: string;
}

export interface BanVerificationPayload {
  verificationId: string;
  reason?: string;
  /** 1-3650; omitted/null = permanent */
  days?: number | null;
}

export interface SetVerificationStatusPayload {
  verificationId: string;
  status: VerificationStatus;
  /** required when status is rejected */
  reason?: string;
}
