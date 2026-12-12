import type { ProfileCard } from "@/types/admin";

export type SubscriptionStatusType =
  | "all"
  | "trial"
  | "active"
  | "cancelled"
  | "expired"
  | "billing_issue"
  | "lifetime"
  | "refunded"
  | "none";

export const SUBSCRIPTION_TIERS = ["monthly", "yearly", "annual", "vip", "manual", "lifetime"] as const;

export type SubscriptionTier = (typeof SUBSCRIPTION_TIERS)[number];

export interface SubscriptionRecord {
  _id: string;
  status: string;
  isActive: boolean;
  tier?: string | null;
  periodType?: string | null;
  store?: string | null;
  productId?: string | null;
  entitlementId?: string | null;
  /** PRODUCTION | SANDBOX */
  environment?: string | null;
  originalPurchaseAt?: string | null;
  latestPurchaseAt?: string | null;
  expiresAt?: string | null;
  cancelAtPeriodEnd?: boolean;
  grantedBy?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

/** Row of GET /admin/subscriptions/users. `_id` = profile id. */
export interface AdminSubscriptionUserItem {
  _id: string;
  fullName?: string | null;
  username?: string | null;
  profileImage?: string | null;
  createdAt?: string | null;
  account?: { _id: string; email: string; isBlocked: boolean } | null;
  /** absent when the user never had a subscription */
  subscription?: SubscriptionRecord | null;
}

export interface AdminSubscriptionStats {
  totalUsers: number;
  activeSubscriptions: number;
  trialSubscriptions: number;
  expiringIn7Days: number;
  sandboxSubscriptions: number;
  conversionRatePercent: number;
  byStatus: Record<string, number>;
  byTier: Record<string, number>;
}

export interface AdminSubscriptionHistoryItem {
  _id: string;
  user?: ProfileCard | null;
  /** webhook | client_sync | admin | system */
  source: string;
  previousStatus?: string | null;
  newStatus: string;
  isActive: boolean;
  tier?: string | null;
  periodType?: string | null;
  expiresAt?: string | null;
  reason?: string | null;
  /** admin actions only */
  actor?: { _id: string; name?: string | null; email?: string | null } | null;
  createdAt: string;
}

export interface AdminSubscriptionQuery {
  page?: number;
  limit?: number;
  status?: SubscriptionStatusType | string;
  tier?: SubscriptionTier | "";
  isActive?: boolean;
  search?: string;
}

export interface AdminGrantSubscriptionPayload {
  userId?: string;
  userIds?: string[];
  /** 1-3650, default 30 */
  days?: number;
  isLifetime?: boolean;
  tier?: SubscriptionTier;
  reason?: string;
}

export interface AdminGrantSubscriptionResponse {
  grantedCount: number;
  grantedUserIds: string[];
  subscriptionStatus: string;
  expiresAt: string | null;
}

export interface AdminRevokeSubscriptionPayload {
  userId: string;
  reason?: string;
}

export interface AdminRevokeSubscriptionResponse {
  userId: string;
  isSubscriptionActive: boolean;
  subscriptionStatus: string;
}

export interface SubscriptionPlanItem {
  id: string;
  name: string;
  price: number;
  priceFormatted: string;
  currency: string;
  billingPeriod: string;
  trialDays: number;
  trialDescription: string;
  savingsBadge?: string | null;
  isPopular: boolean;
}

export interface SubscriptionPlansResponse {
  entitlementId: string;
  trialPeriodDays: number;
  trialPolicyNote: string;
  plans: SubscriptionPlanItem[];
}
