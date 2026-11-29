"use client";

import clsx from "clsx";
import { TONE } from "@/components/ui/primitives";
import { parseDate } from "@/lib/calc";
import { shortDate } from "@/lib/format";
import type { ColorKey, EventRecord } from "@/lib/types";

const MONTH = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export interface YearRow {
  ev: EventRecord;
  prep?: { start: string; end: string };
}

interface Props {
  year: number;
  rows: YearRow[];
  todayIso: string;
  colorOf: (eventId: string) => ColorKey;
  onOpenEvent: (eventId: string) => void;
}

/** Position (0..1) of a date within the year. */
function pos(iso: string, year: number): number {
  const start = new Date(year, 0, 1).getTime();
  const end = new Date(year + 1, 0, 1).getTime();
  const t = parseDate(iso).getTime();
  return Math.min(1, Math.max(0, (t - start) / (end - start)));
}

/** Year timeline: one row per event, light bar = preparation window, solid bar = event days. */
export function YearView({ year, rows, todayIso, colorOf, onOpenEvent }: Props) {
  const todayInYear = todayIso.startsWith(String(year));
  return (
    <div className="scroll-x rounded-[var(--radius-card)] border border-line bg-surface shadow-[var(--shadow-card)]">
      <div className="min-w-[760px] p-4">
        <div className="grid grid-cols-[180px_1fr] gap-3">
          <div />
          <div className="grid grid-cols-12 text-center text-[11px] font-bold uppercase tracking-[0.06em] text-muted">
            {MONTH.map((m) => <span key={m}>{m}</span>)}
          </div>
        </div>
        <div className="relative mt-2">
          <div className="pointer-events-none absolute inset-y-0 left-[192px] right-0 grid grid-cols-12" aria-hidden="true">
            {MONTH.map((m) => <span key={m} className="border-l border-dashed border-line" />)}
          </div>
          {todayInYear ? (
            <span className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-bad" style={{ left: `calc(192px + (100% - 192px) * ${pos(todayIso, year)})` }} aria-hidden="true" />
          ) : null}
          {rows.length === 0 ? (
            <p className="relative py-10 text-center text-sm text-muted">Tidak ada event di tahun {year}.</p>
          ) : (
            <ul className="relative grid gap-2">
              {rows.map(({ ev, prep }) => {
                const tone = TONE[colorOf(ev.id)];
                const a = pos(ev.info.startDate, year);
                const b = pos(ev.info.endDate, year);
                return (
                  <li key={ev.id} className="grid grid-cols-[180px_1fr] items-center gap-3">
                    <button type="button" onClick={() => onOpenEvent(ev.id)} className="min-w-0 rounded-lg px-1 py-1 text-left hover:bg-sunken">
                      <span className="block truncate text-[13px] font-bold">{ev.info.name}</span>
                      <span className="block text-[11px] text-muted">{shortDate(ev.info.startDate)} – {shortDate(ev.info.endDate)}</span>
                    </button>
                    <div className="relative h-8">
                      {prep ? (
                        <span className={clsx("absolute top-1/2 h-2 -translate-y-1/2 rounded-full opacity-35", tone.bar)}
                          style={{ left: `${pos(prep.start, year) * 100}%`, width: `${Math.max(0.4, (pos(prep.end, year) - pos(prep.start, year)) * 100)}%` }}
                          title={`Persiapan ${shortDate(prep.start)} – ${shortDate(prep.end)}`} />
                      ) : null}
                      <button type="button" onClick={() => onOpenEvent(ev.id)}
                        className={clsx("absolute top-0 h-8 min-w-2 rounded-lg shadow-sm transition hover:brightness-110", tone.bar)}
                        style={{ left: `${a * 100}%`, width: `${Math.max(0.6, (b - a) * 100)}%` }}
                        title={`${ev.info.name}: ${shortDate(ev.info.startDate)} – ${shortDate(ev.info.endDate)}`}
                        aria-label={`Buka ${ev.info.name}`} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <div className="mt-4 flex flex-wrap gap-4 text-[11px] text-muted">
          <span className="flex items-center gap-1.5"><span className="h-2 w-6 rounded-full bg-brand opacity-35" />Masa persiapan</span>
          <span className="flex items-center gap-1.5"><span className="h-3 w-6 rounded bg-brand" />Hari event</span>
          <span className="flex items-center gap-1.5"><span className="h-3 w-0.5 bg-bad" />Hari ini</span>
        </div>
      </div>
    </div>
  );
}
