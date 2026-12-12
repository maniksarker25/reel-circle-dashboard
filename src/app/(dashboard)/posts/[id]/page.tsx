"use client";

import React from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import PostMediaGallery from "@/components/posts/PostMediaGallery";
import PostInfoCards from "@/components/posts/PostInfoCards";
import PostEngagementCards from "@/components/posts/PostEngagementCards";
import { useGetContentDetailQuery } from "@/redux/features/content/contentApi";
import { ErrorState, SkeletonBlock } from "@/components/common/QueryStateView";
import { getApiErrorMessage } from "@/utils/apiError";
import { formatDate } from "@/utils/user";

export default function PostDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const postId = params?.id ?? "";

  const { data, isLoading, isError, error, refetch } = useGetContentDetailQuery(postId, {
    skip: !postId,
  });

  const backButton = (
    <div className="flex items-center gap-3 mb-2">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-xl font-bold text-white hover:text-primary-lime transition-colors"
      >
        <span className="flex items-center justify-center cursor-pointer hover:opacity-80 transition-opacity">
          <Image src="/back-array.svg" alt="Back" width={32} height={32} className="w-8 h-8" />
        </span>
        <span>Community post</span>
      </button>
    </div>
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        {backButton}
        <SkeletonBlock className="h-72 w-full max-w-xl !rounded-2xl" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <SkeletonBlock className="h-40 !rounded-2xl" />
            <SkeletonBlock className="h-32 !rounded-2xl" />
          </div>
          <SkeletonBlock className="h-64 !rounded-2xl" />
        </div>
      </div>
    );
  }

  if (isError || !data || data.type !== "post") {
    return (
      <div className="space-y-6">
        {backButton}
        <ErrorState
          message={
            data && data.type !== "post"
              ? "This id belongs to a trip, not a post."
              : getApiErrorMessage(error, "Could not load post details.")
          }
          onRetry={refetch}
        />
      </div>
    );
  }

  const post = data.item;
  const moderation = post.isDeleted
    ? `Deleted${post.deletedAt ? ` on ${formatDate(post.deletedAt)}` : ""}`
    : post.isHidden
      ? `Hidden${post.hiddenReason ? `: ${post.hiddenReason}` : ""}`
      : null;

  return (
    <div className="space-y-6">
      {backButton}

      <PostMediaGallery images={post?.images} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <PostInfoCards
            authorName={post.author?.fullName}
            authorUsername={post.author?.username}
            createdAt={post.createdAt}
            caption={post.caption}
          />
          {(moderation || post.reportsCount > 0) && (
            <div className="mt-6 rounded-xl border border-[#7a2228] bg-[#3d161a]/40 px-4 py-3 text-xs text-slate-300 space-y-1">
              {moderation && <p className="font-semibold text-[#ff7575]">{moderation}</p>}
              {post.reportsCount > 0 && (
                <p>
                  Reported {post.reportsCount} time{post.reportsCount === 1 ? "" : "s"}. Moderate it
                  from the Reports page (hide, remove or ban the author).
                </p>
              )}
            </div>
          )}
        </div>
        <div>
          <PostEngagementCards
            city={[post.city, post.state].filter(Boolean).join(", ") || null}
            likesCount={post.reactionsCount}
            commentsCount={post.commentsCount}
            viewsCount={post.viewsCount}
            sharesCount={post.sharesCount}
            reactions={post.reactionCounts}
          />
        </div>
      </div>

    </div>
  );
}

