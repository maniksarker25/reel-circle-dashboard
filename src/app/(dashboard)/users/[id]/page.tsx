"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { App } from "antd";
import UserAvatar from "@/components/common/UserAvatar";
import UserDetailsCard from "@/components/users/UserDetailsCard";
import UserCommunityPostsTable from "@/components/users/UserCommunityPostsTable";
import UserTripsTable from "@/components/users/UserTripsTable";
import UserVerificationTab from "@/components/users/UserVerificationTab";
import CustomButton from "@/components/common/CustomButton";
import { ErrorState, SkeletonBlock } from "@/components/common/QueryStateView";
import { WarningToaster } from "@/components/toaster";
import {
  useGetUserByIdQuery,
  useUpdateUserStatusMutation,
  useUpdateUserVisibilityMutation,
} from "@/redux/features/users/usersApi";
import { getApiErrorMessage } from "@/utils/apiError";
import { formatBlockedUntil, formatDate, formatLocation, humanize } from "@/utils/user";
import type { AdminUserDetails } from "@/types/admin";

type PendingAction = "block" | "hide" | null;

export default function UserDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const userId = params?.id ?? "";
  const { message } = App.useApp();

  const [activeTab, setActiveTab] = useState<"posts" | "trips" | "verification">("posts");
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [reason, setReason] = useState("");

  const { data: user, isLoading, isError, error, refetch } = useGetUserByIdQuery(userId, {
    skip: !userId,
  });

  const [updateUserStatus, { isLoading: isUpdatingStatus }] = useUpdateUserStatusMutation();
  const [updateUserVisibility, { isLoading: isUpdatingVisibility }] =
    useUpdateUserVisibilityMutation();
  const isMutating = isUpdatingStatus || isUpdatingVisibility;

  const closeAction = () => {
    setPendingAction(null);
    setReason("");
  };

  const handleConfirm = async () => {
    if (!pendingAction || !user) return;

    try {
      if (pendingAction === "block") {
        const nextBlocked = !user.account?.isBlocked;
        await updateUserStatus({
          userId: user._id,
          isBlocked: nextBlocked,
          reason: reason.trim() || undefined,
        }).unwrap();
        message.success(`Account ${nextBlocked ? "blocked" : "unblocked"}.`);
      } else {
        const nextHidden = !user.isHidden;
        await updateUserVisibility({ userId: user._id, isHidden: nextHidden }).unwrap();
        message.success(`Profile ${nextHidden ? "hidden from" : "visible in"} the app community.`);
      }
      closeAction();
    } catch (err) {
      message.error(getApiErrorMessage(err, "The action could not be completed."));
    }
  };

  const backButton = (
    <div className="flex items-center gap-3 mb-2">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-xl font-bold text-white hover:text-primary-lime transition-colors"
      >
        <span className="flex items-center justify-center cursor-pointer hover:opacity-80 transition-opacity">
          <Image src="/back-array.svg" alt="Back" width={32} height={32} className="w-8 h-8" />
        </span>
        <span>Users</span>
      </button>
    </div>
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        {backButton}
        <SkeletonBlock className="h-20 w-20 !rounded-2xl" />
        <SkeletonBlock className="h-64 !rounded-2xl" />
        <SkeletonBlock className="h-72 !rounded-2xl" />
      </div>
    );
  }

  if (isError || !user) {
    return (
      <div className="space-y-6">
        {backButton}
        <ErrorState
          message={getApiErrorMessage(error, "Could not load this user.")}
          onRetry={refetch}
        />
      </div>
    );
  }

  const displayName = user.fullName?.trim() || user.account?.email?.split("@")[0] || "User";
  const profilePicture = user.profileImage || undefined;
  const email = user.account?.email ?? "—";
  const isBlocked = Boolean(user.account?.isBlocked);

  const statusNote = isBlocked
    ? [
        user.account?.blockedReason && `Blocked reason: ${user.account.blockedReason}`,
        `Block: ${formatBlockedUntil(user.account?.blockedUntil)}`,
      ]
        .filter(Boolean)
        .join(" · ")
    : user.isHidden
      ? "Profile hidden from the app community."
      : null;

  const isHideAction = pendingAction === "hide";

  return (
    <div className="space-y-6">
      {backButton}

      <UserAvatar
        name={displayName}
        size="lg"
        className="!h-20 !w-20 rounded-2xl text-lg"
        src={profilePicture}
      />

      <UserDetailsCard
        name={displayName}
        username={user.username ? `@${user.username}` : "—"}
        email={email}
        phoneNumber={user.phone}
        cityState={formatLocation(user.city, user.state)}
        experienceLevel={humanize(user.experienceLevel)}
        favoriteFishing={user.favoriteFishing?.map(humanize) ?? null}
        joinedOn={formatDate(user.createdAt)}
        verificationStatus={user.isIdentityVerified ? "Verified" : "Unverified"}
        status={isBlocked ? "Blocked" : user.account?.isVerified === false ? "Pending" : "Active"}
        note={statusNote || null}
      />

      <UserActivityCard user={user} />

      <div className="flex items-center gap-6 border-b border-dark-border/60 pb-1">
        <button
          onClick={() => setActiveTab("posts")}
          className={`text-sm font-bold pb-3 relative transition-all ${
            activeTab === "posts" ? "text-primary-lime" : "text-slate-400 hover:text-white"
          }`}
        >
          Community Post ({user.postsCount ?? 0})
          {activeTab === "posts" && (
            <span className="absolute bottom-0 left-0 w-full h-0.5 bg-primary-lime rounded-full" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("trips")}
          className={`text-sm font-bold pb-3 relative transition-all ${
            activeTab === "trips" ? "text-primary-lime" : "text-slate-400 hover:text-white"
          }`}
        >
          Trips Hosted ({user.tripsHosted ?? user.tripsHostedCount ?? 0})
          {activeTab === "trips" && (
            <span className="absolute bottom-0 left-0 w-full h-0.5 bg-primary-lime rounded-full" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("verification")}
          className={`text-sm font-bold pb-3 relative transition-all ${
            activeTab === "verification" ? "text-primary-lime" : "text-slate-400 hover:text-white"
          }`}
        >
          Verification ({user.verification ? 1 : 0})
          {activeTab === "verification" && (
            <span className="absolute bottom-0 left-0 w-full h-0.5 bg-primary-lime rounded-full" />
          )}
        </button>
      </div>

      {activeTab === "posts" && (
        <UserCommunityPostsTable userId={user._id} userName={displayName} userAvatar={profilePicture} />
      )}
      {activeTab === "trips" && (
        <UserTripsTable userId={user._id} userName={displayName} userAvatar={profilePicture} />
      )}
      {activeTab === "verification" && (
        <UserVerificationTab
          userId={user._id}
          userName={displayName}
          userEmail={email}
          isIdentityVerified={user.isIdentityVerified}
          isBlocked={isBlocked}
        />
      )}

      <div className="flex flex-wrap items-center gap-3 pt-4">
        {isBlocked ? (
          <CustomButton
            title="Unblock this User"
            function={() => setPendingAction("block")}
            variant="primary"
            icon={<Image src="/unblock-user.svg" alt="" width={17} height={17} />}
            className="!py-3.5 !px-7 font-bold !rounded-xl"
          />
        ) : (
          <CustomButton
            title="Block this User"
            function={() => setPendingAction("block")}
            variant="danger"
            icon={<Image src="/block-user.svg" alt="" width={17} height={17} />}
            className="!py-3.5 !px-7 font-bold !rounded-xl !bg-[#f83f45] !border-[#f83f45] !text-white"
          />
        )}

        <CustomButton
          title={user.isHidden ? "Unhide Profile" : "Hide Profile"}
          function={() => setPendingAction("hide")}
          variant="secondary"
          className="!py-3.5 !px-7 font-bold !rounded-xl"
        />
      </div>

      <WarningToaster
        isOpen={pendingAction !== null}
        onClose={closeAction}
        onConfirm={handleConfirm}
        loading={isMutating}
        title={
          isHideAction
            ? user.isHidden
              ? "Unhide Account !"
              : "Hide Account !"
            : isBlocked
              ? "Unblock Account !"
              : "Block Account !"
        }
        message={
          isHideAction
            ? user.isHidden
              ? "This user's profile will be visible in the app community again."
              : "This user's profile will be hidden from the app community. Their account stays active."
            : isBlocked
              ? "Are you sure you want to unblock this account? The user will regain access to the platform."
              : "Are you sure you want to block this account? The user will no longer be able to log in or access the platform."
        }
        withReason={pendingAction === "block" && !isBlocked}
        reasonValue={reason}
        onReasonChange={setReason}
        reasonPlaceholder="Add a short reason (optional)"
      />
    </div>
  );
}

/** v2 admin data not covered by UserDetailsCard: social counts, ratings, subscription, activity. */
function UserActivityCard({ user }: { user: AdminUserDetails }) {
  const rating = (r?: { average: number; count: number }) =>
    r && r.count ? `${r.average.toFixed(1)} ★ (${r.count})` : "—";
  const sub = user.subscription;
  const items: { label: string; value: React.ReactNode }[] = [
    { label: "Followers", value: user.followersCount ?? 0 },
    { label: "Following", value: user.followingCount ?? 0 },
    { label: "Buddies", value: user.buddiesCount ?? 0 },
    { label: "Trips Hosted", value: user.tripsHosted ?? user.tripsHostedCount ?? 0 },
    { label: "Host Rating", value: rating(user.hostRating) },
    { label: "Buddy Rating", value: rating(user.buddyRating) },
    {
      label: "Reports Against",
      value: (
        <span className={user.reportsAgainst ? "text-[#ff5252]" : undefined}>{user.reportsAgainst ?? 0}</span>
      ),
    },
    {
      label: "Subscription",
      value: sub
        ? `${humanize(sub.status)}${sub.tier ? ` · ${humanize(sub.tier)}` : ""}${
            sub.expiresAt ? ` · until ${formatDate(sub.expiresAt)}` : ""
          }`
        : "None",
    },
    { label: "Last Active", value: formatDate(user.account?.lastActiveAt) },
    { label: "Last Login", value: formatDate(user.account?.lastLoginAt) },
  ];
  return (
    <div className="bg-dark-card border border-dark-borderLight rounded-2xl overflow-hidden shadow-none">
      <div className="bg-[#021424] px-6 py-3 border-b border-dark-border/60">
        <h2 className="text-base font-bold text-white tracking-wide">Account & Activity</h2>
      </div>
      <div className="p-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 text-sm">
        {items.map((item) => (
          <div key={item.label}>
            <span className="text-xs font-medium text-slate-400 block mb-0.5">{item.label}</span>
            <span className="font-semibold text-white">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
