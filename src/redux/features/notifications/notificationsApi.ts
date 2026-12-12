import { baseApi } from "@/redux/api/baseApi";
import { cleanParams } from "@/redux/api/queryParams";
import type {
  AdminNotification,
  NotificationListQuery,
  PaginatedNotifications,
} from "@/types/notification";

const LIST_TAG = { type: "Notification" as const, id: "LIST" };

export const notificationsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getNotifications: builder.query<PaginatedNotifications, NotificationListQuery | void>({
      query: (params) => ({
        url: "/admin/notifications",
        params: cleanParams({ page: 1, limit: 10, ...(params ?? {}) }),
      }),
      providesTags: (result) => [
        LIST_TAG,
        ...(result?.items ?? []).map((item) => ({ type: "Notification" as const, id: item._id })),
      ],
    }),

    /** Refresh the list (and its unreadCount) once the detail resolves. */
    getNotificationById: builder.query<AdminNotification, string>({
      query: (notificationId) => `/admin/notifications/${notificationId}`,
      providesTags: (_result, _error, notificationId) => [
        { type: "Notification", id: notificationId },
      ],
      async onQueryStarted(_id, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(baseApi.util.invalidateTags([LIST_TAG]));
        } catch {
          /* surfaced to the caller */
        }
      },
    }),

    markNotificationRead: builder.mutation<null, string>({
      query: (notificationId) => ({
        url: `/admin/notifications/${notificationId}/read`,
        method: "PATCH",
      }),
      invalidatesTags: (_r, _e, notificationId) => [
        LIST_TAG,
        { type: "Notification", id: notificationId },
      ],
    }),

    markAllNotificationsRead: builder.mutation<{ modifiedCount: number }, void>({
      query: () => ({
        url: "/admin/notifications/read-all",
        method: "PATCH",
      }),
      invalidatesTags: [LIST_TAG],
    }),

    deleteNotification: builder.mutation<null, string>({
      query: (notificationId) => ({
        url: `/admin/notifications/${notificationId}`,
        method: "DELETE",
      }),
      invalidatesTags: (_r, _e, notificationId) => [
        LIST_TAG,
        { type: "Notification", id: notificationId },
      ],
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useGetNotificationByIdQuery,
  useLazyGetNotificationByIdQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
  useDeleteNotificationMutation,
} = notificationsApi;
