"use client";

import React, { useState } from "react";
import { Select } from "antd";
import ActivityItem from "@/components/common/ActivityItem";
import { ErrorState, SkeletonBlock } from "@/components/common/QueryStateView";
import { useGetDashboardActivitiesQuery } from "@/redux/features/dashboard/dashboardApi";
import { getApiErrorMessage } from "@/utils/apiError";
import type { ActivityData } from "@/types";
import type { ActivityMetric, ActivityPeriod, DashboardActivities } from "@/types/admin";

const PERIOD_OPTIONS: { value: ActivityPeriod; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "this_week", label: "This Week" },
  { value: "this_month", label: "This Month" },
];

/** What each period is compared with (v2 no longer sends the wording). */
const PREVIOUS_LABEL: Record<ActivityPeriod, string> = {
  today: "yesterday",
  yesterday: "the day before",
  this_week: "last week",
  this_month: "last month",
};

const ROWS: ReadonlyArray<{
  key: keyof Pick<DashboardActivities, "newUsers" | "verificationRequests" | "supportTickets" | "newPosts">;
  title: string;
  iconType: ActivityData["iconType"];
}> = [
  { key: "newUsers", title: "Users Joined", iconType: "users" },
  { key: "verificationRequests", title: "New Verifications", iconType: "verification" },
  { key: "supportTickets", title: "New Help & Support", iconType: "support" },
  { key: "newPosts", title: "New Posts", iconType: "users" },
];

function toActivityData(
  id: string,
  title: string,
  iconType: ActivityData["iconType"],
  metric: ActivityMetric | undefined,
  period: ActivityPeriod
): ActivityData {
  const change = metric?.changePercent ?? 0;
  const percentage = `${Math.abs(Math.round(change))}%`;
  const previous = PREVIOUS_LABEL[period];
  return {
    id,
    title,
    iconType,
    count: String(metric?.current ?? 0),
    percentage,
    isHigher: change > 0,
    isFlat: change === 0,
    comparisonText:
      change === 0
        ? `Same as ${previous}`
        : `${percentage} ${change > 0 ? "higher" : "lower"} than ${previous}`,
  };
}

export default function ActivitySection() {
  const [period, setPeriod] = useState<ActivityPeriod>("today");
  const { data, isFetching, isError, error, refetch } = useGetDashboardActivitiesQuery(period);

  const periodLabel = PERIOD_OPTIONS.find((option) => option.value === period)?.label ?? "Today";

  return (
    <div className="bg-dark-card border border-dark-borderLight rounded-2xl p-5 mb-6  shadow-none">
      <div className="flex items-center justify-between pb-4 border-b border-dark-border/40 mb-4">
        <h3 className="text-base font-bold text-white tracking-wide">
          Showing Activities For {periodLabel}
        </h3>
        <Select<ActivityPeriod>
          value={period}
          onChange={setPeriod}
          className="w-36"
          options={PERIOD_OPTIONS}
        />
      </div>

      {isError ? (
        <ErrorState
          message={getApiErrorMessage(error, "Could not load activity analytics.")}
          onRetry={refetch}
        />
      ) : isFetching && !data ? (
        <div className="flex flex-col gap-2" aria-busy="true" aria-label="Loading activities">
          {ROWS.map((row) => (
            <SkeletonBlock key={row.key} className="h-16" />
          ))}
        </div>
      ) : (
        <div className={`flex flex-col gap-2 transition-opacity ${isFetching ? "opacity-60" : ""}`}>
          {ROWS.map((row) => (
            <ActivityItem
              key={row.key}
              data={toActivityData(row.key, row.title, row.iconType, data?.[row.key], period)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
