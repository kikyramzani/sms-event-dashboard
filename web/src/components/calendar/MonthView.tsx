"use client";

import clsx from "clsx";
import { TONE } from "@/components/ui/primitives";
import { toIso } from "@/lib/calc";
import { monthGrid, type ScheduleEntry } from "@/lib/schedule";
import type { ColorKey, EventRecord } from "@/lib/types";

const DOW = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

interface Props {
  year: number;
  month: number;
  todayIso: string;
  selected: string;
  onSelect: (iso: string) => void;
  events: EventRecord[];
  entries: ScheduleEntry[];
  colorOf: (eventId: string) => ColorKey;
}

/** Month grid: event spans as colored bars, preparation work as a count per day. */
export function MonthView({ year, month, todayIso, selected, onSelect, events, entries, colorOf }: Props) {
  const weeks = monthGrid(year, month);
  const prepByDay = new Map<string, { total: number; late: number }>();
  entries.filter((e) => e.kind !== "event").forEach((e) => {
    const cur = prepByDay.get(e.date) ?? { total: 0, late: 0 };
    prepByDay.set(e.date, { total: cur.total + 1, late: cur.late + (e.late ? 1 : 0) });
  });

  return (
    <div className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface shadow-[var(--shadow-card)]">
      <div className="grid grid-cols-7 border-b border-line bg-sunken/60">
        {DOW.map((d) => <div key={d} className="py-2 text-center text-[11px] font-bold uppercase tracking-[0.06em] text-muted">{d}</div>)}
      </div>
      {weeks.map((week) => (
        <div key={toIso(week[0])} className="grid grid-cols-7 border-b border-line last:border-0">
          {week.map((d, col) => {
            const iso = toIso(d);
            const inMonth = d.getMonth() === month;
            const dayEvents = events.filter((e) => e.info.startDate <= iso && e.info.endDate >= iso);
            const prep = prepByDay.get(iso);
            return (
              <button key={iso} type="button" onClick={() => onSelect(iso)} aria-pressed={selected === iso}
                aria-label={`${d.getDate()} ${dayEvents.map((e) => e.info.name).join(", ")} ${prep ? `${prep.total} jadwal persiapan` : ""}`}
                className={clsx("flex min-h-[64px] min-w-0 flex-col gap-1 border-line p-1 text-left transition hover:bg-sunken sm:min-h-[96px] sm:p-1.5", col < 6 && "border-r",
                  !inMonth && "bg-sunken/40", selected === iso && "bg-brand-soft/60 ring-2 ring-inset ring-brand/40")}>
                <span className={clsx("grid size-6 place-items-center rounded-full text-[11px] font-bold num sm:size-7 sm:text-xs",
                  iso === todayIso ? "bg-brand text-white" : inMonth ? "text-ink" : "text-muted/60")}>{d.getDate()}</span>
                {dayEvents.slice(0, 2).map((e) => {
                  const isStart = e.info.startDate === iso || col === 0;
                  return (
                    <span key={e.id} className={clsx("block h-1.5 w-full rounded-full sm:h-auto sm:truncate sm:rounded-md sm:px-1.5 sm:py-0.5 sm:text-[10px] sm:font-semibold sm:text-white", TONE[colorOf(e.id)].bar)}>
                      <span className="hidden sm:inline">{isStart ? e.info.name : " "}</span>
                    </span>
                  );
                })}
                {prep ? (
                  <span className={clsx("mt-auto inline-flex w-fit items-center gap-1 rounded-md px-1 text-[10px] font-bold num", prep.late ? "bg-bad-soft text-bad" : "bg-sunken text-ink-2")}>
                    {prep.total}<span className="hidden font-semibold sm:inline">persiapan</span>
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
