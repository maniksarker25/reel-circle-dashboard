/** Display values returned by the API (capitalised). */
export type AdStatus = "Active" | "Scheduled" | "Expired" | "Paused";

/** Filter values sent in the query (lower-case); "All" = no filter. */
export const AD_STATUS_FILTERS = ["All", "Active", "Scheduled", "Expired", "Paused"] as const;

export type AdStatusFilter = (typeof AD_STATUS_FILTERS)[number];

export interface Advertisement {
  _id: string;
  title?: string | null;
  bannerUrl?: string | null;
  redirectUrl: string;
  startDate?: string | null;
  endDate?: string | null;
  isActive?: boolean;
  isDeleted?: boolean;
  impressionsCount?: number;
  clicksCount?: number;
  createdBy?: string | AdCreatorAdmin | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  /** list and detail rows only */
  status?: AdStatus | string | null;
}

export interface AdCreatorAdmin {
  _id: string;
  name?: string | null;
  email?: string | null;
  profileImage?: string | null;
}

export interface AdClickEvent {
  _id: string;
  advertisement: string;
  /** absent for guests */
  user?: { _id: string; fullName?: string | null; profileImage?: string | null } | null;
  ipAddress?: string | null;
  createdAt?: string | null;
}

export interface AdvertisementDetails extends Omit<Advertisement, "createdBy"> {
  /** last 20 clicks */
  recentClicks?: AdClickEvent[];
  /** absent if that admin no longer exists */
  createdBy?: AdCreatorAdmin | null;
}

export interface AdListQuery {
  page?: number;
  limit?: number;
  status?: AdStatusFilter;
  search?: string;
}

export interface CreateAdvertisementPayload {
  file: File;
  redirectUrl: string;
  /** ISO date-time strings. */
  startDate: string;
  endDate: string;
  title?: string;
}

export interface UpdateAdvertisementPayload {
  adId: string;
  file?: File | null;
  redirectUrl?: string;
  startDate?: string;
  endDate?: string;
  title?: string;
  isActive?: boolean;
}

export interface AdSettings {
  _id?: string;
  isAdEnabled: boolean;
  /** an ad after every N-th post (2-50) */
  feedInterval: number;
  /** null = unlimited */
  maxAdsPerPage?: number | null;
  updatedAt?: string | null;
}

export type AdSettingsPayload = {
  isAdEnabled?: boolean;
  feedInterval?: number;
  maxAdsPerPage?: number | null;
};
