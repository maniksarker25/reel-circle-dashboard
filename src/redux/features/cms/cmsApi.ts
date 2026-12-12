import { baseApi } from "@/redux/api/baseApi";
import { cleanParams } from "@/redux/api/queryParams";
import type { Paginated } from "@/types/admin";
import type {
  CmsDocument,
  CmsDocumentPayload,
  Faq,
  FaqPayload,
  LegalCompanyInfo,
  ReplySupportTicketPayload,
  SupportTicket,
  SupportTicketQuery,
  UpdateFaqPayload,
} from "@/types/cms";

const TERMS_TAG = { type: "Legal" as const, id: "TERMS" };
const PRIVACY_TAG = { type: "Legal" as const, id: "PRIVACY" };
const ABOUT_TAG = { type: "Legal" as const, id: "ABOUT" };
const COMPANY_TAG = { type: "Legal" as const, id: "COMPANY" };
const FAQ_LIST_TAG = { type: "Legal" as const, id: "FAQS" };
const TICKET_LIST_TAG = { type: "Support" as const, id: "LIST" };

export const cmsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /* ----------------------------- documents ----------------------------- */

    getTermsAndConditions: builder.query<CmsDocument, void>({
      query: () => "/admin/cms/terms-and-conditions",
      providesTags: [TERMS_TAG],
    }),

    updateTermsAndConditions: builder.mutation<CmsDocument, CmsDocumentPayload>({
      query: (body) => ({ url: "/admin/cms/terms-and-conditions", method: "PUT", body }),
      invalidatesTags: [TERMS_TAG],
    }),

    getPrivacyPolicy: builder.query<CmsDocument, void>({
      query: () => "/admin/cms/privacy-policy",
      providesTags: [PRIVACY_TAG],
    }),

    updatePrivacyPolicy: builder.mutation<CmsDocument, CmsDocumentPayload>({
      query: (body) => ({ url: "/admin/cms/privacy-policy", method: "PUT", body }),
      invalidatesTags: [PRIVACY_TAG],
    }),

    getAboutUs: builder.query<CmsDocument, void>({
      query: () => "/admin/cms/about-us",
      providesTags: [ABOUT_TAG],
    }),

    updateAboutUs: builder.mutation<CmsDocument, CmsDocumentPayload>({
      query: (body) => ({ url: "/admin/cms/about-us", method: "PUT", body }),
      invalidatesTags: [ABOUT_TAG],
    }),

    /** Company details live in `companyInfo` (null until first saved). */
    getLegalCompanyInfo: builder.query<CmsDocument, void>({
      query: () => "/admin/cms/legal-company-info",
      providesTags: [COMPANY_TAG],
    }),

    updateLegalCompanyInfo: builder.mutation<CmsDocument, LegalCompanyInfo>({
      query: (companyInfo) => ({
        url: "/admin/cms/legal-company-info",
        method: "PUT",
        body: { companyInfo },
      }),
      invalidatesTags: [COMPANY_TAG],
    }),

    /* -------------------------------- FAQs ------------------------------- */

    // All FAQs (inactive included), sorted by order. Not paginated.
    getFaqs: builder.query<Faq[], void>({
      query: () => "/admin/cms/faqs",
      providesTags: (result) => [
        FAQ_LIST_TAG,
        ...(result ?? []).map((faq) => ({ type: "Legal" as const, id: `FAQ-${faq._id}` })),
      ],
    }),

    createFaq: builder.mutation<Faq, FaqPayload>({
      query: (body) => ({ url: "/admin/cms/faqs", method: "POST", body }),
      invalidatesTags: [FAQ_LIST_TAG],
    }),

    updateFaq: builder.mutation<Faq, UpdateFaqPayload>({
      query: ({ faqId, ...body }) => ({ url: `/admin/cms/faqs/${faqId}`, method: "PUT", body }),
      invalidatesTags: (_r, _e, { faqId }) => [FAQ_LIST_TAG, { type: "Legal", id: `FAQ-${faqId}` }],
    }),

    deleteFaq: builder.mutation<null, string>({
      query: (faqId) => ({ url: `/admin/cms/faqs/${faqId}`, method: "DELETE" }),
      invalidatesTags: [FAQ_LIST_TAG],
    }),

    /* --------------------------- support tickets -------------------------- */

    getSupportTickets: builder.query<Paginated<SupportTicket>, SupportTicketQuery | void>({
      query: (params) => ({
        url: "/admin/cms/support-tickets",
        params: cleanParams({ page: 1, limit: 20, ...(params ?? {}) }),
      }),
      providesTags: (result) => [
        TICKET_LIST_TAG,
        ...(result?.items ?? []).map((ticket) => ({ type: "Support" as const, id: ticket._id })),
      ],
    }),

    /** Saves the reply; app users also get a SUPPORT_REPLY notification. */
    replySupportTicket: builder.mutation<SupportTicket, ReplySupportTicketPayload>({
      query: ({ ticketId, reply, status }) => ({
        url: `/admin/cms/support-tickets/${ticketId}/reply`,
        method: "POST",
        body: { reply, status },
      }),
      invalidatesTags: (_r, _e, { ticketId }) => [
        TICKET_LIST_TAG,
        { type: "Support", id: ticketId },
        { type: "Dashboard", id: "STATS" },
      ],
    }),
  }),
});

export const {
  useGetTermsAndConditionsQuery,
  useUpdateTermsAndConditionsMutation,
  useGetPrivacyPolicyQuery,
  useUpdatePrivacyPolicyMutation,
  useGetAboutUsQuery,
  useUpdateAboutUsMutation,
  useGetLegalCompanyInfoQuery,
  useUpdateLegalCompanyInfoMutation,
  useGetFaqsQuery,
  useCreateFaqMutation,
  useUpdateFaqMutation,
  useDeleteFaqMutation,
  useGetSupportTicketsQuery,
  useReplySupportTicketMutation,
} = cmsApi;
