"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { App, Select } from "antd";
import UserAvatar from "@/components/common/UserAvatar";
import CustomButton from "@/components/common/CustomButton";
import ReportStatusBadge from "@/components/reports/ReportStatusBadge";
import { ErrorState, SkeletonBlock } from "@/components/common/QueryStateView";
import { WarningToaster } from "@/components/toaster";
import {
  useBanPostAuthorMutation,
  useDeleteReportedPostMutation,
  useGetReportedPostByIdQuery,
  useHideReportedPostMutation,
  useUpdateReportStatusMutation,
} from "@/redux/features/reports/reportsApi";
import { getApiErrorMessage } from "@/utils/apiError";
import { formatDate } from "@/utils/user";
import {
  canDeleteTarget,
  canHideTarget,
  isReportPending,
  moderationSummary,
  reportReasonLabel,
  reportTargetLabel,
} from "@/utils/report";

type ActionKind = "ban" | "delete" | "hide" | "resolve" | "dismiss";

/** null = permanent ban. */
const BAN_DURATIONS: { value: string; label: string; days: number | null }[] = [
  { value: "7", label: "7 days", days: 7 },
  { value: "30", label: "30 days", days: 30 },
  { value: "90", label: "90 days", days: 90 },
  { value: "permanent", label: "Permanent", days: null },
];

export default function ReportDetailsPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const reportId = params?.id ?? "";
  const { message } = App.useApp();

  const [pendingAction, setPendingAction] = useState<ActionKind | null>(null);
  const [reason, setReason] = useState("");
  const [banDuration, setBanDuration] = useState("7");

  const { data, isLoading, isError, error, refetch } = useGetReportedPostByIdQuery(reportId, {
    skip: !reportId,
  });

  const [banAuthor, { isLoading: isBanning }] = useBanPostAuthorMutation();
  const [deletePost, { isLoading: isDeleting }] = useDeleteReportedPostMutation();
  const [hidePost, { isLoading: isHiding }] = useHideReportedPostMutation();
  const [updateStatus, { isLoading: isUpdatingStatus }] = useUpdateReportStatusMutation();
  const isMutating = isBanning || isDeleting || isHiding || isUpdatingStatus;

  const report = data;

  const closeAction = () => {
    setPendingAction(null);
    setReason("");
  };

  const handleConfirm = async () => {
    if (!pendingAction || !report) return;
    const trimmedReason = reason.trim();
    const label = reportTargetLabel(report.targetModel).toLowerCase();

    try {
      switch (pendingAction) {
        case "ban": {
          const duration = BAN_DURATIONS.find((option) => option.value === banDuration);
          await banAuthor({
            reportId: report._id,
            days: duration?.days ?? null,
            reason: trimmedReason,
          }).unwrap();
          message.success(
            duration?.days ? `Owner banned for ${duration.days} days.` : "Owner banned permanently."
          );
          break;
        }
        case "delete":
          await deletePost({ reportId: report._id, reason: trimmedReason || undefined }).unwrap();
          message.success(`The ${label} was removed and its reports resolved.`);
          break;
        case "hide":
          await hidePost({ reportId: report._id, reason: trimmedReason || undefined }).unwrap();
          message.success(`The ${label} was hidden and its reports resolved.`);
          break;
        case "resolve":
          await updateStatus({ reportId: report._id, status: "resolved", note: trimmedReason }).unwrap();
          message.success("Report marked as resolved.");
          break;
        case "dismiss":
          await updateStatus({ reportId: report._id, status: "dismissed", note: trimmedReason }).unwrap();
          message.success("Report dismissed.");
          break;
      }
      closeAction();
    } catch (err) {
      message.error(getApiErrorMessage(err, "The action could not be completed."));
    }
  };

  const backButton = (
    <button
      onClick={() => router.back()}
      className="flex items-center gap-2 text-xl font-bold text-white hover:text-primary-lime"
    >
      <Image src="/back-array.svg" alt="Back" width={30} height={30} /> Report Details
    </button>
  );

  if (isLoading) {
    return (
      <div className="space-y-5">
        {backButton}
        <SkeletonBlock className="h-48 !rounded-2xl" />
        <SkeletonBlock className="h-32 !rounded-2xl" />
        <SkeletonBlock className="h-32 !rounded-2xl" />
      </div>
    );
  }

  if (isError || !report) {
    return (
      <div className="space-y-5">
        {backButton}
        <ErrorState
          message={getApiErrorMessage(error, "Could not load this report.")}
          onRetry={refetch}
        />
      </div>
    );
  }

  const flags = moderationSummary(report);
  const isPending = isReportPending(report.status);
  const targetLabel = reportTargetLabel(report.targetModel);
  const isPost = report.targetModel === "Post";
  const contentGone = Boolean(report.post?.isDeleted);
  const ownerBlocked = Boolean(report.ownerAccount?.isBlocked);
  const ownerName = report.targetOwner?.fullName || "the owner";
  const targetLink =
    report.targetModel === "Post"
      ? `/posts/${report.target}`
      : report.targetModel === "Trip"
        ? `/trips/${report.target}`
        : report.targetModel === "NormalUser"
          ? `/users/${report.target}`
          : null;

  const toasterCopy: Record<ActionKind, { title: string; body: string; confirm: string }> = {
    ban: {
      title: "Ban Content Owner !",
      body: `This blocks ${ownerName} from the app and resolves every pending report on this ${targetLabel.toLowerCase()}. Pick a duration and record a reason.`,
      confirm: "Ban Owner",
    },
    delete: {
      title: `Remove ${targetLabel} !`,
      body: `The ${targetLabel.toLowerCase()} is removed from the app (a comment takes its replies with it) and every pending report on it is resolved.`,
      confirm: "Remove",
    },
    hide: {
      title: `Hide ${targetLabel} !`,
      body: `The ${targetLabel.toLowerCase()} is hidden from other users and every pending report on it is resolved. It cannot be unhidden from here.`,
      confirm: "Hide",
    },
    resolve: {
      title: "Resolve Report !",
      body: "Mark only this report as reviewed. The content is not changed.",
      confirm: "Resolve",
    },
    dismiss: {
      title: "Dismiss Report !",
      body: "Mark only this report as not actionable. The content is not changed.",
      confirm: "Dismiss",
    },
  };

  return (
    <div className="space-y-5">
      {backButton}

      <Section title="Report Information">
        <div className="grid grid-cols-1 gap-5 text-xs md:grid-cols-2">
          <Info label="Reported On" value={formatDate(report.createdAt)} />
          <div>
            <span className="mb-1 block text-slate-400">Report Status</span>
            <ReportStatusBadge status={report.status} />
          </div>
          <Info label="Reason" value={reportReasonLabel(report.reason)} />
          <Info label="Content Type" value={targetLabel} />
          <Info
            label={`Reports On This ${targetLabel}`}
            value={String(report.totalReportsOnTarget ?? 1)}
          />
          {report.resolvedAt && <Info label="Resolved On" value={formatDate(report.resolvedAt)} />}
          <div className="md:col-span-2">
            <Info label="Brief Description" value={report.description || "No description provided."} />
          </div>
          {report.adminNote && (
            <div className="md:col-span-2">
              <Info label="Admin Note" value={report.adminNote} />
            </div>
          )}
          {flags.length > 0 && (
            <div className="md:col-span-2">
              <span className="mb-1 block text-slate-400">Actions Already Taken</span>
              <span className="font-semibold text-[#ff9f0a]">{flags.join(" · ")}</span>
            </div>
          )}
        </div>
      </Section>

      <Section title="Reported By">
        <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <UserAvatar
              name={report.reporter?.fullName || "Unknown"}
              size="sm"
              src={report.reporter?.profileImage || undefined}
            />
            <div className="flex flex-col">
              <span className="text-white font-semibold">{report.reporter?.fullName || "Unknown"}</span>
              <span className="text-slate-400">
                {report.reporter?.username ? `@${report.reporter.username}` : "—"}
              </span>
            </div>
          </div>
          {report.reporter?._id && (
            <Link
              href={`/users/${report.reporter._id}`}
              className="font-bold text-primary-lime hover:underline"
            >
              View reporter profile →
            </Link>
          )}
        </div>
      </Section>

      <Section title={`Reported ${targetLabel}`}>
        <div className="flex flex-wrap items-start justify-between gap-4 text-xs">
          <div className="flex items-start gap-4 min-w-0">
            {isPost &&
              (report.post?.images?.[0] ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={report.post.images[0]}
                  alt="Reported post"
                  className="h-20 w-28 rounded-lg object-cover shrink-0"
                />
              ) : (
                <div className="h-20 w-28 rounded-lg bg-[#021424] border border-dark-borderLight shrink-0" />
              ))}
            <div className="min-w-0 space-y-2">
              {isPost ? (
                <p className="text-slate-200 leading-relaxed">{report.post?.caption || "No caption"}</p>
              ) : (
                <p className="text-slate-400">
                  {targetLabel} id: <span className="text-slate-200">{report.target}</span>
                </p>
              )}
              <div className="flex items-center gap-3">
                <UserAvatar
                  name={report.targetOwner?.fullName || "Unknown"}
                  size="sm"
                  src={report.targetOwner?.profileImage || undefined}
                />
                <div className="flex flex-col">
                  <span className={`font-semibold ${ownerBlocked ? "text-[#ff5252]" : "text-white"}`}>
                    {report.targetOwner?.fullName || "Unknown"}
                    {ownerBlocked ? " (blocked)" : ""}
                  </span>
                  <span className="text-slate-400">
                    {report.targetOwner?.username ? `@${report.targetOwner.username}` : "—"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {report.targetOwner?._id && (
              <Link
                href={`/users/${report.targetOwner._id}`}
                className="font-bold text-primary-lime hover:underline"
              >
                Owner profile →
              </Link>
            )}
            {targetLink && (
              <Link
                href={targetLink}
                title={`View ${targetLabel.toLowerCase()}`}
                className="table-eye-action flex h-9 w-9 items-center justify-center text-primary-lime"
              >
                <Image src="/eye.svg" alt={`View ${targetLabel}`} width={17} height={17} />
              </Link>
            )}
          </div>
        </div>
      </Section>

      <div className="flex flex-wrap items-center gap-3">
        {canHideTarget(report.targetModel) && !contentGone && !report.post?.isHidden && (
          <CustomButton
            title={`Hide ${targetLabel}`}
            function={() => setPendingAction("hide")}
            variant="secondary"
            className="!px-6 !py-3 !rounded-xl"
          />
        )}

        {canDeleteTarget(report.targetModel) && !contentGone && (
          <CustomButton
            title={`Remove ${targetLabel}`}
            function={() => setPendingAction("delete")}
            variant="danger"
            className="!px-6 !py-3 !rounded-xl"
          />
        )}

        {report.targetOwner && !ownerBlocked && (
          <CustomButton
            title="Ban Owner"
            function={() => setPendingAction("ban")}
            variant="danger"
            className="!px-6 !py-3 !rounded-xl !bg-[#571818] !border-[#8a2424] !text-white"
          />
        )}

        {isPending && (
          <>
            <CustomButton
              title="Mark as Resolved"
              function={() => setPendingAction("resolve")}
              variant="primary"
              icon={<StatusIcon />}
              className="!px-6 !py-3 !rounded-xl"
            />
            <CustomButton
              title="Dismiss Report"
              function={() => setPendingAction("dismiss")}
              variant="ghost"
              className="!px-6 !py-3 !rounded-xl"
            />
          </>
        )}
      </div>

      <WarningToaster
        isOpen={pendingAction !== null}
        onClose={closeAction}
        onConfirm={handleConfirm}
        loading={isMutating}
        title={pendingAction ? toasterCopy[pendingAction].title : ""}
        message={pendingAction ? toasterCopy[pendingAction].body : ""}
        confirmText={pendingAction ? toasterCopy[pendingAction].confirm : "Confirm"}
        withReason
        reasonValue={reason}
        onReasonChange={setReason}
        reasonLabel={pendingAction === "resolve" || pendingAction === "dismiss" ? "Admin note" : "Reason"}
        reasonPlaceholder={
          pendingAction === "resolve" || pendingAction === "dismiss"
            ? "Optional note saved on the report"
            : "Record why this action is being taken"
        }
        // The API requires a reason only for bans.
        reasonRequired={pendingAction === "ban"}
      >
        {pendingAction === "ban" && (
          <div className="mb-5 text-left">
            <label className="mb-2 block text-xs font-semibold text-slate-300">Ban duration</label>
            <Select
              value={banDuration}
              onChange={setBanDuration}
              className="w-full !h-10"
              options={BAN_DURATIONS.map(({ value, label }) => ({ value, label }))}
            />
          </div>
        )}
      </WarningToaster>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="overflow-x-auto rounded-2xl border border-dark-borderLight bg-dark-card">
      <h2 className="border-b border-dark-border px-5 py-4 text-sm font-bold italic text-white">
        {title}
      </h2>
      <div className="p-5">{children}</div>
    </section>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="mb-1 block text-slate-400">{label}</span>
      <span className="font-semibold text-white">{value}</span>
    </div>
  );
}

function StatusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="m5 12 4 4L19 6" />
    </svg>
  );
}
