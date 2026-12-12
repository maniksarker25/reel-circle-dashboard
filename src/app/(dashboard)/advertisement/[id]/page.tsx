"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { App, Switch } from "antd";
import CustomButton from "@/components/common/CustomButton";
import IdPhotoModal from "@/components/verification/IdPhotoModal";
import { ErrorState, SkeletonBlock } from "@/components/common/QueryStateView";
import { WarningToaster } from "@/components/toaster";
import {
  useDeleteAdvertisementMutation,
  useGetAdvertisementByIdQuery,
  useUpdateAdvertisementMutation,
} from "@/redux/features/advertisements/advertisementsApi";
import { getApiErrorMessage } from "@/utils/apiError";
import { formatDateTime, timeAgo } from "@/utils/datetime";
import { adStatusLabel, adStatusTone, formatCount } from "@/utils/advertisement";
import type { AdClickEvent } from "@/types/advertisement";

function Metric({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-dark-borderLight bg-[#021424] p-4">
      <span className="text-[11px] text-slate-400 block">{label}</span>
      <span className="text-2xl font-extrabold text-primary-lime block mt-1">{value}</span>
      {hint && <span className="text-[11px] text-slate-500 block mt-0.5">{hint}</span>}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <span className="text-slate-400 block mb-1">{label}</span>
      {children}
    </div>
  );
}

/** Signed-in clicker's name, or a guest. */
function clickLabel(click: AdClickEvent): string {
  return click.user?.fullName || "Guest visitor";
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** v2 dropped days_total / days_elapsed / days_remaining: derive them from the dates. */
function campaignDays(start?: string | null, end?: string | null) {
  if (!start || !end) return null;
  const startMs = new Date(start).getTime();
  const endMs = new Date(end).getTime();
  if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) return null;
  const total = Math.max(1, Math.ceil((endMs - startMs) / DAY_MS));
  const elapsed = Math.min(total, Math.max(0, Math.floor((Date.now() - startMs) / DAY_MS)));
  return { total, elapsed, remaining: total - elapsed };
}

export default function AdvertisementDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const adId = params?.id ?? "";
  const { message } = App.useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const { data: ad, isLoading, isError, error, refetch } = useGetAdvertisementByIdQuery(adId, {
    skip: !adId,
  });

  const [deleteAd, { isLoading: isDeleting }] = useDeleteAdvertisementMutation();
  const [updateAd, { isLoading: isToggling }] = useUpdateAdvertisementMutation();

  const handleConfirmDelete = async () => {
    setDeleteOpen(false);
    try {
      await deleteAd(adId).unwrap();
      message.success("Advertisement deleted.");
      router.push("/advertisement");
    } catch (err) {
      message.error(getApiErrorMessage(err, "Could not delete the advertisement."));
    }
  };

  const handleToggleActive = async (nextActive: boolean) => {
    try {
      await updateAd({ adId, isActive: nextActive }).unwrap();
      message.success(nextActive ? "Campaign resumed." : "Campaign paused.");
    } catch (err) {
      message.error(getApiErrorMessage(err, "Could not update the campaign."));
    }
  };

  const backButton = (
    <button
      onClick={() => router.back()}
      className="flex items-center gap-2 text-xl font-bold text-white hover:text-primary-lime transition-colors mb-2"
    >
      <span className="flex items-center justify-center cursor-pointer hover:opacity-80 transition-opacity">
        <Image src="/back-array.svg" alt="Back" width={32} height={32} className="w-8 h-8" />
      </span>
      <span>Advertisement</span>
    </button>
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        {backButton}
        <SkeletonBlock className="h-36 w-56 !rounded-2xl" />
        <SkeletonBlock className="h-28 !rounded-2xl" />
        <SkeletonBlock className="h-64 !rounded-2xl" />
      </div>
    );
  }

  if (isError || !ad) {
    return (
      <div className="space-y-6">
        {backButton}
        <ErrorState
          message={getApiErrorMessage(error, "Could not load this advertisement.")}
          onRetry={refetch}
        />
      </div>
    );
  }

  const days = campaignDays(ad.startDate, ad.endDate);
  const progressPercent = days ? Math.min(100, Math.round((days.elapsed / days.total) * 100)) : null;
  const ctr = ad.impressionsCount ? ((ad.clicksCount ?? 0) / ad.impressionsCount) * 100 : 0;

  return (
    <div className="space-y-6 ">
      {backButton}

      <div className="space-y-6 w-full">
        <div className="flex flex-wrap items-start gap-6">
          <button
            onClick={() => ad.bannerUrl && setModalOpen(true)}
            disabled={!ad.bannerUrl}
            className="w-56 h-36 rounded-2xl border border-dark-borderLight overflow-hidden block hover:border-primary-lime transition-all cursor-pointer bg-[#021424] disabled:cursor-default"
          >
            {ad.bannerUrl && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={ad.bannerUrl}
                alt="Advertisement banner"
                className="w-full h-full object-cover"
              />
            )}
          </button>

          <div className="flex-1 min-w-[260px] space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-lg font-bold text-white">
                {ad.title || "Untitled campaign"}
              </h2>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${adStatusTone(ad.status)}`}>
                {adStatusLabel(ad.status)}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {ad.startDate && ad.endDate
                ? `${formatDateTime(ad.startDate)} - ${formatDateTime(ad.endDate)}`
                : "No schedule set"}
            </p>

            <div className="flex items-center gap-3">
              <Switch
                checked={Boolean(ad.isActive)}
                loading={isToggling}
                onChange={handleToggleActive}
              />
              <span className="text-xs text-slate-300">
                {ad.isActive ? "Campaign is running" : "Campaign is paused"}
              </span>
            </div>

            {progressPercent !== null && days && (
              <div>
                <div className="h-1.5 w-full rounded-full bg-[#021424] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#74bf22] to-[#009ce3]"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  Day {days.elapsed} of {days.total} · {days.remaining} days remaining
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <Metric label="Impressions" value={formatCount(ad.impressionsCount)} />
          <Metric label="Clicks" value={formatCount(ad.clicksCount)} />
          <Metric label="Click-Through Rate" value={`${ctr.toFixed(2)}%`} hint="Clicks per impression" />
        </div>

        <div className="bg-dark-card border border-dark-borderLight rounded-2xl overflow-hidden shadow-none">
          <div className="bg-[#021424] px-6 py-3.5 border-b border-dark-border/60">
            <h3 className="text-base font-bold text-white">Advertisement Details</h3>
          </div>
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-12 text-xs">
            <Field label="Advertisement Redirect URL">
              <a
                href={ad.redirectUrl}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-white underline hover:text-primary-lime break-all"
              >
                {ad.redirectUrl}
              </a>
            </Field>
            <Field label="Title">
              <span className="font-semibold text-white">{ad.title || "—"}</span>
            </Field>
            <Field label="Start Date">
              <span className="font-semibold text-white">{formatDateTime(ad.startDate)}</span>
            </Field>
            <Field label="End Date">
              <span className="font-semibold text-white">{formatDateTime(ad.endDate)}</span>
            </Field>
            <Field label="Created On">
              <span className="font-semibold text-white">{formatDateTime(ad.createdAt)}</span>
            </Field>
            <Field label="Created By">
              <span className="font-semibold text-white">
                {ad.createdBy?.name || ad.createdBy?.email || "—"}
              </span>
            </Field>
          </div>
        </div>

        {ad.recentClicks && ad.recentClicks.length > 0 && (
          <div className="bg-dark-card border border-dark-borderLight rounded-2xl overflow-hidden shadow-none">
            <div className="bg-[#021424] px-6 py-3.5 border-b border-dark-border/60">
              <h3 className="text-base font-bold text-white">Recent Clicks</h3>
            </div>
            <div className="divide-y divide-dark-border/40">
              {ad.recentClicks.slice(0, 10).map((click, index) => (
                <div
                  key={click._id ?? index}
                  className="flex items-center justify-between gap-4 px-6 py-3 text-xs"
                >
                  <span className="text-white font-semibold truncate">{clickLabel(click)}</span>
                  <div className="flex items-center gap-4 shrink-0">
                    {click.ipAddress && (
                      <span className="text-slate-500 font-mono">{click.ipAddress}</span>
                    )}
                    <span className="text-slate-400">{timeAgo(click.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center gap-4 pt-2">
          <CustomButton
            title="Update"
            href={`/advertisement/edit/${ad._id}`}
            variant="primary"
            className="!py-3.5 !px-8 font-bold !rounded-2xl"
          />
          <CustomButton
            title="Delete"
            function={() => setDeleteOpen(true)}
            variant="danger"
            className="!py-3.5 !px-8 font-bold !rounded-2xl"
          />
        </div>
      </div>

      <IdPhotoModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        imageSrc={ad.bannerUrl ?? undefined}
      />

      <WarningToaster
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        loading={isDeleting}
        title="Delete Advertisement !"
        message="Are you sure you want to delete this advertisement? This action is permanent and cannot be undone."
        confirmText="Delete"
      />
    </div>
  );
}
