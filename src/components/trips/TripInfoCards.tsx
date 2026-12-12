import React from "react";
import StatusBadge from "@/components/common/StatusBadge";
import type { TripDetail } from "@/types/content";
import { formatDateTime, formatInZone } from "@/utils/datetime";
import { humanize } from "@/utils/user";

interface TripInfoCardsProps {
  trip?: TripDetail | null;
}

export default function TripInfoCards({ trip }: TripInfoCardsProps) {
  if (!trip) return null;

  const organizerName = trip.host?.username
    ? `${trip.host.fullName} (@${trip.host.username})`
    : trip.host?.fullName || "—";

  // openSpots = total seats; acceptedCount = taken
  const participantStr = `${trip.acceptedCount ?? 0} joined / ${trip.openSpots ?? 0} spots (${trip.pendingCount ?? 0} pending)`;
  const location = [trip.meetingAddress, trip.city, trip.state].filter(Boolean).join(", ");

  return (
    <div className="space-y-6">
      {/* Basic Information */}
      <div className="bg-dark-card border border-dark-borderLight rounded-2xl overflow-hidden shadow-none">
        <div className="bg-[#021424] px-5 py-3 border-b border-dark-border/60">
          <h3 className="text-sm font-bold text-white">Basic Information</h3>
        </div>
        <div className="p-5 grid grid-cols-2 gap-4 text-xs">
          <div>
            <span className="text-slate-400 block mb-1">Trip Title</span>
            <span className="font-semibold text-white">{trip.name || "Untitled Trip"}</span>
          </div>
          <div>
            <span className="text-slate-400 block mb-1">Organizer</span>
            <span className="font-semibold text-slate-200">{organizerName}</span>
          </div>
          <div>
            <span className="text-slate-400 block mb-1">Trip Created On</span>
            <span className="font-semibold text-white">
              {formatDateTime(trip.createdAt)}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block mb-1">Status</span>
            <StatusBadge
              status={
                trip.status?.toLowerCase() === "upcoming"
                  ? "Active"
                  : trip.status?.toLowerCase() === "completed"
                    ? "Approved"
                    : "Blocked"
              }
              label={trip.status || "upcoming"}
              className="!px-2.5 !py-0.5 !text-[11px] capitalize"
            />
          </div>
        </div>
      </div>

      {/* Trip Description */}
      <div className="bg-dark-card border border-dark-borderLight rounded-2xl overflow-hidden shadow-none">
        <div className="bg-[#021424] px-5 py-3 border-b border-dark-border/60">
          <h3 className="text-sm font-bold text-white">Trip Description</h3>
        </div>
        <div className="p-5 text-xs text-slate-300 leading-relaxed whitespace-pre-line">
          {trip.description || "No description provided for this trip."}
        </div>
      </div>

      {/* Trip Information */}
      <div className="bg-dark-card border border-dark-borderLight rounded-2xl overflow-hidden shadow-none">
        <div className="bg-[#021424] px-5 py-3 border-b border-dark-border/60">
          <h3 className="text-sm font-bold text-white">Trip Information</h3>
        </div>
        <div className="p-5 grid grid-cols-2 gap-y-4 gap-x-6 text-xs">
          <div>
            <span className="text-slate-400 block mb-1">Fishing From</span>
            <span className="font-semibold text-white capitalize">
              {humanize(trip.fishingFrom)}
              {trip.boatType ? ` (${trip.boatType})` : ""}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block mb-1">Meeting Point</span>
            <span className="font-semibold text-slate-200">
              {location || "Not specified"}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block mb-1">Water Type</span>
            <span className="font-semibold text-white capitalize">
              {humanize(trip.waterType)}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block mb-1">Skill Level</span>
            <span className="font-semibold text-slate-200 capitalize">
              {humanize(trip.requiredSkillLevel)}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block mb-1">Starts (meeting place time)</span>
            <span className="font-semibold text-white">{formatInZone(trip.startAt, trip.timezone)}</span>
          </div>
          <div>
            <span className="text-slate-400 block mb-1">Rating</span>
            <span className="font-semibold text-slate-200">
              {trip.ratingCount ? `${(trip.ratingAverage ?? 0).toFixed(1)} ★ (${trip.ratingCount})` : "—"}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block mb-1">RSVP Deadline</span>
            <span className="font-semibold text-white">
              {trip.rsvpDeadline ? formatDateTime(trip.rsvpDeadline) : "—"}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block mb-1">Participants / Spots</span>
            <span className="font-semibold text-slate-200">{participantStr}</span>
          </div>
        </div>
        {trip.status === "cancelled" && (
          <div className="px-5 pb-5 text-xs text-[#ff7575]">
            Cancelled{trip.cancelledAt ? ` on ${formatDateTime(trip.cancelledAt)}` : ""}
            {trip.cancelReason ? `: ${trip.cancelReason}` : ""}
          </div>
        )}
      </div>
    </div>
  );
}
