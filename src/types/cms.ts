import type { ProfileCard } from "@/types/admin";

export type CmsPageSlug = "terms-and-conditions" | "privacy-policy" | "about-us" | "legal-company-info";

export interface LegalCompanyInfo {
  companyName?: string;
  businessType?: string;
  registeredAddress?: string;
  jurisdiction?: string;
  contactEmail?: string;
  officialWebsite?: string;
}

/** Every CMS page (terms, privacy, about, legal info) shares this shape. */
export interface CmsDocument {
  _id?: string;
  pageKey?: string;
  title: string;
  content: string;
  /** legal-company-info only; null until first saved */
  companyInfo?: LegalCompanyInfo | null;
  updatedBy?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

/** Partial update: only the sent fields change. */
export interface CmsDocumentPayload {
  title?: string;
  content?: string;
  companyInfo?: LegalCompanyInfo;
}

export interface Faq {
  _id: string;
  question: string;
  answer: string;
  order: number;
  /** inactive FAQs are hidden from the app */
  isActive: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface FaqPayload {
  question: string;
  answer: string;
  order?: number;
  isActive?: boolean;
}

export interface UpdateFaqPayload extends Partial<FaqPayload> {
  faqId: string;
}

export const SUPPORT_TICKET_STATUSES = ["open", "in_progress", "resolved", "closed"] as const;

export type SupportTicketStatus = (typeof SUPPORT_TICKET_STATUSES)[number];

export interface SupportTicket {
  _id: string;
  /** app user who sent it; absent for signed-out website visitors */
  user?: ProfileCard | string | null;
  /** visitors only */
  name?: string | null;
  email?: string | null;
  reasonForContact?: string | null;
  description?: string | null;
  status: SupportTicketStatus | string;
  adminReply?: string | null;
  repliedBy?: string | null;
  repliedAt?: string | null;
  resolvedAt?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface SupportTicketQuery {
  page?: number;
  limit?: number;
  status?: SupportTicketStatus | "";
  search?: string;
}

export interface ReplySupportTicketPayload {
  ticketId: string;
  reply: string;
  /** default resolved */
  status?: SupportTicketStatus;
}
