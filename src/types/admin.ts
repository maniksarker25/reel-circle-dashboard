/* ------------------------------------------------------------------ *
 * Shared
 * ------------------------------------------------------------------ */

/** `meta` of every paginated v2 list. */
export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPage: number;
}

/** A paginated list after `unwrapEnvelope` (see redux/api/baseApi.ts). */
export interface Paginated<T> {
  items: T[];
  meta: PageMeta;
}

/** `{ _id, fullName, username, profileImage, isIdentityVerified }` embedded everywhere. */
export interface ProfileCard {
  _id: string;
  fullName: string;
  username: string;
  profileImage?: string | null;
  isIdentityVerified?: boolean;
}

export interface RatingSummary {
  average: number;
  count: number;
}

/* ------------------------------------------------------------------ *
 * Dashboard
 * ------------------------------------------------------------------ */

export interface DashboardStats {
  totalUsers: number;
  verifiedAnglers: number;
  pendingVerifications: number;
  reportedPosts: number;
  supportTickets: number;
  activeSubscriptions: number;
  totalPosts: number;
  upcomingTrips: number;
}

export const ACTIVITY_PERIODS = ["today", "yesterday", "this_week", "this_month"] as const;

export type ActivityPeriod = (typeof ACTIVITY_PERIODS)[number];

export interface ActivityMetric {
  current: number;
  previous: number;
  /** 100 when previous is 0 and current > 0; 0 when both are 0 */
  changePercent: number;
}

export interface DashboardActivities {
  period: string;
  newUsers: ActivityMetric;
  verificationRequests: ActivityMetric;
  supportTickets: ActivityMetric;
  newPosts: ActivityMetric;
}

/* ------------------------------------------------------------------ *
 * Users
 * ------------------------------------------------------------------ */

export const USER_STATUS_FILTERS = ["active", "blocked", "hidden", "unverified"] as const;

export type UserStatusFilter = (typeof USER_STATUS_FILTERS)[number];

export interface UserAccountSummary {
  _id: string;
  email: string;
  isBlocked: boolean;
  blockedReason?: string | null;
  blockedUntil?: string | null;
  isVerified: boolean;
  isOnboardingComplete: boolean;
  lastActiveAt?: string | null;
}

/** Row of GET /admin/users (and recent / hidden / blocked). `_id` = profile id. */
export interface AdminUserListItem {
  _id: string;
  fullName: string;
  username: string;
  profileImage?: string | null;
  city?: string | null;
  state?: string | null;
  isIdentityVerified: boolean;
  isHidden: boolean;
  postsCount: number;
  followersCount: number;
  account?: UserAccountSummary | null;
  createdAt?: string | null;
}

export interface UserAccountDetails extends UserAccountSummary {
  role: string;
  profileId: string;
  isActive: boolean;
  timezone?: string | null;
  notificationEnabled?: boolean;
  lastLoginAt?: string | null;
}

export interface UserSubscriptionSummary {
  _id: string;
  status: string;
  isActive: boolean;
  tier?: string | null;
  periodType?: string | null;
  store?: string | null;
  productId?: string | null;
  environment?: string | null;
  expiresAt?: string | null;
  cancelAtPeriodEnd?: boolean;
}

export interface UserVerificationSummary {
  _id: string;
  status: string;
  idType?: string | null;
  submittedAt?: string | null;
  reviewedAt?: string | null;
  rejectionReason?: string | null;
}

/** GET /admin/users/:userId */
export interface AdminUserDetails {
  _id: string;
  user: string;
  fullName: string;
  username: string;
  phone?: string | null;
  profileImage?: string | null;
  bio?: string | null;
  city?: string | null;
  state?: string | null;
  experienceLevel?: string | null;
  favoriteFishing?: string[];
  isIdentityVerified: boolean;
  isHidden: boolean;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  buddiesCount: number;
  tripsHostedCount: number;
  hostRating?: RatingSummary;
  buddyRating?: RatingSummary;
  createdAt?: string | null;
  updatedAt?: string | null;
  account?: UserAccountDetails | null;
  subscription?: UserSubscriptionSummary;
  verification?: UserVerificationSummary;
  tripsHosted: number;
  reportsAgainst: number;
}

/** Query params shared by /users, /users/hidden, /users/blocked and /dashboard/recent-users. */
export interface UserListQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: UserStatusFilter | "";
}

export interface UpdateUserStatusPayload {
  userId: string;
  isBlocked: boolean;
  reason?: string;
  /** 1-3650; omitted/null = permanent */
  days?: number | null;
}

export interface UpdateUserStatusResponse {
  userId: string;
  isBlocked: boolean;
  blockedUntil: string | null;
}

export interface UpdateUserVisibilityPayload {
  userId: string;
  isHidden: boolean;
}

/* ------------------------------------------------------------------ *
 * Admin profile
 * ------------------------------------------------------------------ */

export interface AdminProfileDoc {
  _id: string;
  user: string;
  name: string;
  email: string;
  phone?: string | null;
  profileImage?: string | null;
  isActive?: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
}

/** GET /admin/profile. Top-level `_id` is the account id. */
export interface AdminProfile {
  _id: string;
  email: string;
  role: string;
  createdAt?: string | null;
  lastLoginAt?: string | null;
  /** null until the admin saves a profile */
  profile: AdminProfileDoc | null;
  /** display name (falls back to the email prefix) */
  name: string;
  initials: string;
}

export interface UpdateAdminProfilePayload {
  name?: string;
  phone?: string;
  email?: string;
  /** Optional new avatar, sent as multipart/form-data. */
  file?: File | null;
}

export interface UpdateAdminPasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}
