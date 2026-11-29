"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { useCurrentUser, useToday, useEventScope } from "@/hooks/useAppData";
import { can } from "@/lib/permissions";
import { daysBetween, parseDate, toIso } from "@/lib/calc";
import { longDate } from "@/lib/format";
import { NAV } from "./nav";

export function Sidebar() {
  const pathname = usePathname();
  const user = useCurrentUser();
  const { event } = useEventScope();
  const today = useToday();
  const days = daysBetween(today, parseDate(event.startDate));
  const items = NAV.filter((n) => !n.requires || can(user?.role, n.requires));

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col border-r border-line bg-surface px-4 py-5 lg:flex">
      <Link href="/overview" className="px-2" aria-label="SMS Event Dashboard, ke Overview">
        <Logo />
      </Link>
      <nav className="mt-8 grid gap-1" aria-label="Navigasi utama">
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={clsx(
                "group flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition",
                active ? "bg-brand-soft text-brand" : "text-ink-2 hover:bg-sunken hover:text-ink",
              )}
            >
              <Icon className={clsx("size-[18px]", active ? "text-brand" : "text-muted group-hover:text-ink")} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto overflow-hidden rounded-2xl bg-gradient-to-br from-[#4b78ff] to-[#1c3bb8] p-4 text-white shadow-[0_16px_30px_-14px_rgb(47_91_234/0.7)]">
        <div className="flex items-center justify-between gap-2">
          <p className="min-w-0 truncate text-[11px] font-semibold uppercase tracking-[0.12em] text-white/70">Event aktif</p>
          <Link href="/events" className="shrink-0 rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-bold hover:bg-white/25">Ganti</Link>
        </div>
        <p className="mt-1 text-lg font-extrabold leading-tight">{event.name}</p>
        <p className="mt-3 text-4xl font-extrabold leading-none num">
          {days > 0 ? `H-${days}` : days === 0 ? "Hari-H" : event.endDate < toIso(today) ? "Selesai" : "Berjalan"}
        </p>
        <p className="mt-1 text-xs text-white/80">Mulai {longDate(event.startDate)}</p>
        <Link href="/report" className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl bg-white px-3 text-xs font-bold text-brand transition hover:bg-white/90">
          Lihat Laporan <ArrowRight className="size-3.5" />
        </Link>
      </div>
    </aside>
  );
}
