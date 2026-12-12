"use client";

import React from "react";
import StatCard from "@/components/common/StatCard";
import { ErrorState, SkeletonBlock } from "@/components/common/QueryStateView";
import { useGetDashboardStatsQuery } from "@/redux/features/dashboard/dashboardApi";
import { getApiErrorMessage } from "@/utils/apiError";
import type { MetricCardData } from "@/types";
import type { DashboardStats } from "@/types/admin";

/** Card order and presentation are fixed; only the numbers come from the API. */
const CARDS: ReadonlyArray<{
  key: keyof DashboardStats;
  title: string;
  iconType: MetricCardData["iconType"];
  valueColor?: string;
  href: string;
}> = [
  { key: "totalUsers", title: "Total Users", iconType: "users", href: "/users" },
  { key: "verifiedAnglers", title: "Verified Anglers", iconType: "anglers", href: "/verification?status=approved" },
  { key: "pendingVerifications", title: "Pending Verify", iconType: "pending", valueColor: "#ff5252", href: "/verification?status=pending_admin_approval" },
  { key: "reportedPosts", title: "Open Reports", iconType: "reports", valueColor: "#ff5252", href: "/reported-posts" },
  { key: "supportTickets", title: "Help & Support", iconType: "support", href: "/help-support" },
  { key: "activeSubscriptions", title: "Active Subscriptions", iconType: "anglers", href: "/subscriptions" },
  { key: "totalPosts", title: "Total Posts", iconType: "users", href: "/users" },
  { key: "upcomingTrips", title: "Upcoming Trips", iconType: "users", href: "/users" },
];

const GRID_CLASSES = "grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-5 mb-6";

export default function MetricsGrid() {
  const { data, isLoading, isError, error, refetch } = useGetDashboardStatsQuery();

  if (isLoading) {
    return (
      <div className={GRID_CLASSES} aria-busy="true" aria-label="Loading dashboard metrics">
        {CARDS.map((card) => (
          <SkeletonBlock key={card.key} className="h-36 !rounded-2xl" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorState
        className="mb-6"
        message={getApiErrorMessage(error, "Could not load the dashboard metrics.")}
        onRetry={refetch}
      />
    );
  }

  return (
    <div className={GRID_CLASSES}>
      {CARDS.map((card) => (
        <StatCard
          key={card.key}
          data={{
            id: card.key,
            title: card.title,
            value: data?.[card.key] ?? 0,
            iconType: card.iconType,
            valueColor: card.valueColor,
            href: card.href,
          }}
        />
      ))}
    </div>
  );
}
