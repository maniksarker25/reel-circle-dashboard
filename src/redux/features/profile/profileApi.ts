import { baseApi } from "@/redux/api/baseApi";
import type {
  AdminProfile,
  UpdateAdminPasswordPayload,
  UpdateAdminProfilePayload,
} from "@/types/admin";

const PROFILE_TAG = { type: "Profile" as const, id: "ME" };

/**
 * The PATCH takes multipart/form-data (field `file` for the photo). Empty
 * fields are omitted so a partial edit never blanks a value, and Content-Type
 * is left to the browser so it can add the multipart boundary.
 */
function toProfileFormData({ name, phone, email, file }: UpdateAdminProfilePayload): FormData {
  const formData = new FormData();
  if (name !== undefined) formData.append("name", name);
  if (phone !== undefined) formData.append("phone", phone);
  if (email !== undefined) formData.append("email", email);
  if (file) formData.append("file", file);
  return formData;
}

export const profileApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminProfile: builder.query<AdminProfile, void>({
      query: () => "/admin/profile",
      providesTags: [PROFILE_TAG],
    }),

    updateAdminProfile: builder.mutation<AdminProfile, UpdateAdminProfilePayload>({
      query: (payload) => ({
        url: "/admin/profile",
        method: "PATCH",
        body: toProfileFormData(payload),
      }),
      // The response is the full profile: write it straight into the cache.
      async onQueryStarted(_payload, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(profileApi.util.updateQueryData("getAdminProfile", undefined, () => data));
        } catch {
          /* surfaced to the caller via the mutation result */
        }
      },
    }),

    /** Tokens issued before the change stop working: sign in again afterwards. */
    updateAdminPassword: builder.mutation<null, UpdateAdminPasswordPayload>({
      query: (body) => ({
        url: "/admin/profile/password",
        method: "PATCH",
        body,
      }),
    }),
  }),
});

export const {
  useGetAdminProfileQuery,
  useUpdateAdminProfileMutation,
  useUpdateAdminPasswordMutation,
} = profileApi;
