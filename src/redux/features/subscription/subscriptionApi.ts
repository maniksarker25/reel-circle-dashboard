import { baseApi } from "@/redux/api/baseApi";
import { cleanParams } from "@/redux/api/queryParams";
import type { Paginated } from "@/types/admin";
import type {
  AdminGrantSubscriptionPayload,
  AdminGrantSubscriptionResponse,
  AdminRevokeSubscriptionPayload,
  AdminRevokeSubscriptionResponse,
  AdminSubscriptionHistoryItem,
  AdminSubscriptionQuery,
  AdminSubscriptionStats,
  AdminSubscriptionUserItem,
  SubscriptionPlansResponse,
} from "@/types/subscription";

const DEFAULT_QUERY: AdminSubscriptionQuery = { page: 1, limit: 10 };

const changedTags = [
  { type: "Subscription" as const, id: "STATS" },
  { type: "Subscription" as const, id: "LIST" },
  { type: "Subscription" as const, id: "HISTORY" },
  { type: "User" as const, id: "LIST" },
  { type: "Dashboard" as const, id: "STATS" },
];

export const subscriptionApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSubscriptionStats: builder.query<AdminSubscriptionStats, void>({
      query: () => "/admin/subscriptions/stats",
      providesTags: [{ type: "Subscription", id: "STATS" }],
    }),

    getSubscriptionUsers: builder.query<Paginated<AdminSubscriptionUserItem>, AdminSubscriptionQuery | void>({
      query: (params) => {
        const { status, ...rest } = params ?? {};
        return {
          url: "/admin/subscriptions/users",
          params: cleanParams({ ...DEFAULT_QUERY, ...rest, status: status === "all" ? undefined : status }),
        };
      },
      providesTags: (result) => [
        { type: "Subscription", id: "LIST" },
        ...(result?.items ?? []).map((u) => ({ type: "Subscription" as const, id: u._id })),
      ],
    }),

    getUserSubscriptionHistory: builder.query<
      Paginated<AdminSubscriptionHistoryItem>,
      { userId: string; page?: number; limit?: number }
    >({
      query: ({ userId, page = 1, limit = 20 }) => ({
        url: `/admin/subscriptions/users/${userId}/history`,
        params: { page, limit },
      }),
      providesTags: (_result, _error, { userId }) => [
        { type: "Subscription", id: "HISTORY" },
        { type: "Subscription", id: `HISTORY_${userId}` },
      ],
    }),

    getSubscriptionPlans: builder.query<SubscriptionPlansResponse, void>({
      query: () => "/subscriptions/plans",
      providesTags: [{ type: "Subscription", id: "PLANS" }],
    }),

    grantSubscription: builder.mutation<AdminGrantSubscriptionResponse, AdminGrantSubscriptionPayload>({
      query: (body) => ({ url: "/admin/subscriptions/grant", method: "POST", body }),
      invalidatesTags: changedTags,
    }),

    revokeSubscription: builder.mutation<AdminRevokeSubscriptionResponse, AdminRevokeSubscriptionPayload>({
      query: (body) => ({ url: "/admin/subscriptions/revoke", method: "POST", body }),
      invalidatesTags: changedTags,
    }),
  }),
});

export const {
  useGetSubscriptionStatsQuery,
  useGetSubscriptionUsersQuery,
  useGetUserSubscriptionHistoryQuery,
  useGetSubscriptionPlansQuery,
  useGrantSubscriptionMutation,
  useRevokeSubscriptionMutation,
} = subscriptionApi;
