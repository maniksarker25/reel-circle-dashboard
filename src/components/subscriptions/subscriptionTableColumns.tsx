"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Tooltip } from "antd";
import type { ColumnsType } from "antd/es/table";
import UserAvatar from "@/components/common/UserAvatar";
import CustomButton from "@/components/common/CustomButton";
import type { AdminSubscriptionUserItem } from "@/types/subscription";
import { formatDateTime, timeAgo } from "@/utils/datetime";

interface BuildSubscriptionColumnsOptions {
  onGrant: (user: AdminSubscriptionUserItem) => void;
  onRevoke: (user: AdminSubscriptionUserItem) => void;
  onViewHistory: (user: AdminSubscriptionUserItem) => void;
  busyUserId?: string | null;
}

export function buildSubscriptionColumns({
  onGrant,
  onRevoke,
  onViewHistory,
  busyUserId,
}: BuildSubscriptionColumnsOptions): ColumnsType<AdminSubscriptionUserItem> {
  return [
    {
      title: "User Name",
      key: "user",
      align: "start",
      render: (_value, record) => {
        const displayName =
          record.fullName?.trim() ||
          record.username?.trim() ||
          record.account?.email?.split("@")[0] ||
          "Angler";
        const isSandbox = record.subscription?.environment === "SANDBOX";
        const handle = record.username ? `@${record.username}` : null;

        return (
          <Link href={`/users/${record._id}`} className="flex items-center gap-3 group">
            <UserAvatar
              name={displayName}
              size="sm"
              src={record.profileImage || undefined}
              className="group-hover:border-primary-lime/60 transition-colors"
            />
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-semibold text-white group-hover:text-primary-lime transition-colors text-xs truncate">
                  {displayName}
                </span>
                {isSandbox && (
                  <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-[#3b2d07] text-[#fbbf24] border border-[#78540b]">
                    SANDBOX
                  </span>
                )}
              </div>
              {handle && (
                <span className="text-[11px] text-slate-400 group-hover:text-slate-300 transition-colors leading-tight truncate">
                  {handle}
                </span>
              )}
            </div>
          </Link>
        );
      },
    },
    {
      title: "Email",
      key: "email",
      align: "start",
      render: (_value, record) => (
        <span className="text-slate-300 text-xs">{record.account?.email ?? "—"}</span>
      ),
    },
    {
      title: "Status",
      key: "status",
      align: "start",
      render: (_value, record) => {
        const status = (record.subscription?.status || "").toLowerCase();
        let badgeStyle = "bg-dark-hover text-white border border-dark-borderLight";
        let label = "Unsubscribed";

        if (status === "active") {
          badgeStyle = "bg-[#0c4728]/70 text-[#2ce67a] border border-[#16693d]";
          label = "Active";
        } else if (status === "trial") {
          badgeStyle = "bg-[#003b5c]/70 text-[#38bdf8] border border-[#009ce3]";
          label = "14-Day Trial";
        } else if (status === "lifetime") {
          badgeStyle = "bg-[#1f3d0c]/70 text-[#7ac925] border border-[#7ac925]";
          label = "Lifetime VIP";
        } else if (status === "expired") {
          badgeStyle = "bg-[#3d161a]/70 text-[#ff5252] border border-[#7a2228]";
          label = "Expired";
        } else if (status === "refunded") {
          badgeStyle = "bg-[#42330b]/70 text-[#eab308] border border-[#71540f]";
          label = "Refunded";
        } else if (status === "cancelled") {
          badgeStyle = "bg-[#42330b]/70 text-[#eab308] border border-[#71540f]";
          label = "Cancelled";
        } else if (status === "billing_issue") {
          badgeStyle = "bg-[#3d161a]/70 text-[#ff9f0a] border border-[#7a2228]";
          label = "Billing Issue";
        } else if (status === "none" || !status) {
          badgeStyle = "bg-[#021424] text-slate-400 border border-[#0a3452]";
          label = "Unsubscribed";
        }

        return (
          <span
            className={`inline-flex items-center justify-center px-3 py-1 text-xs font-semibold rounded-full shadow-none ${badgeStyle}`}
          >
            {label}
          </span>
        );
      },
    },
    {
      title: "Plan / Tier",
      key: "tier",
      align: "start",
      render: (_value, record) => {
        const status = (record.subscription?.status || "").toLowerCase();
        const tier = record.subscription?.tier;

        // If user is expired, refunded, or has no active access, do not show active Lifetime
        if (status === "expired") {
          return (
            <span className="text-xs text-slate-400">
              Expired {tier ? `(${tier.toUpperCase()})` : ""}
            </span>
          );
        }
        if (status === "refunded") {
          return <span className="text-xs text-[#eab308]">Refunded</span>;
        }
        if (status === "none" || !status) {
          return <span className="text-xs text-slate-500">—</span>;
        }
        if (status === "lifetime") {
          return <span className="text-xs font-bold text-primary-lime">Lifetime VIP</span>;
        }
        if (status === "trial") {
          return <span className="text-xs font-medium text-[#38bdf8]">Free Trial</span>;
        }

        // prices live in the store / RevenueCat, so only the tier is shown here
        let tierLabel = "Active Plan";
        if (tier === "yearly" || tier === "annual") tierLabel = "Annual";
        else if (tier === "monthly") tierLabel = "Monthly";
        else if (tier === "vip" || tier === "manual") tierLabel = "Admin grant";
        else if (tier) tierLabel = tier.toUpperCase();

        return (
          <div className="flex flex-col">
            <span className="text-xs font-medium text-slate-200">{tierLabel}</span>
            {record.subscription?.environment === "SANDBOX" && (
              <span className="text-[10px] text-amber-400 font-mono">Test Account</span>
            )}
          </div>
        );
      },
    },
    {
      title: "Expiration",
      key: "expires_at",
      align: "start",
      render: (_value, record) => {
        const expiresAt = record.subscription?.expiresAt;
        if (record.subscription?.status === "lifetime") {
          return <span className="text-xs font-bold text-[#7ac925]">Never (Lifetime)</span>;
        }

        if (!expiresAt) {
          return <span className="text-slate-500 text-xs">—</span>;
        }

        const expDate = new Date(expiresAt);
        const isPast = expDate.getTime() < Date.now();

        return (
          <div className="flex flex-col">
            <span
              className={`text-xs font-medium ${isPast ? "text-[#ff5252]" : "text-[#38bdf8]"}`}
            >
              {timeAgo(expiresAt)}
            </span>
            <span className="text-[10px] text-[#94a3b8]">
              {formatDateTime(expiresAt)}
            </span>
          </div>
        );
      },
    },
    {
      title: "Actions",
      key: "actions",
      align: "end",
      width: 160,
      render: (_value, record) => {
        const isBusy = busyUserId === record._id;

        return (
          <div className="flex items-center justify-end gap-2">
            {/* View Audit Logs */}
            <Tooltip title="View subscription audit history">
              <span>
                <CustomButton
                  title=""
                  function={() => onViewHistory(record)}
                  variant="secondary"
                  disabled={isBusy}
                  icon={
                    <Image
                      src="/eye.svg"
                      alt="View History"
                      width={16}
                      height={16}
                      className="w-4 h-4"
                    />
                  }
                  className="table-eye-action !p-2.5 !rounded-xl"
                />
              </span>
            </Tooltip>

            {/* Grant / Extend */}
            <Tooltip title="Grant or extend subscription access">
              <span>
                <CustomButton
                  title=""
                  function={() => onGrant(record)}
                  variant="secondary"
                  disabled={isBusy}
                  icon={
                    <Image
                      src="/enabled.svg"
                      alt="Grant VIP"
                      width={16}
                      height={16}
                      className="w-4 h-4"
                    />
                  }
                  className="!p-2.5 !rounded-xl border-[#16693d] bg-[#0c4728]/50 hover:bg-[#0c4728]"
                />
              </span>
            </Tooltip>

            {/* Revoke (Only when active) */}
            {record.subscription?.isActive && (
              <Tooltip title="Revoke active subscription access">
                <span>
                  <CustomButton
                    title=""
                    function={() => onRevoke(record)}
                    variant="danger"
                    disabled={isBusy}
                    icon={
                      <Image
                        src="/disabled.svg"
                        alt="Revoke Access"
                        width={16}
                        height={16}
                        className="w-4 h-4"
                      />
                    }
                    className="!p-2.5 !rounded-xl border-[#8a2424] bg-[#571818]/50 hover:bg-[#571818]"
                  />
                </span>
              </Tooltip>
            )}
          </div>
        );
      },
    },
  ];
}
