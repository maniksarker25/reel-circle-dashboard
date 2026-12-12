import type { ProfileCard } from "@/types/admin";

export const REPORT_STATUS_FILTERS = ["all", "pending", "resolved", "dismissed"] as const;

export type ReportStatusFilter = (typeof REPORT_STATUS_FILTERS)[number];

export type ReportStatus = "pending" | "resolved" | "dismissed";

export const REPORT_TARGET_MODELS = ["Post", "Comment", "NormalUser", "MapPin", "Trip", "Review"] as const;

export type ReportTargetModel = (typeof REPORT_TARGET_MODELS)[number];

export type ReportReason =
  | "spam"
  | "harassment"
  | "hate_speech"
  | "nudity"
  | "violence"
  | "false_information"
  | "illegal_activity"
  | "scam"
  | "other";

export type ReportAction =
  | "none"
  | "content_hidden"
  | "content_removed"
  | "user_warned"
  | "user_blocked";

export interface ReportOwnerAccount {
  _id: string;
  isBlocked: boolean;
  blockedReason?: string | null;
  blockedUntil?: string | null;
}

/** Preview of the reported post (first image only); present for Post targets. */
export interface ReportPostPreview {
  _id: string;
  caption?: string | null;
  images: string[];
  isHidden: boolean;
  isDeleted: boolean;
  createdAt?: string | null;
}

/** Report item of GET /admin/reports and /admin/posts/reported. */
export interface Report {
  _id: string;
  reporter?: ProfileCard | null;
  targetModel: ReportTargetModel | string;
  target: string;
  targetOwner?: ProfileCard | null;
  reason: ReportReason | string;
  description?: string | null;
  status: ReportStatus | string;
  actionTaken: ReportAction | string;
  resolvedBy?: string | null;
  resolvedAt?: string | null;
  adminNote?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  ownerAccount?: ReportOwnerAccount | null;
  post?: ReportPostPreview | null;
}

/** GET /admin/reports/:reportId */
export interface ReportDetails extends Report {
  /** reports (any status) against the same content */
  totalReportsOnTarget: number;
}

/** Kept for the existing reported-posts screens. */
export type ReportedPost = Report;
export type ReportedPostDetails = ReportDetails;

export interface ReportListQuery {
  page?: number;
  limit?: number;
  status?: ReportStatusFilter;
  search?: string;
  targetModel?: ReportTargetModel | "";
}

export interface BanPostAuthorPayload {
  reportId: string;
  /** Omit or null for a permanent ban. */
  days?: number | null;
  reason: string;
}

export interface BanPostAuthorResponse {
  blockedUntil: string | null;
  isPermanent: boolean;
}

export interface DeleteReportedPostPayload {
  reportId: string;
  reason?: string;
}

/** Hiding through a report always hides (there is no unhide). */
export interface HideReportedPostPayload {
  reportId: string;
  reason?: string;
}

export interface UpdateReportStatusPayload {
  reportId: string;
  status: "resolved" | "dismissed";
  /** saved as adminNote, max 1000 */
  note?: string;
}
