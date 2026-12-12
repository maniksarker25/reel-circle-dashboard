export type AppPlatform = "ios" | "android";

/** GET /admin/app-version row (one per platform). "0.0.0" = no prompt. */
export interface AppVersionConfig {
  _id: string;
  platform: AppPlatform;
  minVersion: string;
  latestVersion: string;
  storeUrl: string;
  forceUpdateMessage: string;
  updateMessage: string;
  updatedBy?: string | null;
  updatedAt?: string;
}

export type AppVersionPayload = Pick<
  AppVersionConfig,
  "minVersion" | "latestVersion" | "storeUrl" | "forceUpdateMessage" | "updateMessage"
>;

export interface UpdateAppVersionPayload extends Partial<AppVersionPayload> {
  platform: AppPlatform;
}
