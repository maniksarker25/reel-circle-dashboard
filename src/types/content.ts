import type { ProfileCard } from "@/types/admin";

export interface ReactionCounts {
  like?: number;
  love?: number;
  fire?: number;
  haha?: number;
  dislike?: number;
  [key: string]: number | undefined;
}

/** Post as returned by GET /admin/users/:userId/content?type=posts and /admin/content/:id. */
export interface PostItem {
  _id: string;
  author: ProfileCard;
  caption?: string | null;
  images: string[];
  hashtags?: string[];
  city?: string | null;
  state?: string | null;
  reactionsCount: number;
  reactionCounts?: ReactionCounts;
  commentsCount: number;
  sharesCount: number;
  savesCount: number;
  viewsCount: number;
  reportsCount: number;
  isPinned: boolean;
  isArchived: boolean;
  isHidden: boolean;
  hiddenReason?: string | null;
  isDeleted: boolean;
  deletedAt?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export type TripStatus = "upcoming" | "completed" | "cancelled";

/** Trip document. In user content lists `host` is the profile id string. */
export interface TripItem {
  _id: string;
  host: ProfileCard | string;
  name: string;
  coverPhoto?: string | null;
  description?: string | null;
  waterType?: string | null;
  fishingFrom?: string | null;
  boatType?: string | null;
  requiredSkillLevel?: string | null;
  whatToBring?: string[];
  /** exact start in UTC */
  startAt: string;
  /** IANA zone of the meeting place */
  timezone?: string | null;
  rsvpDeadline?: string | null;
  openSpots: number;
  acceptedCount: number;
  pendingCount: number;
  meetingAddress?: string | null;
  city?: string | null;
  state?: string | null;
  status: TripStatus | string;
  completedAt?: string | null;
  cancelledAt?: string | null;
  cancelReason?: string | null;
  ratingAverage?: number;
  ratingCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface TripMember {
  user: ProfileCard;
  /** when the host accepted the request */
  joinedAt?: string | null;
}

/** Trip from GET /admin/content/:id: host is a card and members are included. */
export interface TripDetail extends TripItem {
  host: ProfileCard;
  members: TripMember[];
}

export type UserContentType = "posts" | "trips";

export interface UserContentQuery {
  userId: string;
  page?: number;
  limit?: number;
}

/** GET /admin/content/:itemId */
export type ContentDetailResponse =
  | { type: "post"; item: PostItem }
  | { type: "trip"; item: TripDetail };
