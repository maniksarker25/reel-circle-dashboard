"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import TripInfoCards from "@/components/trips/TripInfoCards";
import TripTimelineCard from "@/components/trips/TripTimelineCard";
import ConfirmedBuddiesTable from "@/components/trips/ConfirmedBuddiesTable";
import { useGetContentDetailQuery } from "@/redux/features/content/contentApi";
import { ErrorState, SkeletonBlock } from "@/components/common/QueryStateView";
import { getApiErrorMessage } from "@/utils/apiError";
import { formatInZone } from "@/utils/datetime";

export default function TripDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const tripId = params?.id ?? "";

  const { data, isLoading, isError, error, refetch } = useGetContentDetailQuery(tripId, {
    skip: !tripId,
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
        <span>Trip Details</span>
      </button>
    </div>
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        {backButton}
        <SkeletonBlock className="h-64 w-full max-w-xl !rounded-2xl" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <SkeletonBlock className="h-44 !rounded-2xl" />
            <SkeletonBlock className="h-32 !rounded-2xl" />
            <SkeletonBlock className="h-56 !rounded-2xl" />
          </div>
          <SkeletonBlock className="h-64 !rounded-2xl" />
        </div>
      </div>
    );
  }

  if (isError || !data || data.type !== "trip") {
    return (
      <div className="space-y-6">
        {backButton}
        <ErrorState
          message={
            data && data.type !== "trip"
              ? "This id belongs to a post, not a trip."
              : getApiErrorMessage(error, "Could not load trip details.")
          }
          onRetry={refetch}
        />
      </div>
    );
  }

  const trip = data.item;
  const whatToBring = trip.whatToBring ?? [];
  const coverPhoto =
    trip.coverPhoto ||
    "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&auto=format&fit=crop";

  return (
    <div className="space-y-6">
      {backButton}

      {/* Hero Cover Photo */}
      <div className="w-full max-w-xl h-48 sm:h-64 rounded-2xl overflow-hidden bg-[#041c2e] border border-dark-borderLight relative flex items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-t from-[#020d18] via-transparent to-transparent z-10" />
        <img
          src={coverPhoto}
          alt={trip.name || "Trip cover"}
          className="w-full h-full object-cover z-0"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <TripInfoCards trip={trip} />

          {/* What to Bring */}
          <div className="bg-dark-card border border-dark-borderLight rounded-2xl overflow-hidden shadow-none">
            <div className="bg-[#021424] px-5 py-3 border-b border-dark-border/60">
              <h3 className="text-sm font-bold text-white">What to Bring</h3>
            </div>
            {whatToBring.length > 0 ? (
              <ul className="p-5 space-y-2 text-xs text-slate-300">
                {whatToBring.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary-lime shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-5 text-xs text-slate-400">
                No special gear or items listed for this trip.
              </div>
            )}
          </div>

          <ConfirmedBuddiesTable joinedMembers={trip.members} />

        </div>

        <div>
          <TripTimelineCard
            createdAt={trip.createdAt}
            tripDate={formatInZone(trip.startAt, trip.timezone)}
            completedAt={trip.completedAt}
            status={trip.status}
          />
        </div>
      </div>

    </div>
  );
}

