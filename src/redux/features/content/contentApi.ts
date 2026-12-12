import { baseApi } from "@/redux/api/baseApi";
import { cleanParams } from "@/redux/api/queryParams";
import type { Paginated } from "@/types/admin";
import type { ContentDetailResponse, PostItem, TripItem, UserContentQuery } from "@/types/content";

export const contentApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /** A user's posts, hidden and deleted ones included. */
    getUserPosts: builder.query<Paginated<PostItem>, UserContentQuery>({
      query: ({ userId, page = 1, limit = 10 }) => ({
        url: `/admin/users/${userId}/content`,
        params: cleanParams({ type: "posts", page, limit }),
      }),
      providesTags: (result, _error, { userId }) => [
        { type: "Post", id: `LIST-${userId}` },
        { type: "Post", id: "LIST" },
        ...(result?.items ?? []).map((p) => ({ type: "Post" as const, id: p._id })),
      ],
    }),

    /** Trips the user hosts (v2 does not list trips the user only joined). */
    getUserTrips: builder.query<Paginated<TripItem>, UserContentQuery>({
      query: ({ userId, page = 1, limit = 10 }) => ({
        url: `/admin/users/${userId}/content`,
        params: cleanParams({ type: "trips", page, limit }),
      }),
      providesTags: (result, _error, { userId }) => [
        { type: "Trip", id: `LIST-${userId}` },
        ...(result?.items ?? []).map((t) => ({ type: "Trip" as const, id: t._id })),
      ],
    }),

    /** A post or a trip by id. */
    getContentDetail: builder.query<ContentDetailResponse, string>({
      query: (itemId) => `/admin/content/${itemId}`,
      providesTags: (_result, _error, itemId) => [
        { type: "Post", id: itemId },
        { type: "Trip", id: itemId },
      ],
    }),
  }),
});

export const { useGetUserPostsQuery, useGetUserTripsQuery, useGetContentDetailQuery } = contentApi;
