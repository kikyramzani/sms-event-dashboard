"use client";

import { useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { Check, ChevronDown, LayoutGrid, Plus } from "lucide-react";
import { useActiveEventId, useCurrentUser, useToday } from "@/hooks/useAppData";
import { useStore } from "@/lib/store";
import { can } from "@/lib/permissions";
import { PHASE_LABEL, eventPhase } from "@/lib/events";
import { shortDate } from "@/lib/format";
import type { EventPhase } from "@/lib/types";

const DOT: Record<EventPhase, string> = { persiapan: "bg-brand", berlangsung: "bg-ok", selesai: "bg-muted" };

/** Header control showing the open event; lets anyone switch to another event. */
export function EventSwitcher() {
  const today = useToday();
  const user = useCurrentUser();
  const activeId = useActiveEventId();
  const events = useStore((s) => s.events);
  const setActiveEvent = useStore((s) => s.setActiveEvent);
  const [open, setOpen] = useState(false);
  const active = events.find((e) => e.id === activeId);
  const list = events
    .filter((e) => !e.archived)
    .map((e) => ({ e, phase: eventPhase(e.info, today) }))
    .sort((a, b) => a.e.info.startDate.localeCompare(b.e.info.startDate));

  return (
    <div className="relative min-w-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="flex h-10 min-w-0 max-w-full items-center gap-2 rounded-xl border border-line bg-surface pl-3 pr-2 text-left hover:border-line-2"
      >
        {active ? <span className={clsx("size-2 shrink-0 rounded-full", DOT[eventPhase(active.info, today)])} aria-hidden="true" /> : null}
        <span className="min-w-0 leading-tight">
          <span className="hidden text-[10px] font-semibold uppercase tracking-[0.08em] text-muted sm:block">Event</span>
          <span className="block truncate text-[13px] font-bold">{active?.info.name ?? "Pilih event"}</span>
        </span>
        <ChevronDown className={clsx("size-4 shrink-0 text-muted transition", open && "rotate-180")} />
      </button>
      {open ? (
        <>
          <button type="button" className="fixed inset-0 z-30 cursor-default" aria-label="Tutup" onClick={() => setOpen(false)} />
          <div
            role="listbox"
            className="anim-fade fixed inset-x-4 z-40 mt-2 max-h-[70dvh] overflow-y-auto rounded-2xl border border-line bg-surface p-2 shadow-[var(--shadow-pop)] sm:absolute sm:inset-x-auto sm:left-0 sm:w-[360px]"
          >
            <p className="px-2 pb-1 pt-1 text-[11px] font-bold uppercase tracking-[0.08em] text-muted">Ganti event</p>
            {list.map(({ e, phase }) => (
              <button
                key={e.id}
                type="button"
                role="option"
                aria-selected={e.id === activeId}
                onClick={() => { setActiveEvent(e.id); setOpen(false); }}
                className={clsx("flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left hover:bg-sunken", e.id === activeId && "bg-brand-soft/60")}
              >
                <span className={clsx("size-2 shrink-0 rounded-full", DOT[phase])} aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{e.info.name}</span>
                  <span className="block text-[11px] text-muted">{PHASE_LABEL[phase]} · {shortDate(e.info.startDate)} – {shortDate(e.info.endDate)}</span>
                </span>
                {e.id === activeId ? <Check className="size-4 shrink-0 text-brand" /> : null}
              </button>
            ))}
            <div className="mt-1 grid gap-1 border-t border-line pt-2">
              <Link href="/events" onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-sm font-semibold text-ink-2 hover:bg-sunken">
                <LayoutGrid className="size-4 text-brand" /> Lihat semua event
              </Link>
              {can(user?.role, "event.create") ? (
                <Link href="/events?new=1" onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-sm font-semibold text-brand hover:bg-brand-soft">
                  <Plus className="size-4" /> Buat event baru
                </Link>
              ) : null}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
