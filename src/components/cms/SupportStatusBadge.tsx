import React from "react";

const STYLES: Record<string, { label: string; className: string }> = {
  open: { label: "Open", className: "bg-[#2a2408] text-[#eab308] border border-[#eab308]/30" },
  in_progress: { label: "In progress", className: "bg-[#08233a] text-[#38bdf8] border border-[#38bdf8]/30" },
  resolved: { label: "Resolved", className: "bg-[#062e19] text-[#2ce67a] border border-[#2ce67a]/30" },
  closed: { label: "Closed", className: "bg-[#1e293b] text-[#94a3b8] border border-[#334155]" },
};

/** Pill for the four v2 ticket statuses. */
export default function SupportStatusBadge({ status }: { status: string }) {
  const style = STYLES[status?.toLowerCase()] ?? STYLES.open;
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold inline-block ${style.className}`}>
      {style.label}
    </span>
  );
}
