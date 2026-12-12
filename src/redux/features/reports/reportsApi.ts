import { baseApi } from "@/redux/api/baseApi";
import { cleanParams } from "@/redux/api/queryParams";
import type { Paginated } from "@/types/admin";
import type {
  BanPostAuthorPayload,
  BanPostAuthorResponse,
  DeleteReportedPostPayload,
  HideReportedPostPayload,
  Report,
  ReportDetails,
  ReportListQuery,
  UpdateReportStatusPayload,
} from "@/types/report";

/**
 * Moderation actions resolve every pending report on the same content and can
 * change the owner's account or the post, so they all invalidate the same set.
 */
const invalidateAll = (reportId: string) => [
  { type: "ReportedPost" as const, id: reportId },
  { type: "ReportedPost" as const, id: "LIST" },
  { type: "Post" as const, id: "LIST" },
  { type: "User" as const, id: "LIST" },
  { type: "User" as const, id: "RECENT" },
  { type: "Dashboard" as const, id: "STATS" },
];

/** `status=all` means no filter. */
const listParams = (params: ReportListQuery | void) => {
  const { status, ...rest } = params ?? {};
  return cleanParams({ page: 1, limit: 10, ...rest, status: status === "all" ? undefined : status });
};

/**
 * Posts only (`/admin/posts/reported`) and all content types (`/admin/reports`)
 * share one backend implementation and item shape. Actions use `/admin/reports`
 * so they work for every content type.
 */
export const reportsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getReportedPosts: builder.query<Paginated<Report>, ReportListQuery | void>({
      query: (params) => ({ url: "/admin/posts/reported", params: listParams(params) }),
      providesTags: (result) => [
        { type: "ReportedPost", id: "LIST" },
        ...(result?.items ?? []).map((item) => ({ type: "ReportedPost" as const, id: item._id })),
      ],
    }),

    getReports: builder.query<Paginated<Report>, ReportListQuery | void>({
      query: (params) => ({ url: "/admin/reports", params: listParams(params) }),
      providesTags: (result) => [
        { type: "ReportedPost", id: "LIST" },
        ...(result?.items ?? []).map((item) => ({ type: "ReportedPost" as const, id: item._id })),
      ],
    }),

    getReportedPostById: builder.query<ReportDetails, string>({
      query: (reportId) => `/admin/reports/${reportId}`,
      providesTags: (_result, _error, reportId) => [{ type: "ReportedPost", id: reportId }],
    }),

    banPostAuthor: builder.mutation<BanPostAuthorResponse, BanPostAuthorPayload>({
      query: ({ reportId, days, reason }) => ({
        url: `/admin/reports/${reportId}/ban-user`,
        method: "PATCH",
        // `days: null` means a permanent ban.
        body: { days: days ?? null, reason },
      }),
      invalidatesTags: (_r, _e, { reportId }) => invalidateAll(reportId),
    }),

    deleteReportedPost: builder.mutation<null, DeleteReportedPostPayload>({
      query: ({ reportId, reason }) => ({
        url: `/admin/reports/${reportId}/delete`,
        method: "PATCH",
        body: { reason: reason || null },
      }),
      invalidatesTags: (_r, _e, { reportId }) => invalidateAll(reportId),
    }),

    hideReportedPost: builder.mutation<null, HideReportedPostPayload>({
      query: ({ reportId, reason }) => ({
        url: `/admin/reports/${reportId}/hide`,
        method: "PATCH",
        body: { reason },
      }),
      invalidatesTags: (_r, _e, { reportId }) => invalidateAll(reportId),
    }),

    /** Resolve or dismiss only this report, without touching the content. */
    updateReportStatus: builder.mutation<Report, UpdateReportStatusPayload>({
      query: ({ reportId, status, note }) => ({
        url: `/admin/reports/${reportId}/status`,
        method: "PATCH",
        body: { status, note: note || null },
      }),
      invalidatesTags: (_r, _e, { reportId }) => invalidateAll(reportId),
    }),
  }),
});

export const {
  useGetReportedPostsQuery,
  useGetReportsQuery,
  useGetReportedPostByIdQuery,
  useBanPostAuthorMutation,
  useDeleteReportedPostMutation,
  useHideReportedPostMutation,
  useUpdateReportStatusMutation,
} = reportsApi;
