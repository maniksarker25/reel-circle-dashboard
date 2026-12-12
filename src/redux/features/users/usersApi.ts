import { baseApi } from "@/redux/api/baseApi";
import { cleanParams } from "@/redux/api/queryParams";
import type {
  AdminUserDetails,
  AdminUserListItem,
  Paginated,
  UpdateUserStatusPayload,
  UpdateUserStatusResponse,
  UpdateUserVisibilityPayload,
  UserListQuery,
} from "@/types/admin";

const DEFAULT_QUERY: UserListQuery = { page: 1, limit: 10 };

/** Every list cache entry, so a block/hide refreshes whichever list is on screen. */
const listTags = (result: Paginated<AdminUserListItem> | undefined, listId: string) => [
  { type: "User" as const, id: listId },
  ...(result?.items ?? []).map((user) => ({ type: "User" as const, id: user._id })),
];

const userChangedTags = (userId: string) => [
  { type: "User" as const, id: userId },
  { type: "User" as const, id: "LIST" },
  { type: "User" as const, id: "BLOCKED" },
  { type: "User" as const, id: "HIDDEN" },
  { type: "User" as const, id: "RECENT" },
  { type: "Dashboard" as const, id: "STATS" },
];

export const usersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getUsers: builder.query<Paginated<AdminUserListItem>, UserListQuery | void>({
      query: (params) => ({
        url: "/admin/users",
        params: cleanParams({ ...DEFAULT_QUERY, ...(params ?? {}) }),
      }),
      providesTags: (result) => listTags(result, "LIST"),
    }),

    getHiddenUsers: builder.query<Paginated<AdminUserListItem>, UserListQuery | void>({
      query: (params) => ({
        url: "/admin/users/hidden",
        params: cleanParams({ ...DEFAULT_QUERY, ...(params ?? {}) }),
      }),
      providesTags: (result) => listTags(result, "HIDDEN"),
    }),

    getBlockedUsers: builder.query<Paginated<AdminUserListItem>, UserListQuery | void>({
      query: (params) => ({
        url: "/admin/users/blocked",
        params: cleanParams({ ...DEFAULT_QUERY, ...(params ?? {}) }),
      }),
      providesTags: (result) => listTags(result, "BLOCKED"),
    }),

    getUserById: builder.query<AdminUserDetails, string>({
      query: (userId) => `/admin/users/${userId}`,
      providesTags: (_result, _error, userId) => [{ type: "User", id: userId }],
    }),

    /** Block (optionally for `days`) or unblock. A blocked user is rejected on the next call. */
    updateUserStatus: builder.mutation<UpdateUserStatusResponse, UpdateUserStatusPayload>({
      query: ({ userId, isBlocked, reason, days }) => ({
        url: `/admin/users/${userId}/status`,
        method: "PATCH",
        body: isBlocked ? { isBlocked, reason, days: days ?? null } : { isBlocked },
      }),
      async onQueryStarted({ userId, isBlocked, reason }, { dispatch, queryFulfilled }) {
        // Flip the detail view immediately; roll back if the server disagrees.
        const patch = dispatch(
          usersApi.util.updateQueryData("getUserById", userId, (draft) => {
            if (!draft.account) return;
            draft.account.isBlocked = isBlocked;
            draft.account.blockedReason = isBlocked ? reason ?? draft.account.blockedReason : null;
          })
        );
        try {
          const { data } = await queryFulfilled;
          dispatch(
            usersApi.util.updateQueryData("getUserById", userId, (draft) => {
              if (draft.account) draft.account.blockedUntil = data.blockedUntil;
            })
          );
        } catch {
          patch.undo();
        }
      },
      invalidatesTags: (_result, _error, { userId }) => userChangedTags(userId),
    }),

    updateUserVisibility: builder.mutation<{ _id: string; isHidden: boolean }, UpdateUserVisibilityPayload>({
      query: ({ userId, isHidden }) => ({
        url: `/admin/users/${userId}/hide`,
        method: "PATCH",
        body: { isHidden },
      }),
      async onQueryStarted({ userId, isHidden }, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          usersApi.util.updateQueryData("getUserById", userId, (draft) => {
            draft.isHidden = isHidden;
          })
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
      invalidatesTags: (_result, _error, { userId }) => userChangedTags(userId),
    }),
  }),
});

export const {
  useGetUsersQuery,
  useGetHiddenUsersQuery,
  useGetBlockedUsersQuery,
  useGetUserByIdQuery,
  useUpdateUserStatusMutation,
  useUpdateUserVisibilityMutation,
} = usersApi;
