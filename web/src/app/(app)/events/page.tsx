"use client";

import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import clsx from "clsx";
import { Plus } from "lucide-react";
import { Button, EmptyState } from "@/components/ui/primitives";
import { EventCard } from "@/components/events/EventCard";
import { CreateEventSheet } from "@/components/events/CreateEventSheet";
import { useActiveEventId, useCurrentUser, useToday } from "@/hooks/useAppData";
import { useStore } from "@/lib/store";
import { can } from "@/lib/permissions";
import { PHASE_LABEL, eventPhase, scopeFor } from "@/lib/events";
import { buildReport } from "@/lib/report";
import { useShallow } from "zustand/react/shallow";
import type { EventPhase } from "@/lib/types";

type Filter = "semua" | EventPhase | "arsip";
const PHASE_ORDER: Record<EventPhase, number> = { berlangsung: 0, persiapan: 1, selesai: 2 };

export default function EventsPage() {
  return (
    <Suspense fallback={null}>
      <EventsView />
    </Suspense>
  );
}

function EventsView() {
  const router = useRouter();
  const wantsNew = useSearchParams().get("new") === "1";
  const today = useToday();
  const user = useCurrentUser();
  const activeId = useActiveEventId();
  const data = useStore(useShallow((s) => ({ events: s.events, items: s.items, assets: s.assets, users: s.users })));
  const setActiveEvent = useStore((s) => s.setActiveEvent);
  const [filter, setFilter] = useState<Filter>("semua");
  const [creating, setCreating] = useState(wantsNew);

  const rows = useMemo(
    () =>
      data.events
        .map((ev) => {
          const scope = scopeFor(data, ev.id);
          return scope ? { ev, phase: eventPhase(ev.info, today), report: buildReport(scope, today) } : undefined;
        })
        .filter((r): r is NonNullable<typeof r> => Boolean(r))
        .sort((a, b) => PHASE_ORDER[a.phase] - PHASE_ORDER[b.phase] || a.ev.info.startDate.localeCompare(b.ev.info.startDate)),
    [data, today],
  );

  const counts = {
    semua: rows.filter((r) => !r.ev.archived).length,
    persiapan: rows.filter((r) => !r.ev.archived && r.phase === "persiapan").length,
    berlangsung: rows.filter((r) => !r.ev.archived && r.phase === "berlangsung").length,
    selesai: rows.filter((r) => !r.ev.archived && r.phase === "selesai").length,
    arsip: rows.filter((r) => r.ev.archived).length,
  };
  const shown = rows.filter((r) => (filter === "arsip" ? r.ev.archived : !r.ev.archived && (filter === "semua" || r.phase === filter)));
  const tabs: { id: Filter; label: string }[] = [
    { id: "semua", label: "Semua" },
    { id: "berlangsung", label: PHASE_LABEL.berlangsung },
    { id: "persiapan", label: PHASE_LABEL.persiapan },
    { id: "selesai", label: PHASE_LABEL.selesai },
    { id: "arsip", label: "Arsip" },
  ];

  const open = (id: string) => {
    setActiveEvent(id);
    router.push("/overview");
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Semua Event</h1>
          <p className="mt-1 text-sm text-muted">
            {counts.semua} event aktif · {counts.berlangsung} berlangsung · {counts.persiapan} persiapan · {counts.selesai} selesai
          </p>
        </div>
        {can(user?.role, "event.create") ? (
          <Button variant="primary" onClick={() => setCreating(true)}><Plus className="size-4" /> Buat Event</Button>
        ) : null}
      </div>

      <div className="scroll-x no-scrollbar -mx-4 min-w-0 px-4 sm:mx-0 sm:px-0">
        <div className="flex gap-2" role="tablist" aria-label="Filter event">
          {tabs.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={filter === t.id} onClick={() => setFilter(t.id)}
              className={clsx("inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-[13px] font-semibold transition",
                filter === t.id ? "border-ink bg-ink text-white" : "border-line bg-surface text-ink-2 hover:border-line-2")}>
              {t.label}
              <span className={clsx("rounded-md px-1.5 text-[11px] num", filter === t.id ? "bg-white/15" : "bg-sunken text-muted")}>{counts[t.id]}</span>
            </button>
          ))}
        </div>
      </div>

      {shown.length === 0 ? (
        <EmptyState
          title={filter === "arsip" ? "Belum ada event yang diarsipkan" : "Belum ada event di sini"}
          hint={can(user?.role, "event.create") ? "Buat event baru dari template standar atau salin struktur event sebelumnya." : undefined}
          action={can(user?.role, "event.create") && filter !== "arsip" ? <Button size="sm" variant="primary" onClick={() => setCreating(true)}><Plus className="size-3.5" /> Buat Event</Button> : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 2xl:grid-cols-3">
          {shown.map(({ ev, phase, report }) => (
            <EventCard key={ev.id} ev={ev} phase={phase} report={report} today={today} isActive={ev.id === activeId} onOpen={() => open(ev.id)} />
          ))}
        </div>
      )}

      <CreateEventSheet open={creating} onClose={() => setCreating(false)} onCreated={(id) => { setCreating(false); open(id); }} />
    </div>
  );
}
