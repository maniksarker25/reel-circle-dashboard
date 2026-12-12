import { baseApi } from "@/redux/api/baseApi";
import type { AppVersionConfig, UpdateAppVersionPayload } from "@/types/appVersion";

const APP_VERSION_TAG = { type: "AppVersion" as const, id: "LIST" };

export const appVersionApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /** Both platforms (android, ios); created with "0.0.0" on first read. */
    getAppVersions: builder.query<AppVersionConfig[], void>({
      query: () => "/admin/app-version",
      providesTags: [APP_VERSION_TAG],
    }),

    /** Rejects minVersion > latestVersion with a 400. */
    updateAppVersion: builder.mutation<AppVersionConfig, UpdateAppVersionPayload>({
      query: ({ platform, ...body }) => ({
        url: `/admin/app-version/${platform}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: [APP_VERSION_TAG],
    }),
  }),
});

export const { useGetAppVersionsQuery, useUpdateAppVersionMutation } = appVersionApi;
