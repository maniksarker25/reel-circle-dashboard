"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { App } from "antd";
import CustomButton from "@/components/common/CustomButton";
import { ErrorState, SkeletonBlock } from "@/components/common/QueryStateView";
import { WarningToaster } from "@/components/toaster";
import {
  useGetAppVersionsQuery,
  useUpdateAppVersionMutation,
} from "@/redux/features/appVersion/appVersionApi";
import { getApiErrorMessage } from "@/utils/apiError";
import type { AppPlatform, AppVersionConfig, AppVersionPayload } from "@/types/appVersion";

const PLATFORMS: ReadonlyArray<{ key: AppPlatform; label: string; storeHint: string }> = [
  { key: "ios", label: "iOS (App Store)", storeHint: "https://apps.apple.com/app/id…" },
  { key: "android", label: "Android (Google Play)", storeHint: "https://play.google.com/store/apps/details?id=…" },
];

const VERSION_RE = /^\d+(\.\d+){0,3}$/;

const toForm = (row?: AppVersionConfig): AppVersionPayload => ({
  minVersion: row?.minVersion ?? "0.0.0",
  latestVersion: row?.latestVersion ?? "0.0.0",
  storeUrl: row?.storeUrl ?? "",
  forceUpdateMessage: row?.forceUpdateMessage ?? "",
  updateMessage: row?.updateMessage ?? "",
});

const compare = (a: string, b: string) => {
  const x = a.split(".").map(Number);
  const y = b.split(".").map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i += 1) {
    const diff = (x[i] ?? 0) - (y[i] ?? 0);
    if (diff) return diff;
  }
  return 0;
};

const inputClass =
  "w-full h-11 px-4 rounded-xl bg-[#021424] border border-[#0a3452] text-white focus:border-primary-lime outline-none";

function PlatformCard({
  platform,
  label,
  storeHint,
  row,
}: {
  platform: AppPlatform;
  label: string;
  storeHint: string;
  row?: AppVersionConfig;
}) {
  const { message } = App.useApp();
  const [form, setForm] = useState<AppVersionPayload>(toForm(row));
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [updateVersion, { isLoading: isSaving }] = useUpdateAppVersionMutation();

  useEffect(() => setForm(toForm(row)), [row]);

  const setField = (key: keyof AppVersionPayload, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const minRaised = row ? compare(form.minVersion.trim() || "0", row.minVersion) > 0 : false;

  const handleSave = () => {
    setError(null);
    const min = form.minVersion.trim();
    const latest = form.latestVersion.trim();
    if (!VERSION_RE.test(min) || !VERSION_RE.test(latest)) {
      setError("Versions must look like 1.4.2.");
      return;
    }
    if (compare(min, latest) > 0) {
      setError("Minimum version cannot be higher than the latest version.");
      return;
    }
    if (form.storeUrl.trim() && !/^https?:\/\/\S+$/.test(form.storeUrl.trim())) {
      setError("Store link must be a full URL (https://…).");
      return;
    }
    if (!form.forceUpdateMessage.trim() || !form.updateMessage.trim()) {
      setError("Both messages are required.");
      return;
    }
    // Raising the minimum blocks every older install: ask first.
    if (minRaised) setConfirmOpen(true);
    else void save();
  };

  const save = async () => {
    setConfirmOpen(false);
    try {
      await updateVersion({
        platform,
        minVersion: form.minVersion.trim(),
        latestVersion: form.latestVersion.trim(),
        storeUrl: form.storeUrl.trim(),
        forceUpdateMessage: form.forceUpdateMessage.trim(),
        updateMessage: form.updateMessage.trim(),
      }).unwrap();
      message.success(`${label} version settings saved.`);
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not save the version settings."));
    }
  };

  return (
    <div className="bg-dark-card border border-dark-borderLight rounded-2xl overflow-hidden shadow-none">
      <div className="px-6 py-4 border-b border-dark-borderLight bg-[#021424]">
        <h3 className="text-lg font-bold text-white">{label}</h3>
        <p className="text-xs text-slate-400">
          {row?.updatedAt ? `Last updated ${new Date(row.updatedAt).toLocaleString()}` : "Not configured yet"}
        </p>
      </div>
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
        <div>
          <label className="text-slate-300 font-semibold block mb-2">Minimum version (force update)</label>
          <input
            value={form.minVersion}
            onChange={(e) => setField("minVersion", e.target.value)}
            placeholder="1.3.0"
            className={inputClass}
          />
          <p className="text-xs text-slate-400 mt-1">
            Older versions are blocked until the user updates. 0.0.0 = off.
          </p>
        </div>
        <div>
          <label className="text-slate-300 font-semibold block mb-2">Latest version (optional update)</label>
          <input
            value={form.latestVersion}
            onChange={(e) => setField("latestVersion", e.target.value)}
            placeholder="1.4.0"
            className={inputClass}
          />
          <p className="text-xs text-slate-400 mt-1">
            Older versions see a skippable &quot;update available&quot; prompt. 0.0.0 = off.
          </p>
        </div>
        <div className="md:col-span-2">
          <label className="text-slate-300 font-semibold block mb-2">Store link</label>
          <input
            type="url"
            value={form.storeUrl}
            onChange={(e) => setField("storeUrl", e.target.value)}
            placeholder={storeHint}
            className={inputClass}
          />
        </div>
        <div>
          <label className="text-slate-300 font-semibold block mb-2">Force update message</label>
          <textarea
            value={form.forceUpdateMessage}
            maxLength={300}
            rows={3}
            onChange={(e) => setField("forceUpdateMessage", e.target.value)}
            className={`${inputClass} !h-auto py-3 resize-none`}
          />
        </div>
        <div>
          <label className="text-slate-300 font-semibold block mb-2">Optional update message</label>
          <textarea
            value={form.updateMessage}
            maxLength={300}
            rows={3}
            onChange={(e) => setField("updateMessage", e.target.value)}
            className={`${inputClass} !h-auto py-3 resize-none`}
          />
        </div>

        {error && (
          <p className="md:col-span-2 text-xs text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <div className="md:col-span-2 flex items-center gap-3 pt-2">
          <CustomButton
            title="Save Changes"
            variant="primary"
            onClick={handleSave}
            loading={isSaving}
            className="!w-auto !inline-flex !text-white"
          />
          <CustomButton
            title="Reset"
            variant="secondary"
            onClick={() => {
              setForm(toForm(row));
              setError(null);
            }}
            className="!w-auto !inline-flex"
          />
        </div>
      </div>

      <WarningToaster
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={save}
        loading={isSaving}
        title="Force an update?"
        message={`Every ${label} user on a version below ${form.minVersion.trim()} will be blocked until they update from the store. Continue?`}
      />
    </div>
  );
}

export default function AppVersionPage() {
  const router = useRouter();
  const { data, isLoading, isError, error, refetch } = useGetAppVersionsQuery();

  const header = (
    <h1 className="text-xl font-bold text-white flex items-center gap-2 mb-6">
      <span
        className="flex items-center justify-center cursor-pointer hover:opacity-80 transition-opacity"
        onClick={() => router.back()}
      >
        <Image src="/back-array.svg" alt="Back" width={32} height={32} className="w-8 h-8" />
      </span>
      App Version &amp; Force Update
    </h1>
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        {header}
        <SkeletonBlock className="h-72 !rounded-2xl" />
        <SkeletonBlock className="h-72 !rounded-2xl" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-6">
        {header}
        <ErrorState
          message={getApiErrorMessage(error, "Could not load the app version settings.")}
          onRetry={refetch}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {header}
      {PLATFORMS.map((p) => (
        <PlatformCard
          key={p.key}
          platform={p.key}
          label={p.label}
          storeHint={p.storeHint}
          row={data?.find((r) => r.platform === p.key)}
        />
      ))}
    </div>
  );
}
