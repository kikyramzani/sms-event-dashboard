"use client";

import clsx from "clsx";
import { CalendarCheck2, CheckCircle2, Clock, Palette, Truck } from "lucide-react";
import { TONE } from "@/components/ui/primitives";
import { longDate } from "@/lib/format";
import type { AgendaKind, ScheduleEntry } from "@/lib/schedule";
import type { ColorKey } from "@/lib/types";

const ICON: Record<AgendaKind, typeof Clock> = { event: CalendarCheck2, stage: Clock, loading: Truck, design: Palette };
export const KIND_LABEL: Record<AgendaKind, string> = { event: "Event", stage: "Tahapan", loading: "Loading", design: "Design" };

interface Props {
  entries: ScheduleEntry[];
  colorOf: (eventId: string) => ColorKey;
  onOpen: (e: ScheduleEntry) => void;
  showDate?: boolean;
  empty?: string;
}

export function AgendaList({ entries, colorOf, onOpen, showDate = false, empty = "Tidak ada jadwal." }: Props) {
  if (entries.length === 0) return <p className="rounded-xl bg-sunken px-3 py-4 text-center text-xs text-muted">{empty}</p>;
  return (
    <ul className="grid gap-1.5">
      {entries.map((e) => {
        const Icon = e.done && e.kind !== "event" ? CheckCircle2 : ICON[e.kind];
        const tone = TONE[colorOf(e.eventId)];
        return (
          <li key={e.id}>
            <button type="button" onClick={() => onOpen(e)}
              className={clsx("flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-left transition hover:bg-sunken",
                e.kind === "event" ? "border-transparent bg-brand-soft/60" : "border-line", e.done && e.kind !== "event" && "opacity-60")}>
              <span className={clsx("mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg", e.late ? "bg-bad-soft text-bad" : e.done ? "bg-ok-soft text-ok" : `${tone.soft} ${tone.fg}`)}>
                <Icon className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-semibold leading-snug">{e.title}</span>
                <span className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] text-muted">
                  <span className={clsx("size-1.5 rounded-full", tone.dot)} aria-hidden="true" />
                  <span>{e.eventName}</span>
                  {showDate ? <span>· {longDate(e.date)}</span> : null}
                  <span>· {KIND_LABEL[e.kind]}</span>
                  {e.late ? <span className="font-semibold text-bad">· terlambat</span> : e.done && e.kind !== "event" ? <span className="font-semibold text-ok">· selesai</span> : null}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
