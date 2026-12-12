import { baseApi } from "@/redux/api/baseApi";
import type {
  ForgotPasswordPayload,
  OtpSentResponse,
  RefreshPayload,
  ResetPasswordPayload,
  SigninPayload,
  SignoutPayload,
  TokenResponse,
} from "@/types/auth";
import { decodeJwtRole, isAdminRole } from "@/utils/authStorage";
import { logout, setCredentials } from "./authSlice";

/** Store the session only for admin / superAdmin accounts. */
const storeAdminSession = (
  data: TokenResponse,
  dispatch: (action: ReturnType<typeof setCredentials> | ReturnType<typeof logout>) => void
) => {
  const role = data.user?.role || decodeJwtRole(data.accessToken);
  dispatch(isAdminRole(role) ? setCredentials(data) : logout());
};

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    signin: builder.mutation<TokenResponse, SigninPayload>({
      query: (body) => ({ url: "/auth/signin", method: "POST", body }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          storeAdminSession(data, dispatch);
        } catch {
          /* error surfaced to the caller through the mutation result */
        }
      },
      invalidatesTags: ["Auth"],
    }),

    refreshToken: builder.mutation<TokenResponse, RefreshPayload>({
      query: (body) => ({ url: "/auth/refresh", method: "POST", body }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          storeAdminSession(data, dispatch);
        } catch {
          dispatch(logout());
        }
      },
    }),

    // The local session teardown lives in `useLogout`; doing it here would
    // reset the API state while this mutation is still in flight.
    signout: builder.mutation<null, SignoutPayload | void>({
      query: (body) => ({ url: "/auth/signout", method: "POST", body: body ?? {} }),
    }),

    forgotPassword: builder.mutation<OtpSentResponse, ForgotPasswordPayload>({
      query: (body) => ({ url: "/auth/forgot-password", method: "POST", body }),
    }),

    /** OTP + new password in one call; returns a fresh session. */
    resetPassword: builder.mutation<TokenResponse, ResetPasswordPayload>({
      query: (body) => ({ url: "/auth/reset-password", method: "POST", body }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          storeAdminSession(data, dispatch);
        } catch {
          /* handled by caller */
        }
      },
      invalidatesTags: ["Auth"],
    }),
  }),
  overrideExisting: false,
});

export const {
  useSigninMutation,
  useRefreshTokenMutation,
  useSignoutMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
} = authApi;
