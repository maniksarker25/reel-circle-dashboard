/** Backend v2 roles (lower camel case). */
export type UserRole = "user" | "admin" | "superAdmin" | string;

export interface AuthUser {
  _id: string;
  email: string;
  role: UserRole;
  profileId?: string | null;
  isVerified: boolean;
  isOnboardingComplete: boolean;
  isBlocked: boolean;
  timezone?: string;
  notificationEnabled?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

/** Session returned by signin / refresh / reset-password. */
export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  user: AuthUser;
}

/** `{ email, otpDebug? }` returned by forgot-password. */
export interface OtpSentResponse {
  email: string;
  /** non-production servers only */
  otpDebug?: string;
}

export interface SigninPayload {
  email: string;
  password: string;
}

export interface RefreshPayload {
  refreshToken: string;
}

export interface SignoutPayload {
  refreshToken?: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

/**
 * Without `newPassword` the OTP is only verified; with it the password is
 * changed. Both return a session.
 */
export interface ResetPasswordPayload {
  email: string;
  otp: string;
  newPassword?: string;
  confirmNewPassword?: string;
}

export interface ErrorSource {
  path: string | number;
  message: string;
}

/** Backend v2 error body. */
export interface ApiErrorBody {
  success?: false;
  message?: string;
  errorSources?: ErrorSource[];
}
