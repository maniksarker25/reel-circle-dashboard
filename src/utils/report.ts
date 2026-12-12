import type { Report } from "@/types/report";

/** "pending" -> "Pending". */
export function reportStatusLabel(status?: string | null): string {
  if (!status) return "Pending";
  const lower = status.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

export function isReportPending(status?: string | null): boolean {
  return (status ?? "pending").toLowerCase() === "pending";
}

/** "hate_speech" -> "Hate speech". */
export function reportReasonLabel(reason?: string | null): string {
  if (!reason) return "—";
  const clean = reason.replace(/_/g, " ");
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

const TARGET_LABELS: Record<string, string> = {
  Post: "Post",
  Comment: "Comment",
  NormalUser: "User profile",
  MapPin: "Map pin",
  Trip: "Trip",
  Review: "Review",
};

export function reportTargetLabel(model?: string | null): string {
  return (model && TARGET_LABELS[model]) || model || "Content";
}

/** Which moderation actions the backend supports for the target type. */
export function canDeleteTarget(model?: string | null): boolean {
  return model !== "NormalUser" && model !== "Trip";
}

export function canHideTarget(model?: string | null): boolean {
  return model !== "Trip";
}

/** Compact summary of what has already been done to the content / owner. */
export function moderationSummary(report: Pick<Report, "post" | "ownerAccount" | "actionTaken">): string[] {
  const notes: string[] = [];
  if (report.post?.isDeleted) notes.push("Post deleted");
  if (report.post?.isHidden) notes.push("Post hidden");
  if (report.ownerAccount?.isBlocked) notes.push("Owner blocked");
  if (!notes.length && report.actionTaken && report.actionTaken !== "none") {
    notes.push(reportReasonLabel(report.actionTaken));
  }
  return notes;
}
