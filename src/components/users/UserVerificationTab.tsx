"use client";

import React, { useState } from "react";
import Link from "next/link";
import { App } from "antd";
import CustomButton from "@/components/common/CustomButton";
import StatusBadge from "@/components/common/StatusBadge";
import { ErrorState, SkeletonBlock } from "@/components/common/QueryStateView";
import IdPhotoModal from "@/components/verification/IdPhotoModal";
import { WarningToaster } from "@/components/toaster";
import {
  useApproveVerificationMutation,
  useBanVerificationApplicantMutation,
  useDeleteVerificationDocumentsMutation,
  useGetUserVerificationQuery,
  useHideVerificationMutation,
  useRejectVerificationMutation,
} from "@/redux/features/verifications/verificationsApi";
import type { VerificationRequest } from "@/types/verification";
import { getApiErrorMessage } from "@/utils/apiError";
import { formatDate } from "@/utils/user";
import {
  applicantName,
  formatIdType,
  isAwaitingReview,
  verificationNote,
  verificationStatusLabel,
  verificationStatusTone,
} from "@/utils/verification";

interface UserVerificationTabProps {
  userId: string;
  userName?: string;
  userEmail?: string;
  isIdentityVerified?: boolean;
  /** account block state from the user detail */
  isBlocked?: boolean;
}

type ActionKind = "approve" | "reject" | "hide" | "ban" | "delete_nid";

/** Document slots for identity verification preview */
const DOCUMENT_SLOTS = [
  { key: "idFrontUrl" as const, label: "Upload ID (Front)" },
  { key: "idBackUrl" as const, label: "Upload ID (Back)" },
  { key: "selfieUrl" as const, label: "Selfie with ID" },
];

const isNotFound = (error: unknown) =>
  Boolean(error && typeof error === "object" && "status" in error && error.status === 404);

export default function UserVerificationTab({
  userId,
  userName = "User",
  userEmail,
  isIdentityVerified,
  isBlocked: isBlockedProp,
}: UserVerificationTabProps) {
  const { message } = App.useApp();

  const [activeImageSrc, setActiveImageSrc] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<ActionKind | null>(null);
  const [reason, setReason] = useState("");

  // Latest request of this user, with document URLs. 404 = never submitted.
  const { data, isLoading, isError, error, refetch } = useGetUserVerificationQuery(userId, {
    skip: !userId,
  });

  const [approve, { isLoading: isApproving }] = useApproveVerificationMutation();
  const [reject, { isLoading: isRejecting }] = useRejectVerificationMutation();
  const [hide, { isLoading: isHiding }] = useHideVerificationMutation();
  const [ban, { isLoading: isBanning }] = useBanVerificationApplicantMutation();
  const [deleteNidDocs, { isLoading: isDeletingNid }] = useDeleteVerificationDocumentsMutation();

  const isMutating = isApproving || isRejecting || isHiding || isBanning || isDeletingNid;

  const closeAction = () => {
    setPendingAction(null);
    setReason("");
  };

  const request: VerificationRequest | null = isError ? null : data ?? null;

  const handleConfirm = async () => {
    if (!pendingAction || !request?._id) return;

    const name = applicantName(request) || userName;

    try {
      switch (pendingAction) {
        case "approve":
          await approve(request._id).unwrap();
          message.success(`Identity verification approved for ${name}.`);
          break;
        case "reject":
          await reject({ verificationId: request._id, reason: reason.trim() }).unwrap();
          message.success(`Identity verification rejected for ${name}.`);
          break;
        case "hide": {
          const nextHidden = !request.isHidden;
          await hide({
            verificationId: request._id,
            isHidden: nextHidden,
            reason: reason.trim() || undefined,
          }).unwrap();
          message.success(
            nextHidden
              ? "Verification request hidden from review queue."
              : "Verification request restored to review queue."
          );
          break;
        }
        case "ban":
          await ban({ verificationId: request._id, reason: reason.trim() }).unwrap();
          message.success(`${name} has been banned and the request rejected.`);
          break;
        case "delete_nid":
          await deleteNidDocs(request._id).unwrap();
          message.success("ID document files and selfie deleted. Verification status is unchanged.");
          break;
      }
      closeAction();
    } catch (err) {
      message.error(getApiErrorMessage(err, "The action could not be completed."));
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <SkeletonBlock className="h-44 !rounded-2xl" />
        <SkeletonBlock className="h-64 !rounded-2xl" />
      </div>
    );
  }

  if (isError && !isNotFound(error)) {
    return (
      <div className="py-6">
        <ErrorState
          message={getApiErrorMessage(error, "Could not load verification data for this user.")}
          onRetry={refetch}
        />
      </div>
    );
  }

  // Not submitted yet (404)
  if (!request) {
    return (
      <div className="bg-dark-card border border-dark-borderLight rounded-2xl overflow-hidden shadow-none">
        <div className="bg-[#021424] px-5 py-3 border-b border-dark-border/60 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">Verification Information</h3>
          <StatusBadge status="Pending" label="Unverified" />
        </div>
        <div className="p-8 text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#09263e] border border-[#11426b] flex items-center justify-center text-2xl text-slate-400">
            🪪
          </div>
          <div className="space-y-1">
            <h4 className="text-base font-semibold text-white">
              No Verification Data Available
            </h4>
            <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
              This user has not submitted any identity verification documents yet. Once they
              submit their government-issued ID and selfie through the mobile app, their
              submission details and documents will appear here.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-xl border border-dark-border/40 bg-[#041c2e] px-4 py-2 text-xs text-slate-300">
            <span className="text-slate-500">Account status:</span>
            <span className="font-semibold text-amber-400">
              {isIdentityVerified ? "Verified" : "Unverified"}
            </span>
            {userEmail && (
              <>
                <span className="text-slate-600">•</span>
                <span className="text-slate-400">{userEmail}</span>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  const note = verificationNote(request);
  const canReview = isAwaitingReview(request.status);
  const isBlocked = Boolean(isBlockedProp ?? request.account?.isBlocked);
  const name = applicantName(request) || userName;

  const toasterCopy: Record<ActionKind, { title: string; body: string }> = {
    approve: {
      title: "Approve Verification !",
      body: `Are you sure you want to approve identity verification for ${name}? The account will be marked as verified and notified in-app.`,
    },
    reject: {
      title: "Reject Verification !",
      body: `Are you sure you want to reject identity verification for ${name}? The reason below will be sent to them in an in-app notification.`,
    },
    hide: request.isHidden
      ? {
          title: "Restore Request !",
          body: "This request will be moved back into the active review queue.",
        }
      : {
          title: "Hide Request !",
          body: "This request will be hidden from the active review queue. You can restore it anytime.",
        },
    ban: {
      title: "Ban Applicant !",
      body: `This immediately blocks ${name} and marks the verification as rejected. Their next request to the app is refused.`,
    },
    delete_nid: {
      title: "Delete ID Document Files !",
      body: `Are you sure you want to permanently delete the uploaded ID document files and selfie for ${name}? The files are deleted from storage. The verification status is NOT changed.`,
    },
  };

  const needsReason = pendingAction === "reject" || pendingAction === "ban";

  return (
    <div className="space-y-6">
      {/* Rejection / Warning Note */}
      {note && (
        <p className="rounded-xl border border-[#7a2228] bg-[#3d161a]/40 px-4 py-3 text-xs text-slate-300 leading-relaxed">
          {note}
        </p>
      )}

      {/* Main Verification Information Card */}
      <div className="bg-dark-card border border-dark-borderLight rounded-2xl overflow-hidden shadow-none">
        <div className="bg-[#021424] px-5 py-3 border-b border-dark-border/60 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">Verification Information</h3>
          <div className="flex items-center gap-3">
            <Link
              href={`/verification/${request._id}`}
              className="text-xs font-semibold text-primary-lime hover:underline transition-colors"
            >
              Open in Review Queue →
            </Link>
          </div>
        </div>

        <div className="p-5 space-y-6 text-xs">
          {/* Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <span className="text-slate-400 block mb-1">Identification Type</span>
              <span className="font-semibold text-white text-sm">
                {formatIdType(request.idType)}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block mb-1">Verification Status</span>
              <StatusBadge
                status={verificationStatusTone(request.status)}
                label={verificationStatusLabel(request.status)}
              />
            </div>
            <div>
              <span className="text-slate-400 block mb-1">Accuracy Declared</span>
              <span
                className={`font-semibold ${
                  request.isAgreeAccurate ? "text-primary-lime" : "text-[#ff5252]"
                }`}
              >
                {request.isAgreeAccurate ? "Yes" : "No"}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block mb-1">Queue State</span>
              <span className="font-semibold text-white">
                {request.isHidden ? "Hidden" : "Active Review Queue"}
              </span>
            </div>
          </div>

          {/* Timestamps */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-1 border-t border-dark-border/40">
            <div>
              <span className="text-slate-400 block mb-1">Submitted On</span>
              <span className="font-medium text-slate-200">
                {formatDate(request.submittedAt ?? request.createdAt)}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block mb-1">Reviewed On</span>
              <span className="font-medium text-slate-200">
                {formatDate(request.reviewedAt)}
              </span>
            </div>
            {request.rejectionReason && (
              <div className="col-span-2">
                <span className="text-slate-400 block mb-1">
                  {request.status === "rejected" ? "Rejection Reason" : "Note"}
                </span>
                <span className="font-medium text-[#ff7575]">{request.rejectionReason}</span>
              </div>
            )}
          </div>

          {/* Document Previews */}
          <div className="pt-2 border-t border-dark-border/40">
            <span className="text-slate-400 block mb-3 font-semibold">
              Submitted Document Images (Click to preview)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {DOCUMENT_SLOTS.map((slot) => {
                const url = request[slot.key];
                return (
                  <div key={slot.key} className="space-y-1.5">
                    <span className="text-slate-400 text-[11px] block">{slot.label}</span>
                    {url ? (
                      <button
                        type="button"
                        onClick={() => setActiveImageSrc(url)}
                        aria-label={`View ${slot.label}`}
                        className="w-full h-36 rounded-xl border border-dark-borderLight hover:border-primary-lime transition-all overflow-hidden group cursor-pointer block relative bg-[#041c2e]"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={url}
                          alt={slot.label}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                          <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 text-white text-[11px] px-3 py-1 rounded-lg">
                            🔍 Click to zoom
                          </span>
                        </div>
                      </button>
                    ) : (
                      <div className="w-full h-36 rounded-xl border border-dashed border-dark-borderLight flex flex-col items-center justify-center text-[11px] text-slate-500 bg-[#021424]/40 text-center px-2">
                        <span>
                          {request.filesPurged
                            ? "Deleted / Purged from storage"
                            : "Not uploaded"}
                        </span>
                        {slot.key === "idBackUrl" && !request.filesPurged && (
                          <span className="text-[10px] text-slate-600 mt-1">
                            (Optional)
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-3 pt-2">
        {canReview && (
          <CustomButton
            title="Approve Verification"
            function={() => setPendingAction("approve")}
            variant="primary"
            icon={<span className="font-extrabold text-dark-main">✓</span>}
            className="!py-3 !px-6 font-bold !rounded-xl"
          />
        )}

        {request.status !== "rejected" && (
          <CustomButton
            title="Reject Verification"
            function={() => setPendingAction("reject")}
            variant="danger"
            icon={<span className="font-extrabold">✕</span>}
            className="!py-3 !px-6 font-bold !rounded-xl !bg-[#f83f45] !border-[#f83f45] !text-white"
          />
        )}

        <CustomButton
          title={request.isHidden ? "Restore to Queue" : "Hide from Queue"}
          function={() => setPendingAction("hide")}
          variant="secondary"
          className="!py-3 !px-6 font-bold !rounded-xl"
        />

        {!isBlocked && (
          <CustomButton
            title="Ban Applicant"
            function={() => setPendingAction("ban")}
            variant="danger"
            className="!py-3 !px-6 font-bold !rounded-xl !bg-[#571818] !border-[#8a2424] !text-white"
          />
        )}

        {Boolean(request.filesPurged) ? (
          <div className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/60 px-4 py-2 text-xs text-slate-400">
            <span>🗑️</span>
            <span>ID files deleted from storage</span>
          </div>
        ) : (
          <CustomButton
            title="Delete ID Documents"
            function={() => setPendingAction("delete_nid")}
            variant="danger"
            className="!py-3 !px-6 font-bold !rounded-xl !bg-[#571818] !border-[#8a2424] !text-white hover:!bg-[#6e1e1e]"
          />
        )}
      </div>

      {/* Confirm Warning Toaster Modal */}
      <WarningToaster
        isOpen={pendingAction !== null}
        onClose={closeAction}
        onConfirm={handleConfirm}
        loading={isMutating}
        title={pendingAction ? toasterCopy[pendingAction].title : ""}
        message={pendingAction ? toasterCopy[pendingAction].body : ""}
        withReason={pendingAction !== "approve" && pendingAction !== "delete_nid"}
        reasonValue={reason}
        onReasonChange={setReason}
        reasonLabel={
          pendingAction === "reject"
            ? "Rejection reason"
            : pendingAction === "ban"
              ? "Ban reason"
              : "Reason"
        }
        reasonPlaceholder={
          pendingAction === "reject"
            ? "Explain what the applicant needs to correct"
            : pendingAction === "ban"
              ? "Record administrative reason for banning"
              : "Add an optional reason"
        }
        reasonRequired={needsReason}
      />

      {/* High-Resolution Document Photo Modal */}
      <IdPhotoModal
        isOpen={activeImageSrc !== null}
        onClose={() => setActiveImageSrc(null)}
        imageSrc={activeImageSrc ?? undefined}
      />
    </div>
  );
}
