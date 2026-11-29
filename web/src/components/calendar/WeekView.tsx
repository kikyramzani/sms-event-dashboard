"use client";

import clsx from "clsx";
import { TONE } from "@/components/ui/primitives";
import { toIso } from "@/lib/calc";
import { addDays, type ScheduleEntry } from "@/lib/schedule";
import type { ColorKey, EventRecord } from "@/lib/types";
import { AgendaList } from "./AgendaList";

const DAY = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const MONTH = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

interface Props {
  weekStart: Date;
  todayIso: string;
  events: EventRecord[];
  entries: ScheduleEntry[];
  colorOf: (eventId: string) => ColorKey;
  onOpen: (e: ScheduleEntry) => void;
}

/** Seven day columns on desktop, a day-by-day list on phones. */
export function WeekView({ weekStart, todayIso, events, entries, colorOf, onOpen }: Props) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  return (
    <div className="grid grid-cols-1 gap-3 xl:grid-cols-7">
      {days.map((d) => {
        const iso = toIso(d);
        const running = events.filter((e) => e.info.startDate <= iso && e.info.endDate >= iso);
        const list = entries.filter((e) => e.date === iso && e.kind !== "event");
        const isToday = iso === todayIso;
        return (
          <section key={iso} className={clsx("flex min-w-0 flex-col gap-2 rounded-[var(--radius-card)] border bg-surface p-3 shadow-[var(--shadow-card)]", isToday ? "border-brand ring-2 ring-brand/15" : "border-line")}>
            <header className="flex items-baseline justify-between gap-2">
              <p className="text-sm font-bold">{DAY[d.getDay()]}</p>
              <p className={clsx("text-xs font-semibold num", isToday ? "text-brand" : "text-muted")}>{d.getDate()} {MONTH[d.getMonth()]}{isToday ? " · hari ini" : ""}</p>
            </header>
            {running.map((e) => (
              <span key={e.id} className={clsx("truncate rounded-lg px-2 py-1 text-[11px] font-bold text-white", TONE[colorOf(e.id)].bar)}>
                {e.info.startDate === iso ? "Mulai · " : e.info.endDate === iso ? "Berakhir · " : ""}{e.info.name}
              </span>
            ))}
            <AgendaList entries={list} colorOf={colorOf} onOpen={onOpen} empty="Kosong" />
          </section>
        );
      })}
    </div>
  );
}
