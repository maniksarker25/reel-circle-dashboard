import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import type { ApiErrorBody } from "@/types/auth";

/**
 * Turns an RTK Query error into one human readable line. Backend v2 errors are
 * `{ success: false, message, errorSources: [{ path, message }] }`; validation
 * errors list each field in `errorSources`.
 */
export function getApiErrorMessage(error: unknown, fallback = "Something went wrong. Please try again."): string {
  if (!error) return fallback;

  const fetchError = error as FetchBaseQueryError;

  if (typeof fetchError === "object" && "status" in fetchError) {
    if (fetchError.status === "FETCH_ERROR") {
      return "Cannot reach the server. Please check your connection.";
    }
    if (fetchError.status === 429) return "Too many requests. Please wait a moment and try again.";

    const body = fetchError.data as ApiErrorBody | string | undefined;

    if (typeof body === "string") return body;

    const fieldErrors = (body?.errorSources ?? []).filter((item) => item.path);
    if (fieldErrors.length) {
      return fieldErrors.map((item) => `${item.path}: ${item.message}`).join(", ");
    }
    if (body?.message) return body.message;
  }

  if (error instanceof Error) return error.message;

  return fallback;
}
