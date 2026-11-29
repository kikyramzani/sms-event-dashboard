"use client";

import { useId } from "react";

interface LogoMarkProps {
  size?: number;
  className?: string;
}

/** Brand mark: a readiness ring at 75% around a festive spark. */
export function LogoMark({ size = 40, className }: LogoMarkProps) {
  // Unique gradient id: several marks can be on the page, some hidden with display:none.
  const gid = `sms-logo-${useId().replace(/:/g, "")}`;
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4B78FF" />
          <stop offset="1" stopColor="#1C3BB8" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="13" fill={`url(#${gid})`} />
      <circle cx="24" cy="24" r="13" fill="none" stroke="#fff" strokeOpacity="0.26" strokeWidth="4" />
      <path d="M24 11a13 13 0 1 1-13 13" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      <path
        d="M24 16.5c.6 4.3 2.7 6.4 7 7-4.3.6-6.4 2.7-7 7-.6-4.3-2.7-6.4-7-7 4.3-.6 6.4-2.7 7-7Z"
        fill="#FFB534"
      />
    </svg>
  );
}

interface LogoProps {
  compact?: boolean;
  className?: string;
}

export function Logo({ compact = false, className }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className ?? ""}`}>
      <LogoMark size={compact ? 34 : 40} />
      <span className="flex flex-col leading-none">
        <span className="text-[15px] font-extrabold tracking-tight text-ink">
          SMS <span className="text-brand">Event</span>
        </span>
        <span className="mt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Dashboard</span>
      </span>
    </span>
  );
}
