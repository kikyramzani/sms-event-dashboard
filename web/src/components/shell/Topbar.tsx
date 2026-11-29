"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, ChevronDown, LogOut, RotateCcw, Search } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { Avatar } from "@/components/ui/primitives";
import { InstallButton } from "@/components/pwa/InstallButton";
import { EventSwitcher } from "./EventSwitcher";
import { useCurrentUser, useItemViews, useToday, useEventScope } from "@/hooks/useAppData";
import { useStore } from "@/lib/store";
import { attentionList } from "@/lib/derive";
import { ROLE_SHORT } from "@/lib/permissions";

export function Topbar() {
  const router = useRouter();
  const user = useCurrentUser();
  const views = useItemViews();
  const { assets } = useEventScope();
  const logout = useStore((s) => s.logout);
  const resetDemo = useStore((s) => s.resetDemo);
  const today = useToday();
  const [q, setQ] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const alerts = useMemo(() => attentionList(views, assets, user?.role, today).length, [views, assets, user?.role, today]);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/tracker?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <header className="sticky top-0 z-20 border-b border-line/70 bg-canvas/85 backdrop-blur-md" style={{ paddingTop: "env(safe-area-inset-top)" }}>
      <div className="mx-auto flex h-16 w-full max-w-[1400px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Link href="/overview" className="shrink-0 lg:hidden" aria-label="Ke Overview">
          <LogoMark size={34} />
        </Link>
        <div className="min-w-0 flex-1 md:max-w-[260px] md:flex-none">
          <EventSwitcher />
        </div>
        <form onSubmit={submitSearch} className="relative hidden max-w-md flex-1 md:block" role="search">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari item, vendor, PIC…"
            aria-label="Cari item"
            className="h-10 w-full rounded-xl border border-line bg-surface pl-10 pr-3 text-sm placeholder:text-muted focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/12"
          />
        </form>
        <div className="ml-auto flex shrink-0 items-center gap-1">
          <InstallButton className="hidden md:inline-flex" />
          <InstallButton compact className="md:hidden" />
          <Link href="/overview#perhatian" className="relative grid size-10 place-items-center rounded-xl text-ink-2 hover:bg-surface" aria-label={`${alerts} hal perlu perhatian`}>
            <Bell className="size-5" />
            {alerts > 0 ? (
              <span className="absolute right-1.5 top-1.5 grid min-w-[18px] place-items-center rounded-full bg-bad px-1 text-[10px] font-bold leading-[18px] text-white num">{alerts > 99 ? "99+" : alerts}</span>
            ) : null}
          </Link>
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center gap-2.5 rounded-xl py-1 pl-1 pr-2 hover:bg-surface"
              aria-expanded={menuOpen}
              aria-haspopup="menu"
            >
              <Avatar name={user?.name} size={36} />
              <span className="hidden text-left leading-tight md:block">
                <span className="block text-sm font-bold text-ink">{user?.name}</span>
                <span className="block text-[11px] text-muted">{user ? ROLE_SHORT[user.role] : ""}</span>
              </span>
              <ChevronDown className="hidden size-4 text-muted md:block" />
            </button>
            {menuOpen ? (
              <>
                <button type="button" className="fixed inset-0 z-10 cursor-default" aria-label="Tutup menu" onClick={() => { setMenuOpen(false); setConfirmReset(false); }} />
                <div role="menu" className="anim-fade absolute right-0 z-20 mt-2 w-64 rounded-2xl border border-line bg-surface p-2 shadow-[var(--shadow-pop)]">
                  <div className="px-3 py-2">
                    <p className="text-sm font-bold">{user?.name}</p>
                    <p className="text-xs text-muted">{user ? ROLE_SHORT[user.role] : ""}</p>
                  </div>
                  <button type="button" role="menuitem" onClick={() => { logout(); router.replace("/login"); }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-2 hover:bg-sunken">
                    <LogOut className="size-4" /> Ganti pengguna
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      if (!confirmReset) return setConfirmReset(true);
                      resetDemo();
                      setConfirmReset(false);
                      setMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-bad hover:bg-bad-soft"
                  >
                    <RotateCcw className="size-4" /> {confirmReset ? "Ketuk lagi untuk mengembalikan data awal" : "Reset data demo"}
                  </button>
                </div>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}
