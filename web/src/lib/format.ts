import { parseDate } from "./calc";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

/** 683540000 → "Rp683.540.000" */
export function rupiah(n: number): string {
  const sign = n < 0 ? "-" : "";
  return `${sign}Rp${Math.abs(Math.round(n)).toLocaleString("id-ID")}`;
}

/** 683540000 → "Rp683,5 jt", 1250000000 → "Rp1,25 M" */
export function rupiahShort(n: number): string {
  const sign = n < 0 ? "-" : "";
  const v = Math.abs(n);
  if (v >= 1_000_000_000) return `${sign}Rp${trim(v / 1_000_000_000, 2)} M`;
  if (v >= 1_000_000) return `${sign}Rp${trim(v / 1_000_000, 1)} jt`;
  if (v >= 1_000) return `${sign}Rp${trim(v / 1_000, 0)} rb`;
  return `${sign}Rp${v}`;
}

function trim(v: number, digits: number): string {
  return v.toLocaleString("id-ID", { maximumFractionDigits: digits });
}

export function pct(ratio: number): string {
  return `${Math.round(ratio * 100)}%`;
}

/** "2026-11-27" → "27 Nov 26" */
export function shortDate(iso?: string): string {
  if (!iso) return "–";
  const d = parseDate(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`;
}

/** "2026-11-27" → "27 Nov 2026" */
export function longDate(iso?: string): string {
  if (!iso) return "–";
  const d = parseDate(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function relativeDays(days: number): string {
  if (days === 0) return "hari ini";
  if (days === 1) return "besok";
  if (days === -1) return "kemarin";
  return days > 0 ? `${days} hari lagi` : `${Math.abs(days)} hari lalu`;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export function timeAgo(iso: string, now: Date): string {
  const diff = Math.max(0, now.getTime() - new Date(iso).getTime());
  const min = Math.floor(diff / 60_000);
  if (min < 1) return "baru saja";
  if (min < 60) return `${min} mnt lalu`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} jam lalu`;
  return `${Math.floor(h / 24)} hari lalu`;
}

export function uid(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-3)}`;
}
