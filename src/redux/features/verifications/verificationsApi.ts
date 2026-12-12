import { baseApi } from "@/redux/api/baseApi";
import { cleanParams } from "@/redux/api/queryParams";
import type {
  BanVerificationPayload,
  HideVerificationPayload,
  RejectVerificationPayload,
  SetVerificationStatusPayload,
  VerificationList,
  VerificationListQuery,
  VerificationRequest,
} from "@/types/verification";

/**
 * Mutations answer with the raw document (`user` is just an id), so instead of
 * writing it into the detail cache we invalidate and refetch the joined view.
 */
const invalidateAll = (verificationId: string) => [
  { type: "Verification" as const, id: verificationId },
  { type: "Verification" as const, id: "LIST" },
  { type: "Verification" as const, id: "HIDDEN" },
  { type: "Verification" as const, id: "USER" },
  // Approving/rejecting flips isIdentityVerified; ban blocks the account.
  { type: "User" as const, id: "LIST" },
  { type: "User" as const, id: "RECENT" },
  { type: "Dashboard" as const, id: "STATS" },
];

const listTags = (result: VerificationList | undefined, listId: string) => [
  { type: "Verification" as const, id: listId },
  ...(result?.items ?? []).map((item) => ({ type: "Verification" as const, id: item._id })),
];

export const verificationsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getVerifications: builder.query<VerificationList, VerificationListQuery | void>({
      query: (params) => ({
        url: "/admin/verifications",
        params: cleanParams({ page: 1, limit: 10, ...(params ?? {}) }),
      }),
      providesTags: (result) => listTags(result, "LIST"),
    }),

    getHiddenVerifications: builder.query<VerificationList, VerificationListQuery | void>({
      query: (params) => ({
        url: "/admin/verifications/hidden",
        params: cleanParams({ page: 1, limit: 10, ...(params ?? {}) }),
      }),
      providesTags: (result) => listTags(result, "HIDDEN"),
    }),

    getVerificationById: builder.query<VerificationRequest, string>({
      query: (verificationId) => `/admin/verifications/${verificationId}`,
      providesTags: (_result, _error, verificationId) => [{ type: "Verification", id: verificationId }],
    }),

    /** Latest request of a user (with document URLs). 404 when the user never submitted one. */
    getUserVerification: builder.query<VerificationRequest, string>({
      query: (userId) => `/admin/users/${userId}/verification`,
      providesTags: (result, _error, userId) => [
        { type: "Verification", id: "USER" },
        { type: "Verification", id: `USER_${userId}` },
        ...(result ? [{ type: "Verification" as const, id: result._id }] : []),
      ],
    }),

    approveVerification: builder.mutation<VerificationRequest, string>({
      query: (verificationId) => ({
        url: `/admin/verifications/${verificationId}/approve`,
        method: "PATCH",
      }),
      invalidatesTags: (_r, _e, verificationId) => invalidateAll(verificationId),
    }),

    rejectVerification: builder.mutation<VerificationRequest, RejectVerificationPayload>({
      query: ({ verificationId, reason }) => ({
        url: `/admin/verifications/${verificationId}/reject`,
        method: "PATCH",
        body: { reason },
      }),
      invalidatesTags: (_r, _e, { verificationId }) => invalidateAll(verificationId),
    }),

    /** Generic status change; `reason` is required for rejected. */
    setVerificationStatus: builder.mutation<VerificationRequest, SetVerificationStatusPayload>({
      query: ({ verificationId, status, reason }) => ({
        url: `/admin/verifications/${verificationId}/status`,
        method: "PATCH",
        body: { status, reason },
      }),
      invalidatesTags: (_r, _e, { verificationId }) => invalidateAll(verificationId),
    }),

    hideVerification: builder.mutation<VerificationRequest, HideVerificationPayload>({
      query: ({ verificationId, isHidden, reason }) => ({
        url: `/admin/verifications/${verificationId}/hide`,
        method: "PATCH",
        body: { isHidden, reason },
      }),
      invalidatesTags: (_r, _e, { verificationId }) => invalidateAll(verificationId),
    }),

    /** Blocks the applicant and rejects the request. */
    banVerificationApplicant: builder.mutation<VerificationRequest, BanVerificationPayload>({
      query: ({ verificationId, reason, days }) => ({
        url: `/admin/verifications/${verificationId}/ban`,
        method: "PATCH",
        body: { reason, days: days ?? null },
      }),
      invalidatesTags: (_r, _e, { verificationId }) => invalidateAll(verificationId),
    }),

    deleteVerificationDocuments: builder.mutation<null, string>({
      query: (verificationId) => ({
        url: `/admin/verifications/${verificationId}/id-documents`,
        method: "DELETE",
      }),
      invalidatesTags: (_r, _e, verificationId) => invalidateAll(verificationId),
    }),
  }),
});

export const {
  useGetVerificationsQuery,
  useGetHiddenVerificationsQuery,
  useGetVerificationByIdQuery,
  useGetUserVerificationQuery,
  useApproveVerificationMutation,
  useRejectVerificationMutation,
  useSetVerificationStatusMutation,
  useHideVerificationMutation,
  useBanVerificationApplicantMutation,
  useDeleteVerificationDocumentsMutation,
} = verificationsApi;
