import clsx from "clsx";
import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { Box, Megaphone, Mic2, Sparkles, Ticket, Truck } from "lucide-react";
import type { ColorKey, IconKey } from "@/lib/types";
import { initials } from "@/lib/format";

export const TONE: Record<ColorKey, { soft: string; fg: string; bar: string; dot: string }> = {
  blue: { soft: "bg-blue-soft", fg: "text-blue", bar: "bg-blue", dot: "bg-blue" },
  violet: { soft: "bg-violet-soft", fg: "text-violet", bar: "bg-violet", dot: "bg-violet" },
  green: { soft: "bg-green-soft", fg: "text-green", bar: "bg-green", dot: "bg-green" },
  orange: { soft: "bg-orange-soft", fg: "text-orange", bar: "bg-orange", dot: "bg-orange" },
  rose: { soft: "bg-rose-soft", fg: "text-rose", bar: "bg-rose", dot: "bg-rose" },
  teal: { soft: "bg-teal-soft", fg: "text-teal", bar: "bg-teal", dot: "bg-teal" },
};

const ICONS: Record<IconKey, typeof Mic2> = {
  mic: Mic2, sparkles: Sparkles, megaphone: Megaphone, truck: Truck, ticket: Ticket, box: Box,
};

export function PillarIcon({ icon, color, size = "md" }: { icon: IconKey; color: ColorKey; size?: "sm" | "md" | "lg" }) {
  const Icon = ICONS[icon] ?? Box;
  const box = size === "lg" ? "size-12 rounded-2xl" : size === "sm" ? "size-7 rounded-lg" : "size-9 rounded-xl";
  const ic = size === "lg" ? "size-6" : size === "sm" ? "size-3.5" : "size-[18px]";
  return (
    <span className={clsx("inline-grid shrink-0 place-items-center", box, TONE[color].soft, TONE[color].fg)}>
      <Icon className={ic} strokeWidth={2.2} aria-hidden="true" />
    </span>
  );
}

export function Card({ className, children, ...rest }: HTMLAttributes<HTMLElement> & { children: ReactNode }) {
  return (
    <section className={clsx("min-w-0 rounded-[var(--radius-card)] border border-line bg-surface shadow-[var(--shadow-card)]", className)} {...rest}>
      {children}
    </section>
  );
}

export function CardHeader({ title, action, subtitle }: { title: ReactNode; subtitle?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-[15px] font-bold text-ink">{title}</h2>
        {subtitle ? <p className="mt-0.5 text-xs text-muted">{subtitle}</p> : null}
      </div>
      {action ? <div className="shrink-0 whitespace-nowrap">{action}</div> : null}
    </div>
  );
}

type Variant = "primary" | "secondary" | "ghost" | "danger" | "success";

export function Button({
  variant = "secondary", size = "md", className, children, ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: "sm" | "md" }) {
  return (
    <button
      type="button"
      className={clsx(
        "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl font-semibold transition-[background,box-shadow,transform] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45",
        size === "sm" ? "h-8 px-3 text-xs" : "h-10 px-4 text-sm",
        variant === "primary" && "bg-brand text-white shadow-[0_6px_16px_-6px_rgb(47_91_234/0.6)] hover:bg-brand-600",
        variant === "secondary" && "border border-line bg-surface text-ink hover:border-line-2 hover:bg-sunken",
        variant === "ghost" && "text-ink-2 hover:bg-sunken",
        variant === "danger" && "border border-bad/20 bg-bad-soft text-bad hover:bg-bad hover:text-white",
        variant === "success" && "bg-ok text-white hover:brightness-110",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

const AVATAR_TONES = ["bg-blue-soft text-blue", "bg-violet-soft text-violet", "bg-green-soft text-green", "bg-orange-soft text-orange", "bg-rose-soft text-rose", "bg-teal-soft text-teal"];

export function Avatar({ name, size = 32, className }: { name?: string; size?: number; className?: string }) {
  const label = name ?? "?";
  const tone = AVATAR_TONES[[...label].reduce((s, c) => s + c.charCodeAt(0), 0) % AVATAR_TONES.length];
  return (
    <span
      title={name}
      className={clsx("inline-grid shrink-0 place-items-center rounded-full font-bold ring-2 ring-surface", tone, className)}
      style={{ width: size, height: size, fontSize: Math.max(10, size * 0.36) }}
    >
      {initials(label)}
    </span>
  );
}

export function ProgressBar({
  value, target, tone = "bg-brand", className, label,
}: { value: number; target?: number; tone?: string; className?: string; label?: string }) {
  const v = Math.max(0, Math.min(1, value));
  return (
    <div
      className={clsx("relative h-2 rounded-full bg-sunken ring-1 ring-inset ring-line/70", className)}
      role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)} aria-label={label}
    >
      <div className={clsx("absolute inset-y-0 left-0 rounded-full transition-[width] duration-500", tone)} style={{ width: `${v * 100}%` }} />
      {target !== undefined ? (
        <span
          className="absolute -top-1 h-4 w-[3px] -translate-x-1/2 rounded-full bg-ink"
          style={{ left: `${Math.max(0, Math.min(1, target)) * 100}%` }}
          title={`Target ${Math.round(target * 100)}%`}
        />
      ) : null}
    </div>
  );
}

export type ChipTone = "neutral" | "ok" | "warn" | "bad" | "info" | "violet";

export function Chip({ tone = "neutral", children, className, dot = false }: { tone?: ChipTone; children: ReactNode; className?: string; dot?: boolean }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
        tone === "neutral" && "bg-sunken text-ink-2 ring-1 ring-inset ring-line",
        tone === "ok" && "bg-ok-soft text-ok",
        tone === "warn" && "bg-warn-soft text-warn",
        tone === "bad" && "bg-bad-soft text-bad",
        tone === "info" && "bg-brand-soft text-brand",
        tone === "violet" && "bg-violet-soft text-violet",
        className,
      )}
    >
      {dot ? <span className="size-1.5 rounded-full bg-current" aria-hidden="true" /> : null}
      {children}
    </span>
  );
}

export function EmptyState({ title, hint, action }: { title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="grid place-items-center gap-2 rounded-2xl border border-dashed border-line-2 px-6 py-10 text-center">
      <p className="text-sm font-semibold text-ink">{title}</p>
      {hint ? <p className="max-w-sm text-xs text-muted">{hint}</p> : null}
      {action}
    </div>
  );
}
